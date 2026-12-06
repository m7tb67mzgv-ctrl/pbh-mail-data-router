import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Printer,
  ScanLine,
  Mail,
  Upload,
  AlertTriangle,
  Flame,
  Minus,
  ArrowRight,
  X,
  Clock,
  RefreshCw,
  Inbox,
  ChevronDown,
  ChevronUp,
  Users,
  User,
  CheckCircle2,
  FileText,
  Send,
  ChevronRight,
  MessageSquare,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { routingHistoryStore } from '../stores/routingHistory';

// ─── Types ────────────────────────────────────────────────────────────────────

type Priority = 'urgent' | 'high' | 'normal' | 'low';
type Source   = 'fax' | 'scanner' | 'email' | 'upload';

interface QueueItem {
  id: string;
  source: Source;
  pages: number;
  priority: Priority;
  sender: string;           // e.g. "Blue Cross (770-555-0102)"
  description: string;      // e.g. "Authorization request"
  arrivedAt: Date;
  isNew: boolean;           // flashes for 4 s after arrival
}

// ─── Seed data (empty — live data only) ──────────────────────────────────────

const SEED: Omit<QueueItem, 'id' | 'arrivedAt' | 'isNew'>[] = [];

// Simulated arriving items (disabled for live deployment)
const ARRIVING: Omit<QueueItem, 'id' | 'arrivedAt' | 'isNew'>[] = [];

// ─── Helpers ──────────────────────────────────────────────────────────────────

let _idCounter = 100;
const nextId = () => String(++_idCounter);

function makeItem(base: Omit<QueueItem, 'id' | 'arrivedAt' | 'isNew'>, offsetSec = 0): QueueItem {
  const arrivedAt = new Date(Date.now() - offsetSec * 1000);
  return { ...base, id: nextId(), arrivedAt, isNew: false };
}

function useAge(arrivedAt: Date) {
  const [label, setLabel] = useState('');
  useEffect(() => {
    const tick = () => {
      const sec = Math.floor((Date.now() - arrivedAt.getTime()) / 1000);
      if (sec < 60)       setLabel(`${sec}s ago`);
      else if (sec < 3600) setLabel(`${Math.floor(sec / 60)}m ago`);
      else                 setLabel(`${Math.floor(sec / 3600)}h ago`);
    };
    tick();
    const t = setInterval(tick, 5000);
    return () => clearInterval(t);
  }, [arrivedAt]);
  return label;
}

// ─── Priority config ──────────────────────────────────────────────────────────

const PRIORITY: Record<Priority, { label: string; icon: React.ElementType; pill: string; row: string; sort: number }> = {
  urgent: { label: 'URGENT', icon: Flame,         pill: 'bg-red-500/20 text-red-400 border border-red-500/30',       row: 'border-l-red-500',    sort: 0 },
  high:   { label: 'HIGH',   icon: AlertTriangle,  pill: 'bg-amber-500/20 text-amber-400 border border-amber-500/30', row: 'border-l-amber-500',  sort: 1 },
  normal: { label: 'NORMAL', icon: Minus,          pill: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',    row: 'border-l-blue-500/50',sort: 2 },
  low:    { label: 'LOW',    icon: Minus,          pill: 'bg-slate-500/20 text-slate-400 border border-slate-600/30', row: 'border-l-slate-700',  sort: 3 },
};

const SOURCE: Record<Source, { label: string; icon: React.ElementType; color: string }> = {
  fax:     { label: 'Fax',     icon: Printer,  color: 'text-purple-400' },
  scanner: { label: 'Scanner', icon: ScanLine, color: 'text-blue-400'   },
  email:   { label: 'Email',   icon: Mail,     color: 'text-amber-400'  },
  upload:  { label: 'Upload',  icon: Upload,   color: 'text-green-400'  },
};

// ─── Routing destinations ─────────────────────────────────────────────────────

type DestType = 'team' | 'person';

interface Destination {
  id: string;
  type: DestType;
  name: string;
  role?: string;
  avatar?: string;  // initials fallback
  color: string;   // tailwind bg class for avatar
}

const TEAMS: Destination[] = [
  { id: 't1', type: 'team', name: 'Medical Records',      role: 'Primary intake team',        color: 'bg-blue-500/30',   avatar: 'MR' },
  { id: 't2', type: 'team', name: 'Utilization Review',   role: 'Auth & concurrent reviews',  color: 'bg-purple-500/30', avatar: 'UR' },
  { id: 't3', type: 'team', name: 'Billing & Claims',     role: 'EOBs, claims, corrections',  color: 'bg-green-500/30',  avatar: 'BC' },
  { id: 't4', type: 'team', name: 'Compliance & Audit',   role: 'HIPAA, audit requests',      color: 'bg-red-500/30',    avatar: 'CA' },
  { id: 't5', type: 'team', name: 'Front Desk / Intake',  role: 'New patient documents',      color: 'bg-amber-500/30',  avatar: 'FD' },
];

const PEOPLE: Destination[] = [
  { id: 'p1', type: 'person', name: 'Dr. Sarah Chen',      role: 'Medical Director',          color: 'bg-cyan-500/30',    avatar: 'SC' },
  { id: 'p2', type: 'person', name: 'James Okafor',        role: 'Utilization Reviewer',      color: 'bg-violet-500/30',  avatar: 'JO' },
  { id: 'p3', type: 'person', name: 'Maria Gonzalez',      role: 'Medical Records Lead',      color: 'bg-pink-500/30',    avatar: 'MG' },
  { id: 'p4', type: 'person', name: 'Tyler Brooks',        role: 'Billing Specialist',        color: 'bg-teal-500/30',    avatar: 'TB' },
  { id: 'p5', type: 'person', name: 'Angela Park',         role: 'Compliance Officer',        color: 'bg-orange-500/30',  avatar: 'AP' },
  { id: 'p6', type: 'person', name: 'Marcus Webb',         role: 'Front Desk Coordinator',    color: 'bg-lime-500/30',    avatar: 'MW' },
];

// ─── Route Modal ──────────────────────────────────────────────────────────────

function RouteModal({
  item,
  onConfirm,
  onClose,
}: {
  item: QueueItem;
  onConfirm: (dest: Destination, notes: string) => void;
  onClose: () => void;
}) {
  const [tab, setTab]           = useState<'team' | 'person'>('team');
  const [selected, setSelected] = useState<Destination | null>(null);
  const [notes, setNotes]       = useState('');
  const [step, setStep]         = useState<'pick' | 'confirm' | 'success'>('pick');
  const [sending, setSending]   = useState(false);

  const priority = PRIORITY[item.priority];
  const source   = SOURCE[item.source];
  const PIcon    = priority.icon;
  const SIcon    = source.icon;

  const destinations = tab === 'team' ? TEAMS : PEOPLE;

  const handleSend = async () => {
    if (!selected) return;
    setSending(true);
    await new Promise(r => setTimeout(r, 900));
    setSending(false);
    setStep('success');
    setTimeout(() => onConfirm(selected, notes), 1400);
  };

  // Close on Escape
  useEffect(() => {
    const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [onClose]);

  return (
    <AnimatePresence>
      {/* Backdrop */}
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        {/* Panel */}
        <motion.div
          key="panel"
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 8 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          onClick={e => e.stopPropagation()}
          className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-slate-900/95 backdrop-blur-xl shadow-2xl overflow-hidden"
        >

          {/* ── Success overlay ── */}
          <AnimatePresence>
            {step === 'success' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/95 rounded-2xl"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
                  className="w-16 h-16 rounded-2xl bg-green-500/20 border border-green-500/30 flex items-center justify-center mb-4"
                >
                  <CheckCircle2 className="w-8 h-8 text-green-400" />
                </motion.div>
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-base font-semibold text-white"
                >
                  Document routed!
                </motion.p>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-xs text-slate-500 mt-1"
                >
                  Sent to {selected?.name}
                </motion.p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Modal header ── */}
          <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-amber-500/15 border border-amber-500/25 flex items-center justify-center">
                <Send className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <h3 className="text-sm font-semibold text-white">Route Document</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-300 hover:bg-white/5 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* ── Document summary strip ── */}
          <div className={cn(
            'mx-5 mt-4 rounded-xl border px-4 py-3 flex items-start gap-3',
            'bg-white/[0.03] border-white/5 border-l-2',
            priority.row
          )}>
            <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
              <SIcon className={cn('w-4 h-4', source.color)} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-white">{item.description}</span>
                <span className={cn('inline-flex items-center gap-1 text-xs font-bold px-1.5 py-0.5 rounded shrink-0', priority.pill)}>
                  <PIcon className="w-2.5 h-2.5" />
                  {priority.label}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {item.sender} · {source.label} · {item.pages} pages
              </p>
            </div>
          </div>

          {/* ── Destination picker ── */}
          {step === 'pick' && (
            <div className="px-5 pt-4 pb-5">

              {/* Tab toggle */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/5 mb-4">
                {(['team', 'person'] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => { setTab(t); setSelected(null); }}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all',
                      tab === t
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 'text-slate-500 hover:text-slate-300'
                    )}
                  >
                    {t === 'team' ? <Users className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
                    {t === 'team' ? 'Team' : 'Person'}
                  </button>
                ))}
              </div>

              {/* Destination list */}
              <div className="space-y-1.5 max-h-48 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10 pr-1">
                {destinations.map(dest => {
                  const isSelected = selected?.id === dest.id;
                  return (
                    <button
                      key={dest.id}
                      onClick={() => setSelected(dest)}
                      className={cn(
                        'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all',
                        isSelected
                          ? 'bg-amber-500/15 border-amber-500/40 ring-1 ring-amber-500/20'
                          : 'bg-white/[0.03] border-white/5 hover:bg-white/[0.06] hover:border-white/10'
                      )}
                    >
                      {/* Avatar */}
                      <div className={cn(
                        'w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0',
                        dest.color
                      )}>
                        {dest.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={cn('text-sm font-medium truncate', isSelected ? 'text-amber-300' : 'text-slate-200')}>
                          {dest.name}
                        </p>
                        {dest.role && (
                          <p className="text-xs text-slate-500 truncate">{dest.role}</p>
                        )}
                      </div>
                      {isSelected && <ChevronRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Notes */}
              <div className="mt-4">
                <label className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
                  <MessageSquare className="w-3 h-3" />
                  Routing notes <span className="text-slate-700">(optional)</span>
                </label>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Add context for the recipient — urgency, patient info, action needed…"
                  rows={2}
                  className="w-full rounded-xl bg-white/[0.04] border border-white/10 text-sm text-slate-300 placeholder-slate-600 px-3 py-2 resize-none focus:outline-none focus:border-amber-500/40 focus:bg-white/[0.06] transition-all"
                />
              </div>

              {/* Action row */}
              <div className="flex items-center gap-2 mt-4">
                <button
                  onClick={onClose}
                  className="flex-1 py-2 rounded-xl border border-white/10 text-slate-400 text-sm hover:bg-white/5 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={() => selected && setStep('confirm')}
                  disabled={!selected}
                  className={cn(
                    'flex-1 py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all',
                    selected
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-amber-500/30'
                      : 'bg-white/5 text-slate-600 border border-white/5 cursor-not-allowed'
                  )}
                >
                  Review
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* ── Confirm step ── */}
          {step === 'confirm' && selected && (
            <div className="px-5 pt-4 pb-5 space-y-4">

              <p className="text-xs text-slate-500">Confirm routing to:</p>

              {/* Destination card */}
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/25">
                <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0', selected.color)}>
                  {selected.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-amber-300">{selected.name}</p>
                  {selected.role && <p className="text-xs text-slate-500">{selected.role}</p>}
                </div>
                <div className={cn(
                  'ml-auto text-xs font-semibold px-2 py-0.5 rounded border',
                  selected.type === 'team'
                    ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                    : 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                )}>
                  {selected.type === 'team' ? 'TEAM' : 'PERSON'}
                </div>
              </div>

              {/* Notes preview */}
              {notes && (
                <div className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/5">
                  <p className="text-xs text-slate-600 uppercase tracking-wider mb-1">Notes</p>
                  <p className="text-xs text-slate-400 leading-relaxed">{notes}</p>
                </div>
              )}

              {/* Summary row */}
              <div className="flex items-center gap-3 text-xs text-slate-500 border-t border-white/5 pt-3">
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>{item.pages} pages · {source.label} · <span className={cn('font-semibold', priority.pill.includes('red') ? 'text-red-400' : priority.pill.includes('amber') ? 'text-amber-400' : 'text-slate-400')}>{priority.label}</span></span>
              </div>

              {/* Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setStep('pick')}
                  className="flex-1 py-2 rounded-xl border border-white/10 text-slate-400 text-sm hover:bg-white/5 transition-all"
                >
                  Back
                </button>
                <button
                  onClick={handleSend}
                  disabled={sending}
                  className="flex-1 py-2 rounded-xl bg-amber-500 text-black text-sm font-bold flex items-center justify-center gap-2 hover:bg-amber-400 transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-amber-500/20"
                >
                  {sending ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Confirm Route
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Queue Row ────────────────────────────────────────────────────────────────

function QueueRow({
  item,
  onOpenRoute,
  onDismiss,
}: {
  item: QueueItem;
  onOpenRoute: (item: QueueItem) => void;
  onDismiss: (id: string) => void;
}) {
  const age          = useAge(item.arrivedAt);
  const priority     = PRIORITY[item.priority];
  const source       = SOURCE[item.source];
  const PriorityIcon = priority.icon;
  const SourceIcon   = source.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20, height: 0 }}
      animate={{ opacity: 1, x: 0, height: 'auto' }}
      exit={{ opacity: 0, x: 20, height: 0 }}
      transition={{ duration: 0.25 }}
      className={cn(
        'group relative flex items-center gap-3 px-4 py-3 border-b border-white/5 last:border-0',
        'border-l-2 transition-colors hover:bg-white/[0.03]',
        priority.row,
        item.isNew && 'animate-pulse bg-white/[0.03]'
      )}
    >
      {/* Source icon */}
      <div className="shrink-0 w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
        <SourceIcon className={cn('w-4 h-4', source.color)} />
      </div>

      {/* Main info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-white truncate">{item.description}</span>
          <span className={cn('inline-flex items-center gap-1 text-xs font-bold px-1.5 py-0.5 rounded shrink-0', priority.pill)}>
            <PriorityIcon className="w-2.5 h-2.5" />
            {priority.label}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          <span className="text-xs text-slate-500 truncate">{item.sender}</span>
          <span className="text-slate-700 text-xs">·</span>
          <span className={cn('text-xs font-medium shrink-0', source.color)}>{source.label}</span>
          <span className="text-slate-700 text-xs">·</span>
          <span className="text-xs text-slate-600 shrink-0">{item.pages}p</span>
        </div>
      </div>

      {/* Age */}
      <div className="flex items-center gap-1 text-slate-600 shrink-0 text-xs">
        <Clock className="w-3 h-3" />
        {age}
      </div>

      {/* Actions — visible on hover */}
      <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onOpenRoute(item)}
          title="Route document"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-semibold hover:bg-amber-500/30 transition-colors"
        >
          <ArrowRight className="w-3 h-3" />
          Route
        </button>
        <button
          onClick={() => onDismiss(item.id)}
          title="Dismiss"
          className="p-1.5 rounded-lg bg-white/5 text-slate-500 hover:text-slate-300 hover:bg-white/10 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
}

// ─── Main panel ───────────────────────────────────────────────────────────────

export function FaxQueuePanel() {
  const [items, setItems] = useState<QueueItem[]>(() =>
    SEED.map((s, i) => makeItem(s, (SEED.length - i) * 210 + Math.random() * 180))
  );
  const [collapsed, setCollapsed]     = useState(false);
  const [simulating, setSimulating]   = useState(true);
  const [routingItem, setRoutingItem] = useState<QueueItem | null>(null);
  const arrivingIdx = useRef(0);

  // ── Live arrivals only — simulation disabled for production ──
  // To enable demo simulation, populate the ARRIVING array above
  useEffect(() => {
    if (!simulating || ARRIVING.length === 0) return;
    const t = setInterval(() => {
      const next  = ARRIVING[arrivingIdx.current % ARRIVING.length];
      arrivingIdx.current += 1;
      const fresh: QueueItem = { ...next, id: nextId(), arrivedAt: new Date(), isNew: true };
      setItems(prev => [fresh, ...prev]);
      setTimeout(() => {
        setItems(prev => prev.map(it => it.id === fresh.id ? { ...it, isNew: false } : it));
      }, 4000);
    }, 18000);
    return () => clearInterval(t);
  }, [simulating]);

  const sortedItems = [...items].sort((a, b) => PRIORITY[a.priority].sort - PRIORITY[b.priority].sort);
  const urgentCount = items.filter(i => i.priority === 'urgent').length;
  const highCount   = items.filter(i => i.priority === 'high').length;

  const handleOpenRoute = useCallback((item: QueueItem) => setRoutingItem(item), []);

  const handleConfirmRoute = useCallback((dest: Destination, notes: string) => {
    if (routingItem) {
      routingHistoryStore.push({
        id: `h-${Date.now()}`,
        description: routingItem.description,
        sender:      routingItem.sender,
        pages:       routingItem.pages,
        source:      routingItem.source,
        priority:    routingItem.priority,
        destName:    dest.name,
        destType:    dest.type,
        destAvatar:  dest.avatar ?? '??',
        destColor:   dest.color,
        routedBy:    'You',
        notes,
        routedAt:    new Date(),
      });
    }
    setItems(prev => prev.filter(it => it.id !== routingItem?.id));
    setRoutingItem(null);
  }, [routingItem]);

  const handleDismiss = useCallback((id: string) => {
    setItems(prev => prev.filter(it => it.id !== id));
  }, []);

  const handleRouteAll = () => setItems([]);

  return (
    <>
      {/* ── Route Modal (portal-like, rendered at top level) ── */}
      <AnimatePresence>
        {routingItem && (
          <RouteModal
            item={routingItem}
            onConfirm={handleConfirmRoute}
            onClose={() => setRoutingItem(null)}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-lg overflow-hidden"
      >
        {/* ── Header ── */}
        <div className="flex items-center gap-3 px-5 pt-4 pb-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Inbox className="w-4 h-4 text-amber-400" />
              {simulating && (
                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-green-400 rounded-full">
                  <span className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-75" />
                </span>
              )}
            </div>
            <h2 className="text-sm font-semibold text-white">Incoming Document Queue</h2>
          </div>

          {urgentCount > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold">
              <Flame className="w-2.5 h-2.5" />
              {urgentCount} urgent
            </span>
          )}
          {highCount > 0 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold">
              {highCount} high
            </span>
          )}

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setSimulating(s => !s)}
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all',
                simulating
                  ? 'bg-green-500/15 text-green-400 border-green-500/30 hover:bg-green-500/25'
                  : 'bg-white/5 text-slate-500 border-white/10 hover:bg-white/10'
              )}
            >
              <RefreshCw className={cn('w-2.5 h-2.5', simulating && 'animate-spin')} style={{ animationDuration: '3s' }} />
              {simulating ? 'LIVE' : 'PAUSED'}
            </button>

            <span className="px-2 py-0.5 rounded bg-white/5 text-slate-400 text-xs border border-white/10">
              {items.length} items
            </span>

            {items.length > 0 && (
              <button
                onClick={handleRouteAll}
                className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30 text-xs font-semibold hover:bg-amber-500/25 transition-all"
              >
                Route All
              </button>
            )}

            <button
              onClick={() => setCollapsed(c => !c)}
              className="p-1 rounded text-slate-600 hover:text-slate-400 transition-colors"
            >
              {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* ── Source legend ── */}
        {!collapsed && (
          <div className="flex items-center gap-4 px-5 py-2 border-b border-white/5 bg-white/[0.02]">
            {(Object.entries(SOURCE) as [Source, typeof SOURCE[Source]][]).map(([key, cfg]) => {
              const Icon  = cfg.icon;
              const count = items.filter(i => i.source === key).length;
              return (
                <div key={key} className="flex items-center gap-1.5">
                  <Icon className={cn('w-3 h-3', cfg.color)} />
                  <span className="text-xs text-slate-500">{cfg.label}</span>
                  <span className="text-xs font-semibold text-slate-400">{count}</span>
                </div>
              );
            })}
            <div className="ml-auto text-xs text-slate-600">Hover a row to route or dismiss</div>
          </div>
        )}

        {/* ── Queue list ── */}
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              key="queue-body"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              {items.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center py-10 text-center"
                >
                  <div className="w-12 h-12 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mb-3">
                    <Inbox className="w-6 h-6 text-green-400" />
                  </div>
                  <p className="text-sm font-medium text-green-400">Queue cleared!</p>
                  <p className="text-xs text-slate-600 mt-1">New documents will appear here as they arrive.</p>
                </motion.div>
              ) : (
                <div className="max-h-80 overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
                  <AnimatePresence initial={false}>
                    {sortedItems.map(item => (
                      <QueueRow
                        key={item.id}
                        item={item}
                        onOpenRoute={handleOpenRoute}
                        onDismiss={handleDismiss}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
