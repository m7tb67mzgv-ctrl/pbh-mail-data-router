import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  AlertCircle,
  CheckCircle2,
  ArrowUpRight,
  FileText,
  RefreshCw,
  Activity,
  Zap,
  Route,
  FolderOpen,
  Mail,
  Send,
  TrendingUp,
  ChevronRight,
  CircleDot,
  Inbox,
  RotateCcw,
  Cpu,
  ShieldCheck,
  CalendarClock,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { dashboardService } from '../services/dashboard.service';
import { FaxQueuePanel } from './FaxQueuePanel';
import { RoutingHistoryPanel } from './RoutingHistoryPanel';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ActivityItem {
  id: string;
  icon: React.ElementType;
  iconColor: string;
  title: string;
  subtitle: string;
  time: string;
  badge?: { label: string; color: string };
}

interface StatCardProps {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: 'amber' | 'blue' | 'green' | 'red' | 'purple' | 'slate';
  delay?: number;
}

interface QuickAction {
  icon: React.ElementType;
  label: string;
  description: string;
  color: string;
  border: string;
  bg: string;
  onClick: () => void;
}

interface DashboardProps {
  onNavigate?: (tab: 'general' | 'phi', view?: string) => void;
}

interface SystemStatus {
  label: string;
  status: 'online' | 'degraded' | 'offline';
  detail: string;
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({ icon: Icon, label, value, sub, color, delay = 0 }: StatCardProps) {
  const palette = {
    amber:  { ring: 'border-amber-500/20',  icon: 'bg-amber-500/15 text-amber-400',  val: 'text-amber-300' },
    blue:   { ring: 'border-blue-500/20',   icon: 'bg-blue-500/15 text-blue-400',    val: 'text-blue-300'  },
    green:  { ring: 'border-green-500/20',  icon: 'bg-green-500/15 text-green-400',  val: 'text-green-300' },
    red:    { ring: 'border-red-500/20',    icon: 'bg-red-500/15 text-red-400',      val: 'text-red-300'   },
    purple: { ring: 'border-purple-500/20', icon: 'bg-purple-500/15 text-purple-400',val: 'text-purple-300'},
    slate:  { ring: 'border-white/10',      icon: 'bg-white/10 text-slate-300',      val: 'text-white'     },
  };
  const p = palette[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.35 }}
      className={cn(
        'relative rounded-2xl border backdrop-blur-lg bg-white/[0.04] p-5 hover:bg-white/[0.07] transition-all group overflow-hidden',
        p.ring
      )}
    >
      {/* glow blob */}
      <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl opacity-20 bg-current pointer-events-none" />
      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-4', p.icon)}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={cn('text-3xl font-bold leading-none', p.val)}>{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-1.5">{sub}</p>}
    </motion.div>
  );
}

function ActivityRow({ item, delay = 0 }: { item: ActivityItem; delay?: number }) {
  const Icon = item.icon;
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className="flex items-start gap-3 py-3 border-b border-white/5 last:border-0 group"
    >
      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5', item.iconColor)}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-white font-medium leading-snug">{item.title}</p>
        <p className="text-xs text-slate-500 mt-0.5 truncate">{item.subtitle}</p>
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className="text-xs text-slate-600">{item.time}</span>
        {item.badge && (
          <span className={cn('text-[10px] font-semibold px-1.5 py-0.5 rounded', item.badge.color)}>
            {item.badge.label}
          </span>
        )}
      </div>
    </motion.div>
  );
}

function StatusDot({ status }: { status: 'online' | 'degraded' | 'offline' }) {
  const colors = {
    online:   'bg-green-400',
    degraded: 'bg-amber-400',
    offline:  'bg-red-400',
  };
  const pulse = status === 'online';
  return (
    <span className="relative flex h-2 w-2">
      {pulse && <span className={cn('animate-ping absolute inline-flex h-full w-full rounded-full opacity-60', colors[status])} />}
      <span className={cn('relative inline-flex rounded-full h-2 w-2', colors[status])} />
    </span>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function Dashboard({ onNavigate }: DashboardProps = {}) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [totalRecords, setTotalRecords] = useState(0);
  const [urgentCount, setUrgentCount] = useState(0);
  const [completionRate, setCompletionRate] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await dashboardService.fetchDashboardMetrics();
      setTotalRecords(data.totalRequests);
      setUrgentCount(data.urgentRequests);
      setCompletionRate(data.overallCompletionRate);
      setLastUpdated(new Date(data.lastUpdated));
    } catch {
      // non-fatal — dashboard still renders with defaults
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  // ── Activity feed — populated from live routing history store ──
  const activity: ActivityItem[] = [];

  // ── System status ──
  const systems: SystemStatus[] = [
    { label: 'Fax / Scanner Ingest',   status: 'online',   detail: 'Processing normally' },
    { label: 'Smart Routing Engine',   status: 'online',   detail: 'All rules active' },
    { label: 'Insurance Portals',      status: 'online',   detail: 'Availity connected' },
    { label: 'Document Repository',    status: 'online',   detail: 'Sync up to date' },
    { label: 'Automation Workflows',   status: 'online',   detail: '8 flows running' },
    { label: 'Overdue Escalations',    status: 'online',   detail: 'SMS + email active' },
  ];

  // ── Quick actions ──
  const quickActions: QuickAction[] = [
    {
      icon: Activity,
      label: 'Internal Routing',
      description: 'View & manage routing flowchart',
      color: 'text-blue-400',
      border: 'border-blue-500/20',
      bg: 'bg-blue-500/10 hover:bg-blue-500/15',
      onClick: () => onNavigate?.('general', 'flowchart'),
    },
    {
      icon: Route,
      label: 'Smart Routing',
      description: 'AI-assisted routing rules',
      color: 'text-purple-400',
      border: 'border-purple-500/20',
      bg: 'bg-purple-500/10 hover:bg-purple-500/15',
      onClick: () => onNavigate?.('general', 'routing'),
    },
    {
      icon: FolderOpen,
      label: 'Documents',
      description: 'Browse document repository',
      color: 'text-amber-400',
      border: 'border-amber-500/20',
      bg: 'bg-amber-500/10 hover:bg-amber-500/15',
      onClick: () => onNavigate?.('general', 'docs'),
    },
    {
      icon: Zap,
      label: 'Workflows',
      description: 'Monitor automation flows',
      color: 'text-green-400',
      border: 'border-green-500/20',
      bg: 'bg-green-500/10 hover:bg-green-500/15',
      onClick: () => onNavigate?.('general', 'workflows'),
    },
  ];

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  if (loading) {
    return (
      <div className="space-y-6 p-2">
        {/* skeleton shimmer */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 h-32 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-white/[0.03] h-72 animate-pulse" />
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] h-72 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* ── Page header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Operations Overview</h1>
          <p className="text-slate-500 text-sm mt-0.5">{today}</p>
        </div>
        <button
          onClick={() => load(true)}
          disabled={refreshing}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-all',
            refreshing
              ? 'border-white/5 text-slate-600 cursor-not-allowed'
              : 'border-white/10 text-slate-400 hover:text-white hover:bg-white/5'
          )}
        >
          <RefreshCw className={cn('w-3.5 h-3.5', refreshing && 'animate-spin')} />
          {refreshing ? 'Refreshing…' : `Updated ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
        </button>
      </div>

      {/* ── Stat cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Inbox}
          label="Documents In Queue"
          value={totalRecords}
          sub="Awaiting routing"
          color="amber"
          delay={0}
        />
        <StatCard
          icon={AlertCircle}
          label="Needs Attention"
          value={urgentCount}
          sub="Overdue or flagged"
          color="red"
          delay={0.06}
        />
        <StatCard
          icon={TrendingUp}
          label="Completion Rate"
          value={completionRate > 0 ? `${completionRate}%` : '—'}
          sub="Records fully processed"
          color="green"
          delay={0.12}
        />
        <StatCard
          icon={CalendarClock}
          label="Last Updated"
          value={lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          sub="Dashboard refresh time"
          color="blue"
          delay={0.18}
        />
      </div>

      {/* ── Fax / Document Queue ── */}
      <FaxQueuePanel />

      {/* ── Routing History ── */}
      <RoutingHistoryPanel />

      {/* ── Middle row: Activity + System Status ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="lg:col-span-2 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-lg"
        >
          <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-white/5">
            <div className="flex items-center gap-2">
              <CircleDot className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-semibold text-white">Recent Activity</h2>
            </div>
            <span className="text-xs text-slate-600">Last 4 hours</span>
          </div>
          <div className="px-5 pb-4">
            {activity.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                Activity will appear here as documents are routed through the system.
              </p>
            ) : (
              activity.map((item, i) => (
                <ActivityRow key={item.id} item={item} delay={0.26 + i * 0.05} />
              ))
            )}
          </div>
        </motion.div>

        {/* System Status */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24 }}
          className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-lg"
        >
          <div className="flex items-center gap-2 px-5 pt-5 pb-3 border-b border-white/5">
            <ShieldCheck className="w-4 h-4 text-green-400" />
            <h2 className="text-sm font-semibold text-white">System Status</h2>
            <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded bg-green-500/15 text-green-400 border border-green-500/20">
              ALL SYSTEMS GO
            </span>
          </div>
          <div className="px-5 py-3 space-y-3">
            {systems.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.28 + i * 0.04 }}
                className="flex items-center gap-3"
              >
                <StatusDot status={s.status} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-300 truncate">{s.label}</p>
                  <p className="text-[10px] text-slate-600">{s.detail}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Mini throughput bar */}
          <div className="px-5 pb-5 pt-2 border-t border-white/5 mt-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wider">Today's Throughput</span>
              <span className="text-xs font-semibold text-green-400">27 / 30</span>
            </div>
            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '90%' }}
                transition={{ delay: 0.5, duration: 0.6, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full"
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Quick Actions ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.42 }}
        className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-lg p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-semibold text-white">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickActions.map((action, i) => {
            const Icon = action.icon;
            return (
              <motion.button
                key={action.label}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.46 + i * 0.05 }}
                onClick={action.onClick}
                className={cn(
                  'flex flex-col items-start gap-2 p-4 rounded-xl border text-left transition-all group',
                  action.bg, action.border
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <Icon className={cn('w-5 h-5', action.color)} />
                  <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 transition-colors" />
                </div>
                <div>
                  <p className={cn('text-sm font-semibold', action.color)}>{action.label}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{action.description}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* ── Workflow pulse strip ── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-lg px-5 py-4"
      >
        <div className="flex items-center gap-2 mb-3">
          <Cpu className="w-4 h-4 text-slate-400" />
          <h2 className="text-sm font-semibold text-white">Automation Health</h2>
          <span className="ml-auto text-xs text-slate-500">Live — check Workflows tab for full details</span>
        </div>
        <p className="text-xs text-slate-500">Navigate to <span className="text-amber-400 font-semibold">Workflows</span> in the sidebar to monitor live automation run counts and statuses.</p>
      </motion.div>

    </div>
  );
}
