// ── App Settings types ────────────────────────────────────────────────────────

export interface SlaThresholds {
  // Hours before deadline to trigger a "warning" alert
  warningHours: number;
  // Hours before deadline to trigger a "critical" alert
  criticalHours: number;
  // Whether to show the header alert strip
  showHeaderStrip: boolean;
  // Whether to play an audible alert sound for breaches
  audioAlerts: boolean;
  // Poll interval in seconds (min 30, max 3600)
  pollIntervalSeconds: number;
}

export interface EmailNotificationPreferences {
  enabled: boolean;
  // Address to send SLA breach alerts to
  breachRecipient: string;
  // Address for critical SLA warnings
  criticalRecipient: string;
  // Address for weekly SLA summary reports
  summaryRecipient: string;
  // Send breach alerts immediately
  sendOnBreach: boolean;
  // Send critical alerts
  sendOnCritical: boolean;
  // Send daily digest
  sendDailyDigest: boolean;
  // Time of day for digest (HH:MM 24h)
  digestTime: string;
  // CC the department head on urgent submissions
  ccDepartmentHead: boolean;
  // Sender name shown in alert emails
  senderName: string;
}

export interface PortalCredential {
  id: string;
  name: string;         // Human-readable label (e.g. "Availity Production")
  type: 'availity' | 'payer_portal' | 'clearinghouse' | 'fax' | 'custom';
  // Masked display value — never store raw in state after first save
  endpoint: string;     // API base URL or portal URL
  clientId: string;     // Username / client ID (visible)
  // Secret is write-only — displayed as *** after save
  clientSecretMasked: string;
  organizationId: string;
  environment: 'production' | 'sandbox' | 'test';
  isActive: boolean;
  lastVerified: string | null;  // ISO date or null
  notes: string;
}

export interface NotificationChannels {
  email: boolean;
  slack: boolean;
  slackWebhookUrl: string;
  msTeams: boolean;
  msTeamsWebhookUrl: string;
  sms: boolean;
  smsRecipient: string;
}

export type FontSize = 'sm' | 'md' | 'lg' | 'xl';

export interface AppSettings {
  slaThresholds: SlaThresholds;
  emailNotifications: EmailNotificationPreferences;
  portalCredentials: PortalCredential[];
  notificationChannels: NotificationChannels;
  // Display
  fontSize: FontSize;
  // Metadata
  lastSaved: string | null;
  version: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  slaThresholds: {
    warningHours: 12,
    criticalHours: 4,
    showHeaderStrip: true,
    audioAlerts: false,
    pollIntervalSeconds: 60,
  },
  emailNotifications: {
    enabled: true,
    breachRecipient: '',
    criticalRecipient: '',
    summaryRecipient: '',
    sendOnBreach: true,
    sendOnCritical: true,
    sendDailyDigest: false,
    digestTime: '08:00',
    ccDepartmentHead: true,
    senderName: 'Phoenix Med Records System',
  },
  portalCredentials: [
    {
      id: 'cred_availity_prod',
      name: 'Availity Production',
      type: 'availity',
      endpoint: 'https://api.availity.com',
      clientId: '',
      clientSecretMasked: '',
      organizationId: '',
      environment: 'production',
      isActive: true,
      lastVerified: null,
      notes: 'Primary clearinghouse connection for electronic claim attachments.',
    },
    {
      id: 'cred_availity_sandbox',
      name: 'Availity Sandbox',
      type: 'availity',
      endpoint: 'https://api.availity.com',
      clientId: '',
      clientSecretMasked: '',
      organizationId: '',
      environment: 'sandbox',
      isActive: false,
      lastVerified: null,
      notes: 'Use for testing integrations before pushing to production.',
    },
  ],
  notificationChannels: {
    email: true,
    slack: false,
    slackWebhookUrl: '',
    msTeams: false,
    msTeamsWebhookUrl: '',
    sms: false,
    smsRecipient: '',
  },
  fontSize: 'md',
  lastSaved: null,
  version: 1,
};
