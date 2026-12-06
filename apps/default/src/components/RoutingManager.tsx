import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Edit2, Trash2, Save, X, AlertCircle, CheckCircle2, Settings, Zap, Eye } from 'lucide-react';
import { useState } from 'react';
import { DocumentType, Department, RoutingRule, RoutingAction } from '@/types/routing';
import { useRoutingStore } from '@/store/routingStore';
import { cn } from '@/lib/utils';

interface RoutingManagerProps {
  rules: RoutingRule[];
  // kept for compatibility but ignored — store handles mutations directly
  onUpdateRules?: (rules: RoutingRule[]) => void;
}

const documentTypeLabels: Record<DocumentType, string> = {
  authorization_request: 'Authorization Request',
  claim_denial: 'Claim Denial',
  payment_eob: 'Payment/EOB',
  medical_records_request: 'Medical Records Request',
  prior_authorization: 'Prior Authorization',
  eligibility_response: 'Eligibility Response',
  correspondence: 'General Correspondence',
  documentation_request: 'Documentation Request',
  appeal_notice: 'Appeal Notice',
  audit_request: 'Audit Request',
  other: 'Other/Unclassified'
};

const departmentLabels: Record<Department, string> = {
  billing: 'Billing Department',
  clinical: 'Clinical Staff',
  physicians: 'Physicians',
  authorization: 'Authorization Team',
  appeals: 'Appeals Department',
  compliance: 'Compliance',
  medical_records: 'Medical Records',
  unassigned: 'Unassigned (Manual Review)'
};

export function RoutingManager({ rules }: RoutingManagerProps) {
  const { addRule, updateRule, deleteRule: storeDeleteRule } = useRoutingStore();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<RoutingRule>>({});

  const startCreate = () => {
    setFormData({
      documentType: 'correspondence',
      department: 'unassigned',
      action: 'manual',
      priority: 'normal',
      enabled: true,
      keywords: []
    });
    setIsCreating(true);
  };

  const startEdit = (rule: RoutingRule) => {
    setFormData(rule);
    setEditingId(rule.id);
  };

  const cancelEdit = () => {
    setIsCreating(false);
    setEditingId(null);
    setFormData({});
  };

  const saveRule = async () => {
    if (!formData.documentType || !formData.department || !formData.action) return;

    if (editingId) {
      await updateRule(editingId, {
        documentType: formData.documentType,
        department: formData.department,
        action: formData.action,
        priority: formData.priority || 'normal',
        enabled: formData.enabled ?? true,
        keywords: formData.keywords || [],
        payerSpecific: formData.payerSpecific || [],
        conditions: formData.conditions || [],
        modifiedAt: new Date().toISOString(),
      });
    } else {
      const newRule: RoutingRule = {
        id: `rule_${Date.now()}`,
        documentType: formData.documentType,
        department: formData.department,
        action: formData.action,
        priority: formData.priority || 'normal',
        enabled: formData.enabled ?? true,
        keywords: formData.keywords || [],
        payerSpecific: formData.payerSpecific || [],
        conditions: formData.conditions || [],
        createdAt: new Date().toISOString(),
        modifiedAt: new Date().toISOString(),
      };
      await addRule(newRule);
    }
    cancelEdit();
  };

  const deleteRule = async (id: string) => {
    await storeDeleteRule(id);
  };

  const toggleEnabled = async (id: string) => {
    const rule = rules.find(r => r.id === id);
    if (rule) await updateRule(id, { enabled: !rule.enabled });
  };

  const activeRules = rules.filter(r => r.enabled);
  const inactiveRules = rules.filter(r => !r.enabled);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Routing Configuration</h2>
          <p className="text-sm text-white/60 mt-1">
            Configure how documents are automatically routed to departments
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={startCreate}
          className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-medium flex items-center gap-2 hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
        >
          <Plus className="w-4 h-4" />
          New Routing Rule
        </motion.button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
              <Zap className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-white/60">Auto-Routing</p>
              <p className="text-2xl font-bold text-white">
                {rules.filter(r => r.enabled && r.action === 'auto').length}
              </p>
            </div>
          </div>
        </div>

        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
              <Eye className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-sm text-white/60">Manual Review</p>
              <p className="text-2xl font-bold text-white">
                {rules.filter(r => r.enabled && r.action === 'manual').length}
              </p>
            </div>
          </div>
        </div>

        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <Settings className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-white/60">Total Rules</p>
              <p className="text-2xl font-bold text-white">{rules.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Create/Edit Form */}
      <AnimatePresence>
        {(isCreating || editingId) && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="backdrop-blur-lg bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                {editingId ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                {editingId ? 'Edit Routing Rule' : 'Create Routing Rule'}
              </h3>
              <button
                onClick={cancelEdit}
                className="text-white/60 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-6">
              {/* Document Type */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Document Type
                </label>
                <select
                  value={formData.documentType || ''}
                  onChange={(e) => setFormData({ ...formData, documentType: e.target.value as DocumentType })}
                  className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                >
                  {Object.entries(documentTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              {/* Department */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Route To Department
                </label>
                <select
                  value={formData.department || ''}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value as Department })}
                  className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                >
                  {Object.entries(departmentLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              {/* Routing Action */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Routing Action
                </label>
                <select
                  value={formData.action || ''}
                  onChange={(e) => setFormData({ ...formData, action: e.target.value as RoutingAction })}
                  className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                >
                  <option value="auto">Auto-Route (Immediate)</option>
                  <option value="manual">Manual Review Required</option>
                  <option value="review">Route + Flag for Review</option>
                </select>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Priority Level
                </label>
                <select
                  value={formData.priority || 'normal'}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                  className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white focus:border-cyan-500 focus:outline-none"
                >
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="normal">Normal</option>
                  <option value="low">Low</option>
                </select>
              </div>

              {/* Keywords */}
              <div className="col-span-2">
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Keywords (Optional - for better matching)
                </label>
                <input
                  type="text"
                  placeholder="denial, appeal, urgent (comma separated)"
                  value={formData.keywords?.join(', ') || ''}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    keywords: e.target.value.split(',').map(k => k.trim()).filter(Boolean)
                  })}
                  className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={saveRule}
                className="flex-1 px-6 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg font-medium flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-green-500/25 transition-all"
              >
                <Save className="w-4 h-4" />
                Save Rule
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={cancelEdit}
                className="px-6 py-2 bg-white/5 border border-white/10 text-white rounded-lg font-medium hover:bg-white/10 transition-colors"
              >
                Cancel
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Rules */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-green-400" />
          Active Rules ({activeRules.length})
        </h3>
        <div className="space-y-3">
          <AnimatePresence>
            {activeRules.map((rule) => (
              <RuleCard
                key={rule.id}
                rule={rule}
                onEdit={() => startEdit(rule)}
                onDelete={() => deleteRule(rule.id)}
                onToggle={() => toggleEnabled(rule.id)}
              />
            ))}
          </AnimatePresence>
          {activeRules.length === 0 && (
            <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-8 text-center">
              <AlertCircle className="w-12 h-12 text-white/40 mx-auto mb-3" />
              <p className="text-white/60">No active routing rules configured</p>
              <p className="text-sm text-white/40 mt-1">Create your first rule to start automating document routing</p>
            </div>
          )}
        </div>
      </div>

      {/* Inactive Rules */}
      {inactiveRules.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-white/60 mb-4 flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Inactive Rules ({inactiveRules.length})
          </h3>
          <div className="space-y-3">
            {inactiveRules.map((rule) => (
              <RuleCard
                key={rule.id}
                rule={rule}
                onEdit={() => startEdit(rule)}
                onDelete={() => deleteRule(rule.id)}
                onToggle={() => toggleEnabled(rule.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function RuleCard({ 
  rule, 
  onEdit, 
  onDelete, 
  onToggle 
}: { 
  rule: RoutingRule; 
  onEdit: () => void; 
  onDelete: () => void;
  onToggle: () => void;
}) {
  const actionColors = {
    auto: 'from-green-500 to-emerald-500',
    manual: 'from-amber-500 to-orange-500',
    review: 'from-blue-500 to-cyan-500'
  };

  const priorityColors = {
    urgent: 'text-red-400',
    high: 'text-orange-400',
    normal: 'text-blue-400',
    low: 'text-gray-400'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={cn(
        "backdrop-blur-lg border rounded-xl p-4 transition-all",
        rule.enabled 
          ? "bg-white/5 border-white/10 hover:border-white/20" 
          : "bg-white/5 border-white/5 opacity-50"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-white font-medium">
              {documentTypeLabels[rule.documentType]}
            </span>
            <span className="text-white/40">→</span>
            <span className="text-cyan-400 font-medium">
              {departmentLabels[rule.department]}
            </span>
            <span className={cn("text-xs font-medium uppercase px-2 py-1 rounded", priorityColors[rule.priority])}>
              {rule.priority}
            </span>
          </div>
          
          <div className="flex items-center gap-2 mb-3">
            <div className={cn(
              "px-3 py-1 rounded-lg text-xs font-medium text-white bg-gradient-to-r",
              actionColors[rule.action]
            )}>
              {rule.action === 'auto' && '⚡ Auto-Route'}
              {rule.action === 'manual' && '👁 Manual Review'}
              {rule.action === 'review' && '🔍 Route + Review'}
            </div>
          </div>

          {rule.keywords && rule.keywords.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {rule.keywords.map((keyword, i) => (
                <span
                  key={i}
                  className="text-xs px-2 py-1 bg-white/5 border border-white/10 rounded text-white/60"
                >
                  {keyword}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggle}
            className={cn(
              "px-3 py-1 rounded-lg text-xs font-medium transition-colors",
              rule.enabled
                ? "bg-green-500/20 text-green-400 hover:bg-green-500/30"
                : "bg-white/5 text-white/40 hover:bg-white/10"
            )}
          >
            {rule.enabled ? 'Enabled' : 'Disabled'}
          </button>
          <button
            onClick={onEdit}
            className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={onDelete}
            className="p-2 text-red-400/60 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
