import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Zap, CheckCircle2, XCircle, Clock, AlertTriangle,
  RefreshCw, Circle, ChevronDown, ChevronUp, ExternalLink
} from 'lucide-react';
import { cn } from '../lib/utils';

interface Run { status: 'completed' | 'failed'; timestamp: string; }
interface FlowHealth {
  id: string; name: string; enabled: boolean; totalRuns: number;
  recentRuns: Run[]; category: 'routing'|'intake'|'alert'|'digest'|'agent'|'sync'|'audit'|'other';
}

const FLOWS: FlowHealth[] = [
  // ── ACTIVE / OPERATIONAL ──────────────────────────────────────────────────
  { id:'01KFYAHQD7NE2ZSGVCMXHFTQKQ', name:'🚨 Overdue Escalation & SMS Alerts', enabled:true, totalRuns:373, category:'alert',
    recentRuns:[{status:'completed',timestamp:'2026-05-09T05:06:13Z'},{status:'completed',timestamp:'2026-05-09T04:06:18Z'},{status:'completed',timestamp:'2026-05-09T03:05:19Z'},{status:'completed',timestamp:'2026-05-09T02:03:59Z'},{status:'completed',timestamp:'2026-05-09T01:06:18Z'}] },
  { id:'01KET1RCEKBR0MCE890JW05JPX', name:'🔄 Smart Medical Records Routing', enabled:true, totalRuns:26, category:'routing',
    recentRuns:[{status:'completed',timestamp:'2026-04-30T03:52:41Z'},{status:'completed',timestamp:'2026-04-30T03:52:37Z'},{status:'completed',timestamp:'2026-04-30T03:52:32Z'},{status:'completed',timestamp:'2026-04-30T03:52:28Z'},{status:'completed',timestamp:'2026-04-30T03:52:24Z'}] },
  { id:'01KF7F93YZ196A561TMZSYVKHE', name:'🔄 Auto-Route When Team Member Out', enabled:true, totalRuns:21, category:'routing',
    recentRuns:[{status:'completed',timestamp:'2026-04-30T03:55:04Z'},{status:'completed',timestamp:'2026-04-30T03:54:55Z'},{status:'completed',timestamp:'2026-04-30T03:53:07Z'},{status:'completed',timestamp:'2026-04-30T03:53:04Z'},{status:'completed',timestamp:'2026-04-30T03:53:00Z'}] },
  { id:'01KFYAGKE2KQKW1Y11N96D9VVW', name:'Smart Routing & Email Notifications', enabled:true, totalRuns:6, category:'routing',
    recentRuns:[{status:'completed',timestamp:'2026-04-30T03:52:35Z'},{status:'completed',timestamp:'2026-04-30T03:52:32Z'},{status:'completed',timestamp:'2026-04-30T03:52:30Z'},{status:'completed',timestamp:'2026-04-30T03:52:27Z'},{status:'completed',timestamp:'2026-04-30T03:52:24Z'}] },
  { id:'01KQEC293F39A1XH2G2ZTKP0Z1', name:'🧠 BH Denials Specialist Handoff', enabled:true, totalRuns:0, category:'agent', recentRuns:[] },
  { id:'01KGPP44Z7GKC1QH9E02NX0VCE', name:'📧 Scanner Email → Auto-Process', enabled:true, totalRuns:0, category:'intake', recentRuns:[] },
  { id:'01KFYAJ158CA7AGWJNV90C4CKC', name:'Submission Tracking & Audit Log', enabled:true, totalRuns:0, category:'audit', recentRuns:[] },
  // ── RE-ENABLED (was failing, now restored) ────────────────────────────────
  { id:'01KNDZGXGM8233CSM8BBRGMRQW', name:'📋 Daily Normal/Low Intake Digest', enabled:true, totalRuns:5, category:'digest',
    recentRuns:[{status:'failed',timestamp:'2026-04-09T13:12:01Z'},{status:'failed',timestamp:'2026-04-08T13:09:00Z'},{status:'failed',timestamp:'2026-04-07T13:09:43Z'},{status:'failed',timestamp:'2026-04-06T13:13:19Z'},{status:'failed',timestamp:'2026-04-05T13:11:16Z'}] },
  // ── DISABLED / AWAITING CONFIGURATION ────────────────────────────────────
  { id:'01KFYAFHQ1DMJYDHEN7ZDR9KT0', name:'Availity Medical Records Sync', enabled:false, totalRuns:0, category:'sync', recentRuns:[] },
  { id:'01KGPNXYA4J5QQKKK19F5995JC', name:'📁 Scanner → Dropbox Auto-Ingest', enabled:false, totalRuns:0, category:'intake', recentRuns:[] },
  { id:'01KF6AXKB904V2EKSYRAK90ERZ', name:'Agent Tool: Intake Flow Developer', enabled:false, totalRuns:0, category:'agent', recentRuns:[] },
  { id:'01KMC0ED0A9Q5P0XDTB1A0XZM5', name:'Agent Tool: Medical Records Assistant', enabled:false, totalRuns:0, category:'agent', recentRuns:[] },
  { id:'01KMC0XXGDFSZSSPZ03XECY4MT', name:'Agent Tool: Template Builder Agent', enabled:false, totalRuns:0, category:'agent', recentRuns:[] },
  { id:'01KMC1CFQF9C89B6Q94G6X2C45', name:'Medical Records Assistant Automation', enabled:false, totalRuns:0, category:'agent', recentRuns:[] },
  { id:'01KQQ80RMWNGEAP7GVW5BH5V3G', name:'Agent Tool: Workspace Assistant', enabled:false, totalRuns:0, category:'agent', recentRuns:[] },
  { id:'01KQGH42ET58Q6SN6VJABVK4XV', name:'Lab Documentation Trainer Automation', enabled:false, totalRuns:0, category:'other', recentRuns:[] },
  { id:'01KEXM1Z0XA3A8YF8ZBQK8E2ZH', name:'AI-Powered Task Completion Flow', enabled:false, totalRuns:0, category:'other', recentRuns:[] },
  { id:'01KPXR91BE82G8ZY5S43ZRAPFP', name:'AI-Powered Agent Flow', enabled:false, totalRuns:0, category:'agent', recentRuns:[] },
];

function getFlowHealth(flow: FlowHealth): 'healthy'|'warning'|'failing'|'idle'|'disabled' {
  if (!flow.enabled) return 'disabled';
  if (flow.totalRuns === 0) return 'idle';
  const allFailed = flow.recentRuns.length > 0 && flow.recentRuns.every(r => r.status === 'failed');
  if (allFailed) return 'failing';
  const anyFailed = flow.recentRuns.some(r => r.status === 'failed');
  if (anyFailed) return 'warning';
  return 'healthy';
}

const HEALTH_CONFIG = {
  healthy:  { label:'Healthy',  color:'text-emerald-400', bg:'bg-emerald-500/10 border-emerald-500/25', dot:'bg-emerald-400', icon:CheckCircle2 },
  warning:  { label:'Warning',  color:'text-amber-400',   bg:'bg-amber-500/10 border-amber-500/25',   dot:'bg-amber-400',   icon:AlertTriangle },
  failing:  { label:'Failing',  color:'text-red-400',     bg:'bg-red-500/10 border-red-500/25',       dot:'bg-red-400',     icon:XCircle },
  idle:     { label:'Idle',     color:'text-slate-400',   bg:'bg-slate-500/10 border-slate-500/20',   dot:'bg-slate-500',   icon:Clock },
  disabled: { label:'Disabled', color:'text-slate-500',   bg:'bg-slate-800/40 border-slate-700/30',   dot:'bg-slate-600',   icon:Circle },
};

const CATEGORY_LABELS: Record<FlowHealth['category'], string> = {
  routing:'Routing', intake:'Intake', alert:'Alerts', digest:'Digest',
  agent:'Agent Tool', sync:'Sync', audit:'Audit', other:'Other',
};

function formatTs(ts: string) {
  return new Date(ts).toLocaleString('en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
}
function timeSince(ts: string) {
  const diff = Date.now() - new Date(ts).getTime();
  const h = Math.floor(diff / 3600000);
  const d = Math.floor(h / 24);
  if (d > 0) return `${d}d ago`;
  if (h > 0) return `${h}h ago`;
  return 'just now';
}

function RunDots({ runs }: { runs: Run[] }) {
  if (runs.length === 0) return <span className="text-slate-600 text-xs">no runs</span>;
  return (
    <div className="flex items-center gap-1">
      {runs.map((r, i) => (
        <div key={i} title={`${r.status} — ${formatTs(r.timestamp)}`}
          className={cn('w-2.5 h-2.5 rounded-full', r.status==='completed' ? 'bg-emerald-400' : 'bg-red-400')} />
      ))}
    </div>
  );
}


function FlowRow({ flow, index }: { flow: FlowHealth; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const health = getFlowHealth(flow);
  const cfg = HEALTH_CONFIG[health];
  const Icon = cfg.icon;
  const lastRun = flow.recentRuns[0];
  const isHealthy = health === 'healthy';

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className={cn('border rounded-xl overflow-hidden', cfg.bg)}
    >
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.03] transition-colors"
      >
        <div className={cn('w-2 h-2 rounded-full shrink-0', cfg.dot, isHealthy && 'animate-pulse')} />
        <span className={cn('flex-1 text-sm font-medium truncate', flow.enabled ? 'text-white' : 'text-slate-500')}>
          {flow.name}
        </span>
        <span className="hidden sm:inline text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/5 text-slate-500">
          {CATEGORY_LABELS[flow.category]}
        </span>
        <div className="hidden md:flex"><RunDots runs={flow.recentRuns} /></div>
        <span className="text-xs text-slate-500 w-14 text-right shrink-0">
          {flow.totalRuns > 0 ? `${flow.totalRuns} runs` : '—'}
        </span>
        <span className={cn('flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full border w-20 justify-center shrink-0', cfg.color, cfg.bg)}>
          <Icon className="w-3 h-3" />{cfg.label}
        </span>
        {expanded ? <ChevronUp className="w-3.5 h-3.5 text-slate-500 shrink-0" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-1 border-t border-white/5">
          <div className="grid grid-cols-2 gap-4 mb-3">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Flow ID</p>
              <p className="text-xs text-slate-400 font-mono break-all">{flow.id}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-1">Last Run</p>
              <p className="text-xs text-slate-400">
                {lastRun ? `${formatTs(lastRun.timestamp)} (${timeSince(lastRun.timestamp)})` : 'Never'}
              </p>
            </div>
          </div>
          {flow.recentRuns.length > 0 && (
            <>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-2">Recent Runs</p>
              <div className="space-y-1.5">
                {flow.recentRuns.map((r, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className={cn('w-1.5 h-1.5 rounded-full shrink-0', r.status==='completed' ? 'bg-emerald-400' : 'bg-red-400')} />
                    <span className={cn('text-xs', r.status==='completed' ? 'text-emerald-400' : 'text-red-400')}>{r.status}</span>
                    <span className="text-xs text-slate-500">{formatTs(r.timestamp)}</span>
                    <span className="text-xs text-slate-600">({timeSince(r.timestamp)})</span>
                  </div>
                ))}
              </div>
            </>
          )}
          <a href={`https://www.taskade.com/flows/${flow.id}`} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 mt-3 text-xs text-amber-400 hover:text-amber-300 transition-colors">
            <ExternalLink className="w-3 h-3" />Open in Taskade
          </a>
        </div>
      )}
    </motion.div>
  );
}

type FilterMode = 'all'|'enabled'|'disabled'|'failing';

export function AutomationHealthDashboard() {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [lastRefreshed] = useState(new Date());

  const enabled  = FLOWS.filter(f => f.enabled);
  const disabled = FLOWS.filter(f => !f.enabled);
  const failing  = FLOWS.filter(f => getFlowHealth(f) === 'failing');
  const totalRuns = FLOWS.reduce((s, f) => s + f.totalRuns, 0);

  const filtered = FLOWS.filter(f => {
    if (filter === 'enabled')  return f.enabled;
    if (filter === 'disabled') return !f.enabled;
    if (filter === 'failing')  return getFlowHealth(f) === 'failing';
    return true;
  });

  const FILTERS: { id: FilterMode; label: string; count: number }[] = [
    { id:'all',      label:'All',      count:FLOWS.length },
    { id:'enabled',  label:'Active',   count:enabled.length },
    { id:'disabled', label:'Disabled', count:disabled.length },
    { id:'failing',  label:'Failing',  count:failing.length },
  ];

  const KPI_CARDS = [
    { label:'Active Flows',  value:enabled.length,  color:'text-emerald-400', bg:'bg-emerald-500/10 border-emerald-500/20' },
    { label:'Disabled',      value:disabled.length, color:'text-slate-400',   bg:'bg-slate-800/60 border-slate-700/30' },
    { label:'Failing Flows', value:failing.length,  color:'text-red-400',     bg:'bg-red-500/10 border-red-500/20' },
    { label:'Total Runs',    value:totalRuns,        color:'text-amber-400',   bg:'bg-amber-500/10 border-amber-500/20' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />Automation Health
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">Live status across all {FLOWS.length} flows</p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <RefreshCw className="w-3 h-3" />Checked {lastRefreshed.toLocaleTimeString()}
        </div>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {KPI_CARDS.map(k => (
          <div key={k.label} className={cn('rounded-xl border px-4 py-3', k.bg)}>
            <p className="text-[10px] uppercase tracking-wider text-slate-500">{k.label}</p>
            <p className={cn('text-2xl font-bold mt-0.5', k.color)}>{k.value}</p>
          </div>
        ))}
      </div>

      {/* Failing alert */}
      {failing.length > 0 && (
        <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/25">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-red-300 font-semibold text-sm">Action Required</p>
            <p className="text-red-400/80 text-xs mt-0.5">
              {failing.map(f => f.name).join(', ')} — all recent runs failed. Check credentials or trigger config.
            </p>
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900/60 border border-slate-800 w-fit">
        {FILTERS.map(f => (
          <button key={f.id} onClick={() => setFilter(f.id)}
            className={cn('px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
              filter === f.id ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'text-slate-500 hover:text-slate-300')}>
            {f.label}<span className="ml-1.5 opacity-60">{f.count}</span>
          </button>
        ))}
      </div>

      {/* Flow list */}
      <div className="space-y-2">
        {filtered.map((flow, i) => <FlowRow key={flow.id} flow={flow} index={i} />)}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-white/5 text-xs text-slate-500">
        <span className="font-semibold text-slate-400">Legend:</span>
        {Object.entries(HEALTH_CONFIG).map(([k, v]) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className={cn('w-2 h-2 rounded-full', v.dot)} />{v.label}
          </span>
        ))}
        <span className="flex items-center gap-1.5 ml-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />= success
          <span className="w-2.5 h-2.5 rounded-full bg-red-400 ml-2" />= failure
        </span>
      </div>
    </div>
  );
}
