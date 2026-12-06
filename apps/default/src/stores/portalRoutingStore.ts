import { create } from 'zustand';
import { InsurancePortalRule, KnownPayer, DocumentType, Department } from '@/types/routing';
import { portalRulesAPI } from '@/services/taskade-api';

type SyncStatus = 'idle' | 'loading' | 'saving' | 'error';

interface PortalRoutingStore {
  rules: InsurancePortalRule[];
  syncStatus: SyncStatus;
  syncError: string | null;
  nodeIdMap: Record<string, string>; // rule.id → taskade node id

  loadFromBackend: () => Promise<void>;
  addRule: (rule: InsurancePortalRule) => Promise<void>;
  updateRule: (id: string, updates: Partial<InsurancePortalRule>) => Promise<void>;
  deleteRule: (id: string) => Promise<void>;
}

// Default insurance portal routing rules — payer-specific configs
const defaultPortalRules: InsurancePortalRule[] = [
  {
    id: 'portal_anthem_denial',
    payer: 'Anthem Blue Cross',
    documentType: 'claim_denial',
    department: 'appeals',
    submissionMethod: 'availity_api',
    action: 'review_then_submit',
    priority: 'urgent',
    slaHours: 24,
    enabled: true,
    requiresDualReview: true,
    notes: 'Anthem denials require appeals team review + dual sign-off before resubmission via Availity.',
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
  },
  {
    id: 'portal_anthem_auth',
    payer: 'Anthem Blue Cross',
    documentType: 'authorization_request',
    department: 'authorization',
    submissionMethod: 'availity_api',
    action: 'auto_submit',
    priority: 'urgent',
    slaHours: 4,
    enabled: true,
    requiresDualReview: false,
    notes: 'Anthem prior auth requests submit automatically via Availity. SLA: 4 hours.',
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
  },
  {
    id: 'portal_uhc_records',
    payer: 'UnitedHealthcare',
    documentType: 'medical_records_request',
    department: 'medical_records',
    submissionMethod: 'availity_api',
    action: 'review_then_submit',
    priority: 'high',
    slaHours: 48,
    enabled: true,
    requiresDualReview: false,
    notes: 'UHC medical record requests go to Medical Records for prep before Availity submission.',
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
  },
  {
    id: 'portal_uhc_denial',
    payer: 'UnitedHealthcare',
    documentType: 'claim_denial',
    department: 'appeals',
    submissionMethod: 'availity_api',
    action: 'review_then_submit',
    priority: 'urgent',
    slaHours: 48,
    enabled: true,
    requiresDualReview: true,
    notes: 'UHC has a 90-day appeal window. Dual review required for all denial resubmissions.',
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
  },
  {
    id: 'portal_aetna_prior_auth',
    payer: 'Aetna',
    documentType: 'prior_authorization',
    department: 'authorization',
    submissionMethod: 'availity_api',
    action: 'auto_submit',
    priority: 'urgent',
    slaHours: 2,
    enabled: true,
    requiresDualReview: false,
    notes: 'Aetna prior auth — urgent SLA. Auto-submit via Availity immediately on receipt.',
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
  },
  {
    id: 'portal_aetna_documentation',
    payer: 'Aetna',
    documentType: 'documentation_request',
    department: 'clinical',
    submissionMethod: 'availity_api',
    action: 'review_then_submit',
    priority: 'high',
    slaHours: 72,
    enabled: true,
    requiresDualReview: false,
    notes: 'Aetna documentation requests routed to Clinical for physician notes before submission.',
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
  },
  {
    id: 'portal_medicare_records',
    payer: 'Medicare',
    documentType: 'medical_records_request',
    department: 'compliance',
    submissionMethod: 'mail',
    action: 'review_then_submit',
    priority: 'urgent',
    slaHours: 24,
    enabled: true,
    requiresDualReview: true,
    notes: 'Medicare record requests require Compliance review and physical mail submission. CRITICAL: 30-day Florida deadline.',
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
  },
  {
    id: 'portal_medicare_audit',
    payer: 'Medicare',
    documentType: 'audit_request',
    department: 'compliance',
    submissionMethod: 'mail',
    action: 'review_then_submit',
    priority: 'urgent',
    slaHours: 12,
    enabled: true,
    requiresDualReview: true,
    notes: 'Medicare RAC/CERT audits — Compliance + executive leadership must review. Physical mail only.',
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
  },
  {
    id: 'portal_medicaid_auth',
    payer: 'Medicaid',
    documentType: 'authorization_request',
    department: 'authorization',
    submissionMethod: 'payer_portal',
    action: 'review_then_submit',
    priority: 'high',
    slaHours: 24,
    enabled: true,
    requiresDualReview: false,
    notes: 'Medicaid auth requests require manual portal submission. Availity not supported for FL Medicaid.',
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
  },
  {
    id: 'portal_wildcard_eob',
    payer: '*',
    documentType: 'payment_eob',
    department: 'billing',
    submissionMethod: 'availity_api',
    action: 'auto_submit',
    priority: 'normal',
    slaHours: 0,
    enabled: true,
    requiresDualReview: false,
    notes: 'All EOBs auto-route to Billing. No SLA — informational only.',
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString(),
  },
];

export const usePortalRoutingStore = create<PortalRoutingStore>((set, get) => ({
  rules: defaultPortalRules,
  syncStatus: 'idle',
  syncError: null,
  nodeIdMap: {},

  loadFromBackend: async () => {
    set({ syncStatus: 'loading', syncError: null });
    try {
      const nodes = await portalRulesAPI.getAll();
      const backendRules: InsurancePortalRule[] = [];
      const newNodeIdMap: Record<string, string> = {};

      for (const node of nodes) {
        const raw = node.fieldValues?.['/attributes/note'];
        if (!raw) continue;
        try {
          const parsed = JSON.parse(raw);
          if (parsed?.__type === 'InsurancePortalRule' && parsed?.id) {
            const { __type, ...rule } = parsed;
            backendRules.push(rule as InsurancePortalRule);
            newNodeIdMap[rule.id] = node.id;
          }
        } catch { /* skip malformed */ }
      }

      if (backendRules.length > 0) {
        set({ rules: backendRules, nodeIdMap: newNodeIdMap, syncStatus: 'idle' });
      } else {
        // Seed defaults to backend
        set({ syncStatus: 'saving' });
        const nodeIdMap: Record<string, string> = {};
        for (const rule of defaultPortalRules) {
          try {
            const result = await portalRulesAPI.create(rule);
            if (result.nodeId) nodeIdMap[rule.id] = result.nodeId;
          } catch { /* continue */ }
        }
        set({ nodeIdMap, syncStatus: 'idle' });
      }
    } catch (err: any) {
      set({ syncStatus: 'error', syncError: err?.message ?? 'Failed to load portal rules' });
    }
  },

  addRule: async (rule) => {
    set((state) => ({ rules: [...state.rules, rule], syncStatus: 'saving' }));
    try {
      const result = await portalRulesAPI.create(rule);
      if (result.nodeId) {
        set((state) => ({
          nodeIdMap: { ...state.nodeIdMap, [rule.id]: result.nodeId },
          syncStatus: 'idle',
        }));
      } else {
        set({ syncStatus: 'idle' });
      }
    } catch (err: any) {
      set({ syncStatus: 'error', syncError: err?.message ?? 'Failed to save portal rule' });
    }
  },

  updateRule: async (id, updates) => {
    const { rules, nodeIdMap } = get();
    const existing = rules.find(r => r.id === id);
    if (!existing) return;
    const updated: InsurancePortalRule = { ...existing, ...updates, modifiedAt: new Date().toISOString() };

    set((state) => ({
      rules: state.rules.map(r => r.id === id ? updated : r),
      syncStatus: 'saving',
    }));

    const nodeId = nodeIdMap[id];
    if (nodeId) {
      try {
        await portalRulesAPI.update(nodeId, updated);
        set({ syncStatus: 'idle' });
      } catch (err: any) {
        set({ syncStatus: 'error', syncError: err?.message ?? 'Failed to update portal rule' });
      }
    } else {
      try {
        const result = await portalRulesAPI.create(updated);
        if (result.nodeId) {
          set((state) => ({
            nodeIdMap: { ...state.nodeIdMap, [id]: result.nodeId },
            syncStatus: 'idle',
          }));
        } else {
          set({ syncStatus: 'idle' });
        }
      } catch (err: any) {
        set({ syncStatus: 'error', syncError: err?.message ?? 'Failed to sync portal rule' });
      }
    }
  },

  deleteRule: async (id) => {
    const { nodeIdMap } = get();
    set((state) => ({
      rules: state.rules.filter(r => r.id !== id),
      syncStatus: 'saving',
    }));
    const nodeId = nodeIdMap[id];
    if (nodeId) {
      try {
        await portalRulesAPI.delete(nodeId);
        set((state) => {
          const { [id]: _, ...rest } = state.nodeIdMap;
          return { nodeIdMap: rest, syncStatus: 'idle' };
        });
      } catch (err: any) {
        set({ syncStatus: 'error', syncError: err?.message ?? 'Failed to delete portal rule' });
      }
    } else {
      set({ syncStatus: 'idle' });
    }
  },
}));
