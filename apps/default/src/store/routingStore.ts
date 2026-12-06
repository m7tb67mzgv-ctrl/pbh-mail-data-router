import { create } from 'zustand';
import { RoutingRule, IngestedDocument, Department, RoutingAction, DocumentType } from '@/types/routing';
import { routingAPI } from '@/services/taskade-api';

type SyncStatus = 'idle' | 'loading' | 'saving' | 'error';

interface RoutingStore {
  rules: RoutingRule[];
  documents: IngestedDocument[];

  // Sync state
  syncStatus: SyncStatus;
  syncError: string | null;
  // Maps rule.id → Taskade node id for update/delete
  nodeIdMap: Record<string, string>;

  // Backend sync
  loadFromBackend: () => Promise<void>;

  // Rule management (all sync to backend)
  addRule: (rule: RoutingRule) => Promise<void>;
  updateRule: (id: string, updates: Partial<RoutingRule>) => Promise<void>;
  deleteRule: (id: string) => Promise<void>;
  setRules: (rules: RoutingRule[]) => void;

  // Document management
  addDocument: (doc: IngestedDocument) => void;
  routeDocument: (id: string, department: Department, action: RoutingAction) => void;
  bulkRouteDocuments: (ids: string[], department: Department) => void;
  setDocuments: (docs: IngestedDocument[]) => void;

  // Auto-routing logic
  autoRouteDocument: (doc: IngestedDocument) => IngestedDocument;
}

// Default routing rules for common scenarios
const defaultRules: RoutingRule[] = [
  {
    id: 'rule_default_denials',
    documentType: 'claim_denial',
    department: 'billing',
    action: 'auto',
    priority: 'high',
    enabled: true,
    keywords: ['denial', 'denied', 'rejected'],
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString()
  },
  {
    id: 'rule_default_auth',
    documentType: 'authorization_request',
    department: 'authorization',
    action: 'auto',
    priority: 'urgent',
    enabled: true,
    keywords: ['authorization', 'auth', 'prior auth'],
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString()
  },
  {
    id: 'rule_default_payment',
    documentType: 'payment_eob',
    department: 'billing',
    action: 'auto',
    priority: 'normal',
    enabled: true,
    keywords: ['payment', 'eob', 'remittance'],
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString()
  },
  {
    id: 'rule_default_medical_records',
    documentType: 'medical_records_request',
    department: 'medical_records',
    action: 'auto',
    priority: 'high',
    enabled: true,
    keywords: ['medical records', 'chart', 'documentation'],
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString()
  },
  {
    id: 'rule_default_doc_request',
    documentType: 'documentation_request',
    department: 'clinical',
    action: 'review',
    priority: 'high',
    enabled: true,
    keywords: ['documentation', 'additional information', 'supporting docs'],
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString()
  },
  {
    id: 'rule_default_appeals',
    documentType: 'appeal_notice',
    department: 'appeals',
    action: 'auto',
    priority: 'urgent',
    enabled: true,
    keywords: ['appeal', 'reconsideration'],
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString()
  },
  {
    id: 'rule_default_audit',
    documentType: 'audit_request',
    department: 'compliance',
    action: 'review',
    priority: 'urgent',
    enabled: true,
    keywords: ['audit', 'review', 'compliance'],
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString()
  },
  {
    id: 'rule_default_correspondence',
    documentType: 'correspondence',
    department: 'unassigned',
    action: 'manual',
    priority: 'normal',
    enabled: true,
    keywords: [],
    createdAt: new Date().toISOString(),
    modifiedAt: new Date().toISOString()
  }
];

// Sample ingested documents for demo
const sampleDocuments: IngestedDocument[] = [
  {
    id: 'doc_001',
    externalId: 'AVLTY-20250128-001',
    source: 'Availity Portal',
    documentType: 'claim_denial',
    receivedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    patientName: 'Sarah Martinez',
    memberNumber: 'BCBS-892034',
    payer: 'Blue Cross Blue Shield',
    routingAction: 'auto',
    status: 'routed',
    routedTo: 'billing',
    metadata: {
      urgency: 'high',
      amount: 2500,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
    }
  },
  {
    id: 'doc_002',
    externalId: 'AVLTY-20250128-002',
    source: 'Email Notification',
    documentType: 'authorization_request',
    receivedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    patientName: 'James Thompson',
    memberNumber: 'UHC-445821',
    payer: 'UnitedHealthcare',
    routingAction: 'auto',
    status: 'routed',
    routedTo: 'authorization',
    metadata: {
      urgency: 'urgent',
      dueDate: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
    }
  },
  {
    id: 'doc_003',
    externalId: 'AVLTY-20250128-003',
    source: 'Availity Portal',
    documentType: 'medical_records_request',
    receivedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    patientName: 'Emily Chen',
    memberNumber: 'AETNA-772910',
    payer: 'Aetna',
    routingAction: 'manual',
    status: 'pending',
    metadata: {
      urgency: 'high',
      pageCount: 45
    }
  },
  {
    id: 'doc_004',
    externalId: 'AVLTY-20250128-004',
    source: 'Payer Portal Direct',
    documentType: 'correspondence',
    receivedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    patientName: 'Michael Roberts',
    memberNumber: 'CIGNA-338492',
    payer: 'Cigna',
    routingAction: 'manual',
    status: 'pending',
    metadata: {
      urgency: 'normal'
    }
  },
  {
    id: 'doc_005',
    externalId: 'AVLTY-20250128-005',
    source: 'Email Notification',
    documentType: 'payment_eob',
    receivedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    patientName: 'Lisa Anderson',
    memberNumber: 'BCBS-556781',
    payer: 'Blue Cross Blue Shield',
    routingAction: 'auto',
    status: 'routed',
    routedTo: 'billing',
    metadata: {
      urgency: 'normal',
      amount: 1250
    }
  },
  {
    id: 'doc_006',
    externalId: 'AVLTY-20250128-006',
    source: 'Availity Portal',
    documentType: 'documentation_request',
    receivedAt: new Date().toISOString(),
    patientName: 'David Wilson',
    memberNumber: 'UHC-992047',
    payer: 'UnitedHealthcare',
    routingAction: 'review',
    status: 'pending',
    metadata: {
      urgency: 'high',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    }
  }
];

export const useRoutingStore = create<RoutingStore>((set, get) => ({
  rules: defaultRules,
  documents: sampleDocuments,
  syncStatus: 'idle',
  syncError: null,
  nodeIdMap: {},

  // ── Backend sync ────────────────────────────────────────────────────────────

  loadFromBackend: async () => {
    set({ syncStatus: 'loading', syncError: null });
    try {
      const nodes = await routingAPI.getAll();
      // Filter to nodes that have a serialized rule in their note field
      const backendRules: RoutingRule[] = [];
      const newNodeIdMap: Record<string, string> = {};

      for (const node of nodes) {
        const raw = node.fieldValues?.['/attributes/note'];
        if (!raw) continue;
        try {
          const rule = JSON.parse(raw) as RoutingRule;
          if (rule?.id && rule?.documentType && rule?.department) {
            backendRules.push(rule);
            newNodeIdMap[rule.id] = node.id;
          }
        } catch {
          // Not a rule node (e.g. the old text-only nodes), skip
        }
      }

      if (backendRules.length > 0) {
        // Backend has authoritative rules — use them
        set({ rules: backendRules, nodeIdMap: newNodeIdMap, syncStatus: 'idle' });
      } else {
        // Backend is empty — seed it with the default rules
        set({ syncStatus: 'saving' });
        const nodeIdMap: Record<string, string> = {};
        for (const rule of defaultRules) {
          try {
            const result = await routingAPI.create(rule);
            if (result.nodeId) nodeIdMap[rule.id] = result.nodeId;
          } catch {
            // continue seeding even if one fails
          }
        }
        set({ nodeIdMap, syncStatus: 'idle' });
      }
    } catch (err: any) {
      set({ syncStatus: 'error', syncError: err?.message ?? 'Failed to load routing rules' });
    }
  },

  // ── Rule management ─────────────────────────────────────────────────────────

  addRule: async (rule) => {
    // Optimistic update
    set((state) => ({ rules: [...state.rules, rule], syncStatus: 'saving' }));
    try {
      const result = await routingAPI.create(rule);
      if (result.nodeId) {
        set((state) => ({
          nodeIdMap: { ...state.nodeIdMap, [rule.id]: result.nodeId },
          syncStatus: 'idle',
        }));
      } else {
        set({ syncStatus: 'idle' });
      }
    } catch (err: any) {
      set({ syncStatus: 'error', syncError: err?.message ?? 'Failed to save rule' });
    }
  },

  updateRule: async (id, updates) => {
    const { rules, nodeIdMap } = get();
    const existing = rules.find(r => r.id === id);
    if (!existing) return;
    const updated = { ...existing, ...updates, modifiedAt: new Date().toISOString() };

    // Optimistic update
    set((state) => ({
      rules: state.rules.map(r => r.id === id ? updated : r),
      syncStatus: 'saving',
    }));

    const nodeId = nodeIdMap[id];
    if (nodeId) {
      try {
        await routingAPI.update(nodeId, updated);
        set({ syncStatus: 'idle' });
      } catch (err: any) {
        set({ syncStatus: 'error', syncError: err?.message ?? 'Failed to update rule' });
      }
    } else {
      // No backend node yet — create it
      try {
        const result = await routingAPI.create(updated);
        if (result.nodeId) {
          set((state) => ({
            nodeIdMap: { ...state.nodeIdMap, [id]: result.nodeId },
            syncStatus: 'idle',
          }));
        } else {
          set({ syncStatus: 'idle' });
        }
      } catch (err: any) {
        set({ syncStatus: 'error', syncError: err?.message ?? 'Failed to sync rule' });
      }
    }
  },

  deleteRule: async (id) => {
    const { nodeIdMap } = get();
    // Optimistic update
    set((state) => ({
      rules: state.rules.filter(r => r.id !== id),
      syncStatus: 'saving',
    }));
    const nodeId = nodeIdMap[id];
    if (nodeId) {
      try {
        await routingAPI.delete(nodeId);
        set((state) => {
          const { [id]: _, ...rest } = state.nodeIdMap;
          return { nodeIdMap: rest, syncStatus: 'idle' };
        });
      } catch (err: any) {
        set({ syncStatus: 'error', syncError: err?.message ?? 'Failed to delete rule' });
      }
    } else {
      set({ syncStatus: 'idle' });
    }
  },

  setRules: (rules) => set({ rules }),

  // ── Document management ─────────────────────────────────────────────────────

  addDocument: (doc) => {
    const routedDoc = get().autoRouteDocument(doc);
    set((state) => ({
      documents: [routedDoc, ...state.documents]
    }));
  },

  routeDocument: (id, department, action) => set((state) => ({
    documents: state.documents.map(d =>
      d.id === id
        ? { ...d, routedTo: department, routingAction: action, status: 'routed' as const }
        : d
    )
  })),

  bulkRouteDocuments: (ids, department) => set((state) => ({
    documents: state.documents.map(d =>
      ids.includes(d.id)
        ? { ...d, routedTo: department, routingAction: 'manual' as RoutingAction, status: 'routed' as const }
        : d
    )
  })),

  setDocuments: (documents) => set({ documents }),

  autoRouteDocument: (doc) => {
    const { rules } = get();
    const matchingRule = rules.find(rule =>
      rule.enabled && rule.documentType === doc.documentType
    );
    if (matchingRule && matchingRule.action === 'auto') {
      return {
        ...doc,
        routedTo: matchingRule.department,
        routingAction: matchingRule.action,
        status: 'routed' as const
      };
    }
    return { ...doc, status: 'pending' as const };
  }
}));
