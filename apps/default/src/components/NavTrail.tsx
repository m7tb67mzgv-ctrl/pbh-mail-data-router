/**
 * NavTrail
 *
 * Displays the "Recently visited" breadcrumb trail inside the Workspace
 * Assistant left panel. Each entry shows:
 *  - Destination icon + label
 *  - Relative time ("just now", "2 min ago", etc.)
 *  - A clickable row that re-navigates the user instantly
 *  - A subtle connector line between stops
 *
 * The trail is populated automatically whenever the user clicks any
 * NAVIGATE button in the agent's responses, via NavigationContext.recordVisit.
 */

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Activity, Route, FolderOpen, Zap,
  FileText, Send, BarChart3, Users, Settings, FileJson,
  BotMessageSquare, Clock, ArrowRight, Trash2, MapPin,
} from 'lucide-react';
import { useAppNavigate, NAV_DESTINATIONS } from '../context/NavigationContext';
import type { NavHistoryEntry } from '../context/NavigationContext';
import { cn } from '@/lib/utils';

// ── Icon map ────────────────────────────────────────────────────────────────

const DEST_ICONS: Record<string, React.ElementType> = {
  dashboard:  LayoutDashboard,
  assistant:  BotMessageSquare,
  flowchart:  Activity,
  routing:    Route,
  docs:       FolderOpen,
  workflows:  Zap,
  export:     FileJson,
  settings:   Settings,
  records:    FileText,
  availity:   Send,
  analytics:  BarChart3,
  team:       Users,
};

const DEST_COLORS: Record<string, string> = {
  dashboard:  'text-slate-400  bg-slate-500/10  border-slate-500/20',
  assistant:  'text-amber-400  bg-amber-500/10  border-amber-500/20',
  flowchart:  'text-purple-400 bg-purple-500/10 border-purple-500/20',
  routing:    'text-violet-400 bg-violet-500/10 border-violet-500/20',
  docs:       'text-green-400  bg-green-500/10  border-green-500/20',
  workflows:  'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  export:     'text-slate-400  bg-slate-500/10  border-slate-500/20',
  settings:   'text-slate-400  bg-slate-500/10  border-slate-500/20',
  records:    'text-blue-400   bg-blue-500/10   border-blue-500/20',
  availity:   'text-indigo-400 bg-indigo-500/10 border-indigo-500/20',
  analytics:  'text-rose-400   bg-rose-500/10   border-rose-500/20',
  team:       'text-cyan-400   bg-cyan-500/10   border-cyan-500/20',
};

// ── Relative time ────────────────────────────────────────────────────────────

function useRelativeTime(isoString: string) {
  const compute = useCallback(() => {
    const diff = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
    if (diff < 10)  return 'just now';
    if (diff < 60)  return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  }, [isoString]);

  const [label, setLabel] = useState(compute);

  useEffect(() => {
    const id = setInterval(() => setLabel(compute()), 15_000);
    return () => clearInterval(id);
  }, [compute]);

  return label;
}

// ── Single trail stop ────────────────────────────────────────────────────────

function TrailStop({
  entry,
  index,
  isLatest,
  isLast,
}: {
  entry: NavHistoryEntry;
  index: number;
  isLatest: boolean;
  isLast: boolean;
}) {
  const { navigate, recordVisit } = useAppNavigate();
  const timeLabel = useRelativeTime(entry.visitedAt);
  const Icon = DEST_ICONS[entry.key] ?? MapPin;
  const colors = DEST_COLORS[entry.key] ?? 'text-slate-400 bg-slate-500/10 border-slate-500/20';
  const [iconColor, bgColor, borderColor] = colors.split(/\s+/);
  const dest = NAV_DESTINATIONS[entry.key];

  const handleClick = () => {
    if (!dest) return;
    recordVisit(entry.key);
    navigate(dest.target);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -12, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 12, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 340, damping: 26, delay: index * 0.04 }}
      className="relative flex gap-2.5"
    >
      {/* Connector line */}
      {!isLast && (
        <div className="absolute left-[15px] top-8 bottom-0 w-px bg-gradient-to-b from-white/10 to-transparent" />
      )}

      {/* Icon node */}
      <div className={cn(
        'relative z-10 shrink-0 mt-0.5 w-8 h-8 rounded-xl border flex items-center justify-center transition-all',
        bgColor, borderColor,
        isLatest && 'ring-2 ring-offset-1 ring-offset-slate-900 ring-amber-400/50',
      )}>
        <Icon className={cn('w-3.5 h-3.5', iconColor)} />
        {isLatest && (
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400 border border-slate-900" />
        )}
      </div>

      {/* Content */}
      <button
        onClick={handleClick}
        className={cn(
          'flex-1 min-w-0 flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl',
          'text-left transition-all group',
          isLatest
            ? 'bg-amber-500/8 border border-amber-500/20 hover:bg-amber-500/15 hover:border-amber-400/40'
            : 'bg-white/3 border border-transparent hover:bg-white/6 hover:border-white/10',
        )}
      >
        <div className="min-w-0 flex-1">
          <div className={cn(
            'text-xs font-semibold truncate transition-colors',
            isLatest ? 'text-amber-300' : 'text-slate-300 group-hover:text-white',
          )}>
            {entry.label}
            {isLatest && (
              <span className="ml-1.5 text-[9px] font-bold px-1 py-0.5 rounded bg-amber-500/20 text-amber-400 uppercase tracking-wide">
                current
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 mt-0.5">
            <Clock className="w-2.5 h-2.5 text-slate-600 shrink-0" />
            <span className="text-[10px] text-slate-500">{timeLabel}</span>
            {dest && (
              <span className="text-[10px] text-slate-600">·</span>
            )}
            {dest && (
              <span className="text-[10px] text-slate-600 truncate">{dest.description}</span>
            )}
          </div>
        </div>
        <ArrowRight className={cn(
          'w-3 h-3 shrink-0 transition-all',
          isLatest
            ? 'text-amber-500 group-hover:translate-x-0.5'
            : 'text-slate-600 group-hover:text-slate-400 group-hover:translate-x-0.5',
        )} />
      </button>
    </motion.div>
  );
}

// ── Root NavTrail ────────────────────────────────────────────────────────────

interface NavTrailProps {
  className?: string;
}

export function NavTrail({ className }: NavTrailProps) {
  const { navHistory, clearHistory } = useAppNavigate();
  const hasHistory = navHistory.length > 0;

  return (
    <div className={cn('rounded-2xl bg-slate-900/60 border border-white/8 p-5', className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-semibold text-white">Session Trail</h3>
          {hasHistory && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/20">
              {navHistory.length}
            </span>
          )}
        </div>
        <AnimatePresence>
          {hasHistory && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={clearHistory}
              title="Clear trail"
              className="w-6 h-6 flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-400 hover:bg-white/8 transition-all"
            >
              <Trash2 className="w-3 h-3" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Trail stops */}
      <AnimatePresence mode="popLayout">
        {hasHistory ? (
          <div className="flex flex-col gap-2">
            {navHistory.map((entry, i) => (
              <TrailStop
                key={entry.key + entry.visitedAt}
                entry={entry}
                index={i}
                isLatest={i === 0}
                isLast={i === navHistory.length - 1}
              />
            ))}
          </div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center gap-2 py-4 text-center"
          >
            <div className="w-9 h-9 rounded-xl bg-white/4 border border-white/8 flex items-center justify-center">
              <MapPin className="w-4 h-4 text-slate-600" />
            </div>
            <p className="text-xs text-slate-600 leading-relaxed max-w-[180px]">
              Click any <span className="text-amber-500/80">Navigate →</span> button in the chat to track your journey here.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
