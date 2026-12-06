import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings, Save, RefreshCw, Clock, Mail, Key, Bell,
  CheckCircle2, AlertCircle, AlertTriangle, Loader2,
  Plus, Trash2, Eye, EyeOff, Zap, Shield, MessageSquare,
  RotateCcw, ChevronRight, ExternalLink, Wifi, WifiOff,
  Volume2, VolumeX, Globe, Slack, Type,
} from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { PortalCredential, FontSize } from '@/types/settings';
import { cn } from '@/lib/utils';
import { PermissionDiagnostics } from './PermissionDiagnostics';
import type { User } from '@/types/user';
import type { PermissionsAPI } from '@/hooks/usePermissions';

// ── Section nav ───────────────────────────────────────────────────────────────

type Section = 'sla' | 'notifications' | 'credentials' | 'channels' | 'display' | 'permissions';

const SECTIONS: { id: Section; label: string; icon: React.ElementType; description: string }[] = [
  { id: 'display',       label: 'Display',              icon: Type,           description: 'Text size & visual preferences' },
  { id: 'sla',           label: 'SLA Thresholds',       icon: Clock,          description: 'Alert timing & monitor intervals' },
  { id: 'notifications', label: 'Email Notifications',  icon: Mail,           description: 'Breach alerts & digest emails' },
  { id: 'channels',      label: 'Alert Channels',       icon: Bell,           description: 'Slack, Teams, SMS routing' },
  { id: 'credentials',   label: 'Portal Credentials',   icon: Key,            description: 'Availity & payer portal access' },
  { id: 'permissions',   label: 'Permission Diagnostics', icon: Shield,       description: 'Check role access during testing' },
];

// ── Shared UI atoms ───────────────────────────────────────────────────────────

function FieldRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[1fr_auto] md:grid-cols-[280px_1fr] gap-4 items-start py-4 border-b border-white/5 last:border-0">
      <div>
        <p className="text-sm font-medium text-white">{label}</p>
        {hint && <p className="text-xs text-white/40 mt-0.5 leading-relaxed">{hint}</p>}
      </div>
      <div className="flex items-center">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={cn(
        'relative w-10 h-5.5 rounded-full transition-colors duration-200 flex-shrink-0',
        'focus:outline-none focus:ring-2 focus:ring-rose-500/50',
        checked ? 'bg-gradient-to-r from-rose-500 to-pink-500' : 'bg-white/10'
      )}
      style={{ height: '22px', width: '40px' }}
      role="switch"
      aria-checked={checked}
    >
      <span className={cn(
        'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-md transition-transform duration-200',
        checked ? 'translate-x-5' : 'translate-x-0.5'
      )} />
    </button>
  );
}

function NumberInput({
  value, onChange, min, max, suffix,
}: { value: number; onChange: (v: number) => void; min?: number; max?: number; suffix?: string }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={e => onChange(Number(e.target.value))}
        className="w-24 px-3 py-1.5 bg-black/30 border border-white/10 rounded-lg text-white text-sm text-right focus:border-rose-500 focus:outline-none transition-colors"
      />
      {suffix && <span className="text-xs text-white/40">{suffix}</span>}
    </div>
  );
}

function TextInput({
  value, onChange, placeholder, type = 'text', monospace = false,
}: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string; monospace?: boolean }) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        'w-full px-3 py-1.5 bg-black/30 border border-white/10 rounded-lg text-white text-sm',
        'placeholder-white/25 focus:border-rose-500 focus:outline-none transition-colors',
        monospace && 'font-mono text-xs'
      )}
    />
  );
}

// ── SLA Thresholds section ────────────────────────────────────────────────────

// ── Font size options ─────────────────────────────────────────────────────────

const FONT_SIZE_OPTIONS: { id: FontSize; label: string; description: string; preview: string }[] = [
  { id: 'sm', label: 'Small',   description: 'Compact — fits more on screen',   preview: 'text-xs'  },
  { id: 'md', label: 'Medium',  description: 'Default — balanced readability',   preview: 'text-sm'  },
  { id: 'lg', label: 'Large',   description: 'Comfortable — easier to read',     preview: 'text-base'},
  { id: 'xl', label: 'X-Large', description: 'Accessible — maximum legibility',  preview: 'text-lg'  },
];

function DisplaySection() {
  const { settings, updateSettings } = useSettingsStore();
  const current = settings.fontSize ?? 'md';

  return (
    <div className="py-2">
      <FieldRow
        label="Text Size"
        hint="Scales all text globally. Changes apply immediately — pick the size that feels right for you."
      >
        <div className="w-full" />
      </FieldRow>

      {/* Size picker cards */}
      <div className="grid grid-cols-2 gap-3 mt-2 mb-6">
        {FONT_SIZE_OPTIONS.map(opt => {
          const isActive = current === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => updateSettings({ fontSize: opt.id })}
              className={cn(
                'relative flex flex-col gap-2 p-4 rounded-xl border text-left transition-all',
                isActive
                  ? 'bg-amber-500/15 border-amber-500/50 shadow shadow-amber-500/10'
                  : 'bg-white/[0.03] border-white/8 hover:bg-white/[0.06] hover:border-white/15'
              )}
            >
              {/* Active indicator */}
              {isActive && (
                <span className="absolute top-3 right-3 w-2.5 h-2.5 rounded-full bg-amber-400" />
              )}

              {/* Preview text */}
              <span className={cn('font-semibold text-white leading-none', opt.preview)}>
                Aa
              </span>

              {/* Label */}
              <div>
                <p className={cn('font-semibold', isActive ? 'text-amber-300' : 'text-white/80', 'text-sm')}>
                  {opt.label}
                </p>
                <p className="text-xs text-white/40 mt-0.5 leading-snug">{opt.description}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Live preview block */}
      <div className="rounded-xl border border-white/8 bg-white/[0.03] p-5 space-y-2">
        <p className="text-xs text-white/30 uppercase tracking-widest mb-3">Live Preview</p>
        <p className="text-2xl font-bold text-white">Patient Record #4821</p>
        <p className="text-base text-slate-300">Incoming fax from Cigna — 6 pages, normal priority</p>
        <p className="text-sm text-slate-500">Routed to Tyler Brooks · 3 hours ago · by You</p>
        <div className="flex items-center gap-2 mt-3">
          <span className="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 font-semibold">NORMAL</span>
          <span className="text-xs px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold">6 pages</span>
        </div>
      </div>
    </div>
  );
}

function SlaSection() {
  const { settings, updateSettings } = useSettingsStore();
  const t = settings.slaThresholds;

  return (
    <div className="space-y-0">
      <FieldRow
        label="Warning threshold"
        hint="Show yellow 'Warning' badge this many hours before SLA deadline"
      >
        <NumberInput
          value={t.warningHours}
          onChange={v => updateSettings({ slaThresholds: { warningHours: v } })}
          min={1} max={168} suffix="hours"
        />
      </FieldRow>

      <FieldRow
        label="Critical threshold"
        hint="Show orange 'Critical' badge this many hours before SLA deadline"
      >
        <NumberInput
          value={t.criticalHours}
          onChange={v => updateSettings({ slaThresholds: { criticalHours: v } })}
          min={1} max={48} suffix="hours"
        />
      </FieldRow>

      <FieldRow
        label="Monitor poll interval"
        hint="How often to check intake records for SLA status (minimum 30s)"
      >
        <NumberInput
          value={t.pollIntervalSeconds}
          onChange={v => updateSettings({ slaThresholds: { pollIntervalSeconds: Math.max(30, v) } })}
          min={30} max={3600} suffix="seconds"
        />
      </FieldRow>

      <FieldRow
        label="Show header alert strip"
        hint="Display the SLA breach/critical banner in the application header"
      >
        <Toggle
          checked={t.showHeaderStrip}
          onChange={v => updateSettings({ slaThresholds: { showHeaderStrip: v } })}
        />
      </FieldRow>

      <FieldRow
        label="Audio alerts"
        hint="Play a brief sound when a new SLA breach is detected"
      >
        <div className="flex items-center gap-3">
          <Toggle
            checked={t.audioAlerts}
            onChange={v => updateSettings({ slaThresholds: { audioAlerts: v } })}
          />
          {t.audioAlerts
            ? <Volume2 className="w-4 h-4 text-amber-400" />
            : <VolumeX  className="w-4 h-4 text-white/20" />}
        </div>
      </FieldRow>

      {/* Visual preview */}
      <div className="mt-6 p-4 rounded-xl bg-white/3 border border-white/8">
        <p className="text-xs text-white/50 mb-3 uppercase tracking-wider font-semibold">Threshold preview</p>
        <div className="flex items-center gap-3">
          {[
            { label: 'OK',       color: 'bg-green-500',  hours: t.warningHours + 1 },
            { label: 'Warning',  color: 'bg-amber-500',  hours: t.criticalHours + 1 },
            { label: 'Critical', color: 'bg-orange-500', hours: 1 },
            { label: 'Breached', color: 'bg-red-500',    hours: -1 },
          ].map(s => (
            <div key={s.label} className="flex-1 text-center">
              <div className={cn('w-3 h-3 rounded-full mx-auto mb-1.5', s.color)} />
              <p className="text-xs font-medium text-white/70">{s.label}</p>
              <p className="text-[10px] text-white/35 mt-0.5">
                {s.hours > 0 ? `> ${s.hours - 1}h left` : 'Overdue'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Email Notifications section ───────────────────────────────────────────────

function NotificationsSection() {
  const { settings, updateSettings } = useSettingsStore();
  const e = settings.emailNotifications;

  return (
    <div className="space-y-0">
      <FieldRow label="Enable email notifications" hint="Master switch for all email alerts">
        <Toggle
          checked={e.enabled}
          onChange={v => updateSettings({ emailNotifications: { enabled: v } })}
        />
      </FieldRow>

      <div className={cn('space-y-0 transition-opacity', !e.enabled && 'opacity-40 pointer-events-none')}>
        <FieldRow label="Sender display name" hint="Name shown in the From field of alert emails">
          <TextInput
            value={e.senderName}
            onChange={v => updateSettings({ emailNotifications: { senderName: v } })}
            placeholder="Phoenix Med Records System"
          />
        </FieldRow>

        <div className="pt-4 pb-1">
          <p className="text-xs font-bold text-white/40 uppercase tracking-wider">Alert Recipients</p>
        </div>

        <FieldRow
          label="SLA breach recipient"
          hint="Immediately notified when a record passes its SLA deadline"
        >
          <TextInput
            value={e.breachRecipient}
            onChange={v => updateSettings({ emailNotifications: { breachRecipient: v } })}
            placeholder="compliance@example.com"
            type="email"
          />
        </FieldRow>

        <FieldRow
          label="Critical warning recipient"
          hint="Alerted when a record enters the critical SLA window"
        >
          <TextInput
            value={e.criticalRecipient}
            onChange={v => updateSettings({ emailNotifications: { criticalRecipient: v } })}
            placeholder="records-manager@example.com"
            type="email"
          />
        </FieldRow>

        <FieldRow
          label="Summary / digest recipient"
          hint="Receives the daily SLA status digest email"
        >
          <TextInput
            value={e.summaryRecipient}
            onChange={v => updateSettings({ emailNotifications: { summaryRecipient: v } })}
            placeholder="team@example.com"
            type="email"
          />
        </FieldRow>

        <div className="pt-4 pb-1">
          <p className="text-xs font-bold text-white/40 uppercase tracking-wider">Triggers</p>
        </div>

        <FieldRow label="Send on SLA breach" hint="Instant email when deadline is passed">
          <Toggle
            checked={e.sendOnBreach}
            onChange={v => updateSettings({ emailNotifications: { sendOnBreach: v } })}
          />
        </FieldRow>

        <FieldRow label="Send on critical SLA" hint="Alert as record enters critical window">
          <Toggle
            checked={e.sendOnCritical}
            onChange={v => updateSettings({ emailNotifications: { sendOnCritical: v } })}
          />
        </FieldRow>

        <FieldRow label="Daily digest" hint="Summary of all open SLA statuses each morning">
          <div className="flex items-center gap-4">
            <Toggle
              checked={e.sendDailyDigest}
              onChange={v => updateSettings({ emailNotifications: { sendDailyDigest: v } })}
            />
            {e.sendDailyDigest && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/40">at</span>
                <input
                  type="time"
                  value={e.digestTime}
                  onChange={ev => updateSettings({ emailNotifications: { digestTime: ev.target.value } })}
                  className="px-2 py-1 bg-black/30 border border-white/10 rounded-lg text-white text-sm focus:border-rose-500 focus:outline-none"
                />
              </div>
            )}
          </div>
        </FieldRow>

        <FieldRow label="CC department head" hint="Copy the relevant department head on urgent submission alerts">
          <Toggle
            checked={e.ccDepartmentHead}
            onChange={v => updateSettings({ emailNotifications: { ccDepartmentHead: v } })}
          />
        </FieldRow>
      </div>
    </div>
  );
}

// ── Alert Channels section ────────────────────────────────────────────────────

function ChannelsSection() {
  const { settings, updateSettings } = useSettingsStore();
  const c = settings.notificationChannels;

  return (
    <div className="space-y-0">
      {/* Slack */}
      <div className="pb-4 border-b border-white/5">
        <FieldRow label="Slack alerts" hint="Post SLA breach messages to a Slack channel via webhook">
          <Toggle
            checked={c.slack}
            onChange={v => updateSettings({ notificationChannels: { slack: v } })}
          />
        </FieldRow>
        <AnimatePresence>
          {c.slack && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-2 pl-4 border-l-2 border-rose-500/30 ml-2">
                <FieldRow label="Slack webhook URL" hint="From Slack → Apps → Incoming Webhooks">
                  <TextInput
                    value={c.slackWebhookUrl}
                    onChange={v => updateSettings({ notificationChannels: { slackWebhookUrl: v } })}
                    placeholder="https://hooks.slack.com/services/..."
                    monospace
                  />
                </FieldRow>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Microsoft Teams */}
      <div className="pb-4 border-b border-white/5">
        <FieldRow label="Microsoft Teams alerts" hint="Send adaptive cards to a Teams channel via Power Automate webhook">
          <Toggle
            checked={c.msTeams}
            onChange={v => updateSettings({ notificationChannels: { msTeams: v } })}
          />
        </FieldRow>
        <AnimatePresence>
          {c.msTeams && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-2 pl-4 border-l-2 border-rose-500/30 ml-2">
                <FieldRow label="Teams webhook URL" hint="From Teams → Channel → Connectors → Incoming Webhook">
                  <TextInput
                    value={c.msTeamsWebhookUrl}
                    onChange={v => updateSettings({ notificationChannels: { msTeamsWebhookUrl: v } })}
                    placeholder="https://outlook.office.com/webhook/..."
                    monospace
                  />
                </FieldRow>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* SMS */}
      <div>
        <FieldRow label="SMS alerts" hint="Text message for critical breaches (requires Twilio workflow)">
          <Toggle
            checked={c.sms}
            onChange={v => updateSettings({ notificationChannels: { sms: v } })}
          />
        </FieldRow>
        <AnimatePresence>
          {c.sms && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-2 pl-4 border-l-2 border-rose-500/30 ml-2">
                <FieldRow label="SMS recipient number" hint="E.164 format: +1XXXXXXXXXX">
                  <TextInput
                    value={c.smsRecipient}
                    onChange={v => updateSettings({ notificationChannels: { smsRecipient: v } })}
                    placeholder="+15551234567"
                    type="tel"
                  />
                </FieldRow>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Active channel summary */}
      <div className="mt-6 p-4 rounded-xl bg-white/3 border border-white/8">
        <p className="text-xs text-white/50 mb-3 uppercase tracking-wider font-semibold">Active channels</p>
        <div className="flex flex-wrap gap-2">
          {c.email   && <span className="px-2.5 py-1 rounded-full bg-blue-500/15 border border-blue-500/25 text-blue-400 text-xs flex items-center gap-1.5"><Mail className="w-3 h-3" />Email</span>}
          {c.slack   && <span className="px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-500/25 text-purple-400 text-xs flex items-center gap-1.5"><MessageSquare className="w-3 h-3" />Slack</span>}
          {c.msTeams && <span className="px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/25 text-indigo-400 text-xs flex items-center gap-1.5"><Globe className="w-3 h-3" />Teams</span>}
          {c.sms     && <span className="px-2.5 py-1 rounded-full bg-green-500/15 border border-green-500/25 text-green-400 text-xs flex items-center gap-1.5"><MessageSquare className="w-3 h-3" />SMS</span>}
          {!c.email && !c.slack && !c.msTeams && !c.sms && (
            <span className="text-xs text-white/30 italic">No channels enabled</span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Portal Credentials section ────────────────────────────────────────────────

const CRED_TYPE_LABELS: Record<PortalCredential['type'], string> = {
  availity:     'Availity API',
  payer_portal: 'Payer Portal',
  clearinghouse:'Clearinghouse',
  fax:          'Fax Service',
  custom:       'Custom',
};

const ENV_COLORS: Record<PortalCredential['environment'], string> = {
  production: 'bg-green-500/15 text-green-400 border-green-500/25',
  sandbox:    'bg-amber-500/15 text-amber-400 border-amber-500/25',
  test:       'bg-blue-500/15  text-blue-400  border-blue-500/25',
};

function CredentialCard({
  cred,
  onUpdate,
  onDelete,
  onTest,
}: {
  cred: PortalCredential;
  onUpdate: (patch: Partial<PortalCredential>) => void;
  onDelete: () => void;
  onTest: () => Promise<boolean>;
}) {
  const [expanded, setExpanded]     = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [testing, setTesting]       = useState(false);
  const [testResult, setTestResult] = useState<boolean | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const ok = await onTest();
    setTestResult(ok);
    setTesting(false);
    setTimeout(() => setTestResult(null), 4000);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'backdrop-blur-lg border rounded-xl overflow-hidden transition-colors',
        cred.isActive
          ? 'bg-white/5 border-white/10 hover:border-white/20'
          : 'bg-white/2 border-white/5 opacity-60'
      )}
    >
      {/* Header row */}
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-white font-semibold text-sm">{cred.name}</span>
            <span className={cn('px-2 py-0.5 rounded border text-xs', ENV_COLORS[cred.environment])}>
              {cred.environment}
            </span>
            <span className="text-xs text-white/40 bg-white/5 border border-white/8 px-2 py-0.5 rounded">
              {CRED_TYPE_LABELS[cred.type]}
            </span>
          </div>
          {cred.endpoint && (
            <p className="text-xs text-white/30 font-mono mt-0.5 truncate">{cred.endpoint}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Verified badge */}
          {cred.lastVerified && (
            <span className="flex items-center gap-1 text-xs text-green-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {new Date(cred.lastVerified).toLocaleDateString()}
              </span>
            </span>
          )}

          {/* Test result flash */}
          <AnimatePresence>
            {testResult !== null && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className={cn(
                  'text-xs flex items-center gap-1',
                  testResult ? 'text-green-400' : 'text-red-400'
                )}
              >
                {testResult
                  ? <><CheckCircle2 className="w-3.5 h-3.5" />Reachable</>
                  : <><AlertCircle  className="w-3.5 h-3.5" />Unreachable</>}
              </motion.span>
            )}
          </AnimatePresence>

          {/* Active toggle */}
          <Toggle checked={cred.isActive} onChange={v => onUpdate({ isActive: v })} />

          {/* Test */}
          <button
            onClick={handleTest}
            disabled={testing}
            className="px-2.5 py-1 rounded-lg text-xs text-white/50 hover:text-white border border-white/10 hover:border-white/25 bg-white/3 hover:bg-white/8 transition-all disabled:opacity-50 flex items-center gap-1"
          >
            {testing
              ? <Loader2 className="w-3 h-3 animate-spin" />
              : <Wifi className="w-3 h-3" />}
            Test
          </button>

          {/* Expand */}
          <button
            onClick={() => setExpanded(e => !e)}
            className="p-1.5 rounded-lg text-white/30 hover:text-white hover:bg-white/8 transition-colors"
          >
            <ChevronRight className={cn('w-4 h-4 transition-transform', expanded && 'rotate-90')} />
          </button>
        </div>
      </div>

      {/* Expanded form */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-white/8 bg-black/15"
          >
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Credential name</label>
                  <TextInput
                    value={cred.name}
                    onChange={v => onUpdate({ name: v })}
                    placeholder="My Availity Account"
                  />
                </div>
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Type</label>
                  <select
                    value={cred.type}
                    onChange={e => onUpdate({ type: e.target.value as PortalCredential['type'] })}
                    className="w-full px-3 py-1.5 bg-black/30 border border-white/10 rounded-lg text-white text-sm focus:border-rose-500 focus:outline-none"
                  >
                    {Object.entries(CRED_TYPE_LABELS).map(([v, l]) => (
                      <option key={v} value={v}>{l}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-white/50 mb-1 block">API Endpoint / Portal URL</label>
                <TextInput
                  value={cred.endpoint}
                  onChange={v => onUpdate({ endpoint: v })}
                  placeholder="https://api.availity.com"
                  monospace
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Client ID / Username</label>
                  <TextInput
                    value={cred.clientId}
                    onChange={v => onUpdate({ clientId: v })}
                    placeholder="client_id"
                    monospace
                  />
                </div>
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Client Secret / Password</label>
                  <div className="relative">
                    <input
                      type={showSecret ? 'text' : 'password'}
                      value={cred.clientSecretMasked}
                      onChange={e => onUpdate({ clientSecretMasked: e.target.value })}
                      placeholder="••••••••••••"
                      className="w-full px-3 py-1.5 pr-9 bg-black/30 border border-white/10 rounded-lg text-white text-sm font-mono focus:border-rose-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(s => !s)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
                    >
                      {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Organization ID / NPI</label>
                  <TextInput
                    value={cred.organizationId}
                    onChange={v => onUpdate({ organizationId: v })}
                    placeholder="1234567890"
                    monospace
                  />
                </div>
                <div>
                  <label className="text-xs text-white/50 mb-1 block">Environment</label>
                  <select
                    value={cred.environment}
                    onChange={e => onUpdate({ environment: e.target.value as PortalCredential['environment'] })}
                    className="w-full px-3 py-1.5 bg-black/30 border border-white/10 rounded-lg text-white text-sm focus:border-rose-500 focus:outline-none"
                  >
                    <option value="production">Production</option>
                    <option value="sandbox">Sandbox</option>
                    <option value="test">Test</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs text-white/50 mb-1 block">Notes</label>
                <textarea
                  rows={2}
                  value={cred.notes}
                  onChange={e => onUpdate({ notes: e.target.value })}
                  placeholder="Usage notes, contact, expiry…"
                  className="w-full px-3 py-1.5 bg-black/30 border border-white/10 rounded-lg text-white text-sm placeholder-white/25 focus:border-rose-500 focus:outline-none resize-none"
                />
              </div>

              {/* Delete */}
              <div className="flex justify-end pt-1">
                {confirmDelete ? (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-red-400">Delete this credential?</span>
                    <button
                      onClick={onDelete}
                      className="px-3 py-1 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-xs hover:bg-red-500/30 transition-colors"
                    >
                      Yes, delete
                    </button>
                    <button
                      onClick={() => setConfirmDelete(false)}
                      className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-white/50 text-xs hover:bg-white/10 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove credential
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function CredentialsSection() {
  const { settings, addCredential, updateCredential, deleteCredential, testCredential } = useSettingsStore();
  const creds = settings.portalCredentials;

  const handleAdd = () => {
    addCredential({
      id: `cred_${Date.now()}`,
      name: 'New Credential',
      type: 'availity',
      endpoint: 'https://api.availity.com',
      clientId: '',
      clientSecretMasked: '',
      organizationId: '',
      environment: 'sandbox',
      isActive: false,
      lastVerified: null,
      notes: '',
    });
  };

  return (
    <div className="space-y-4">
      {/* Security notice */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/8 border border-amber-500/20">
        <Shield className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-amber-300 font-semibold text-sm">Credential Security</p>
          <p className="text-amber-400/60 text-xs mt-0.5 leading-relaxed">
            Credentials are stored encrypted in your Taskade workspace. Client secrets are masked after save.
            For production, prefer OAuth2 flows over static secrets. Never share these values externally.
          </p>
        </div>
      </div>

      {/* Credential cards */}
      <AnimatePresence mode="popLayout">
        {creds.map(cred => (
          <CredentialCard
            key={cred.id}
            cred={cred}
            onUpdate={patch => updateCredential(cred.id, patch)}
            onDelete={() => deleteCredential(cred.id)}
            onTest={() => testCredential(cred.id)}
          />
        ))}
      </AnimatePresence>

      {creds.length === 0 && (
        <div className="p-10 text-center text-white/30 text-sm bg-white/2 border border-white/8 rounded-xl">
          No credentials configured
        </div>
      )}

      <button
        onClick={handleAdd}
        className="w-full py-2.5 rounded-xl border border-dashed border-white/15 text-white/40 hover:text-white hover:border-white/30 hover:bg-white/3 transition-all flex items-center justify-center gap-2 text-sm"
      >
        <Plus className="w-4 h-4" />
        Add credential
      </button>
    </div>
  );
}

// ── Main SettingsPage ─────────────────────────────────────────────────────────

export function SettingsPage({ user, permissions }: { user: User; permissions: PermissionsAPI }) {
  const [activeSection, setActiveSection] = useState<Section>('display');
  const { saveStatus, saveError, isDirty, loadSettings, saveSettings, resetToDefaults, settings } = useSettingsStore();

  useEffect(() => { loadSettings(); }, []);

  const isSaving = saveStatus === 'saving' || saveStatus === 'loading';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1 flex items-center gap-2">
            <Settings className="w-6 h-6 text-white/60" />
            System Settings
          </h2>
          <p className="text-sm text-slate-400">
            SLA monitoring thresholds, notification preferences, and portal credentials
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Save status */}
          <AnimatePresence>
            {saveStatus === 'error' && (
              <motion.span
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 text-xs text-red-400 px-2.5 py-1 rounded-lg bg-red-500/10 border border-red-500/25"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                {saveError ?? 'Save failed'}
              </motion.span>
            )}
            {saveStatus === 'saved' && (
              <motion.span
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-1.5 text-xs text-green-400 px-2.5 py-1 rounded-lg bg-green-500/10 border border-green-500/25"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Saved
              </motion.span>
            )}
            {isDirty && saveStatus === 'idle' && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs text-amber-400/70"
              >
                Unsaved changes
              </motion.span>
            )}
          </AnimatePresence>

          <button
            onClick={resetToDefaults}
            className="px-3 py-1.5 rounded-lg text-sm text-white/40 hover:text-white border border-white/10 hover:border-white/25 hover:bg-white/5 transition-all flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>

          <button
            onClick={saveSettings}
            disabled={isSaving || !isDirty}
            className={cn(
              'px-4 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition-all',
              isDirty && !isSaving
                ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white hover:shadow-lg hover:shadow-rose-500/25'
                : 'bg-white/5 text-white/30 border border-white/10 cursor-not-allowed'
            )}
          >
            {isSaving
              ? <Loader2 className="w-4 h-4 animate-spin" />
              : <Save className="w-4 h-4" />}
            {isSaving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>

      {/* Last saved */}
      {settings.lastSaved && (
        <p className="text-[11px] text-white/30 -mt-3">
          Last saved: {new Date(settings.lastSaved).toLocaleString()}
        </p>
      )}

      {/* Two-column layout: nav + content */}
      <div className="grid grid-cols-[200px_1fr] gap-6">
        {/* Section nav */}
        <nav className="space-y-1">
          {SECTIONS.map(s => {
            const Icon = s.icon;
            const isActive = activeSection === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={cn(
                  'w-full text-left px-3 py-2.5 rounded-xl transition-all group',
                  isActive
                    ? 'bg-gradient-to-r from-rose-500/20 to-pink-500/10 border border-rose-500/30 text-white'
                    : 'text-white/50 hover:text-white hover:bg-white/5 border border-transparent'
                )}
              >
                <div className="flex items-center gap-2">
                  <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-rose-400' : 'text-white/30 group-hover:text-white/60')} />
                  <span className="text-sm font-medium">{s.label}</span>
                </div>
                {!isActive && (
                  <p className="text-[10px] text-white/25 mt-0.5 ml-6 leading-tight">{s.description}</p>
                )}
              </button>
            );
          })}
        </nav>

        {/* Content panel */}
        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          {/* Panel header */}
          <div className="px-6 py-4 border-b border-white/8">
            {(() => {
              const sec = SECTIONS.find(s => s.id === activeSection)!;
              const Icon = sec.icon;
              return (
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-500/20 to-pink-500/10 border border-rose-500/20 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-rose-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-sm">{sec.label}</h3>
                    <p className="text-white/40 text-xs">{sec.description}</p>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Section content */}
          <div className="px-6 py-2">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSection}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.15 }}
              >
                {activeSection === 'display'        && <DisplaySection />}
                {activeSection === 'sla'           && <SlaSection />}
                {activeSection === 'notifications' && <NotificationsSection />}
                {activeSection === 'channels'      && <ChannelsSection />}
                {activeSection === 'credentials'   && <CredentialsSection />}
                {activeSection === 'permissions'   && <PermissionDiagnostics user={user} permissions={permissions} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
