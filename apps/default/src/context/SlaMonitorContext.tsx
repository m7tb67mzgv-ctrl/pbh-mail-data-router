import { createContext, useContext } from 'react';
import { SlaStats } from '@/hooks/useSlaMonitor';

const defaultStats: SlaStats = {
  breached: 0, critical: 0, warning: 0, ok: 0, unmatched: 0,
  records: [], lastChecked: null,
};

export const SlaMonitorContext = createContext<SlaStats>(defaultStats);

export function useSlaMonitorContext(): SlaStats {
  return useContext(SlaMonitorContext);
}
