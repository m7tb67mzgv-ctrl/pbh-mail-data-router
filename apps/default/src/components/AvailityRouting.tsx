import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, CheckCircle2, AlertCircle, Loader2, FileText, Building2,
  Settings, Plus, Edit2, Trash2, Save, X, RefreshCw, Shield,
  Clock, Zap, Eye, AlertTriangle, ChevronDown, ChevronUp, Activity
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { usePortalRoutingStore } from '@/stores/portalRoutingStore';
import { InsurancePortalRule, KnownPayer, DocumentType, Department, PortalSubmissionMethod, PortalRuleAction } from '@/types/routing';
import { SlaDashboard } from '@/components/SlaAlertPanel';
import { useSlaMonitorContext } from '@/context/SlaMonitorContext';
import { cn } from '@/lib/utils';

// ── Label maps ─────────────────────────────────────────────────────────────────

const KNOWN_PAYERS: KnownPayer[] = [
  'Anthem Blue Cross', 'UnitedHealthcare', 'Aetna', 'Cigna', 'Humana',
  'Blue Cross Blue Shield', 'Kaiser Permanente', 'Medicaid', 'Medicare', 'Other',
];

const DOC_TYPE_LABELS: Record<DocumentType, string> = {
  authorization_request:  'Authorization Request',
  claim_denial:           'Claim Denial',
  payment_eob:            'Payment / EOB',
  medical_records_request:'Medical Records Request',
  prior_authorization:    'Prior Authorization',
  eligibility_response:   'Eligibility Response',
  correspondence:         'General Correspondence',
  documentation_request:  'Documentation Request',
  appeal_notice:          'Appeal Notice',
  audit_request:          'Audit Request',
  other:                  'Other',
};

const DEPT_LABELS: Record<Department, string> = {
  billing:        'Billing',
  clinical:       'Clinical Staff',
  physicians:     'Physicians',
  authorization:  'Authorization',
  appeals:        'Appeals',
  compliance:     'Compliance',
  medical_records:'Medical Records',
  unassigned:     'Unassigned',
};

const SUBMISSION_LABELS: Record<PortalSubmissionMethod, string> = {
  availity_api:  'Availity API',
  payer_portal:  'Payer Portal (Manual)',
  fax:           'Fax',
  mail:          'Physical Mail',
  email:         'Secure Email',
};

const ACTION_LABELS: Record<PortalRuleAction, string> = {
  auto_submit:         '⚡ Auto Submit',
  review_then_submit:  '👁 Review → Submit',
  hold:                '⏸ Hold',
  route_internally:    '↩ Internal Only',
};

const ACTION_COLORS: Record<PortalRuleAction, string> = {
  auto_submit:         'from-green-500 to-emerald-500',
  review_then_submit:  'from-amber-500 to-orange-500',
  hold:                'from-red-500 to-rose-500',
  route_internally:    'from-blue-500 to-cyan-500',
};

const SUBMISSION_COLORS: Record<PortalSubmissionMethod, string> = {
  availity_api:  'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
  payer_portal:  'text-purple-400 bg-purple-500/10 border-purple-500/20',
  fax:           'text-amber-400 bg-amber-500/10 border-amber-500/20',
  mail:          'text-orange-400 bg-orange-500/10 border-orange-500/20',
  email:         'text-blue-400 bg-blue-500/10 border-blue-500/20',
};

// ── MedicalRecord type ──────────────────────────────────────────────────────

interface MedicalRecord {
  id: string;
  patientName: string;
  dateOfBirth: string;
  memberNumber: string;
  recordType: string;
  urgency: string;
  payer: string;
  documents: string[];
}

interface AvailityRoutingProps {
  records: MedicalRecord[];
}

// ── Main component ──────────────────────────────────────────────────────────

export function AvailityRouting({ records }: AvailityRoutingProps) {
  const [activeTab, setActiveTab] = useState<'records' | 'rules' | 'sla'>('records');
  const { rules, syncStatus, syncError, loadFromBackend } = usePortalRoutingStore();
  const slaStats = useSlaMonitorContext();

  useEffect(() => { loadFromBackend(); }, []);

  const isSyncing = syncStatus === 'loading' || syncStatus === 'saving';
  const slaUrgent = slaStats.breached + slaStats.critical;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">Insurance Portal Routing</h2>
          <p className="text-slate-400 text-sm">
            Payer-specific bidirectional routing rules for medical record submissions
          </p>
        </div>
        <div className="flex items-center gap-2">
          {syncStatus === 'error' && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/25 text-red-400 text-xs">
              <AlertCircle className="w-3.5 h-3.5" />
              {syncError}
            </span>
          )}
          {isSyncing && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              {syncStatus === 'loading' ? 'Loading…' : 'Saving…'}
            </span>
          )}
          {syncStatus === 'idle' && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
              Synced
            </span>
          )}
          <button
            onClick={loadFromBackend}
            disabled={isSyncing}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={cn('w-4 h-4', isSyncing && 'animate-spin')} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-1.5 flex gap-1.5">
        <button
          onClick={() => setActiveTab('records')}
          className={cn(
            'flex-1 px-4 py-2.5 rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-sm',
            activeTab === 'records'
              ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-500/25'
              : 'text-white/60 hover:text-white hover:bg-white/5'
          )}
        >
          <FileText className="w-4 h-4" />
          Pending Records
          {records.length > 0 && (
            <span className="ml-1 px-1.5 py-0.5 bg-white/20 text-white text-xs font-bold rounded-full">
              {records.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('sla')}
          className={cn(
            'flex-1 px-4 py-2.5 rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-sm relative',
            activeTab === 'sla'
              ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-500/25'
              : slaUrgent > 0
              ? 'text-red-400 hover:bg-red-500/10 bg-red-500/5 border border-red-500/20'
              : 'text-white/60 hover:text-white hover:bg-white/5'
          )}
        >
          <Activity className="w-4 h-4" />
          SLA Monitor
          {slaUrgent > 0 && (
            <span className={cn(
              'ml-1 px-1.5 py-0.5 text-white text-xs font-bold rounded-full',
              slaStats.breached > 0 ? 'bg-red-500 animate-pulse' : 'bg-orange-500'
            )}>
              {slaUrgent}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('rules')}
          className={cn(
            'flex-1 px-4 py-2.5 rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-sm',
            activeTab === 'rules'
              ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-500/25'
              : 'text-white/60 hover:text-white hover:bg-white/5'
          )}
        >
          <Settings className="w-4 h-4" />
          Portal Rules
          <span className="ml-1 px-1.5 py-0.5 bg-white/10 text-white/70 text-xs font-bold rounded-full">
            {rules.filter(r => r.enabled).length}
          </span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'records' && (
          <motion.div key="records" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <RecordsTab records={records} rules={rules} />
          </motion.div>
        )}
        {activeTab === 'sla' && (
          <motion.div key="sla" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <SlaDashboard />
          </motion.div>
        )}
        {activeTab === 'rules' && (
          <motion.div key="rules" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
            <PortalRulesManager />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Records Tab ─────────────────────────────────────────────────────────────

function RecordsTab({ records, rules }: { records: MedicalRecord[]; rules: InsurancePortalRule[] }) {
  const [selectedRecords, setSelectedRecords] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState(false);
  const [sentRecords, setSentRecords] = useState<Set<string>>(new Set());
  const [errors, setErrors] = useState<Map<string, string>>(new Map());

  // Find the best matching portal rule for a given record
  const findRule = (record: MedicalRecord): InsurancePortalRule | undefined => {
    const docType = mapRecordTypeToDocType(record.recordType);
    // Payer-specific match first
    const exact = rules.find(r =>
      r.enabled && r.payer === record.payer && r.documentType === docType
    );
    if (exact) return exact;
    // Wildcard payer fallback
    return rules.find(r => r.enabled && r.payer === '*' && r.documentType === docType);
  };

  const toggleRecord = (id: string) => {
    const next = new Set(selectedRecords);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelectedRecords(next);
  };

  const sendRecord = async (record: MedicalRecord): Promise<void> => {
    await new Promise<void>((resolve, reject) =>
      setTimeout(() => Math.random() > 0.08 ? resolve() : reject(new Error('Connection timeout')), 1800)
    );
  };

  const handleSendSelected = async () => {
    setSending(true);
    const newSent = new Set(sentRecords);
    const newErrors = new Map(errors);
    for (const id of selectedRecords) {
      const record = records.find(r => r.id === id);
      if (!record) continue;
      try {
        await sendRecord(record);
        newSent.add(id);
        newErrors.delete(id);
      } catch (err) {
        newErrors.set(id, err instanceof Error ? err.message : 'Unknown error');
      }
    }
    setSentRecords(newSent);
    setErrors(newErrors);
    setSelectedRecords(new Set());
    setSending(false);
  };

  return (
    <div className="space-y-4">
      {/* Info banner */}
      <div className="backdrop-blur-lg bg-rose-500/5 border border-rose-500/20 rounded-xl p-4 flex gap-3">
        <Shield className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-rose-300 font-semibold text-sm mb-0.5">PHI — Insurance Portal Submissions</p>
          <p className="text-white/60 text-xs">
            Each record is matched to your configured portal routing rules. The matched rule determines
            the submission method and whether staff review is required before sending.
          </p>
        </div>
      </div>

      {/* Send button */}
      {selectedRecords.size > 0 && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
          <button
            onClick={handleSendSelected}
            disabled={sending}
            className="px-5 py-2.5 bg-gradient-to-r from-rose-500 to-pink-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-rose-500/25 disabled:opacity-50 transition-all flex items-center gap-2"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {sending ? `Sending ${selectedRecords.size}…` : `Submit ${selectedRecords.size} record(s)`}
          </button>
        </motion.div>
      )}

      {records.length === 0 ? (
        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
          <FileText className="w-14 h-14 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No pending records for portal submission</p>
        </div>
      ) : (
        records.map(record => {
          const matchedRule = findRule(record);
          const isSelected = selectedRecords.has(record.id);
          const isSent = sentRecords.has(record.id);
          const hasError = errors.has(record.id);

          return (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                'backdrop-blur-lg border rounded-2xl p-5 transition-all',
                isSelected  ? 'bg-rose-500/10 border-rose-500/30' :
                isSent      ? 'bg-green-500/10 border-green-500/30' :
                hasError    ? 'bg-red-500/10 border-red-500/30' :
                              'bg-white/5 border-white/10 hover:bg-white/8'
              )}
            >
              <div className="flex items-start gap-4">
                <div className="shrink-0 mt-0.5">
                  {isSent ? (
                    <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4 text-green-400" />
                    </div>
                  ) : hasError ? (
                    <div className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center">
                      <AlertCircle className="w-4 h-4 text-red-400" />
                    </div>
                  ) : (
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleRecord(record.id)}
                      disabled={sending || (matchedRule?.action === 'hold')}
                      className="w-5 h-5 rounded border-white/20 bg-slate-900/50 text-rose-500 focus:ring-rose-500/50 cursor-pointer"
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h3 className="text-white font-semibold">{record.patientName}</h3>
                      <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 flex-wrap">
                        <span>DOB: {record.dateOfBirth}</span>
                        <span>Member: {record.memberNumber}</span>
                        <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-white/70">
                          {record.recordType}
                        </span>
                        {record.urgency === 'urgent' && (
                          <span className="px-2 py-0.5 rounded bg-red-500/20 text-red-400 font-medium">Urgent</span>
                        )}
                      </div>
                    </div>

                    {/* Matched rule badge */}
                    {matchedRule ? (
                      <div className="shrink-0 text-right">
                        <div className={cn(
                          'px-2.5 py-1 rounded-lg text-xs font-medium text-white bg-gradient-to-r',
                          ACTION_COLORS[matchedRule.action]
                        )}>
                          {ACTION_LABELS[matchedRule.action]}
                        </div>
                        <div className={cn(
                          'mt-1 px-2 py-0.5 rounded border text-xs text-center',
                          SUBMISSION_COLORS[matchedRule.submissionMethod]
                        )}>
                          {SUBMISSION_LABELS[matchedRule.submissionMethod]}
                        </div>
                        {matchedRule.slaHours > 0 && (
                          <div className="mt-1 flex items-center justify-end gap-1 text-xs text-slate-400">
                            <Clock className="w-3 h-3" />
                            {matchedRule.slaHours}h SLA
                          </div>
                        )}
                        {matchedRule.requiresDualReview && (
                          <div className="mt-1 flex items-center justify-end gap-1 text-xs text-amber-400">
                            <Shield className="w-3 h-3" />
                            Dual review
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="shrink-0 px-2.5 py-1 rounded-lg text-xs bg-white/5 border border-white/10 text-slate-400">
                        No rule matched
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-black/20 rounded-lg p-2.5">
                      <div className="text-slate-500 mb-0.5">Payer</div>
                      <div className="text-white font-medium">{record.payer}</div>
                    </div>
                    <div className="bg-black/20 rounded-lg p-2.5">
                      <div className="text-slate-500 mb-0.5">Documents</div>
                      <div className="text-white font-medium">{record.documents.length} file(s)</div>
                    </div>
                  </div>

                  {matchedRule && (
                    <div className="mt-3 p-2.5 bg-white/3 border border-white/5 rounded-lg text-xs text-slate-400 italic">
                      {matchedRule.notes}
                    </div>
                  )}

                  {matchedRule?.action === 'hold' && (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-red-400">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      This record is on hold per portal routing rules — manual release required.
                    </div>
                  )}

                  {isSent && (
                    <div className="mt-3 flex items-center gap-2 text-green-400 text-xs bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Submitted to {record.payer} via {matchedRule ? SUBMISSION_LABELS[matchedRule.submissionMethod] : 'portal'}
                    </div>
                  )}
                  {hasError && (
                    <div className="mt-3 flex items-center gap-2 text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errors.get(record.id)}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })
      )}
    </div>
  );
}

// Map the legacy recordType strings to DocumentType
function mapRecordTypeToDocType(recordType: string): DocumentType {
  const map: Record<string, DocumentType> = {
    'Lab Results':       'medical_records_request',
    'Radiology':         'medical_records_request',
    'Treatment Plan':    'documentation_request',
    'Authorization':     'authorization_request',
    'Prior Auth':        'prior_authorization',
    'Claim Denial':      'claim_denial',
    'Appeal':            'appeal_notice',
    'EOB':               'payment_eob',
    'Eligibility':       'eligibility_response',
    'Audit':             'audit_request',
  };
  return map[recordType] ?? 'other';
}

// ── Portal Rules Manager ─────────────────────────────────────────────────────

function PortalRulesManager() {
  const { rules, addRule, updateRule, deleteRule } = usePortalRoutingStore();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<InsurancePortalRule>>({});

  const blankForm = (): Partial<InsurancePortalRule> => ({
    payer: 'Anthem Blue Cross',
    documentType: 'claim_denial',
    department: 'appeals',
    submissionMethod: 'availity_api',
    action: 'review_then_submit',
    priority: 'high',
    slaHours: 48,
    enabled: true,
    requiresDualReview: false,
    notes: '',
  });

  const startCreate = () => { setForm(blankForm()); setIsCreating(true); };
  const startEdit = (rule: InsurancePortalRule) => { setForm(rule); setEditingId(rule.id); };
  const cancel = () => { setIsCreating(false); setEditingId(null); setForm({}); };

  const save = async () => {
    if (!form.payer || !form.documentType || !form.department || !form.submissionMethod || !form.action) return;
    if (editingId) {
      await updateRule(editingId, form);
    } else {
      await addRule({
        id: `portal_${Date.now()}`,
        payer: form.payer!,
        documentType: form.documentType!,
        department: form.department!,
        submissionMethod: form.submissionMethod!,
        action: form.action!,
        priority: form.priority ?? 'normal',
        slaHours: form.slaHours ?? 0,
        enabled: form.enabled ?? true,
        requiresDualReview: form.requiresDualReview ?? false,
        notes: form.notes ?? '',
        createdAt: new Date().toISOString(),
        modifiedAt: new Date().toISOString(),
      });
    }
    cancel();
  };

  const activeRules = rules.filter(r => r.enabled);
  const inactiveRules = rules.filter(r => !r.enabled);

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Active Rules', value: activeRules.length, color: 'text-green-400', bg: 'from-green-500/10 to-emerald-500/10 border-green-500/20' },
          { label: 'Auto-Submit', value: rules.filter(r => r.enabled && r.action === 'auto_submit').length, color: 'text-cyan-400', bg: 'from-cyan-500/10 to-blue-500/10 border-cyan-500/20' },
          { label: 'Dual Review', value: rules.filter(r => r.enabled && r.requiresDualReview).length, color: 'text-amber-400', bg: 'from-amber-500/10 to-orange-500/10 border-amber-500/20' },
          { label: 'On Hold', value: rules.filter(r => r.enabled && r.action === 'hold').length, color: 'text-red-400', bg: 'from-red-500/10 to-rose-500/10 border-red-500/20' },
        ].map(s => (
          <div key={s.label} className={cn('backdrop-blur-lg bg-gradient-to-br border rounded-xl p-4', s.bg)}>
            <p className={cn('text-2xl font-bold', s.color)}>{s.value}</p>
            <p className="text-xs text-white/50 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* New rule button */}
      <div className="flex justify-end">
        <button
          onClick={startCreate}
          className="px-4 py-2 bg-gradient-to-r from-rose-500 to-pink-500 text-white rounded-lg font-medium flex items-center gap-2 hover:shadow-lg hover:shadow-rose-500/25 transition-all text-sm"
        >
          <Plus className="w-4 h-4" />
          New Portal Rule
        </button>
      </div>

      {/* Create / Edit form */}
      <AnimatePresence>
        {(isCreating || editingId) && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="backdrop-blur-lg bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-white font-semibold flex items-center gap-2">
                {editingId ? <Edit2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {editingId ? 'Edit Portal Rule' : 'New Portal Rule'}
              </h3>
              <button onClick={cancel} className="text-white/40 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-white/70 mb-1.5">Payer</label>
                <select
                  value={form.payer ?? ''}
                  onChange={e => setForm(f => ({ ...f, payer: e.target.value as KnownPayer | '*' }))}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white text-sm focus:border-rose-500 focus:outline-none"
                >
                  <option value="*">* Any Payer (wildcard)</option>
                  {KNOWN_PAYERS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/70 mb-1.5">Document Type</label>
                <select
                  value={form.documentType ?? ''}
                  onChange={e => setForm(f => ({ ...f, documentType: e.target.value as DocumentType }))}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white text-sm focus:border-rose-500 focus:outline-none"
                >
                  {Object.entries(DOC_TYPE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/70 mb-1.5">Internal Department</label>
                <select
                  value={form.department ?? ''}
                  onChange={e => setForm(f => ({ ...f, department: e.target.value as Department }))}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white text-sm focus:border-rose-500 focus:outline-none"
                >
                  {Object.entries(DEPT_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/70 mb-1.5">Submission Method</label>
                <select
                  value={form.submissionMethod ?? ''}
                  onChange={e => setForm(f => ({ ...f, submissionMethod: e.target.value as PortalSubmissionMethod }))}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white text-sm focus:border-rose-500 focus:outline-none"
                >
                  {Object.entries(SUBMISSION_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/70 mb-1.5">Action</label>
                <select
                  value={form.action ?? ''}
                  onChange={e => setForm(f => ({ ...f, action: e.target.value as PortalRuleAction }))}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white text-sm focus:border-rose-500 focus:outline-none"
                >
                  {Object.entries(ACTION_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/70 mb-1.5">Priority</label>
                <select
                  value={form.priority ?? 'normal'}
                  onChange={e => setForm(f => ({ ...f, priority: e.target.value as any }))}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white text-sm focus:border-rose-500 focus:outline-none"
                >
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="normal">Normal</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-white/70 mb-1.5">SLA (hours, 0 = none)</label>
                <input
                  type="number"
                  min={0}
                  value={form.slaHours ?? 0}
                  onChange={e => setForm(f => ({ ...f, slaHours: Number(e.target.value) }))}
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white text-sm focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-6 pt-5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.requiresDualReview ?? false}
                    onChange={e => setForm(f => ({ ...f, requiresDualReview: e.target.checked }))}
                    className="w-4 h-4 rounded border-white/20 bg-black/20 text-rose-500"
                  />
                  <span className="text-sm text-white/80">Require dual review</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.enabled ?? true}
                    onChange={e => setForm(f => ({ ...f, enabled: e.target.checked }))}
                    className="w-4 h-4 rounded border-white/20 bg-black/20 text-rose-500"
                  />
                  <span className="text-sm text-white/80">Enabled</span>
                </label>
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-medium text-white/70 mb-1.5">Staff Notes / Instructions</label>
                <textarea
                  rows={2}
                  value={form.notes ?? ''}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="Instructions for staff when this rule triggers…"
                  className="w-full px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white text-sm placeholder-white/30 focus:border-rose-500 focus:outline-none resize-none"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={save}
                className="flex-1 px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-green-500/25 transition-all text-sm"
              >
                <Save className="w-4 h-4" />
                Save Rule
              </button>
              <button
                onClick={cancel}
                className="px-5 py-2.5 bg-white/5 border border-white/10 text-white rounded-lg font-medium hover:bg-white/10 transition-colors text-sm"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active rules */}
      <div>
        <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider mb-3 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-400" />
          Active Rules ({activeRules.length})
        </h3>
        <div className="space-y-2">
          {activeRules.map(rule => (
            <PortalRuleCard
              key={rule.id}
              rule={rule}
              isExpanded={expandedId === rule.id}
              onToggleExpand={() => setExpandedId(expandedId === rule.id ? null : rule.id)}
              onEdit={() => { startEdit(rule); setExpandedId(null); }}
              onDelete={() => deleteRule(rule.id)}
              onToggleEnabled={() => updateRule(rule.id, { enabled: !rule.enabled })}
            />
          ))}
          {activeRules.length === 0 && (
            <div className="bg-white/3 border border-white/8 rounded-xl p-6 text-center text-white/40 text-sm">
              No active portal rules — create one above
            </div>
          )}
        </div>
      </div>

      {/* Inactive rules */}
      {inactiveRules.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Inactive ({inactiveRules.length})
          </h3>
          <div className="space-y-2 opacity-60">
            {inactiveRules.map(rule => (
              <PortalRuleCard
                key={rule.id}
                rule={rule}
                isExpanded={expandedId === rule.id}
                onToggleExpand={() => setExpandedId(expandedId === rule.id ? null : rule.id)}
                onEdit={() => { startEdit(rule); setExpandedId(null); }}
                onDelete={() => deleteRule(rule.id)}
                onToggleEnabled={() => updateRule(rule.id, { enabled: !rule.enabled })}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Portal Rule Card ─────────────────────────────────────────────────────────

interface PortalRuleCardProps {
  rule: InsurancePortalRule;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleEnabled: () => void;
}

function PortalRuleCard({ rule, isExpanded, onToggleExpand, onEdit, onDelete, onToggleEnabled }: PortalRuleCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl overflow-hidden hover:border-white/20 transition-colors"
    >
      {/* Row */}
      <div className="flex items-center gap-3 px-4 py-3">
        {/* Action badge */}
        <div className={cn(
          'shrink-0 px-2.5 py-1 rounded-lg text-xs font-medium text-white bg-gradient-to-r',
          ACTION_COLORS[rule.action]
        )}>
          {ACTION_LABELS[rule.action]}
        </div>

        {/* Payer + doc type */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-white font-medium text-sm">
              {rule.payer === '*' ? 'Any Payer' : rule.payer}
            </span>
            <span className="text-white/30">·</span>
            <span className="text-white/70 text-sm">{DOC_TYPE_LABELS[rule.documentType]}</span>
            <span className="text-white/30">→</span>
            <span className="text-cyan-400 text-sm">{DEPT_LABELS[rule.department]}</span>
          </div>
        </div>

        {/* Badges */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span className={cn('px-2 py-0.5 rounded border text-xs', SUBMISSION_COLORS[rule.submissionMethod])}>
            {SUBMISSION_LABELS[rule.submissionMethod]}
          </span>
          {rule.slaHours > 0 && (
            <span className="flex items-center gap-1 text-xs text-slate-400 px-2 py-0.5 bg-white/5 border border-white/10 rounded">
              <Clock className="w-3 h-3" />
              {rule.slaHours}h
            </span>
          )}
          {rule.requiresDualReview && (
            <span className="text-xs text-amber-400 px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded flex items-center gap-1">
              <Shield className="w-3 h-3" />
              Dual
            </span>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onToggleEnabled}
            className={cn(
              'px-2.5 py-1 rounded-lg text-xs font-medium transition-colors',
              rule.enabled
                ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                : 'bg-white/5 text-white/40 hover:bg-white/10'
            )}
          >
            {rule.enabled ? 'On' : 'Off'}
          </button>
          <button onClick={onEdit} className="p-1.5 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button onClick={onDelete} className="p-1.5 text-red-400/50 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button onClick={onToggleExpand} className="p-1.5 text-white/30 hover:text-white hover:bg-white/5 rounded-lg transition-colors">
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expanded notes */}
      <AnimatePresence>
        {isExpanded && rule.notes && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-white/8 px-4 py-3 bg-black/10"
          >
            <p className="text-xs text-white/50 italic">{rule.notes}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
