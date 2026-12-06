import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History,
  Printer,
  ScanLine,
  Mail,
  Upload,
  Flame,
  AlertTriangle,
  Minus,
  Users,
  User,
  Clock,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Search,
  X,
  Filter,
  ArrowRight,
  FileText,
  BarChart2,
  TrendingUp,
  Zap,
  Target,
  Trophy,
} from 'lucide-react';
import { cn } from '../lib/utils';
import {
  routingHistoryStore,
  RoutingHistoryEntry,
  HistoryPriority,
  HistorySource,
  HistoryDestType,
} from '../stores/routingHistory';

// ─── Display config ───────────────────────────────────────────────────────────

const PRIORITY_CFG: Record<HistoryPriority, { label: string; icon: React.ElementType; pill: string; dot: string }> = {
  urgent: { label: 'URGENT', icon: Flame,         pill: 'bg-red-500/20 text-red-400 border border-red-500/30',       dot: 'bg-red-400'   },
  high:   { label: 'HIGH',   icon: AlertTriangle,  pill: 'bg-amber-500/20 text-amber-400 border border-amber-500/30', dot: 'bg-amber-400' },
  normal: { label: 'NORMAL', icon: Minus,          pill: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',    dot: 'bg-blue-400'  },
  low:    { label: 'LOW',    icon: Minus,          pill: 'bg-slate-500/20 text-slate-400 border border-slate-600/30', dot: 'bg-slate-500' },
};

const SOURCE_CFG: Record<HistorySource, { label: string; icon: React.ElementType; color: string }> = {
  fax:     { label: 'Fax',     icon: Printer,  color: 'text-purple-400' },
  scanner: { label: 'Scanner', icon: ScanLine, color: 'text-blue-400'   },
  email:   { label: 'Email',   icon: Mail,     color: 'text-amber-400'  },
  upload:  { label: 'Upload',  icon: Upload,   color: 'text-green-400'  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function useElapsed(date: Date) {
  const [label, setLabel] = useState('');
  useEffect(() => {
    const tick = () => {
      const sec = Math.floor((Date.now() - date.getTime()) / 1000);
      if (sec < 60)         setLabel(`${sec}s ago`);
      else if (sec < 3600)  setLabel(`${Math.floor(sec / 60)}m ago`);
      else if (sec < 86400) setLabel(`${Math.floor(sec / 3600)}h ago`);
      else                  setLabel(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    };
    tick();
    const t = setInterval(tick, 15_000);
    return () => clearInterval(t);
  }, [date]);
  return label;
}

function isToday(date: Date) {
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth()    === now.getMonth()    &&
    date.getDate()     === now.getDate()
  );
}

/** Build a 24-slot hourly count array for today's entries */
function buildHourlyCounts(entries: RoutingHistoryEntry[]): number[] {
  const counts = Array(24).fill(0);
  entries.forEach(e => {
    if (isToday(e.routedAt)) counts[e.routedAt.getHours()]++;
  });
  return counts;
}

export interface TopDest {
  name: string;
  type: HistoryDestType;
  avatar: string;
  color: string;       // tailwind bg class
  count: number;
  pct: number;         // fraction of today's total (0–1)
  urgentCount: number;
}

/** Return top-N destinations by routing count for today */
function buildTopDestinations(entries: RoutingHistoryEntry[], n = 3): TopDest[] {
  const todayOnly = entries.filter(e => isToday(e.routedAt));
  const total     = todayOnly.length;
  if (total === 0) return [];

  const map = new Map<string, TopDest>();
  todayOnly.forEach(e => {
    const existing = map.get(e.destName);
    if (existing) {
      existing.count++;
      if (e.priority === 'urgent') existing.urgentCount++;
    } else {
      map.set(e.destName, {
        name:        e.destName,
        type:        e.destType,
        avatar:      e.destAvatar,
        color:       e.destColor,
        count:       1,
        pct:         0,
        urgentCount: e.priority === 'urgent' ? 1 : 0,
      });
    }
  });

  return [...map.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, n)
    .map(d => ({ ...d, pct: d.count / total }));
}

// ─── Sparkline chart ─────────────────────────────────────────────────────────

interface SparklineProps {
  counts: number[];        // length 24
  currentHour: number;
}

function HourlySparkline({ counts, currentHour }: SparklineProps) {
  const svgRef              = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; hour: number; count: number } | null>(null);

  const maxVal  = Math.max(...counts, 1);
  const W       = 100;   // viewBox units
  const H       = 36;
  const BAR_W   = (W / 24) * 0.6;
  const GAP     = W / 24;

  // Build bar rects
  const bars = counts.map((c, h) => {
    const barH     = (c / maxVal) * H;
    const x        = h * GAP + (GAP - BAR_W) / 2;
    const y        = H - barH;
    const isPast   = h < currentHour;
    const isCurrent = h === currentHour;
    const isFuture = h > currentHour;
    return { h, c, x, y, barH, isPast, isCurrent, isFuture };
  });

  const peakHour  = counts.indexOf(Math.max(...counts));
  const peakCount = counts[peakHour];
  const totalToday = counts.reduce((a, b) => a + b, 0);

  // Format hour label
  const fmtHour = (h: number) => {
    if (h === 0)  return '12a';
    if (h === 12) return '12p';
    return h < 12 ? `${h}a` : `${h - 12}p`;
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg  = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * W;
    const h    = Math.min(23, Math.max(0, Math.floor(relX / GAP)));
    const bar  = bars[h];
    setTooltip({
      x: (h * GAP + GAP / 2) / W * 100,   // percent
      y: bar.y / H * 100,
      hour: h,
      count: bar.c,
    });
  };

  // Gradient area path (simple line connecting bar tops)
  const areaPoints = bars.map(b => `${b.x + BAR_W / 2},${b.barH > 0 ? b.y : H}`).join(' ');
  const polylinePoints = bars.map(b => `${b.x + BAR_W / 2},${b.barH > 0 ? b.y : H}`).join(' ');

  return (
    <div className="px-5 pt-3 pb-4 border-b border-white/5 bg-white/[0.015]">

      {/* Sub-header row */}
      <div className="flex items-center gap-3 mb-3">
        <div className="flex items-center gap-1.5">
          <BarChart2 className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Volume · Today by Hour</span>
        </div>

        {/* Stats row */}
        <div className="ml-auto flex items-center gap-3">
          {/* Total */}
          <div className="flex items-center gap-1">
            <FileText className="w-3 h-3 text-slate-600" />
            <span className="text-xs text-slate-500">
              <span className="font-semibold text-slate-300">{totalToday}</span> total
            </span>
          </div>

          {/* Peak */}
          {peakCount > 0 && (
            <div className="flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-blue-500" />
              <span className="text-xs text-slate-500">
                Peak <span className="font-semibold text-blue-400">{fmtHour(peakHour)}</span>
                <span className="text-slate-600"> ({peakCount})</span>
              </span>
            </div>
          )}

          {/* Current hour live dot */}
          {counts[currentHour] > 0 && (
            <div className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" />
              <span className="text-xs text-amber-400 font-semibold">{counts[currentHour]} this hour</span>
            </div>
          )}
        </div>
      </div>

      {/* SVG chart */}
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="w-full h-10 cursor-crosshair"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setTooltip(null)}
        >
          <defs>
            {/* Blue gradient for past/current */}
            <linearGradient id="barGradBlue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#3b82f6" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.5" />
            </linearGradient>
            {/* Amber for current hour */}
            <linearGradient id="barGradAmber" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#f59e0b" stopOpacity="1"   />
              <stop offset="100%" stopColor="#b45309" stopOpacity="0.7" />
            </linearGradient>
            {/* Red for peak */}
            <linearGradient id="barGradPeak" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#ef4444" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#991b1b" stopOpacity="0.6"  />
            </linearGradient>
            {/* Area glow under the polyline */}
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"   stopColor="#3b82f6" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0"    />
            </linearGradient>
          </defs>

          {/* Horizontal grid lines */}
          {[0.25, 0.5, 0.75].map(frac => (
            <line
              key={frac}
              x1={0} y1={H * frac} x2={W} y2={H * frac}
              stroke="rgba(255,255,255,0.04)" strokeWidth="0.3"
            />
          ))}

          {/* Area fill under line */}
          <polygon
            points={`0,${H} ${areaPoints} ${W},${H}`}
            fill="url(#areaGrad)"
          />

          {/* Connecting polyline */}
          <polyline
            points={polylinePoints}
            fill="none"
            stroke="rgba(59,130,246,0.25)"
            strokeWidth="0.4"
            strokeLinejoin="round"
          />

          {/* Bars */}
          {bars.map(b => {
            const isEmpty = b.c === 0;
            const isPeak  = b.h === peakHour && b.c > 0 && b.h !== currentHour;
            const fill    = b.isCurrent
              ? 'url(#barGradAmber)'
              : isPeak
              ? 'url(#barGradPeak)'
              : isEmpty
              ? 'rgba(255,255,255,0.04)'
              : b.isFuture
              ? 'rgba(255,255,255,0.04)'
              : 'url(#barGradBlue)';

            const minH = 0.8; // always show a tiny baseline for empty future
            const finalH = isEmpty ? minH : b.barH;
            const finalY = H - finalH;

            return (
              <g key={b.h}>
                <rect
                  x={b.x}
                  y={finalY}
                  width={BAR_W}
                  height={finalH}
                  rx="0.6"
                  fill={fill}
                />
                {/* Hover hit-area (full height, transparent) */}
                <rect
                  x={b.h * GAP}
                  y={0}
                  width={GAP}
                  height={H}
                  fill="transparent"
                />
                {/* Current-hour glow ring */}
                {b.isCurrent && b.c > 0 && (
                  <rect
                    x={b.x - 0.3}
                    y={finalY - 0.3}
                    width={BAR_W + 0.6}
                    height={finalH + 0.3}
                    rx="0.8"
                    fill="none"
                    stroke="rgba(251,191,36,0.5)"
                    strokeWidth="0.5"
                  />
                )}
              </g>
            );
          })}

          {/* Tooltip vertical marker */}
          {tooltip && (
            <line
              x1={tooltip.x / 100 * W}
              y1={0}
              x2={tooltip.x / 100 * W}
              y2={H}
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="0.4"
              strokeDasharray="1.5,1.5"
            />
          )}
        </svg>

        {/* Tooltip bubble */}
        <AnimatePresence>
          {tooltip && (
            <motion.div
              key="tip"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.1 }}
              style={{
                left: `clamp(0px, calc(${tooltip.x}% - 32px), calc(100% - 70px))`,
                bottom: '100%',
              }}
              className="absolute mb-1.5 pointer-events-none z-10"
            >
              <div className="bg-slate-800 border border-white/15 rounded-lg px-2.5 py-1.5 shadow-xl">
                <p className="text-xs font-bold text-white whitespace-nowrap">
                  {fmtHour(tooltip.hour)}
                  {tooltip.hour === currentHour && (
                    <span className="ml-1 text-amber-400 text-xs">NOW</span>
                  )}
                </p>
                <p className="text-xs text-slate-400">
                  <span className="font-semibold text-blue-300">{tooltip.count}</span> routed
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Hour labels: midnight, 6a, noon, 6p, now */}
      <div className="flex justify-between mt-1.5 px-0.5">
        {[0, 6, 12, 18, 23].map(h => (
          <span key={h} className={cn(
            'text-xs',
            h === currentHour ? 'text-amber-400 font-semibold' : 'text-slate-700'
          )}>
            {h === 23 ? '11p' : fmtHour(h)}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Top Destinations Strip ───────────────────────────────────────────────────

const RANK_STYLES = [
  { medal: 'text-amber-400', bar: 'from-amber-500 to-amber-400',   bg: 'bg-amber-500/10',  border: 'border-amber-500/20',  label: '#1' },
  { medal: 'text-slate-400', bar: 'from-blue-500  to-blue-400',    bg: 'bg-blue-500/10',   border: 'border-blue-500/20',   label: '#2' },
  { medal: 'text-orange-600',bar: 'from-purple-500 to-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20', label: '#3' },
];

function TopDestinationsStrip({ dests, total }: { dests: TopDest[]; total: number }) {
  if (dests.length === 0) return null;

  return (
    <div className="px-5 pt-3 pb-4 border-b border-white/5 bg-white/[0.01]">
      {/* Section label */}
      <div className="flex items-center gap-2 mb-3">
        <Target className="w-3.5 h-3.5 text-purple-400" />
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Top Destinations · Today
        </span>
        <span className="ml-auto text-xs text-slate-600">{total} routed total</span>
      </div>

      {/* Destination rows */}
      <div className="space-y-2.5">
        {dests.map((dest, i) => {
          const rank     = RANK_STYLES[i] ?? RANK_STYLES[2];
          const barWidth = `${Math.max(dest.pct * 100, 4)}%`;
          const hasUrgent = dest.urgentCount > 0;

          return (
            <motion.div
              key={dest.name}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07, duration: 0.25 }}
              className={cn(
                'group flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all',
                rank.bg, rank.border
              )}
            >
              {/* Rank badge */}
              <div className={cn('shrink-0 w-5 text-center text-xs font-black', rank.medal)}>
                {i === 0 ? <Trophy className="w-3.5 h-3.5 mx-auto" /> : rank.label}
              </div>

              {/* Avatar */}
              <div className={cn(
                'shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white',
                dest.color
              )}>
                {dest.avatar}
              </div>

              {/* Name + bar */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-semibold text-slate-200 truncate leading-none">
                    {dest.name}
                  </span>
                  <span className={cn(
                    'shrink-0 text-xs px-1.5 py-0.5 rounded border font-semibold',
                    dest.type === 'team'
                      ? 'bg-blue-500/15 text-blue-400 border-blue-500/25'
                      : 'bg-purple-500/15 text-purple-400 border-purple-500/25'
                  )}>
                    {dest.type === 'team' ? 'TEAM' : 'PERSON'}
                  </span>
                  {hasUrgent && (
                    <span className="shrink-0 inline-flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded border bg-red-500/15 text-red-400 border-red-500/25 font-semibold">
                      <Flame className="w-2 h-2" />
                      {dest.urgentCount}
                    </span>
                  )}
                </div>

                {/* Progress bar */}
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: barWidth }}
                    transition={{ delay: 0.1 + i * 0.07, duration: 0.5, ease: 'easeOut' }}
                    className={cn('h-full rounded-full bg-gradient-to-r', rank.bar)}
                  />
                </div>
              </div>

              {/* Count + pct */}
              <div className="shrink-0 text-right">
                <p className="text-sm font-bold text-white leading-none">{dest.count}</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {Math.round(dest.pct * 100)}%
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ─── History Row ──────────────────────────────────────────────────────────────

function HistoryRow({ entry }: { entry: RoutingHistoryEntry }) {
  const elapsed  = useElapsed(entry.routedAt);
  const priority = PRIORITY_CFG[entry.priority];
  const source   = SOURCE_CFG[entry.source];
  const PIcon    = priority.icon;
  const SrcIcon  = source.icon;
  const [showNotes, setShowNotes] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.22 }}
      className="group relative"
    >
      {/* Timeline connector */}
      <div className="absolute left-[27px] top-10 bottom-0 w-px bg-white/5 group-last:hidden" />

      <div className="flex items-start gap-3 px-5 py-3.5 hover:bg-white/[0.02] transition-colors border-b border-white/5 last:border-0">

        {/* Destination avatar (timeline node) */}
        <div className={cn(
          'relative shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold text-white z-10',
          entry.destColor
        )}>
          {entry.destAvatar}
          <span className={cn('absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border border-slate-900', priority.dot)} />
        </div>

        {/* Main content */}
        <div className="flex-1 min-w-0">

          {/* Top: description + priority badge */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-white truncate leading-snug">{entry.description}</span>
            <span className={cn('inline-flex items-center gap-0.5 text-xs font-bold px-1.5 py-0.5 rounded shrink-0', priority.pill)}>
              <PIcon className="w-2.5 h-2.5" />
              {priority.label}
            </span>
          </div>

          {/* Middle: routing arrow */}
          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap text-xs">
            <SrcIcon className={cn('w-3 h-3 shrink-0', source.color)} />
            <span className="text-slate-500 truncate">{entry.sender}</span>
            <ArrowRight className="w-3 h-3 text-slate-700 shrink-0" />
            <span className="flex items-center gap-1 text-slate-300 font-medium shrink-0">
              {entry.destType === 'team'
                ? <Users className="w-3 h-3 text-slate-500" />
                : <User  className="w-3 h-3 text-slate-500" />}
              {entry.destName}
            </span>
            <span className="text-slate-700">·</span>
            <span className="text-slate-600 shrink-0">{entry.pages}p</span>
          </div>

          {/* Bottom: meta row */}
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-slate-600">
              by <span className="text-slate-500 font-medium">{entry.routedBy}</span>
            </span>
            <span className="text-slate-700 text-xs">·</span>
            <span className="flex items-center gap-0.5 text-xs text-slate-600">
              <Clock className="w-2.5 h-2.5" />
              {elapsed}
            </span>
            {entry.notes && (
              <>
                <span className="text-slate-700 text-xs">·</span>
                <button
                  onClick={() => setShowNotes(v => !v)}
                  className="flex items-center gap-0.5 text-xs text-slate-500 hover:text-amber-400 transition-colors"
                >
                  <MessageSquare className="w-2.5 h-2.5" />
                  {showNotes ? 'hide note' : 'view note'}
                </button>
              </>
            )}
          </div>

          {/* Expandable notes */}
          <AnimatePresence>
            {showNotes && entry.notes && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden"
              >
                <div className="mt-2 px-3 py-2 rounded-lg bg-amber-500/5 border border-amber-500/15 text-xs text-slate-400 leading-relaxed">
                  {entry.notes}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Timestamp */}
        <div className="shrink-0 text-right hidden sm:block">
          <span className="text-xs text-slate-600 whitespace-nowrap">
            {entry.routedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Filter pill ──────────────────────────────────────────────────────────────

function FilterPill({
  label,
  active,
  onClick,
  color,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  color: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all',
        active
          ? color
          : 'bg-white/[0.03] text-slate-500 border-white/5 hover:border-white/10 hover:text-slate-400'
      )}
    >
      {label}
    </button>
  );
}

// ─── Main panel ───────────────────────────────────────────────────────────────

type PriorityFilter = HistoryPriority | 'all';
type DestFilter     = HistoryDestType | 'all';

export function RoutingHistoryPanel() {
  const [entries, setEntries]         = useState<RoutingHistoryEntry[]>(() => routingHistoryStore.getEntries());
  const [collapsed, setCollapsed]     = useState(false);
  const [search, setSearch]           = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [priorityFilter, setPriority] = useState<PriorityFilter>('all');
  const [destFilter, setDest]         = useState<DestFilter>('all');
  const [currentHour, setCurrentHour] = useState(() => new Date().getHours());

  // Subscribe to store
  useEffect(() => routingHistoryStore.subscribe(setEntries), []);

  // Keep currentHour fresh
  useEffect(() => {
    const t = setInterval(() => setCurrentHour(new Date().getHours()), 60_000);
    return () => clearInterval(t);
  }, []);

  // Hourly counts (today only)
  const hourlyCounts = useMemo(() => buildHourlyCounts(entries), [entries]);

  // Top destinations (today only)
  const topDests   = useMemo(() => buildTopDestinations(entries, 3), [entries]);
  const totalToday = useMemo(() => entries.filter(e => isToday(e.routedAt)).length, [entries]);

  // Filtered list
  const filtered = useMemo(() => {
    let list = entries;
    if (priorityFilter !== 'all') list = list.filter(e => e.priority === priorityFilter);
    if (destFilter !== 'all')     list = list.filter(e => e.destType === destFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(e =>
        e.description.toLowerCase().includes(q) ||
        e.sender.toLowerCase().includes(q)      ||
        e.destName.toLowerCase().includes(q)
      );
    }
    return list;
  }, [entries, priorityFilter, destFilter, search]);

  const todayEntries = useMemo(() => entries.filter(e => isToday(e.routedAt)), [entries]);
  const urgentToday  = todayEntries.filter(e => e.priority === 'urgent').length;
  const activeFilters = (priorityFilter !== 'all' ? 1 : 0) + (destFilter !== 'all' ? 1 : 0) + (search ? 1 : 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.24 }}
      className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-lg overflow-hidden"
    >
      {/* ── Header ── */}
      <div className="flex items-center gap-3 px-5 pt-4 pb-3 border-b border-white/5">

        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-blue-400" />
          <h2 className="text-base font-semibold text-white">Routing History</h2>
        </div>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-300 border border-blue-500/25 text-xs font-semibold">
          <FileText className="w-3.5 h-3.5" />
          {todayEntries.length} today
        </span>
        {urgentToday > 0 && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/20 text-red-300 border border-red-500/30 text-xs font-semibold">
            <Flame className="w-3.5 h-3.5" />
            {urgentToday} urgent
          </span>
        )}

        <div className="ml-auto flex items-center gap-2.5">
          <button
            onClick={() => setShowFilters(v => !v)}
            className={cn(
              'flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold border transition-all',
              showFilters || activeFilters > 0
                ? 'bg-blue-500/20 text-blue-300 border-blue-500/40 shadow-sm shadow-blue-500/10'
                : 'bg-white/[0.05] text-slate-300 border-white/10 hover:border-white/20 hover:text-white hover:bg-white/[0.08]'
            )}
          >
            <Filter className="w-4 h-4" />
            Filter{activeFilters > 0 ? ` (${activeFilters})` : ''}
          </button>

          <span className="px-3 py-2 rounded-lg bg-white/[0.06] text-slate-200 text-sm font-semibold border border-white/10">
            {entries.length} <span className="text-slate-400 font-normal">total</span>
          </span>

          <button
            onClick={() => setCollapsed(c => !c)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/5 transition-all"
          >
            {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* ── Sparkline chart ── */}
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            key="sparkline"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <HourlySparkline counts={hourlyCounts} currentHour={currentHour} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Top Destinations ── */}
      <AnimatePresence initial={false}>
        {!collapsed && topDests.length > 0 && (
          <motion.div
            key="top-dests"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <TopDestinationsStrip dests={topDests} total={totalToday} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Filter bar ── */}
      <AnimatePresence>
        {!collapsed && showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-b border-white/5 bg-white/[0.02]"
          >
            <div className="px-5 py-3 space-y-3">

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-600" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search documents, senders, destinations…"
                  className="w-full pl-8 pr-8 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs text-slate-300 placeholder-slate-600 focus:outline-none focus:border-blue-500/40 transition-all"
                />
                {search && (
                  <button
                    onClick={() => setSearch('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Priority filters */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-slate-600 uppercase tracking-wider mr-1">Priority</span>
                {(['all', 'urgent', 'high', 'normal', 'low'] as PriorityFilter[]).map(p => (
                  <FilterPill
                    key={p}
                    label={p === 'all' ? 'All' : p.charAt(0).toUpperCase() + p.slice(1)}
                    active={priorityFilter === p}
                    onClick={() => setPriority(p)}
                    color={
                      p === 'urgent' ? 'bg-red-500/20 text-red-400 border-red-500/30'         :
                      p === 'high'   ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'   :
                      p === 'normal' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'       :
                      p === 'low'    ? 'bg-slate-500/20 text-slate-400 border-slate-600/30'    :
                                       'bg-white/10 text-white border-white/20'
                    }
                  />
                ))}
              </div>

              {/* Destination type filters */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-slate-600 uppercase tracking-wider mr-1">Routed to</span>
                {(['all', 'team', 'person'] as DestFilter[]).map(d => (
                  <FilterPill
                    key={d}
                    label={d === 'all' ? 'All' : d === 'team' ? 'Teams' : 'People'}
                    active={destFilter === d}
                    onClick={() => setDest(d)}
                    color={
                      d === 'team'   ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'       :
                      d === 'person' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' :
                                       'bg-white/10 text-white border-white/20'
                    }
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── List body ── */}
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            key="history-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            {filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-10 text-center"
              >
                <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-3">
                  <History className="w-6 h-6 text-slate-600" />
                </div>
                <p className="text-sm font-medium text-slate-500">
                  {entries.length === 0 ? 'No routing history yet' : 'No results match your filters'}
                </p>
                <p className="text-xs text-slate-700 mt-1">
                  {entries.length === 0
                    ? 'Route a document from the queue above to see it here.'
                    : 'Try adjusting the search or filter settings.'}
                </p>
                {activeFilters > 0 && (
                  <button
                    onClick={() => { setSearch(''); setPriority('all'); setDest('all'); }}
                    className="mt-3 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Clear all filters
                  </button>
                )}
              </motion.div>
            ) : (
              <div className="max-h-96 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
                <AnimatePresence initial={false}>
                  {filtered.map(entry => (
                    <HistoryRow key={entry.id} entry={entry} />
                  ))}
                </AnimatePresence>

                <div className="flex items-center justify-between px-5 py-2.5 border-t border-white/5 bg-white/[0.02]">
                  <span className="text-xs text-slate-600">
                    Showing {filtered.length} of {entries.length} entries
                  </span>
                  {activeFilters > 0 && (
                    <button
                      onClick={() => { setSearch(''); setPriority('all'); setDest('all'); }}
                      className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
