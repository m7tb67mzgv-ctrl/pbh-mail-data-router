import axios from 'axios';

const api = axios.create({
  baseURL: '/api/taskade',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Project IDs from the workspace
export const PROJECT_IDS = {
  INTAKE: 'ACuwFdiVnTyknrmj',
  TEAM: 'BGexVH4WWFzKRHgp',
  ROUTING: 'mKGafk4dCPYaqCoD',
  ANALYTICS: 'BAweoikS7a1pRZYk',
  DOCUMENTS: 'QfxxwB95RwhnnuCT',
} as const;

// Types for API responses
export interface TaskadeNode {
  id: string;
  fieldValues: Record<string, any>;
  parentId: string | null;
}

export interface NodesResponse {
  ok: boolean;
  payload: {
    nodes: TaskadeNode[];
  };
}

// Medical Records Intake API
export const intakeAPI = {
  async getAll(): Promise<TaskadeNode[]> {
    const { data } = await api.get<NodesResponse>(`/projects/${PROJECT_IDS.INTAKE}/nodes`);
    return data.payload.nodes;
  },

  async create(record: {
    '/text': string;
    '/attributes/@rec01'?: string; // Patient Name
    '/attributes/@rec02'?: string; // Record ID
    '/attributes/@rec04'?: string; // Priority
    '/attributes/@rec05'?: string; // Status
    '/attributes/@rec06'?: string; // Assigned To
    '/attributes/@rec07'?: string; // Intake Date
    '/attributes/@7KNE0'?: string; // Company Name
    '/attributes/@rec08'?: string; // Notes
  }) {
    const { data } = await api.post(`/projects/${PROJECT_IDS.INTAKE}/nodes`, record);
    return data;
  },

  async update(nodeId: string, updates: Record<string, any>) {
    const { data } = await api.patch(`/projects/${PROJECT_IDS.INTAKE}/nodes/${nodeId}`, updates);
    return data;
  },

  async delete(nodeId: string) {
    const { data } = await api.delete(`/projects/${PROJECT_IDS.INTAKE}/nodes/${nodeId}`);
    return data;
  },
};

// Team Directory API
export const teamAPI = {
  async getAll(): Promise<TaskadeNode[]> {
    const { data } = await api.get<NodesResponse>(`/projects/${PROJECT_IDS.TEAM}/nodes`);
    return data.payload.nodes;
  },

  async update(nodeId: string, updates: {
    '/attributes/@tm05'?: string; // Status
    '/attributes/@tm06'?: string; // Coverage Level
  }) {
    const { data } = await api.patch(`/projects/${PROJECT_IDS.TEAM}/nodes/${nodeId}`, updates);
    return data;
  },
};

// Analytics & Metrics API
export const analyticsAPI = {
  async getAll(): Promise<TaskadeNode[]> {
    const { data } = await api.get<NodesResponse>(`/projects/${PROJECT_IDS.ANALYTICS}/nodes`);
    return data.payload.nodes;
  },

  async create(metric: {
    '/text': string;
    '/attributes/@met01'?: string; // Metric Name
    '/attributes/@met02'?: number; // Value
    '/attributes/@met03'?: string; // Category
    '/attributes/@met04'?: string; // Last Updated
    '/attributes/@met05'?: string; // Event Type
  }) {
    const { data } = await api.post(`/projects/${PROJECT_IDS.ANALYTICS}/nodes`, metric);
    return data;
  },
};

// Document Repository API
export const documentsAPI = {
  async getAll(): Promise<TaskadeNode[]> {
    const { data } = await api.get<NodesResponse>(`/projects/${PROJECT_IDS.DOCUMENTS}/nodes`);
    return data.payload.nodes;
  },

  async create(document: {
    '/text': string;
    '/attributes/@doc01'?: string; // Document Type
    '/attributes/@doc02'?: string; // Version
    '/attributes/@doc03'?: string; // File URL
    '/attributes/@doc04'?: string; // Last Modified
    '/attributes/note'?: string; // Description
  }) {
    const { data } = await api.post(`/projects/${PROJECT_IDS.DOCUMENTS}/nodes`, document);
    return data;
  },
};

// Routing Rules API
// Rules are stored as nodes where:
//   /text        = human-readable label (e.g. "claim_denial → billing [auto]")
//   /attributes/note = JSON serialized RoutingRule object
export const routingAPI = {
  async getAll(): Promise<TaskadeNode[]> {
    const { data } = await api.get<NodesResponse>(`/projects/${PROJECT_IDS.ROUTING}/nodes`);
    return data.payload.nodes;
  },

  async create(rule: import('@/types/routing').RoutingRule): Promise<{ nodeId: string }> {
    const label = `${rule.documentType} → ${rule.department} [${rule.action}]`;
    const { data } = await api.post(`/projects/${PROJECT_IDS.ROUTING}/nodes`, {
      '/text': label,
      '/attributes/note': JSON.stringify(rule),
    });
    // API returns the created node id
    return { nodeId: data?.payload?.node?.id ?? data?.payload?.id ?? '' };
  },

  async update(nodeId: string, rule: import('@/types/routing').RoutingRule): Promise<void> {
    const label = `${rule.documentType} → ${rule.department} [${rule.action}]`;
    await api.patch(`/projects/${PROJECT_IDS.ROUTING}/nodes/${nodeId}`, {
      '/text': label,
      '/attributes/note': JSON.stringify(rule),
    });
  },

  async delete(nodeId: string): Promise<void> {
    await api.delete(`/projects/${PROJECT_IDS.ROUTING}/nodes/${nodeId}`);
  },
};

// Insurance Portal Rules API
// Stored in the same Routing Rules project but with type tag "[portal]" prefix in /text
export const portalRulesAPI = {
  async getAll(): Promise<TaskadeNode[]> {
    const { data } = await api.get<NodesResponse>(`/projects/${PROJECT_IDS.ROUTING}/nodes`);
    // Only return nodes tagged as portal rules
    return (data.payload.nodes || []).filter((n: TaskadeNode) =>
      (n.fieldValues?.['/text'] ?? '').startsWith('[portal]')
    );
  },

  async create(rule: import('@/types/routing').InsurancePortalRule): Promise<{ nodeId: string }> {
    const label = `[portal] ${rule.payer} | ${rule.documentType} → ${rule.department} [${rule.action}]`;
    const { data } = await api.post(`/projects/${PROJECT_IDS.ROUTING}/nodes`, {
      '/text': label,
      '/attributes/note': JSON.stringify({ __type: 'InsurancePortalRule', ...rule }),
    });
    return { nodeId: data?.payload?.node?.id ?? data?.payload?.id ?? '' };
  },

  async update(nodeId: string, rule: import('@/types/routing').InsurancePortalRule): Promise<void> {
    const label = `[portal] ${rule.payer} | ${rule.documentType} → ${rule.department} [${rule.action}]`;
    await api.patch(`/projects/${PROJECT_IDS.ROUTING}/nodes/${nodeId}`, {
      '/text': label,
      '/attributes/note': JSON.stringify({ __type: 'InsurancePortalRule', ...rule }),
    });
  },

  async delete(nodeId: string): Promise<void> {
    await api.delete(`/projects/${PROJECT_IDS.ROUTING}/nodes/${nodeId}`);
  },
};

// App Settings API
// Stored as a single node in the Routing Rules project tagged "[settings]"
export const settingsAPI = {
  async load(): Promise<import('@/types/settings').AppSettings | null> {
    const { data } = await api.get<NodesResponse>(`/projects/${PROJECT_IDS.ROUTING}/nodes`);
    const nodes = data.payload.nodes ?? [];
    const node = nodes.find((n: TaskadeNode) =>
      (n.fieldValues?.['/text'] ?? '').startsWith('[settings]')
    );
    if (!node) return null;
    const raw = node.fieldValues?.['/attributes/note'];
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.__type === 'AppSettings') {
        const { __type, ...settings } = parsed;
        return settings as import('@/types/settings').AppSettings;
      }
      return null;
    } catch {
      return null;
    }
  },

  async save(
    settings: import('@/types/settings').AppSettings,
    existingNodeId?: string
  ): Promise<string> {
    const payload = {
      '/text': '[settings] App Configuration',
      '/attributes/note': JSON.stringify({ __type: 'AppSettings', ...settings }),
    };
    if (existingNodeId) {
      await api.patch(`/projects/${PROJECT_IDS.ROUTING}/nodes/${existingNodeId}`, payload);
      return existingNodeId;
    }
    const { data } = await api.post(`/projects/${PROJECT_IDS.ROUTING}/nodes`, payload);
    return data?.payload?.node?.id ?? data?.payload?.id ?? '';
  },

  async getNodeId(): Promise<string | null> {
    const { data } = await api.get<NodesResponse>(`/projects/${PROJECT_IDS.ROUTING}/nodes`);
    const nodes = data.payload.nodes ?? [];
    const node = nodes.find((n: TaskadeNode) =>
      (n.fieldValues?.['/text'] ?? '').startsWith('[settings]')
    );
    return node?.id ?? null;
  },
};

export default api;
