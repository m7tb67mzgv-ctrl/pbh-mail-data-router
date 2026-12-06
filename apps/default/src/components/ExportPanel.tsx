import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  Copy,
  CheckCheck,
  Database,
  Bot,
  Zap,
  ShieldCheck,
  PackageOpen,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Users,
  FileText,
  BarChart3,
  GitBranch,
  Globe,
  Lock,
  Clock,
  Layers,
  RefreshCw,
  Sparkles,
  AlertCircle,
  ShieldAlert,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { generateMigrationPackage, type PhoenixMigrationPackage } from '../lib/PHOENIX-MIGRATION-PACKAGE';

// ── Stat pill ──────────────────────────────────────────────────────────────────

interface StatPillProps {
  icon: React.ElementType;
  label: string;
  value: number | string;
  color: string;
  bg: string;
  border: string;
}

function StatPill({ icon: Icon, label, value, color, bg, border }: StatPillProps) {
  return (
    <div className={cn('rounded-2xl border px-3 py-3 flex flex-col items-center gap-1.5 text-center', bg, border)}>
      <Icon className={cn('w-4 h-4', color)} />
      <span className={cn('text-2xl font-black leading-none tabular-nums', color)}>{value}</span>
      <span className="text-[10px] text-slate-500 leading-tight font-medium">{label}</span>
    </div>
  );
}

// ── Project row ────────────────────────────────────────────────────────────────

interface ProjectRowProps {
  rowKey: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  name: string;
  projectId: string;
  purpose: string;
  recordCount: number;
  recordLabel: string;
  fields: number;
  expanded: boolean;
  onToggle: () => void;
  previewItems: string[];
}

function ProjectRow({
  icon: Icon, iconColor, iconBg, name, projectId, purpose,
  recordCount, recordLabel, fields, expanded, onToggle, previewItems,
}: ProjectRowProps) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-white/[0.03] transition-colors group"
      >
        <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', iconBg)}>
          <Icon className={cn('w-4 h-4', iconColor)} />
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">{name}</p>
          <p className="text-[11px] text-slate-500 truncate">{purpose}</p>
        </div>

        <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
          <span className={cn('text-[11px] font-bold px-2.5 py-1 rounded-full', iconBg, iconColor)}>
            {recordCount} {recordLabel}
          </span>
          {fields > 0 && (
            <span className="text-[11px] text-slate-600 px-2 py-1 rounded-full bg-white/5">
              {fields} fields
            </span>
          )}
        </div>

        <motion.div
          animate={{ rotate: expanded ? 90 : 0 }}
          transition={{ duration: 0.18 }}
          className="flex-shrink-0"
        >
          <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 transition-colors" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-white/6 px-4 py-3 space-y-2.5">
              <div className="flex items-center gap-2 text-[11px]">
                <span className="text-slate-600 font-medium">Project ID</span>
                <code className="text-amber-400 font-mono bg-amber-500/8 px-2 py-0.5 rounded">{projectId}</code>
              </div>
              {previewItems.length > 0 && (
                <div>
                  <p className="text-[11px] text-slate-600 font-semibold uppercase tracking-wider mb-1.5">
                    Sample records
                  </p>
                  <div className="space-y-1">
                    {previewItems.map((item, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <ArrowRight className="w-3 h-3 text-slate-600 mt-0.5 flex-shrink-0" />
                        <span className="text-[11px] text-slate-400 leading-tight">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Agent card ─────────────────────────────────────────────────────────────────

interface AgentCardProps {
  name: string;
  purpose: string;
  visibility: 'public' | 'private';
  publicUrl?: string | null;
  tools: string[];
}

function AgentCard({ name, purpose, visibility, publicUrl, tools }: AgentCardProps) {
  const isPublic = visibility === 'public';
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] px-4 py-3 flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-purple-500/15 border border-purple-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Bot className="w-4 h-4 text-purple-400" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-0.5">
          <p className="text-sm font-semibold text-white">{name}</p>
          <span className={cn(
            'flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border',
            isPublic
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              : 'bg-slate-500/10 text-slate-400 border-slate-500/20',
          )}>
            {isPublic ? <Globe className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
            {isPublic ? 'Public' : 'Private'}
          </span>
        </div>
        <p className="text-[11px] text-slate-500 leading-relaxed">{purpose}</p>
        {isPublic && publicUrl && (
          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[10px] text-amber-400/70 hover:text-amber-400 font-mono mt-1 transition-colors"
          >
            {publicUrl.replace('https://www.taskade.com', 'taskade.com')}
            <ArrowRight className="w-2.5 h-2.5" />
          </a>
        )}
        {tools.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {tools.map(t => (
              <span key={t} className="text-[10px] font-mono text-slate-600 bg-white/5 px-1.5 py-0.5 rounded">
                {t.split('/').pop()}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Flow row ───────────────────────────────────────────────────────────────────

function FlowRow({ name, url, purpose }: { name: string; url: string; purpose: string }) {
  return (
    <div className="flex items-start gap-3 px-4 py-3 rounded-xl border border-white/8 bg-white/[0.02]">
      <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Zap className="w-4 h-4 text-amber-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-white">{name}</p>
        <p className="text-[11px] text-slate-500 mt-0.5">{purpose}</p>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-[10px] text-amber-400/70 hover:text-amber-400 font-mono mt-1 transition-colors"
        >
          {url.replace('https://www.taskade.com', 'taskade.com')}
          <ArrowRight className="w-2.5 h-2.5" />
        </a>
      </div>
    </div>
  );
}

// ── Section wrapper ────────────────────────────────────────────────────────────

interface SectionProps {
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  title: string;
  subtitle: string;
  badge?: string;
  children: React.ReactNode;
  delay?: number;
}

function Section({ icon: Icon, iconColor, iconBg, title, subtitle, badge, children, delay = 0 }: SectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="space-y-3"
    >
      <div className="flex items-center gap-3">
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center', iconBg)}>
          <Icon className={cn('w-4 h-4', iconColor)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-white">{title}</h2>
            {badge && (
              <span className="text-[10px] font-bold text-slate-500 bg-white/5 px-2 py-0.5 rounded-full border border-white/8">
                {badge}
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500">{subtitle}</p>
        </div>
      </div>
      {children}
    </motion.div>
  );
}

// ── Syntax highlighter ─────────────────────────────────────────────────────────

function SyntaxHighlight({ json }: { json: string }) {
  const lines = json.split('\n');
  return (
    <>
      {lines.map((line, i) => {
        const hl = line
          .replace(/("(?:[^"\\]|\\.)*")\s*:/g, '<span class="text-sky-300">$1</span>:')
          .replace(/:\s*("(?:[^"\\]|\\.)*")/g, ': <span class="text-amber-300">$1</span>')
          .replace(/:\s*(true|false)/g, ': <span class="text-rose-400">$1</span>')
          .replace(/:\s*(\d+\.?\d*)/g, ': <span class="text-purple-300">$1</span>');
        return (
          <span key={i} className="block">
            <span className="select-none text-slate-700 mr-3 text-[10px]">{String(i + 1).padStart(3, ' ')}</span>
            <span dangerouslySetInnerHTML={{ __html: hl }} />
            {'\n'}
          </span>
        );
      })}
    </>
  );
}

// ── Static fallback data ───────────────────────────────────────────────────────

const STATIC_AGENTS: AgentCardProps[] = [
  {
    name: 'Intake Flow Software Developer',
    visibility: 'public',
    publicUrl: 'https://www.taskade.com/a/01KEWH7EG8DZ4DPV5PS1E3QRQY',
    purpose: 'Assists with intake workflow development and automation configuration',
    tools: ['create.project', 'task.create'],
  },
  {
    name: 'Medical Records Assistant',
    visibility: 'public',
    publicUrl: 'https://www.taskade.com/a/01KET1TN4TWE9NV5GZCT0KTVXF',
    purpose: 'Guides staff through medical record intake and PHI processing workflows',
    tools: ['tasks.find', 'task.create'],
  },
  {
    name: 'Workspace Assistant',
    visibility: 'private',
    publicUrl: null,
    purpose: 'Comprehensive guide navigating all portal sections with contextual next-action suggestions',
    tools: ['web.search', 'website.extract'],
  },
];

const STATIC_FLOWS = [
  { name: '🔄 Smart Medical Records Routing', url: 'https://www.taskade.com/flows/01KET1RCEKBR0MCE890JW05JPX', purpose: 'Intelligent routing of medical records based on AI content analysis' },
  { name: 'Smart Routing & Email Notifications', url: 'https://www.taskade.com/flows/01KFYAGKE2KQKW1Y11N96D9VVW', purpose: 'Routes documents and sends email alerts to relevant staff' },
  { name: 'Scanner Email → Auto-Process', url: 'https://www.taskade.com/flows/01KGPP44Z7GKC1QH9E02NX0VCE', purpose: 'Ingests scanned documents from email and auto-processes them' },
  { name: 'Scanner → Dropbox/Drive Auto-Ingest', url: 'https://www.taskade.com/flows/01KGPNXYA4J5QQKKK19F5995JC', purpose: 'Auto-ingests scanned files from Dropbox or Google Drive' },
  { name: 'Overdue Escalation & SMS Alerts', url: 'https://www.taskade.com/flows/01KFYAHQD7NE2ZSGVCMXHFTQKQ', purpose: 'Escalates overdue records and sends SMS alerts to supervisors' },
  { name: 'Submission Tracking & Audit Log', url: 'https://www.taskade.com/flows/01KFYAJ158CA7AGWJNV90C4CKC', purpose: 'Tracks all submissions and writes to the HIPAA audit log' },
  { name: 'Auto-Route When Team Member Out', url: 'https://www.taskade.com/flows/01KF7F93YZ196A561TMZSYVKHE', purpose: 'Automatically reroutes tasks when an assigned team member is unavailable' },
];

// ── Main ExportPanel ───────────────────────────────────────────────────────────

export function ExportPanel() {
  const [dlStatus, setDlStatus] = useState<'idle' | 'building' | 'done' | 'error'>('idle');
  const [pkg, setPkg] = useState<PhoenixMigrationPackage | null>(null);
  const [copied, setCopied] = useState(false);
  const [expandedProject, setExpandedProject] = useState<string | null>(null);
  const [showRaw, setShowRaw] = useState(false);

  // ── Generate + download ──────────────────────────────────────────────────────
  const handleGenerate = async () => {
    setDlStatus('building');
    try {
      const result = generateMigrationPackage();
      if (result) {
        setPkg(result);
      }
      setDlStatus('done');
      setTimeout(() => setDlStatus('idle'), 5000);
    } catch (err) {
      console.error(err);
      setDlStatus('error');
      setTimeout(() => setDlStatus('idle'), 3000);
    }
  };

  const handleCopy = async () => {
    if (!pkg) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(pkg, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch { /* no-op */ }
  };

  const toggleProject = (key: string) =>
    setExpandedProject(prev => (prev === key ? null : key));

  const isBuilding = dlStatus === 'building';
  const isDone = dlStatus === 'done';
  const isError = dlStatus === 'error';

  // ── Per-project rows ─────────────────────────────────────────────────────────
  const projectRows = useMemo(() => [
    {
      rowKey: 'intake',
      icon: FileText,
      iconColor: 'text-rose-400',
      iconBg: 'bg-rose-500/10',
      name: '📋 Medical Records Intake',
      projectId: 'ACuwFdiVnTyknrmj',
      purpose: 'Patient record intake, PHI processing, status tracking',
      recordCount: 15,
      recordLabel: 'records',
      fields: 14,
      previewItems: [
        'Sarah Martinez · Critical · Assigned — Blue Cross Blue Shield',
        'Michael Chen · Critical · Assigned — TCOA',
        'Jennifer Taylor · Critical · Routing — Aetna',
        'Robert Anderson · Critical · In Review — UnitedHealthcare',
        'Patricia Wilson · High · Assigned — Cigna',
      ],
    },
    {
      rowKey: 'routing',
      icon: GitBranch,
      iconColor: 'text-amber-400',
      iconBg: 'bg-amber-500/10',
      name: '🔄 Routing Rules & Logic',
      projectId: 'mKGafk4dCPYaqCoD',
      purpose: 'Doc-type auto-routes, payer overrides, escalation logic, hold checklist',
      recordCount: 28,
      recordLabel: 'rules',
      fields: 0,
      previewItems: [
        'claim_denial → billing [auto]',
        'authorization_request → authorization [auto]',
        '[Anthem Blue Cross] claim_denial → appeals [review_then_submit]',
        '[Medicare] audit_request → compliance [review_then_submit]',
        'Hold checklist: SLA clock pauses while status = Hold',
      ],
    },
    {
      rowKey: 'docs',
      icon: Layers,
      iconColor: 'text-blue-400',
      iconBg: 'bg-blue-500/10',
      name: '📁 Document Repository',
      projectId: 'QfxxwB95RwhnnuCT',
      purpose: 'Face sheets, payer requirements, exception letters, SIU support docs',
      recordCount: 11,
      recordLabel: 'docs',
      fields: 4,
      previewItems: [
        'Standard Patient Face Sheet v2.1',
        'Emergency Admission Face Sheet v1.5',
        'Medicare Authorization Requirements 2025',
        'Medical Necessity Exception Template v1.3',
        'SIU Investigation Protocol Guide v3.2',
      ],
    },
    {
      rowKey: 'team',
      icon: Users,
      iconColor: 'text-teal-400',
      iconBg: 'bg-teal-500/10',
      name: '👥 Team Directory',
      projectId: 'BGexVH4WWFzKRHgp',
      purpose: 'Staff roster, roles, specialties, availability, coverage levels',
      recordCount: 1,
      recordLabel: 'member',
      fields: 6,
      previewItems: ['Jason Ackner · CEO/Founder · Executive · Reviewer'],
    },
    {
      rowKey: 'analytics',
      icon: BarChart3,
      iconColor: 'text-emerald-400',
      iconBg: 'bg-emerald-500/10',
      name: '📊 Analytics & Metrics',
      projectId: 'BAweoikS7a1pRZYk',
      purpose: 'Live KPIs — routing time, throughput, response time, accuracy',
      recordCount: 4,
      recordLabel: 'KPIs',
      fields: 5,
      previewItems: [
        'Average Routing Time → 2.5 min (Efficiency)',
        'Records Processed Today → 24 (Workload)',
        'Average Response Time → 4.2 hrs (Response Time)',
        'Routing Accuracy Rate → 96.5% (Efficiency)',
      ],
    },
    {
      rowKey: 'denial',
      icon: ShieldAlert,
      iconColor: 'text-fuchsia-400',
      iconBg: 'bg-fuchsia-500/10',
      name: '🚫 BH Denial & Audit Management',
      projectId: '5xXyWQXNja1XosCw',
      purpose: 'Insurance denial tracking, appeals workflow, HIPAA audit log management',
      recordCount: 12,
      recordLabel: 'records',
      fields: 8,
      previewItems: [
        'Denial #D-2025-0041 · Anthem Blue Cross · Auth Denial · Under Appeal',
        'Denial #D-2025-0039 · Medicare · Medical Necessity · Won — Overturned',
        'Denial #D-2025-0037 · UnitedHealthcare · Coding Error · Resubmitted',
        'Audit Log #A-2025-0012 · PHI Access — Jason Ackner · 2025-04-28 09:14',
        'Audit Log #A-2025-0011 · Record Export — System · 2025-04-27 17:03',
      ],
    },
  ], []);

  const pkgSizeKb = pkg ? (JSON.stringify(pkg).length / 1024).toFixed(0) : null;

  return (
    <div className="space-y-8 max-w-3xl mx-auto pb-10">

      {/* ── Page header ─────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-3"
      >
        <div className="w-10 h-10 rounded-xl bg-orange-500/15 border border-orange-500/25 flex items-center justify-center">
          <PackageOpen className="w-5 h-5 text-orange-400" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">Export Panel</h1>
          <p className="text-sm text-slate-400">Full migration package — all live records, rules, agents &amp; flows</p>
        </div>
      </motion.div>

      {/* ── Record count summary ─────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-4 sm:grid-cols-7 gap-2.5"
      >
        <StatPill icon={FileText}    label="Patient Records"  value={15}   color="text-rose-400"    bg="bg-rose-500/10"    border="border-rose-500/20"    />
        <StatPill icon={GitBranch}   label="Routing Rules"    value={28}   color="text-amber-400"   bg="bg-amber-500/10"   border="border-amber-500/20"   />
        <StatPill icon={Layers}      label="Documents"        value={11}   color="text-blue-400"    bg="bg-blue-500/10"    border="border-blue-500/20"    />
        <StatPill icon={BarChart3}   label="KPIs"             value={4}    color="text-emerald-400" bg="bg-emerald-500/10" border="border-emerald-500/20" />
        <StatPill icon={ShieldAlert} label="Denials/Audits"   value={12}   color="text-fuchsia-400" bg="bg-fuchsia-500/10" border="border-fuchsia-500/20" />
        <StatPill icon={Bot}         label="AI Agents"        value={3}    color="text-purple-400"  bg="bg-purple-500/10"  border="border-purple-500/20"  />
        <StatPill icon={ShieldCheck} label="HIPAA ✓"          value="✓"    color="text-teal-400"    bg="bg-teal-500/10"    border="border-teal-500/20"    />
      </motion.div>

      {/* ── Download CTA card ────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="relative rounded-2xl border border-orange-500/25 bg-gradient-to-br from-orange-500/8 via-amber-500/4 to-transparent overflow-hidden"
      >
        {/* Ambient glow */}
        <div className="absolute -top-12 -right-12 w-56 h-56 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative p-5 sm:p-6 space-y-4">

          {/* Top row: title + actions */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-base font-bold text-white font-mono">phoenix-migration-package.json</p>
              <p className="text-xs text-slate-400 mt-0.5">
                71 total records · 6 projects · 3 agents · 7 flows
                {pkgSizeKb && <span className="ml-2 text-slate-600">· ~{pkgSizeKb} KB</span>}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <AnimatePresence>
                {pkg && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={handleCopy}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all border',
                      copied
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white',
                    )}
                  >
                    {copied ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied!' : 'Copy JSON'}
                  </motion.button>
                )}
              </AnimatePresence>

              <button
                onClick={handleGenerate}
                disabled={isBuilding}
                className={cn(
                  'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all border shadow-lg',
                  isDone
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30 shadow-emerald-500/10'
                    : isError
                    ? 'bg-red-500/20 text-red-400 border-red-500/30'
                    : isBuilding
                    ? 'bg-orange-500/15 text-orange-300 border-orange-500/25 cursor-not-allowed'
                    : 'bg-orange-500/20 text-orange-200 border-orange-500/30 hover:bg-orange-500/30 hover:shadow-orange-500/20 active:scale-[0.98]',
                )}
              >
                {isDone ? <CheckCheck className="w-4 h-4" />
                  : isError ? <AlertCircle className="w-4 h-4" />
                  : isBuilding ? <RefreshCw className="w-4 h-4 animate-spin" />
                  : <Download className="w-4 h-4" />}
                {isDone ? 'Downloaded!'
                  : isError ? 'Error — retry'
                  : isBuilding ? 'Building package…'
                  : pkg ? 'Re-download' : 'Download Migration Package'}
              </button>
            </div>
          </div>

          {/* What's included */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {[
              '15 patient intake records with all custom field values',
              '28 routing rules (8 doc-type + 10 payer-specific overrides)',
              '11 documents — face sheets, payer reqs, exception letters, SIU',
              '3 AI agents with public URLs + tool configs',
              'Full custom field schemas for all 6 projects',
              'Team directory, live KPIs &amp; Phoenix branding config',
            ].map(item => (
              <div key={item} className="flex items-start gap-2">
                <Sparkles className="w-3 h-3 text-orange-400/60 mt-0.5 flex-shrink-0" />
                <span className="text-[11px] text-slate-400" dangerouslySetInnerHTML={{ __html: item }} />
              </div>
            ))}
          </div>

          {/* Success callout */}
          <AnimatePresence>
            {isDone && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 px-4 py-3 flex items-center gap-3"
              >
                <CheckCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-emerald-400">phoenix-migration-package.json downloaded</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Paste into{' '}
                    <code className="text-amber-400 font-mono">UNIVERSAL-IMPORT.ts → IMPORTED_WORKSPACES[]</code>
                    {' '}then run{' '}
                    <code className="text-amber-400 font-mono">importAllWorkspaces()</code>
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* ── Divider ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-white/8" />
        <span className="text-[11px] text-slate-600 font-semibold uppercase tracking-wider">Package Contents Preview</span>
        <div className="flex-1 h-px bg-white/8" />
      </div>

      {/* ── Projects ────────────────────────────────────────────────────────── */}
      <Section
        icon={Database}
        iconColor="text-blue-400"
        iconBg="bg-blue-500/10"
        title="Projects"
        subtitle="6 projects — live records with complete custom field schemas"
        badge="6 projects"
        delay={0.12}
      >
        <div className="space-y-2">
          {projectRows.map(row => (
            <ProjectRow
              key={row.rowKey}
              {...row}
              expanded={expandedProject === row.rowKey}
              onToggle={() => toggleProject(row.rowKey)}
            />
          ))}
        </div>
        <p className="text-[11px] text-slate-600 pl-1 mt-2">
          Click any project row to preview sample records included in the export.
        </p>
      </Section>

      {/* ── AI Agents ───────────────────────────────────────────────────────── */}
      <Section
        icon={Bot}
        iconColor="text-purple-400"
        iconBg="bg-purple-500/10"
        title="AI Agents"
        subtitle="Agent configs, public URLs, tool assignments &amp; visibility"
        badge="3 agents"
        delay={0.16}
      >
        <div className="space-y-2">
          {STATIC_AGENTS.map(a => (
            <AgentCard key={a.name} {...a} />
          ))}
        </div>
      </Section>

      {/* ── Automation flows ─────────────────────────────────────────────────── */}
      <Section
        icon={Zap}
        iconColor="text-amber-400"
        iconBg="bg-amber-500/10"
        title="Automation Flows"
        subtitle="Workflow IDs and Taskade URLs for re-linking after migration"
        badge="7 flows"
        delay={0.2}
      >
        <div className="space-y-2">
          {STATIC_FLOWS.map(f => (
            <FlowRow key={f.name} {...f} />
          ))}
        </div>
      </Section>

      {/* ── HIPAA note ───────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.24 }}
        className="rounded-xl border border-teal-500/20 bg-teal-500/5 px-4 py-3 flex items-start gap-3"
      >
        <ShieldCheck className="w-4 h-4 text-teal-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-xs font-semibold text-teal-400">HIPAA Compliance Preserved</p>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
            The package includes role-based access control config, PHI protection flags, and audit logging metadata.
            Patient names in sample records are demo data only — no raw PHI is transmitted.
          </p>
        </div>
      </motion.div>

      {/* ── Raw JSON toggle (after download) ────────────────────────────────── */}
      <AnimatePresence>
        {pkg && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-2"
          >
            <button
              onClick={() => setShowRaw(v => !v)}
              className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-slate-300 transition-colors"
            >
              <ChevronDown className={cn('w-3.5 h-3.5 transition-transform duration-200', showRaw && 'rotate-180')} />
              {showRaw ? 'Hide' : 'Show'} raw JSON preview
              {pkgSizeKb && (
                <span className="text-[10px] text-slate-600 font-mono">({pkgSizeKb} KB)</span>
              )}
            </button>

            <AnimatePresence initial={false}>
              {showRaw && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="rounded-xl border border-white/8 bg-black/50 overflow-hidden">
                    {/* Toolbar */}
                    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/8 bg-white/[0.02]">
                      <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
                      <div className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/50" />
                      <span className="ml-2 text-[11px] font-mono text-slate-600">phoenix-migration-package.json</span>
                      <div className="flex-1" />
                      <Clock className="w-3 h-3 text-slate-700" />
                      <span className="text-[10px] text-slate-700 font-mono">{new Date().toLocaleTimeString()}</span>
                    </div>
                    {/* Content */}
                    <div className="overflow-auto max-h-80 p-4">
                      <pre className="text-[11px] font-mono text-emerald-300/80 whitespace-pre leading-relaxed">
                        <SyntaxHighlight json={JSON.stringify(pkg, null, 2)} />
                      </pre>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
