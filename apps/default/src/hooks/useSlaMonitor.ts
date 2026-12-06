import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { InsurancePortalRule, KnownPayer, DocumentType } from '@/types/routing';

// ── Types ────────────────────────────────────────────────────────────────────

export type SlaStatus = 'breached' | 'critical' | 'warning' | 'ok';

export interface SlaRecord {
  nodeId: string;
  patientName: string;
  recordId: string;
  payer: string;
  documentType: DocumentType;
  status: string;
  receivedAt: string;        // ISO string from rec07 / rec09 or fallback
  matchedRule: InsurancePortalRule | null;
  slaDeadline: Date | null;  // null = no SLA on matched rule
  hoursRemaining: number;    // negative = already breached
  slaStatus: SlaStatus;
}

export interface SlaStats {
  breached: number;   // past deadline
  critical: number;   // ≤ 25% time remaining
  warning: number;    // ≤ 50% time remaining
  ok: number;
  unmatched: number;  // no rule found
  records: SlaRecord[];
  lastChecked: Date | null;
}

// ── Payer name normalisation ─────────────────────────────────────────────────

const PAYER_MAP: Record<string, KnownPayer | '*'> = {
  'anthem':           'Anthem Blue Cross',
  'anthem blue cross':'Anthem Blue Cross',
  'bcbs':             'Blue Cross Blue Shield',
  'blue cross':       'Blue Cross Blue Shield',
  'uhc':              'UnitedHealthcare',
  'unitedhealthcare': 'UnitedHealthcare',
  'united':           'UnitedHealthcare',
  'aetna':            'Aetna',
  'cigna':            'Cigna',
  'humana':           'Humana',
  'kaiser':           'Kaiser Permanente',
  'medicaid':         'Medicaid',
  'medicare':         'Medicare',
};

function normalisePayer(raw: string): KnownPayer | null {
  if (!raw) return null;
  const key = raw.trim().toLowerCase();
  for (const [k, v] of Object.entries(PAYER_MAP)) {
    if (key.includes(k)) return v;
  }
  return null;
}

// Opt-value → DocumentType
const STATUS_TO_DOC: Record<string, DocumentType> = {
  'opt-consultation':  'authorization_request',
  'opt-legal':         'appeal_notice',
  'opt-executive':     'correspondence',
  'opt-escalation':    'audit_request',
  'lab results':       'medical_records_request',
  'radiology':         'medical_records_request',
  'treatment plan':    'documentation_request',
  'authorization':     'authorization_request',
  'prior auth':        'prior_authorization',
  'claim denial':      'claim_denial',
  'appeal':            'appeal_notice',
  'eob':               'payment_eob',
  'eligibility':       'eligibility_response',
  'audit':             'audit_request',
};

function guessDocType(raw: string): DocumentType {
  if (!raw) return 'other';
  const key = raw.toLowerCase().trim();
  return STATUS_TO_DOC[key] ?? 'other';
}

// ── Status filter: skip completed / already-routed records ───────────────────

const TERMINAL_STATUSES = new Set(['opt-complete', 'opt-assigned']);

function isTerminal(status: string): boolean {
  return TERMINAL_STATUSES.has(status?.toLowerCase?.() ?? '');
}

// ── SLA computation ──────────────────────────────────────────────────────────

function computeSlaStatus(hoursRemaining: number, slaHours: number): SlaStatus {
  if (hoursRemaining <= 0)                          return 'breached';
  if (hoursRemaining <= slaHours * 0.25)            return 'critical';
  if (hoursRemaining <= slaHours * 0.50)            return 'warning';
  return 'ok';
}

// ── Main hook ────────────────────────────────────────────────────────────────

const POLL_INTERVAL_MS = 60_000; // 1 minute

export function useSlaMonitor(
  rules: InsurancePortalRule[],
  enabled: boolean = true
): SlaStats {
  const [stats, setStats] = useState<SlaStats>({
    breached: 0, critical: 0, warning: 0, ok: 0, unmatched: 0,
    records: [], lastChecked: null,
  });

  const rulesRef = useRef(rules);
  rulesRef.current = rules;

  const runCheck = useCallback(async () => {
    const activeRules = rulesRef.current.filter(r => r.enabled && r.slaHours > 0);
    if (activeRules.length === 0) return;

    try {
      const { data } = await axios.get('/api/taskade/projects/ACuwFdiVnTyknrmj/nodes');
      const nodes = data?.payload?.nodes ?? [];
      const now = new Date();

      const slaRecords: SlaRecord[] = [];

      for (const node of nodes) {
        const fv = node.fieldValues ?? {};
        const status = fv['/attributes/@rec05'] ?? '';

        // Skip records that are already done
        if (isTerminal(status)) continue;

        const patientName  = fv['/attributes/@rec01'] || fv['/text'] || '—';
        const recordId     = fv['/attributes/@rec02'] || node.id;
        const rawPayer     = fv['/attributes/@rec06'] || '';   // "Assigned To" often = payer portal staff
        const rawDocType   = fv['/attributes/@7KNE0'] || '';   // Company / record type opt value
        const receivedAt   = fv['/attributes/@rec07'] || fv['/attributes/@rec09'] || '';

        const payer    = normalisePayer(rawPayer);
        const docType  = guessDocType(rawDocType);

        // Find best matching rule: payer-specific first, then wildcard
        let matched: InsurancePortalRule | null = null;
        if (payer) {
          matched = activeRules.find(r =>
            r.payer === payer && r.documentType === docType
          ) ?? null;
        }
        if (!matched) {
          matched = activeRules.find(r =>
            r.payer === '*' && r.documentType === docType
          ) ?? null;
        }

        // Parse received date
        let receivedDate: Date | null = null;
        if (receivedAt) {
          const d = new Date(receivedAt);
          if (!isNaN(d.getTime())) receivedDate = d;
        }
        // Fallback: treat as received "now" — means SLA already counting
        if (!receivedDate) receivedDate = now;

        if (!matched) {
          slaRecords.push({
            nodeId: node.id, patientName, recordId,
            payer: rawPayer, documentType: docType, status, receivedAt,
            matchedRule: null, slaDeadline: null,
            hoursRemaining: Infinity, slaStatus: 'ok',
          });
          continue;
        }

        const slaDeadline = new Date(receivedDate.getTime() + matched.slaHours * 3_600_000);
        const hoursRemaining = (slaDeadline.getTime() - now.getTime()) / 3_600_000;
        const slaStatus = computeSlaStatus(hoursRemaining, matched.slaHours);

        slaRecords.push({
          nodeId: node.id, patientName, recordId,
          payer: rawPayer, documentType: docType, status, receivedAt,
          matchedRule: matched, slaDeadline,
          hoursRemaining, slaStatus,
        });
      }

      setStats({
        breached:  slaRecords.filter(r => r.matchedRule && r.slaStatus === 'breached').length,
        critical:  slaRecords.filter(r => r.matchedRule && r.slaStatus === 'critical').length,
        warning:   slaRecords.filter(r => r.matchedRule && r.slaStatus === 'warning').length,
        ok:        slaRecords.filter(r => r.matchedRule && r.slaStatus === 'ok').length,
        unmatched: slaRecords.filter(r => !r.matchedRule).length,
        records:   slaRecords,
        lastChecked: now,
      });
    } catch (err) {
      // Silently fail — monitoring should never break the app
      console.warn('[SLA Monitor] check failed:', err);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    runCheck();
    const interval = setInterval(runCheck, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [enabled, runCheck]);

  return stats;
}
