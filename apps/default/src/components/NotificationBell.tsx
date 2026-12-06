import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  BellRing,
  Flame,
  AlertTriangle,
  ArrowRight,
  Printer,
  ScanLine,
  Mail,
  Upload,
  CheckCheck,
  X,
  Users,
  User,
  Clock,
} from 'lucide-react';
import { cn } from '../lib/utils';
import {
  routingHistoryStore,
  RoutingHistoryEntry,
  HistoryPriority,
  HistorySource,
} from '../stores/routingHistory';

// ── Config maps ────────────────────────────────────────────────────────────────

const PRIORITY_CFG: Record<HistoryPriority, {
  label: string;
  icon: React.ElementType;
  pill: string;
  dot: string;
  weight: number; // for sorting
}> = {
  urgent: { label: 'URGENT', icon: Flame,         pill: 'bg-red-500/20 text-red-400 border-red-500/30',       dot: 'bg-red-400',    weight: 4 },
  high:   { label: 'HIGH',   icon: AlertTriangle,  pill: 'bg-amber-500/20 text-amber-400 border-amber-500/30', dot: 'bg-amber-400',  weight: 3 },
  normal: { label: 'NORMAL', icon: ArrowRight,     pill: 'bg-blue-500/20 text-blue-400 border-blue-500/30',    dot: 'bg-blue-400',   weight: 2 },
  low:    { label: 'LOW',    icon: ArrowRight,     pill: 'bg-slate-500/20 text-slate-400 border-slate-600/30', dot: 'bg-slate-500',  weight: 1 },
};

const SOURCE_CFG: Record<HistorySource, { icon: React.ElementType; color: string; label: string }> = {
  fax:     { icon: Printer,  color: 'text-purple-400', label: 'Fax'     },
  scanner: { icon: ScanLine, color: 'text-blue-400',   label: 'Scanner' },
  email:   { icon: Mail,     color: 'text-amber-400',  label: 'Email'   },
  upload:  { icon: Upload,   color: 'text-green-400',  label: 'Upload'  },
};

// ── Helpers ────────────────────────────────────────────────────────────────────

function isToday(d: Date) {
  const n = new Date();
  return d.getFullYear() === n.getFullYear() &&
         d.getMonth()    === n.getMonth()    &&
         d.getDate()     === n.getDate();
}

function useElapsed(date: Date) {
  const [label, setLabel] = useState('');
  useEffect(() => {
    const tick = () => {
      const sec = Math.floor((Date.now() - date.getTime()) / 1000);
      if (sec < 60)         setLabel(`${sec}s ago`);
      else if (sec < 3600)  setLabel(`${Math.floor(sec / 60)}m ago`);
      else if (sec < 86400) setLabel(`${Math.floor(sec / 3600)}h ago`);
      else setLabel(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    };
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, [date]);
  return label;
}

// ── Single notification row ────────────────────────────────────────────────────

function NotifRow({ entry, index }: { entry: RoutingHistoryEntry; index: number }) {
  const elapsed   = useElapsed(entry.routedAt);
  const priority  = PRIORITY_CFG[entry.priority];
  const source    = SOURCE_CFG[entry.source];
  const PIcon     = priority.icon;
  const SrcIcon   = source.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.2 }}
      className={cn(
        'group px-4 py-3 border-b border-white/5 last:border-0',
        'hover:bg-white/[0.03] transition-colors cursor-default',
        entry.priority === 'urgent' && 'bg-red-500/[0.03]',
        entry.priority === 'high'   && 'bg-amber-500/[0.025]',
      )}
    >
      <div className="flex items-start gap-3">
        {/* Dest avatar */}
        <div className={cn(
          'shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-[9px] font-bold text-white relative',
          entry.destColor
        )}>
          {entry.destAvatar}
          <span className={cn(
            'absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border border-slate-900',
            priority.dot
          )} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Description + priority badge */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-white leading-tight truncate">
              {entry.description}
            </span>
            <span className={cn(
              'inline-flex items-center gap-0.5 text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0',
              priority.pill
            )}>
              <PIcon className="w-2.5 h-2.5" />
              {priority.label}
            </span>
          </div>

          {/* Source → Destination */}
          <div className="flex items-center gap-1 mt-0.5 flex-wrap">
            <SrcIcon className={cn('w-3 h-3 shrink-0', source.color)} />
            <span className="text-[10px] text-slate-500 truncate">{entry.sender}</span>
            <ArrowRight className="w-2.5 h-2.5 text-slate-700 shrink-0" />
            <span className="flex items-center gap-0.5 text-[10px] text-slate-300 font-medium shrink-0">
              {entry.destType === 'team'
                ? <Users className="w-2.5 h-2.5 text-slate-500" />
                : <User  className="w-2.5 h-2.5 text-slate-500" />}
              {entry.destName}
            </span>
            <span className="text-slate-700 text-[10px]">·</span>
            <span className="text-[10px] text-slate-600">{entry.pages}p</span>
          </div>

          {/* Timestamp */}
          <div className="flex items-center gap-1 mt-0.5">
            <Clock className="w-2.5 h-2.5 text-slate-700" />
            <span className="text-[10px] text-slate-600">{elapsed}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ── Section header ─────────────────────────────────────────────────────────────

function SectionLabel({
  icon: Icon,
  label,
  count,
  iconClass,
}: {
  icon: React.ElementType;
  label: string;
  count: number;
  iconClass: string;
}) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-white/[0.025] border-b border-white/5">
      <Icon className={cn('w-3 h-3', iconClass)} />
      <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</span>
      <span className="ml-auto text-[10px] font-semibold text-slate-600">{count}</span>
    </div>
  );
}

// ── Badge ──────────────────────────────────────────────────────────────────────

function Badge({ count }: { count: number }) {
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.span
          key="badge"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 25 }}
          className={cn(
            'absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1',
            'flex items-center justify-center rounded-full',
            'text-[10px] font-bold text-white leading-none',
            count > 0 ? 'bg-red-500' : 'bg-slate-600',
            'border-2 border-slate-950 shadow-lg shadow-red-500/30',
          )}
        >
          {count > 99 ? '99+' : count}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export function NotificationBell() {
  const [entries,  setEntries]  = useState<RoutingHistoryEntry[]>(() => routingHistoryStore.getEntries());
  const [open,     setOpen]     = useState(false);
  const [readIds,  setReadIds]  = useState<Set<string>>(() => new Set());
  const [shake,    setShake]    = useState(false);
  const prevCountRef            = useRef(0);
  const panelRef                = useRef<HTMLDivElement>(null);
  const btnRef                  = useRef<HTMLButtonElement>(null);

  // Subscribe to store
  useEffect(() => routingHistoryStore.subscribe(setEntries), []);

  // Shake bell + track new arrivals
  useEffect(() => {
    const todayEntries = entries.filter(e => isToday(e.routedAt));
    const urgent       = todayEntries.filter(e => e.priority === 'urgent' || e.priority === 'high');
    const unread       = urgent.filter(e => !readIds.has(e.id));
    const count        = unread.length;

    if (count > prevCountRef.current) {
      setShake(true);
      setTimeout(() => setShake(false), 800);
    }
    prevCountRef.current = count;
  }, [entries, readIds]);

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const onClick = (e: MouseEvent) => {
      if (
        panelRef.current && !panelRef.current.contains(e.target as Node) &&
        btnRef.current   && !btnRef.current.contains(e.target as Node)
      ) setOpen(false);
    };
    window.addEventListener('keydown', onClick as never);
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onClick as never);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  // Mark all read on open
  const handleOpen = useCallback(() => {
    setOpen(v => !v);
  }, []);

  const markAllRead = useCallback(() => {
    setReadIds(new Set(entries.map(e => e.id)));
  }, [entries]);

  // Derived data
  const todayEntries = useMemo(() => entries.filter(e => isToday(e.routedAt)), [entries]);

  const urgent = useMemo(() =>
    todayEntries
      .filter(e => e.priority === 'urgent')
      .sort((a, b) => b.routedAt.getTime() - a.routedAt.getTime()),
    [todayEntries]
  );

  const high = useMemo(() =>
    todayEntries
      .filter(e => e.priority === 'high')
      .sort((a, b) => b.routedAt.getTime() - a.routedAt.getTime()),
    [todayEntries]
  );

  const recent = useMemo(() =>
    todayEntries
      .filter(e => e.priority === 'normal' || e.priority === 'low')
      .sort((a, b) => b.routedAt.getTime() - a.routedAt.getTime())
      .slice(0, 4),
    [todayEntries]
  );

  const unreadCount = useMemo(() => {
    return [...urgent, ...high].filter(e => !readIds.has(e.id)).length;
  }, [urgent, high, readIds]);

  const hasAny = urgent.length > 0 || high.length > 0 || recent.length > 0;

  return (
    <div className="relative">
      {/* Bell button */}
      <button
        ref={btnRef}
        onClick={handleOpen}
        aria-label="Notifications"
        className={cn(
          'relative flex items-center justify-center w-9 h-9 rounded-xl transition-all',
          open
            ? 'bg-white/10 text-white border border-white/20'
            : 'text-slate-400 hover:text-white hover:bg-white/[0.06] border border-transparent hover:border-white/10',
        )}
      >
        <motion.div
          animate={shake ? { rotate: [0, -18, 16, -12, 8, -4, 0] } : {}}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          {unreadCount > 0
            ? <BellRing className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
            : <Bell className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
          }
        </motion.div>
        <Badge count={unreadCount} />
      </button>

      {/* Dropdown panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            key="notif-panel"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0,  scale: 1     }}
            exit={{   opacity: 0, y: -8, scale: 0.97   }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'absolute right-0 top-full mt-2 w-[360px] z-50',
              'rounded-2xl border border-white/12 overflow-hidden',
              'bg-slate-900/95 backdrop-blur-2xl shadow-2xl shadow-black/60',
            )}
            style={{ transformOrigin: 'top right' }}
          >
            {/* ── Panel header ── */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/8">
              <BellRing className="w-4 h-4 text-amber-400" />
              <span className="text-sm font-semibold text-white">Notifications</span>
              {unreadCount > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-500/25 text-red-300 border border-red-500/40 text-xs font-bold shadow-sm shadow-red-500/20 ring-1 ring-red-500/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                  {unreadCount} unread
                </span>
              )}
              <div className="ml-auto flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10 border border-transparent hover:border-emerald-500/20 transition-all"
                  >
                    <CheckCheck className="w-4 h-4" />
                    Mark all read
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  className="p-1.5 rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/5 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* ── Scrollable body ── */}
            <div className="max-h-[480px] overflow-y-auto overscroll-contain">
              {!hasAny ? (
                <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-3">
                    <Bell className="w-5 h-5 text-slate-600" />
                  </div>
                  <p className="text-sm font-medium text-slate-400">All caught up</p>
                  <p className="text-xs text-slate-600 mt-1">No routing activity yet today</p>
                </div>
              ) : (
                <>
                  {/* Urgent alerts */}
                  {urgent.length > 0 && (
                    <section>
                      <SectionLabel
                        icon={Flame}
                        label="Urgent alerts"
                        count={urgent.length}
                        iconClass="text-red-400"
                      />
                      {urgent.map((e, i) => (
                        <NotifRow key={e.id} entry={e} index={i} />
                      ))}
                    </section>
                  )}

                  {/* High priority */}
                  {high.length > 0 && (
                    <section>
                      <SectionLabel
                        icon={AlertTriangle}
                        label="High priority"
                        count={high.length}
                        iconClass="text-amber-400"
                      />
                      {high.map((e, i) => (
                        <NotifRow key={e.id} entry={e} index={i} />
                      ))}
                    </section>
                  )}

                  {/* Recent activity */}
                  {recent.length > 0 && (
                    <section>
                      <SectionLabel
                        icon={Clock}
                        label="Recent activity"
                        count={recent.length}
                        iconClass="text-blue-400"
                      />
                      {recent.map((e, i) => (
                        <NotifRow key={e.id} entry={e} index={i} />
                      ))}
                    </section>
                  )}
                </>
              )}
            </div>

            {/* ── Footer ── */}
            {hasAny && (
              <div className="border-t border-white/8 px-4 py-2.5 flex items-center justify-between">
                <span className="text-[10px] text-slate-600">
                  {todayEntries.length} total routing{todayEntries.length !== 1 ? 's' : ''} today
                </span>
                <button
                  onClick={() => setOpen(false)}
                  className="text-[10px] font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                >
                  View history ↓
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
