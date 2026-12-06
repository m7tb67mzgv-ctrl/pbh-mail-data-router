/**
 * NavigationContext
 * Provides a `navigate(tab, view)` function that any component can call
 * to trigger live sidebar navigation — no prop-drilling required.
 *
 * Also tracks a `navHistory` log of every destination visited during the
 * current Workspace Assistant session, so the breadcrumb trail can display it.
 */

import { createContext, useContext, useState, useCallback } from 'react';
import type { ActiveTab, GeneralView, PhiView } from '../components/Sidebar';

export type NavTarget =
  | { tab: 'general'; view: GeneralView }
  | { tab: 'phi';     view: PhiView };

export interface NavHistoryEntry {
  /** Destination key from NAV_DESTINATIONS */
  key: string;
  /** Human-readable label */
  label: string;
  /** ISO timestamp of when the user navigated */
  visitedAt: string;
  target: NavTarget;
}

interface NavigationContextValue {
  navigate: (target: NavTarget) => void;
  /** Full ordered history of destinations visited this session */
  navHistory: NavHistoryEntry[];
  /** Record a visit — called by NavButton when user clicks */
  recordVisit: (key: string) => void;
  /** Clear the trail (e.g. on new conversation) */
  clearHistory: () => void;
}

export const NavigationContext = createContext<NavigationContextValue>({
  navigate: () => {},
  navHistory: [],
  recordVisit: () => {},
  clearHistory: () => {},
});

export function useAppNavigate() {
  return useContext(NavigationContext);
}

/**
 * Hook for App.tsx — returns the full provider value including history state.
 * Call this once at the app root and pass the value into NavigationContext.Provider.
 */
export function useNavigationProvider(
  onNavigate: (target: NavTarget) => void,
): NavigationContextValue {
  const [navHistory, setNavHistory] = useState<NavHistoryEntry[]>([]);

  const recordVisit = useCallback((key: string) => {
    // Lazy import to avoid circular — resolved at call time
    const dest = NAV_DESTINATIONS[key.toLowerCase().trim()];
    if (!dest) return;

    setNavHistory(prev => {
      // Move to front if already exists, otherwise prepend (max 12 entries)
      const filtered = prev.filter(e => e.key !== key.toLowerCase().trim());
      const entry: NavHistoryEntry = {
        key: key.toLowerCase().trim(),
        label: dest.label,
        visitedAt: new Date().toISOString(),
        target: dest.target,
      };
      return [entry, ...filtered].slice(0, 12);
    });
  }, []);

  const navigate = useCallback((target: NavTarget) => {
    onNavigate(target);
  }, [onNavigate]);

  const clearHistory = useCallback(() => setNavHistory([]), []);

  return { navigate, navHistory, recordVisit, clearHistory };
}

// ── Canonical destination registry ──────────────────────────────────────────
// The agent embeds NAVIGATE[key] tags in its responses.
// This map resolves each key → actual NavTarget.

export const NAV_DESTINATIONS: Record<string, { target: NavTarget; label: string; description: string }> = {
  // General tab
  dashboard:   { target: { tab: 'general', view: 'dashboard'  }, label: 'Dashboard',         description: 'Main overview and stats'         },
  assistant:   { target: { tab: 'general', view: 'assistant'  }, label: 'AI Assistant',       description: 'Workspace Assistant chat'        },
  flowchart:   { target: { tab: 'general', view: 'flowchart'  }, label: 'Routing Rules',      description: 'Visual routing flowchart'        },
  routing:     { target: { tab: 'general', view: 'routing'    }, label: 'Smart Routing',      description: 'Intelligent routing configuration'},
  docs:        { target: { tab: 'general', view: 'docs'       }, label: 'Documents',          description: 'Document repository & templates' },
  workflows:   { target: { tab: 'general', view: 'workflows'  }, label: 'Workflows',          description: 'Automation workflow monitor'     },
  export:      { target: { tab: 'general', view: 'export'     }, label: 'Export',             description: 'Export reports and data'         },
  settings:    { target: { tab: 'general', view: 'settings'   }, label: 'Settings',           description: 'System configuration'            },
  // PHI tab
  records:     { target: { tab: 'phi',     view: 'records'    }, label: 'Intake Records',     description: 'Active medical records'          },
  availity:    { target: { tab: 'phi',     view: 'availity'   }, label: 'Insurance Portals',  description: 'Availity & payer portals'        },
  analytics:   { target: { tab: 'phi',     view: 'analytics'  }, label: 'Analytics',          description: 'Denial trends & metrics'         },
  team:        { target: { tab: 'phi',     view: 'team'       }, label: 'Team',               description: 'Staff directory & assignments'   },
  // Aliases the agent may produce
  'routing-rules':   { target: { tab: 'general', view: 'flowchart' }, label: 'Routing Rules',    description: 'Visual routing flowchart'    },
  'smart-routing':   { target: { tab: 'general', view: 'routing'   }, label: 'Smart Routing',    description: 'Intelligent routing config'  },
  'documents':       { target: { tab: 'general', view: 'docs'       }, label: 'Documents',        description: 'Document repository'         },
  'document-repository': { target: { tab: 'general', view: 'docs'  }, label: 'Documents',        description: 'Document repository'         },
  'intake-records':  { target: { tab: 'phi',     view: 'records'    }, label: 'Intake Records',   description: 'Active medical records'      },
  'medical-records': { target: { tab: 'phi',     view: 'records'    }, label: 'Intake Records',   description: 'Active medical records'      },
  'insurance-portals': { target: { tab: 'phi',   view: 'availity'   }, label: 'Insurance Portals',description: 'Availity & payer portals'    },
  'team-directory':  { target: { tab: 'phi',     view: 'team'       }, label: 'Team',             description: 'Staff directory'             },
};
