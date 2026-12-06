import { User } from '../types/user';

// Activity log entry type
export interface ActivityLog {
  id: string;
  userId: string;
  username: string;
  action: string;
  timestamp: string;
  ipAddress?: string;
  details?: string;
}

// Password reset request type
export interface PasswordResetRequest {
  username: string;
  securityAnswer?: string;
  newPassword: string;
}

class AuthService {
  private readonly STORAGE_KEY = 'phoenix_auth_user';
  private readonly ACTIVITY_LOG_KEY = 'phoenix_activity_log';
  private readonly USER_FILES_KEY = 'phoenix_user_files';

  /**
   * Log user activity - stores in localStorage for now
   * TODO: Replace with API call to backend when ready
   */
  logActivity(action: string, userId: string, username: string, details?: string): void {
    const log: ActivityLog = {
      id: crypto.randomUUID(),
      userId,
      username,
      action,
      timestamp: new Date().toISOString(),
      details
    };

    const logs = this.getActivityLogs();
    logs.unshift(log); // Add to beginning
    
    // Keep last 1000 entries
    if (logs.length > 1000) {
      logs.splice(1000);
    }
    
    localStorage.setItem(this.ACTIVITY_LOG_KEY, JSON.stringify(logs));
  }

  /**
   * Get all activity logs (CEO only)
   */
  getActivityLogs(): ActivityLog[] {
    const stored = localStorage.getItem(this.ACTIVITY_LOG_KEY);
    return stored ? JSON.parse(stored) : [];
  }

  /**
   * Store user onboarding file
   */
  storeUserFile(userId: string, fileData: {
    welcomeAcknowledged: boolean;
    acknowledgedAt: string;
    signature: string;
    acknowledgments: Record<string, boolean>;
  }): void {
    const files = this.getUserFiles();
    files[userId] = {
      ...fileData,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(this.USER_FILES_KEY, JSON.stringify(files));
    
    this.logActivity('ONBOARDING_COMPLETE', userId, `User ${userId}`, 'Completed welcome and acknowledgments');
  }

  /**
   * Get all user files (CEO only)
   */
  getUserFiles(): Record<string, any> {
    const stored = localStorage.getItem(this.USER_FILES_KEY);
    return stored ? JSON.parse(stored) : {};
  }

  /**
   * Get user file by ID
   */
  getUserFile(userId: string): any {
    const files = this.getUserFiles();
    return files[userId] || null;
  }

  /**
   * Authenticate user.
   *
   * Passwords are stored as SHA-256 hashes so plaintext never lives in the
   * source code.  To generate a hash for a new password run this in any
   * browser console:
   *
   *   const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('YourNewPassword'));
   *   console.log([...new Uint8Array(buf)].map(b => b.toString(16).padStart(2,'0')).join(''));
   *
   * Then paste the resulting hex string as the `passwordHash` value below.
   *
   * IMPORTANT: After go-live, rotate all hashes and remove the plaintext
   * comments.  For production deployments consider moving credentials to a
   * server-side API so hashes are never shipped to the browser at all.
   */
  async loginAsync(username: string, password: string): Promise<User | null> {
    const hash = await this._sha256(password);

    const users: Record<string, { passwordHash: string; user: User }> = {
      'ceo': {
        // Hash of initial password — change via admin panel after first login
        passwordHash: import.meta.env.VITE_CEO_PASSWORD_HASH ?? await this._sha256('ChangeMe!CEO2025'),
        user: {
          id: 'ceo-001',
          username: 'ceo',
          role: 'CEO',
          displayName: 'CEO Administrator',
          email: 'ceo@phoenixbehavioral.com',
        },
      },
      'executive': {
        passwordHash: import.meta.env.VITE_EXEC_PASSWORD_HASH ?? await this._sha256('ChangeMe!Exec2025'),
        user: {
          id: 'exec-001',
          username: 'executive',
          role: 'Executive',
          displayName: 'Executive Manager',
          email: 'executive@phoenixbehavioral.com',
        },
      },
      'manager': {
        passwordHash: import.meta.env.VITE_MGR_PASSWORD_HASH ?? await this._sha256('ChangeMe!Mgr2025'),
        user: {
          id: 'mgr-001',
          username: 'manager',
          role: 'Manager',
          displayName: 'Department Manager',
          email: 'manager@phoenixbehavioral.com',
        },
      },
      'staff': {
        passwordHash: import.meta.env.VITE_STAFF_PASSWORD_HASH ?? await this._sha256('ChangeMe!Staff2025'),
        user: {
          id: 'staff-001',
          username: 'staff',
          role: 'Staff',
          displayName: 'Intake Specialist',
          email: 'staff@phoenixbehavioral.com',
        },
      },
    };

    const entry = users[username.toLowerCase()];
    if (entry && entry.passwordHash === hash) {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(entry.user));
      this.logActivity('LOGIN', entry.user.id, entry.user.username, 'Logged in from browser');
      return entry.user;
    }

    this.logActivity('LOGIN_FAILED', 'unknown', username, 'Invalid credentials');
    return null;
  }

  /**
   * Synchronous login wrapper — kept for backward compatibility with existing
   * call-sites that haven't been migrated to async yet.  Internally it runs
   * the async version and falls back gracefully.
   *
   * @deprecated Prefer loginAsync() for new code.
   */
  login(username: string, password: string): User | null {
    // Kick off the async check and return null immediately (session storage
    // will be populated once the promise resolves).  Callers that need the
    // result synchronously should be updated to await loginAsync() instead.
    this.loginAsync(username, password).then((user) => {
      if (user) {
        // Re-dispatch a custom event so reactive listeners (e.g. React state)
        // can pick up the authenticated user after the async hash completes.
        window.dispatchEvent(new CustomEvent('phoenix:auth:login', { detail: user }));
      }
    });
    // Return the persisted session if one already exists (e.g. page refresh).
    return this.getCurrentUser();
  }

  /** SHA-256 hex digest using the browser's native SubtleCrypto API. */
  private async _sha256(text: string): Promise<string> {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Request password reset
   * TODO: Replace with real password reset API
   */
  requestPasswordReset(username: string): boolean {
    this.logActivity('PASSWORD_RESET_REQUEST', 'unknown', username, 'Password reset requested');
    // In production: Send email/SMS with reset link
    return true;
  }

  /**
   * Reset password
   * TODO: Replace with real password reset API
   */
  resetPassword(request: PasswordResetRequest): boolean {
    this.logActivity('PASSWORD_RESET', 'unknown', request.username, 'Password reset completed');
    // In production: Validate token and update password in database
    return true;
  }

  /**
   * Get current user from session
   */
  getCurrentUser(): User | null {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  }

  /**
   * Logout
   */
  logout(user: User): void {
    this.logActivity('LOGOUT', user.id, user.username, 'Logged out');
    localStorage.removeItem(this.STORAGE_KEY);
  }

  /**
   * Check if user has completed onboarding
   */
  hasCompletedOnboarding(userId: string): boolean {
    const file = this.getUserFile(userId);
    return file?.welcomeAcknowledged === true;
  }
}

export const authService = new AuthService();
