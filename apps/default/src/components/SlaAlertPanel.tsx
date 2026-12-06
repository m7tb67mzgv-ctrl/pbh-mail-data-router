import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Clock, ChevronDown, ChevronUp, X, Shield, Zap } from 'lucide-react';
import { useSlaMonitorContext } from '@/context/SlaMonitorContext';
import { SlaRecord, SlaStatus } from '@/hooks/useSlaMonitor';
import { cn } from '@/lib/utils';

// ── Label helpers ─────────────────────────────────────────────────────────────

const STATUS_LABELS: Record<SlaStatus, string> = {
  breached: 'Breached',
  critical: 'Critical',
  warning:  'Warning',
  ok:       'On Track',
};

const STATUS_COLORS: Record<SlaStatus, string> = {
  breached: 'text-red-400 bg-red-500/15 border-red-500/30',
  critical: 'text-orange-400 bg-orange-500/15 border-orange-500/30',
  warning:  'text-amber-400 bg-amber-500/15 border-amber-500/30',
  ok:       'text-green-400 bg-green-500/15 border-green-500/30',
};

const STATUS_DOT: Record<SlaStatus, string> = {
  breached: 'bg-red-400',
  critical: 'bg-orange-400',
  warning:  'bg-amber-400',
  ok:       'bg-green-400',
};

function formatHours(h: number): string {
  if (h <= 0) {
    const abs = Math.abs(h);
    if (abs < 1) return `${Math.round(abs * 60)}m overdue`;
    return `${abs.toFixed(1)}h overdue`;
  }
  if (h < 1) return `${Math.round(h * 60)}m left`;
  return `${h.toFixed(1)}h left`;
}

// ── SLA alert strip (inline in header) ───────────────────────────────────────

export function SlaAlertStrip({ onNavigate }: { onNavigate: () => void }) {
  const stats = useSlaMonitorContext();
  const [dismissed, setDismissed] = useState(false);
  const [expanded, setExpanded]   = useState(false);

  const urgentCount = stats.breached + stats.critical;
  if (urgentCount === 0 || dismissed) return null;

  const urgentRecords = stats.records
    .filter(r => r.slaStatus === 'breached' || r.slaStatus === 'critical')
    .sort((a, b) => a.hoursRemaining - b.hoursRemaining);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ height: 0, opacity: 0 }}
        animate={{ height: 'auto', opacity: 1 }}
        exit={{ height: 0, opacity: 0 }}
        transition={{ duration: 0.25 }}
        className="overflow-hidden"
      >
        {/* Strip */}
        <div className={cn(
          'border-t flex items-center gap-3 px-6 py-2',
          stats.breached > 0
            ? 'bg-red-950/60 border-red-500/30'
            : 'bg-orange-950/50 border-orange-500/25'
        )}>
          <div className={cn(
            'flex items-center gap-1.5 shrink-0',
            stats.breached > 0 ? 'text-red-400' : 'text-orange-400'
          )}>
            <span className={cn(
              'w-2 h-2 rounded-full animate-pulse shrink-0',
              stats.breached > 0 ? 'bg-red-400' : 'bg-orange-400'
            )} />
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="text-xs font-bold">
              {stats.breached > 0
                ? `${stats.breached} SLA breach${stats.breached !== 1 ? 'es' : ''}`
                : `${stats.critical} critical SLA`}
            </span>
          </div>

          {stats.warning > 0 && (
            <span className="text-xs text-amber-400/70">
              + {stats.warning} warning{stats.warning !== 1 ? 's' : ''}
            </span>
          )}

          <span className="text-xs text-white/40 hidden md:block">
            Pending insurance portal submissions require immediate attention
          </span>

          <div className="ml-auto flex items-center gap-2 shrink-0">
            <button
              onClick={onNavigate}
              className="text-xs font-medium text-white/80 hover:text-white px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 border border-white/10 transition-colors"
            >
              View Portal
            </button>
            <button
              onClick={() => setExpanded(e => !e)}
              className="text-xs text-white/50 hover:text-white flex items-center gap-1 transition-colors"
            >
              Details
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
            <button
              onClick={() => setDismissed(true)}
              className="text-white/30 hover:text-white transition-colors"
              title="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Expanded record list */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-white/8 bg-black/30 backdrop-blur-lg"
            >
              <div className="px-6 py-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2 max-h-52 overflow-y-auto">
                {urgentRecords.map(r => (
                  <SlaRecordMini key={r.nodeId} record={r} />
                ))}
              </div>
              {stats.lastChecked && (
                <div className="px-6 pb-2 text-xs text-white/30">
                  Last checked: {stats.lastChecked.toLocaleTimeString()}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}

function SlaRecordMini({ record }: { record: SlaRecord }) {
  return (
    <div className={cn(
      'flex items-start gap-2 px-3 py-2 rounded-lg border text-xs',
      STATUS_COLORS[record.slaStatus]
    )}>
      <span className={cn('w-1.5 h-1.5 rounded-full mt-1 shrink-0', STATUS_DOT[record.slaStatus])} />
      <div className="min-w-0">
        <p className="font-medium text-white truncate">{record.patientName}</p>
        <p className="text-white/50 truncate">{record.payer || '—'}</p>
        <div className="flex items-center gap-1 mt-0.5">
          <Clock className="w-2.5 h-2.5" />
          <span className={record.hoursRemaining <= 0 ? 'font-bold' : ''}>
            {formatHours(record.hoursRemaining)}
          </span>
          {record.matchedRule?.requiresDualReview && (
            <Shield className="w-2.5 h-2.5 text-amber-400 ml-1" title="Dual review required" />
          )}
        </div>
      </div>
    </div>
  );
}

// ── Full SLA dashboard panel (rendered inside Insurance Portals tab) ──────────

export function SlaDashboard() {
  const stats = useSlaMonitorContext();
  const [filter, setFilter] = useState<SlaStatus | 'all'>('all');

  const filteredRecords = filter === 'all'
    ? stats.records.filter(r => r.matchedRule)
    : stats.records.filter(r => r.matchedRule && r.slaStatus === filter);

  const sortedRecords = [...filteredRecords].sort((a, b) => a.hoursRemaining - b.hoursRemaining);

  const urgentTotal = stats.breached + stats.critical;

  return (
    <div className="space-y-5">
      {/* Stats cards */}
      <div className="grid grid-cols-4 gap-3">
        {([
          { key: 'breached', label: 'Breached',   count: stats.breached,  color: 'from-red-500/20 to-rose-500/10 border-red-500/30 text-red-400' },
          { key: 'critical', label: 'Critical',   count: stats.critical,  color: 'from-orange-500/20 to-amber-500/10 border-orange-500/30 text-orange-400' },
          { key: 'warning',  label: 'Warning',    count: stats.warning,   color: 'from-amber-500/15 to-yellow-500/10 border-amber-500/25 text-amber-400' },
          { key: 'ok',       label: 'On Track',   count: stats.ok,        color: 'from-green-500/15 to-emerald-500/10 border-green-500/25 text-green-400' },
        ] as const).map(s => (
          <button
            key={s.key}
            onClick={() => setFilter(filter === s.key ? 'all' : s.key)}
            className={cn(
              'backdrop-blur-lg bg-gradient-to-br border rounded-xl p-4 text-left transition-all',
              s.color,
              filter === s.key ? 'ring-2 ring-white/20 scale-[1.02]' : 'hover:scale-[1.01]'
            )}
          >
            <p className="text-2xl font-bold">{s.count}</p>
            <p className="text-xs text-white/50 mt-0.5">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Alert banner */}
      {urgentTotal > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 p-4 rounded-xl bg-red-950/40 border border-red-500/30"
        >
          <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-red-300 font-semibold text-sm">
              {urgentTotal} record{urgentTotal !== 1 ? 's' : ''} need immediate action
            </p>
            <p className="text-red-400/60 text-xs mt-0.5">
              {stats.breached > 0 && `${stats.breached} past deadline. `}
              {stats.critical > 0 && `${stats.critical} within 25% of SLA window.`}
            </p>
          </div>
        </motion.div>
      )}

      {/* Filter chips */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-white/40 mr-1">Filter:</span>
        {(['all', 'breached', 'critical', 'warning', 'ok'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'px-3 py-1 rounded-full text-xs font-medium border transition-all',
              filter === f
                ? 'bg-white/15 text-white border-white/25'
                : 'bg-white/3 text-white/40 border-white/10 hover:border-white/20 hover:text-white/70'
            )}
          >
            {f === 'all' ? `All (${stats.records.filter(r => r.matchedRule).length})` : STATUS_LABELS[f]}
          </button>
        ))}
      </div>

      {/* Last checked */}
      {stats.lastChecked && (
        <p className="text-xs text-white/30 flex items-center gap-1.5">
          <Zap className="w-3 h-3" />
          SLA monitor — last checked {stats.lastChecked.toLocaleTimeString()}. Refreshes every 60s.
        </p>
      )}

      {/* Records list */}
      <div className="space-y-2">
        <AnimatePresence mode="popLayout">
          {sortedRecords.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="backdrop-blur-lg bg-white/3 border border-white/8 rounded-xl p-10 text-center text-white/30 text-sm"
            >
              No records matching this filter
            </motion.div>
          ) : (
            sortedRecords.map(record => (
              <motion.div
                key={record.nodeId}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className={cn(
                  'backdrop-blur-lg border rounded-xl p-4 transition-all',
                  STATUS_COLORS[record.slaStatus]
                )}
              >
                <div className="flex items-start gap-4">
                  {/* Status dot */}
                  <div className="shrink-0 mt-1">
                    <span className={cn(
                      'block w-2.5 h-2.5 rounded-full',
                      STATUS_DOT[record.slaStatus],
                      (record.slaStatus === 'breached' || record.slaStatus === 'critical') && 'animate-pulse'
                    )} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-white font-semibold text-sm">{record.patientName}</h4>
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-white/50">
                          <span>{record.payer || 'Unknown payer'}</span>
                          <span>·</span>
                          <span className="capitalize">{record.documentType.replace(/_/g, ' ')}</span>
                          {record.recordId && <span>· #{record.recordId}</span>}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        {/* SLA status badge */}
                        <span className={cn(
                          'inline-block px-2.5 py-1 rounded-lg text-xs font-bold border',
                          STATUS_COLORS[record.slaStatus]
                        )}>
                          {STATUS_LABELS[record.slaStatus]}
                        </span>

                        {/* Time remaining */}
                        <div className="flex items-center justify-end gap-1 mt-1.5 text-xs">
                          <Clock className="w-3 h-3" />
                          <span className={cn(
                            'font-semibold',
                            record.hoursRemaining <= 0 ? 'text-red-400' : 'text-white/70'
                          )}>
                            {formatHours(record.hoursRemaining)}
                          </span>
                        </div>

                        {/* Deadline */}
                        {record.slaDeadline && (
                          <p className="text-xs text-white/30 mt-0.5">
                            Deadline: {record.slaDeadline.toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Rule detail */}
                    {record.matchedRule && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white/60">
                          {record.matchedRule.submissionMethod.replace(/_/g, ' ')}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white/60">
                          {record.matchedRule.slaHours}h SLA
                        </span>
                        {record.matchedRule.requiresDualReview && (
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400">
                            <Shield className="w-2.5 h-2.5" />
                            Dual review required
                          </span>
                        )}
                        {record.matchedRule.notes && (
                          <span className="text-white/30 italic truncate max-w-xs">
                            {record.matchedRule.notes}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Sidebar badge (compact) ───────────────────────────────────────────────────

export function SlaSidebarBadge() {
  const stats = useSlaMonitorContext();
  const urgentCount = stats.breached + stats.critical;
  if (urgentCount === 0) return null;

  return (
    <span className={cn(
      'ml-auto shrink-0 min-w-[18px] h-[18px] px-1 rounded-full text-xs font-bold flex items-center justify-center',
      stats.breached > 0
        ? 'bg-red-500 text-white animate-pulse'
        : 'bg-orange-500 text-white'
    )}>
      {urgentCount > 99 ? '99+' : urgentCount}
    </span>
  );
}
