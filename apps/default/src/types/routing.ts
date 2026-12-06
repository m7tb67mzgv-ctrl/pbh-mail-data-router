// Routing configuration types for automated medical records processing

export type DocumentType = 
  | 'authorization_request'
  | 'claim_denial'
  | 'payment_eob'
  | 'medical_records_request'
  | 'prior_authorization'
  | 'eligibility_response'
  | 'correspondence'
  | 'documentation_request'
  | 'appeal_notice'
  | 'audit_request'
  | 'other';

// ── Insurance Portal Routing ────────────────────────────────────────────────

export type KnownPayer =
  | 'Anthem Blue Cross'
  | 'UnitedHealthcare'
  | 'Aetna'
  | 'Cigna'
  | 'Humana'
  | 'Blue Cross Blue Shield'
  | 'Kaiser Permanente'
  | 'Medicaid'
  | 'Medicare'
  | 'Other';

export type PortalSubmissionMethod =
  | 'availity_api'       // Electronic via Availity clearinghouse
  | 'payer_portal'       // Manual submission via payer's web portal
  | 'fax'               // Fax submission
  | 'mail'              // Physical mail
  | 'email';            // Secure email

export type PortalRuleAction =
  | 'auto_submit'        // Submit immediately without review
  | 'review_then_submit' // Queue for staff review before submitting
  | 'hold'              // Hold — do not submit (e.g. pending appeal)
  | 'route_internally'; // Route internally only, do not submit to payer

export interface InsurancePortalRule {
  id: string;
  // The payer this rule applies to. '*' = any payer (wildcard).
  payer: KnownPayer | '*';
  // The document type this rule targets
  documentType: DocumentType;
  // Internal department to route to before/after submission
  department: Department;
  // How to handle submission to the payer portal
  submissionMethod: PortalSubmissionMethod;
  // What action to take
  action: PortalRuleAction;
  // Priority for processing order
  priority: 'urgent' | 'high' | 'normal' | 'low';
  // SLA: max hours to complete submission (0 = no SLA)
  slaHours: number;
  enabled: boolean;
  // Require dual sign-off before submission (HIPAA sensitive types)
  requiresDualReview: boolean;
  // Notes/instructions for staff
  notes: string;
  createdAt: string;
  modifiedAt: string;
}

export type Department = 
  | 'billing'
  | 'clinical'
  | 'physicians'
  | 'authorization'
  | 'appeals'
  | 'compliance'
  | 'medical_records'
  | 'unassigned';

export type RoutingAction = 'auto' | 'manual' | 'review';

export interface RoutingRule {
  id: string;
  documentType: DocumentType;
  department: Department;
  action: RoutingAction;
  priority: 'urgent' | 'high' | 'normal' | 'low';
  enabled: boolean;
  keywords?: string[];
  payerSpecific?: string[];
  conditions?: RoutingCondition[];
  createdAt: string;
  modifiedAt: string;
}

export interface RoutingCondition {
  field: 'payer' | 'urgency' | 'amount' | 'keyword' | 'age';
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than';
  value: string | number;
}

export interface ClearinghouseConfig {
  provider: 'availity' | 'change_healthcare' | 'waystar' | 'office_ally' | 'email_ingestion';
  enabled: boolean;
  ingestionMethod: 'email' | 'portal_monitor' | 'manual_upload';
  emailAddress?: string; // Dedicated email for notifications
  forwardingRules?: EmailForwardingRule[];
  pollInterval: number; // minutes
  lastSync?: string;
}

export interface EmailForwardingRule {
  fromDomain: string; // e.g., "@availity.com", "@bcbs.com"
  subjectPatterns: string[];
  documentTypeMapping: DocumentType;
}

export interface IngestedDocument {
  id: string;
  externalId: string;
  source: string;
  documentType: DocumentType;
  receivedAt: string;
  patientName: string;
  memberNumber: string;
  payer: string;
  routedTo?: Department;
  routingAction: RoutingAction;
  status: 'pending' | 'routed' | 'processing' | 'completed' | 'error';
  assignedTo?: string;
  metadata: {
    fileUrl?: string;
    pageCount?: number;
    urgency?: string;
    amount?: number;
    dueDate?: string;
  };
}
