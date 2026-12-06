import { create } from 'zustand';
import { AppSettings, DEFAULT_SETTINGS, PortalCredential } from '@/types/settings';
import { settingsAPI } from '@/services/taskade-api';

type SaveStatus = 'idle' | 'loading' | 'saving' | 'saved' | 'error';

interface SettingsStore {
  settings: AppSettings;
  saveStatus: SaveStatus;
  saveError: string | null;
  nodeId: string | null;
  isDirty: boolean;

  loadSettings: () => Promise<void>;
  saveSettings: () => Promise<void>;
  updateSettings: (patch: DeepPartial<AppSettings>) => void;
  resetToDefaults: () => void;

  // Credential helpers
  addCredential: (cred: PortalCredential) => void;
  updateCredential: (id: string, patch: Partial<PortalCredential>) => void;
  deleteCredential: (id: string) => void;
  testCredential: (id: string) => Promise<boolean>;
}

type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

function deepMerge<T extends object>(base: T, patch: DeepPartial<T>): T {
  const result = { ...base };
  for (const key of Object.keys(patch) as (keyof T)[]) {
    const patchVal = patch[key];
    const baseVal  = base[key];
    if (
      patchVal !== undefined &&
      patchVal !== null &&
      typeof patchVal === 'object' &&
      !Array.isArray(patchVal) &&
      typeof baseVal === 'object' &&
      !Array.isArray(baseVal)
    ) {
      result[key] = deepMerge(baseVal as object, patchVal as DeepPartial<object>) as T[typeof key];
    } else if (patchVal !== undefined) {
      result[key] = patchVal as T[typeof key];
    }
  }
  return result;
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings:   DEFAULT_SETTINGS,
  saveStatus: 'idle',
  saveError:  null,
  nodeId:     null,
  isDirty:    false,

  loadSettings: async () => {
    set({ saveStatus: 'loading', saveError: null });
    try {
      const loaded = await settingsAPI.load();
      const nodeId = await settingsAPI.getNodeId();
      if (loaded) {
        // Merge loaded settings over defaults to fill in any new keys
        set({
          settings:   deepMerge(DEFAULT_SETTINGS, loaded as DeepPartial<AppSettings>),
          nodeId,
          saveStatus: 'idle',
          isDirty:    false,
        });
      } else {
        // No saved settings yet — use defaults, save them
        set({ saveStatus: 'saving' });
        const newNodeId = await settingsAPI.save(DEFAULT_SETTINGS);
        set({ nodeId: newNodeId, saveStatus: 'idle', isDirty: false });
      }
    } catch (err: any) {
      set({ saveStatus: 'error', saveError: err?.message ?? 'Failed to load settings' });
    }
  },

  saveSettings: async () => {
    const { settings, nodeId } = get();
    set({ saveStatus: 'saving', saveError: null });
    try {
      const stamped  = { ...settings, lastSaved: new Date().toISOString() };
      const savedId  = await settingsAPI.save(stamped, nodeId ?? undefined);
      set({
        settings:   stamped,
        nodeId:     savedId,
        saveStatus: 'saved',
        isDirty:    false,
      });
      // Return to idle after 2s
      setTimeout(() => set(s => s.saveStatus === 'saved' ? { saveStatus: 'idle' } : {}), 2000);
    } catch (err: any) {
      set({ saveStatus: 'error', saveError: err?.message ?? 'Failed to save settings' });
    }
  },

  updateSettings: (patch) => {
    set(state => ({
      settings: deepMerge(state.settings, patch),
      isDirty:  true,
      saveStatus: state.saveStatus === 'saved' ? 'idle' : state.saveStatus,
    }));
  },

  resetToDefaults: () => {
    set({ settings: { ...DEFAULT_SETTINGS, lastSaved: null }, isDirty: true });
  },

  addCredential: (cred) => {
    set(state => ({
      settings: {
        ...state.settings,
        portalCredentials: [...state.settings.portalCredentials, cred],
      },
      isDirty: true,
    }));
  },

  updateCredential: (id, patch) => {
    set(state => ({
      settings: {
        ...state.settings,
        portalCredentials: state.settings.portalCredentials.map(c =>
          c.id === id ? { ...c, ...patch } : c
        ),
      },
      isDirty: true,
    }));
  },

  deleteCredential: (id) => {
    set(state => ({
      settings: {
        ...state.settings,
        portalCredentials: state.settings.portalCredentials.filter(c => c.id !== id),
      },
      isDirty: true,
    }));
  },

  testCredential: async (id) => {
    const cred = get().settings.portalCredentials.find(c => c.id === id);
    if (!cred) return false;
    try {
      // Simple reachability test — real Availity auth would use OAuth2
      const res = await fetch(cred.endpoint, { method: 'HEAD', signal: AbortSignal.timeout(5000) });
      const ok = res.status < 500;
      get().updateCredential(id, {
        lastVerified: ok ? new Date().toISOString() : null,
      });
      return ok;
    } catch {
      get().updateCredential(id, { lastVerified: null });
      return false;
    }
  },
}));
