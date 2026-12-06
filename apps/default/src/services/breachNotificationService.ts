import axios from 'axios';
import { SlaRecord } from '@/hooks/useSlaMonitor';
import { AppSettings } from '@/types/settings';

// ── Types ─────────────────────────────────────────────────────────────────────

export type NotificationLevel = 'breach' | 'critical' | 'warning';

export interface BreachNotificationPayload {
  record: SlaRecord;
  level: NotificationLevel;
  detectedAt: Date;
  senderName: string;
}

export interface NotificationResult {
  nodeId: string;
  channel: 'analytics_log' | 'slack' | 'teams' | 'sms';
  success: boolean;
  error?: string;
}

// ── Email body builder ────────────────────────────────────────────────────────

function buildAlertBody(p: BreachNotificationPayload): string {
  const { record, level, detectedAt } = p;
  const hoursLabel = record.hoursRemaining <= 0
    ? `${Math.abs(record.hoursRemaining).toFixed(1)}h overdue`
    : `${record.hoursRemaining.toFixed(1)}h remaining`;

  const urgencyWord = level === 'breach' ? '🚨 SLA BREACHED' : level === 'critical' ? '⚠️ CRITICAL SLA' : '⚡ SLA Warning';

  return [
    `${urgencyWord}`,
    ``,
    `Patient: ${record.patientName}`,
    `Payer: ${record.payer || 'Unknown'}`,
    `Document Type: ${record.documentType.replace(/_/g, ' ')}`,
    `Status: ${record.status || 'Pending'}`,
    ``,
    `SLA Status: ${level.toUpperCase()} — ${hoursLabel}`,
    record.slaDeadline ? `Deadline: ${record.slaDeadline.toLocaleString()}` : '',
    record.matchedRule ? `SLA Rule: ${record.matchedRule.slaHours}h window` : '',
    record.matchedRule?.requiresDualReview ? `⚠️ Dual review required` : '',
    ``,
    `Detected at: ${detectedAt.toLocaleString()}`,
    ``,
    `Please log in to the Phoenix Medical Records system to take action immediately.`,
  ].filter(Boolean).join('\n');
}

// ── Slack notification ────────────────────────────────────────────────────────

async function sendSlackNotification(
  webhookUrl: string,
  payload: BreachNotificationPayload
): Promise<void> {
  const { record, level } = payload;
  const color = level === 'breach' ? '#ef4444' : level === 'critical' ? '#f97316' : '#f59e0b';
  const emoji = level === 'breach' ? ':rotating_light:' : level === 'critical' ? ':warning:' : ':bell:';
  const hoursLabel = record.hoursRemaining <= 0
    ? `*${Math.abs(record.hoursRemaining).toFixed(1)}h overdue*`
    : `${record.hoursRemaining.toFixed(1)}h remaining`;

  await axios.post(webhookUrl, {
    attachments: [{
      color,
      pretext: `${emoji} *Phoenix Med Records — SLA ${level.charAt(0).toUpperCase() + level.slice(1)} Alert*`,
      fields: [
        { title: 'Patient',       value: record.patientName,                       short: true },
        { title: 'Payer',         value: record.payer || 'Unknown',                short: true },
        { title: 'Document Type', value: record.documentType.replace(/_/g, ' '),   short: true },
        { title: 'Time Status',   value: hoursLabel,                               short: true },
        ...(record.slaDeadline ? [{ title: 'Deadline', value: record.slaDeadline.toLocaleString(), short: false }] : []),
        ...(record.matchedRule?.requiresDualReview ? [{ title: 'Note', value: '⚠️ Dual review required', short: false }] : []),
      ],
      footer: 'Phoenix SLA Monitor',
      ts: Math.floor(Date.now() / 1000),
    }],
  }, { timeout: 8000 });
}

// ── Teams notification ────────────────────────────────────────────────────────

async function sendTeamsNotification(
  webhookUrl: string,
  payload: BreachNotificationPayload
): Promise<void> {
  const { record, level } = payload;
  const themeColor = level === 'breach' ? 'FF0000' : level === 'critical' ? 'FF6600' : 'FFC000';
  const title = level === 'breach' ? '🚨 SLA Breached' : level === 'critical' ? '⚠️ Critical SLA' : '⚡ SLA Warning';
  const hoursLabel = record.hoursRemaining <= 0
    ? `${Math.abs(record.hoursRemaining).toFixed(1)}h overdue`
    : `${record.hoursRemaining.toFixed(1)}h remaining`;

  await axios.post(webhookUrl, {
    '@type': 'MessageCard',
    '@context': 'http://schema.org/extensions',
    themeColor,
    summary: `SLA ${level} alert for ${record.patientName}`,
    sections: [{
      activityTitle: `${title} — ${record.patientName}`,
      activitySubtitle: `Phoenix Medical Records SLA Monitor`,
      facts: [
        { name: 'Payer',         value: record.payer || 'Unknown' },
        { name: 'Document Type', value: record.documentType.replace(/_/g, ' ') },
        { name: 'Time Status',   value: hoursLabel },
        ...(record.slaDeadline ? [{ name: 'Deadline', value: record.slaDeadline.toLocaleString() }] : []),
        ...(record.matchedRule ? [{ name: 'SLA Rule', value: `${record.matchedRule.slaHours}h window` }] : []),
      ],
    }],
  }, { timeout: 8000 });
}

// ── Analytics log entry ───────────────────────────────────────────────────────

async function logToAnalytics(payload: BreachNotificationPayload): Promise<string> {
  const { record, level, detectedAt } = payload;
  const label = level === 'breach' ? 'SLA Breach' : level === 'critical' ? 'SLA Critical' : 'SLA Warning';

  const { data } = await axios.post('/api/taskade/projects/BAweoikS7a1pRZYk/nodes', {
    '/text': `[SLA Alert] ${label} — ${record.patientName}`,
    '/attributes/@met01': `${label}: ${record.patientName}`,
    '/attributes/@met02': Math.abs(record.hoursRemaining),
    '/attributes/@met03': 'opt-escalation',
    '/attributes/@met04': detectedAt.toISOString(),
    '/attributes/@met05': 'opt-escalation',
    '/attributes/@met06': record.payer || 'Unknown',
    '/attributes/@met07': record.documentType,
    '/attributes/@met08': record.recordId,
    '/attributes/note': buildAlertBody(payload),
  });

  return data?.payload?.node?.id ?? '';
}

// ── Main dispatch function ────────────────────────────────────────────────────

export async function dispatchBreachNotification(
  payload: BreachNotificationPayload,
  settings: AppSettings
): Promise<NotificationResult[]> {
  const results: NotificationResult[] = [];
  const { level } = payload;

  // Guard: check user's trigger settings
  const emailEnabled  = settings.emailNotifications.enabled;
  const shouldNotify  =
    (level === 'breach'   && settings.emailNotifications.sendOnBreach)   ||
    (level === 'critical' && settings.emailNotifications.sendOnCritical) ||
    (level === 'warning');

  if (!shouldNotify) return results;

  // 1. Always log to analytics project (audit trail)
  try {
    const nodeId = await logToAnalytics(payload);
    results.push({ nodeId, channel: 'analytics_log', success: true });
  } catch (err: any) {
    results.push({ nodeId: '', channel: 'analytics_log', success: false, error: err?.message });
  }

  // 2. Slack
  const { slack, slackWebhookUrl } = settings.notificationChannels;
  if (slack && slackWebhookUrl) {
    try {
      await sendSlackNotification(slackWebhookUrl, payload);
      results.push({ nodeId: '', channel: 'slack', success: true });
    } catch (err: any) {
      results.push({ nodeId: '', channel: 'slack', success: false, error: err?.message });
    }
  }

  // 3. Microsoft Teams
  const { msTeams, msTeamsWebhookUrl } = settings.notificationChannels;
  if (msTeams && msTeamsWebhookUrl) {
    try {
      await sendTeamsNotification(msTeamsWebhookUrl, payload);
      results.push({ nodeId: '', channel: 'teams', success: true });
    } catch (err: any) {
      results.push({ nodeId: '', channel: 'teams', success: false, error: err?.message });
    }
  }

  return results;
}
