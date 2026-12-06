export type UserRole = 'CEO' | 'Executive' | 'Manager' | 'Staff';

export interface User {
  id: string;
  username: string;
  role: UserRole;
  displayName: string;
  email?: string;
}

// ── Permission keys ────────────────────────────────────────────────────────────

export type Permission =
  // Navigation / views
  | 'view:dashboard'
  | 'view:assistant'
  | 'view:routingRules'
  | 'view:smartRouting'
  | 'view:documents'
  | 'view:workflows'
  | 'view:export'
  | 'view:settings'
  // PHI tab
  | 'view:records'
  | 'view:insurancePortals'
  | 'view:analytics'
  | 'view:team'
  // Actions
  | 'action:editRoutingRules'
  | 'action:manageUsers'
  | 'action:viewActivityLog'
  | 'action:exportData'
  | 'action:editSettings'
  | 'action:accessPhi'
  | 'action:triggerAutomations';

// ── Role → permissions matrix ─────────────────────────────────────────────────

export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  CEO: [
    'view:dashboard',
    'view:assistant',
    'view:routingRules',
    'view:smartRouting',
    'view:documents',
    'view:workflows',
    'view:export',
    'view:settings',
    'view:records',
    'view:insurancePortals',
    'view:analytics',
    'view:team',
    'action:editRoutingRules',
    'action:manageUsers',
    'action:viewActivityLog',
    'action:exportData',
    'action:editSettings',
    'action:accessPhi',
    'action:triggerAutomations',
  ],
  Executive: [
    'view:dashboard',
    'view:assistant',
    'view:routingRules',
    'view:documents',
    'view:workflows',
    'view:export',
    'view:settings',
    'view:records',
    'view:insurancePortals',
    'view:analytics',
    'view:team',
    'action:viewActivityLog',
    'action:exportData',
    'action:accessPhi',
    'action:triggerAutomations',
  ],
  Manager: [
    'view:dashboard',
    'view:assistant',
    'view:documents',
    'view:workflows',
    'view:export',
    'view:records',
    'view:analytics',
    'view:team',
    'action:exportData',
    'action:accessPhi',
    'action:triggerAutomations',
  ],
  Staff: [
    'view:dashboard',
    'view:assistant',
    'view:documents',
    'view:records',
    'action:accessPhi',
  ],
};

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

/**
 * Check if a role has ALL of the given permissions
 */
export function hasAllPermissions(role: UserRole, permissions: Permission[]): boolean {
  return permissions.every(p => hasPermission(role, p));
}

/**
 * Check if a role has ANY of the given permissions
 */
export function hasAnyPermission(role: UserRole, permissions: Permission[]): boolean {
  return permissions.some(p => hasPermission(role, p));
}

// ── Role metadata ─────────────────────────────────────────────────────────────

export const ROLE_METADATA: Record<UserRole, {
  label: string;
  description: string;
  color: string;
  badgeClass: string;
}> = {
  CEO: {
    label: 'CEO / Admin',
    description: 'Full system access — all views, settings, routing rules, and user management.',
    color: '#f59e0b',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  },
  Executive: {
    label: 'Executive',
    description: 'Read access to all data and analytics. Can export and view routing rules.',
    color: '#8b5cf6',
    badgeClass: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  },
  Manager: {
    label: 'Manager',
    description: 'Team and records oversight. Can export data and trigger automations.',
    color: '#3b82f6',
    badgeClass: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  },
  Staff: {
    label: 'Staff',
    description: 'Day-to-day intake work. Access to dashboard, documents, and records.',
    color: '#10b981',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  },
};

export const DEMO_USERS: Record<string, User> = {
  'ceo': {
    id: 'ceo-001',
    username: 'ceo',
    role: 'CEO',
    displayName: 'CEO Administrator',
    email: 'ceo@phoenixbehavioral.com',
  },
  'executive': {
    id: 'exec-001',
    username: 'executive',
    role: 'Executive',
    displayName: 'Executive Manager',
    email: 'executive@phoenixbehavioral.com',
  },
  'manager': {
    id: 'mgr-001',
    username: 'manager',
    role: 'Manager',
    displayName: 'Department Manager',
    email: 'manager@phoenixbehavioral.com',
  },
  'staff': {
    id: 'staff-001',
    username: 'staff',
    role: 'Staff',
    displayName: 'Intake Specialist',
    email: 'staff@phoenixbehavioral.com',
  },
};
