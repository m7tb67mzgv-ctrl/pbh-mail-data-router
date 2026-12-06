// ─── Routing History Store ───────────────────────────────────────────────────
// Lightweight pub/sub store — no external dependencies.
// FaxQueuePanel pushes entries; RoutingHistoryPanel subscribes.

export type HistoryPriority = 'urgent' | 'high' | 'normal' | 'low';
export type HistorySource   = 'fax' | 'scanner' | 'email' | 'upload';
export type HistoryDestType = 'team' | 'person';

export interface RoutingHistoryEntry {
  id: string;
  // Document info
  description: string;
  sender: string;
  pages: number;
  source: HistorySource;
  priority: HistoryPriority;
  // Routing info
  destName: string;
  destType: HistoryDestType;
  destAvatar: string;
  destColor: string;
  routedBy: string;   // always "You" for now — extendable to real users
  notes: string;
  routedAt: Date;
}

type Listener = (entries: RoutingHistoryEntry[]) => void;

class RoutingHistoryStore {
  private entries: RoutingHistoryEntry[] = [];
  private listeners = new Set<Listener>();

  getEntries() { return this.entries; }

  push(entry: RoutingHistoryEntry) {
    this.entries = [entry, ...this.entries].slice(0, 50); // cap at 50
    this.notify();
  }

  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.listeners.forEach(fn => fn(this.entries));
  }
}

export const routingHistoryStore = new RoutingHistoryStore();

// ── Seed with realistic pre-existing history ──────────────────────────────────
const now = Date.now();
const mins = (n: number) => new Date(now - n * 60_000);

const SEED_HISTORY: RoutingHistoryEntry[] = [
  {
    id: 'h1',
    description: 'Medicare ADR documentation',
    sender: 'Medicare (800-633-4227)',
    pages: 9, source: 'fax', priority: 'high',
    destName: 'Medical Records', destType: 'team', destAvatar: 'MR', destColor: 'bg-blue-500/30',
    routedBy: 'You', notes: 'ADR deadline this Friday — expedite scan and index', routedAt: mins(6),
  },
  {
    id: 'h2',
    description: 'Prior auth – Aetna inpatient',
    sender: 'Aetna (800-872-3862)',
    pages: 5, source: 'fax', priority: 'urgent',
    destName: 'James Okafor', destType: 'person', destAvatar: 'JO', destColor: 'bg-violet-500/30',
    routedBy: 'You', notes: '', routedAt: mins(19),
  },
  {
    id: 'h3',
    description: 'EOB correction – UHC claim 4481',
    sender: 'UnitedHealthcare portal',
    pages: 2, source: 'email', priority: 'normal',
    destName: 'Billing & Claims', destType: 'team', destAvatar: 'BC', destColor: 'bg-green-500/30',
    routedBy: 'You', notes: '', routedAt: mins(34),
  },
  {
    id: 'h4',
    description: 'Discharge summary – Northside',
    sender: 'Northside Clinic',
    pages: 1, source: 'upload', priority: 'high',
    destName: 'Maria Gonzalez', destType: 'person', destAvatar: 'MG', destColor: 'bg-pink-500/30',
    routedBy: 'You', notes: 'Attach to patient file before afternoon rounds', routedAt: mins(52),
  },
  {
    id: 'h5',
    description: 'Referral packet – Dr. Patel',
    sender: 'Downtown Medical Center',
    pages: 8, source: 'scanner', priority: 'high',
    destName: 'Utilization Review', destType: 'team', destAvatar: 'UR', destColor: 'bg-purple-500/30',
    routedBy: 'You', notes: '', routedAt: mins(74),
  },
  {
    id: 'h6',
    description: 'HIPAA audit request Q1',
    sender: 'Internal – Compliance dept.',
    pages: 14, source: 'upload', priority: 'normal',
    destName: 'Angela Park', destType: 'person', destAvatar: 'AP', destColor: 'bg-orange-500/30',
    routedBy: 'You', notes: 'Q1 audit window closes end of month', routedAt: mins(110),
  },
  {
    id: 'h7',
    description: 'Routine progress notes',
    sender: 'Eastgate Wellness Center',
    pages: 3, source: 'scanner', priority: 'low',
    destName: 'Front Desk / Intake', destType: 'team', destAvatar: 'FD', destColor: 'bg-amber-500/30',
    routedBy: 'You', notes: '', routedAt: mins(148),
  },
  {
    id: 'h8',
    description: 'Claims follow-up – Cigna batch',
    sender: 'Cigna (800-244-6224)',
    pages: 6, source: 'fax', priority: 'normal',
    destName: 'Tyler Brooks', destType: 'person', destAvatar: 'TB', destColor: 'bg-teal-500/30',
    routedBy: 'You', notes: '', routedAt: mins(203),
  },
];

SEED_HISTORY.forEach(e => routingHistoryStore.push(e));
// Re-reverse so newest is first after sequential pushes
// (store already prepends, seed above is oldest→newest so final order is correct)
