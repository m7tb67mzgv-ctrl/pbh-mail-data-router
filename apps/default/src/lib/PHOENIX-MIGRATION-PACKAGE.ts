/**
 * ═══════════════════════════════════════════════════════════════
 * 🔥 PHOENIX BEHAVIORAL HEALTHCARE — FULL MIGRATION PACKAGE
 * ═══════════════════════════════════════════════════════════════
 *
 * generateMigrationPackage()
 *   Returns ALL live workspace data — projects, records, routing
 *   rules, documents, team members, metrics, agents, and flows —
 *   serialized and ready to drop into any new app or platform.
 *
 * Browser console usage:
 *   generateMigrationPackage()          // download + preview
 *   getMigrationPackage()               // retrieve from localStorage
 *
 * ═══════════════════════════════════════════════════════════════
 */

// ─── Types ────────────────────────────────────────────────────

export interface PhoenixMigrationPackage {
  _meta: {
    generatedAt: string;
    version: string;
    spaceId: string;
    appName: string;
    description: string;
    totalRecords: number;
  };
  workspace: {
    agents: AgentRecord[];
    flows: FlowRecord[];
    theme: ThemeConfig;
  };
  projects: {
    medicalRecordsIntake: ProjectExport<MedicalRecord>;
    routingRules: ProjectExport<RoutingRule>;
    documentRepository: ProjectExport<DocumentRecord>;
    teamDirectory: ProjectExport<TeamMember>;
    analyticsMetrics: ProjectExport<MetricRecord>;
  };
}

interface ProjectExport<T> {
  projectId: string;
  name: string;
  apiEndpoint: string;
  purpose: string;
  customFields: CustomField[];
  records: T[];
  recordCount: number;
}

interface CustomField {
  id: string;
  name: string;
  type: 'string' | 'number' | 'datetime' | 'select';
  options?: { id: string; title: string; color: string }[];
}

interface AgentRecord {
  id: string;
  name: string;
  publicId?: string;
  publicUrl?: string;
  visibility: 'public' | 'private';
  purpose: string;
  tools: string[];
}

interface FlowRecord {
  id: string;
  name: string;
  url: string;
  purpose: string;
}

interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  logo: string;
  darkMode: boolean;
}

// ─── Medical Records Intake ────────────────────────────────────

interface MedicalRecord {
  taskId: string;
  title: string;
  completed: boolean;
  fields: {
    patientName?: string;
    recordId?: string;
    companyName?: string;
    priority?: string;
    status?: string;
    assignedTo?: string;
    intakeDate?: string;
    notes?: string;
    portalReceiptDate?: string;
    auditRequired?: string;
    auditCompletedAt?: string;
    auditCompletedBy?: string;
    clinicianCorrectionNeeded?: string;
    sentToClinicianAt?: string;
    returnedFromClinicianAt?: string;
    readyToSubmitAt?: string;
    submittedAt?: string;
    claimOutcome?: string;
    denialReason?: string;
    appealResult?: string;
    revenueImpact?: number;
    daysRemaining?: number;
    lastActionBy?: string;
    lastActionAt?: string;
    holdReason?: string;
    holdStartedAt?: string;
    holdEndedAt?: string;
  };
}

const MEDICAL_RECORDS_INTAKE_DATA: MedicalRecord[] = [
  {
    taskId: '11111111-1111-1111-1111-000000000001',
    title: 'Blue Cross Blue Shield - Sarah Martinez - Lab Results',
    completed: true,
    fields: {
      patientName: 'Sarah Martinez',
      recordId: 'MR-2025-001',
      companyName: 'TCOA',
      priority: 'Critical',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-12',
      notes: 'Urgent - Insurance deadline approaching',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000002',
    title: 'Blue Cross Blue Shield - Michael Chen - Treatment Summary',
    completed: false,
    fields: {
      patientName: 'Michael Chen',
      recordId: 'MR-2025-002',
      companyName: 'TCOA',
      priority: 'Critical',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-11',
      notes: 'Requires immediate attention - 9 days outstanding',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000003',
    title: 'Blue Cross Blue Shield - Jennifer Taylor - Therapy Notes',
    completed: false,
    fields: {
      patientName: 'Jennifer Taylor',
      recordId: 'MR-2025-003',
      companyName: 'BHC',
      priority: 'Critical',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-10',
      notes: 'Awaiting clinician review - Downtown Medical Center',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000004',
    title: 'UnitedHealthcare - Robert Anderson - Progress Notes',
    completed: false,
    fields: {
      patientName: 'Robert Anderson',
      recordId: 'MR-2025-004',
      companyName: 'OHM',
      priority: 'Critical',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-13',
      notes: 'High priority - Northside Clinic',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000005',
    title: 'UnitedHealthcare - Patricia Wilson - Assessment Report',
    completed: false,
    fields: {
      patientName: 'Patricia Wilson',
      recordId: 'MR-2025-005',
      companyName: 'NPS',
      priority: 'High',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-14',
      notes: 'Standard processing - Eastgate Wellness Center',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000006',
    title: 'Aetna - David Martinez - Discharge Summary',
    completed: false,
    fields: {
      patientName: 'David Martinez',
      recordId: 'MR-2025-006',
      companyName: 'OHS',
      priority: 'High',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-15',
      notes: 'Awaiting review - Westside Behavioral Health',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000007',
    title: 'Aetna - Lisa Thompson - Medication Records',
    completed: false,
    fields: {
      patientName: 'Lisa Thompson',
      recordId: 'MR-2025-007',
      companyName: 'APS',
      priority: 'Critical',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-09',
      notes: 'Urgent review needed - 11 days outstanding - Downtown Medical Center',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000008',
    title: 'Cigna - James Rodriguez - Consultation Notes',
    completed: false,
    fields: {
      patientName: 'James Rodriguez',
      recordId: 'MR-2025-008',
      companyName: 'TCOA',
      priority: 'High',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-16',
      notes: 'In progress - Northside Clinic',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000009',
    title: 'Cigna - Mary Garcia - Treatment Plan',
    completed: false,
    fields: {
      patientName: 'Mary Garcia',
      recordId: 'MR-2025-009',
      companyName: 'BHC',
      priority: 'Medium',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-17',
      notes: 'Standard routing - Eastgate Wellness Center',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000010',
    title: 'Humana - William Brown - Diagnostic Report',
    completed: false,
    fields: {
      patientName: 'William Brown',
      recordId: 'MR-2025-010',
      companyName: 'OHM',
      priority: 'Critical',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-08',
      notes: 'Critical - 12 days outstanding - Downtown Medical Center',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000011',
    title: 'Blue Cross Blue Shield - Emily Davis - Psychiatric Evaluation',
    completed: false,
    fields: {
      patientName: 'Emily Davis',
      recordId: 'MR-2025-011',
      companyName: 'TCOA',
      priority: 'High',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-15',
      notes: 'Processing - Northside Clinic',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000012',
    title: 'UnitedHealthcare - Thomas Lee - Session Notes',
    completed: false,
    fields: {
      patientName: 'Thomas Lee',
      recordId: 'MR-2025-012',
      companyName: 'BHC',
      priority: 'High',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-14',
      notes: 'Under review - Eastgate Wellness Center',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000013',
    title: 'Aetna - Jessica White - Intake Assessment',
    completed: false,
    fields: {
      patientName: 'Jessica White',
      recordId: 'MR-2025-013',
      companyName: 'OHM',
      priority: 'Medium',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-16',
      notes: 'New intake - Downtown Medical Center',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000014',
    title: 'Cigna - Daniel Moore - Family Therapy Notes',
    completed: false,
    fields: {
      patientName: 'Daniel Moore',
      recordId: 'MR-2025-014',
      companyName: 'NPS',
      priority: 'High',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-13',
      notes: 'Priority case - Westside Behavioral Health',
    },
  },
  {
    taskId: '11111111-1111-1111-1111-000000000015',
    title: 'Humana - Amanda Johnson - Crisis Assessment',
    completed: false,
    fields: {
      patientName: 'Amanda Johnson',
      recordId: 'MR-2025-015',
      companyName: 'OHS',
      priority: 'Critical',
      status: 'Assigned',
      assignedTo: 'Dr. Amanda Foster - Cardiology',
      intakeDate: '2025-01-11',
      notes: 'Urgent - 9 days - Downtown Medical Center',
    },
  },
];

// ─── Routing Rules ─────────────────────────────────────────────

interface RoutingRule {
  taskId: string;
  rule: string;
  category: 'document-type' | 'payer-specific' | 'priority' | 'hold-checklist' | 'config';
  action?: string;
  payer?: string;
  disposition?: string;
}

const ROUTING_RULES_DATA: RoutingRule[] = [
  // Document-type rules
  { taskId: '0c832767', rule: 'claim_denial → billing [auto]', category: 'document-type', action: 'auto', disposition: 'billing' },
  { taskId: '6d5ed047', rule: 'authorization_request → authorization [auto]', category: 'document-type', action: 'auto', disposition: 'authorization' },
  { taskId: '5a122310', rule: 'payment_eob → billing [auto]', category: 'document-type', action: 'auto', disposition: 'billing' },
  { taskId: '7fd03e68', rule: 'medical_records_request → medical_records [auto]', category: 'document-type', action: 'auto', disposition: 'medical_records' },
  { taskId: '64700ef6', rule: 'documentation_request → clinical [review]', category: 'document-type', action: 'review', disposition: 'clinical' },
  { taskId: '0bee929f', rule: 'appeal_notice → appeals [auto]', category: 'document-type', action: 'auto', disposition: 'appeals' },
  { taskId: '83c27652', rule: 'audit_request → compliance [review]', category: 'document-type', action: 'review', disposition: 'compliance' },
  { taskId: 'a3a61c91', rule: 'correspondence → unassigned [manual]', category: 'document-type', action: 'manual', disposition: 'unassigned' },
  // Payer-specific rules
  { taskId: '24d1b562', rule: 'claim_denial → appeals [review_then_submit]', category: 'payer-specific', payer: 'Anthem Blue Cross', action: 'review_then_submit', disposition: 'appeals' },
  { taskId: '8cd31d62', rule: 'authorization_request → authorization [auto_submit]', category: 'payer-specific', payer: 'Anthem Blue Cross', action: 'auto_submit', disposition: 'authorization' },
  { taskId: '0875de32', rule: 'medical_records_request → medical_records [review_then_submit]', category: 'payer-specific', payer: 'UnitedHealthcare', action: 'review_then_submit', disposition: 'medical_records' },
  { taskId: '2376efa0', rule: 'claim_denial → appeals [review_then_submit]', category: 'payer-specific', payer: 'UnitedHealthcare', action: 'review_then_submit', disposition: 'appeals' },
  { taskId: '0b59f24b', rule: 'prior_authorization → authorization [auto_submit]', category: 'payer-specific', payer: 'Aetna', action: 'auto_submit', disposition: 'authorization' },
  { taskId: '2e09e2a2', rule: 'documentation_request → clinical [review_then_submit]', category: 'payer-specific', payer: 'Aetna', action: 'review_then_submit', disposition: 'clinical' },
  { taskId: '6f4f86a2', rule: 'medical_records_request → compliance [review_then_submit]', category: 'payer-specific', payer: 'Medicare', action: 'review_then_submit', disposition: 'compliance' },
  { taskId: '203c856c', rule: 'audit_request → compliance [review_then_submit]', category: 'payer-specific', payer: 'Medicare', action: 'review_then_submit', disposition: 'compliance' },
  { taskId: '8e700f01', rule: 'authorization_request → authorization [review_then_submit]', category: 'payer-specific', payer: 'Medicaid', action: 'review_then_submit', disposition: 'authorization' },
  { taskId: '6b9b27c5', rule: 'payment_eob → billing [auto_submit]', category: 'payer-specific', payer: '*', action: 'auto_submit', disposition: 'billing' },
  // Priority escalation rules
  { taskId: 'e5f6a7b8', rule: 'Route immediately to Escalation Manager', category: 'priority' },
  { taskId: 'f6a7b8c9', rule: 'Send notification to Executive Management', category: 'priority' },
  // Legal review
  { taskId: 'b8c9d0e1', rule: 'Assign to Legal Team based on case type', category: 'priority' },
  // Consultation
  { taskId: 'd0e1f2a3', rule: 'Match to consultant by specialty', category: 'priority' },
  // Hold checklist
  { taskId: '3456d2cc', rule: 'Set Status to Hold - Med Records Sent to Insurance OR Hold - Appeals Sent to Insurance', category: 'hold-checklist' },
  { taskId: '0b0cfd7b', rule: 'Select Hold Reason (Waiting on Payer / Waiting on Acknowledgement / Additional Docs Requested / Payer Portal Issue / Other)', category: 'hold-checklist' },
  { taskId: '44493aa8', rule: 'Set Hold Started At = now', category: 'hold-checklist' },
  { taskId: '6e3af55c', rule: 'Clear Hold Ended At (leave blank while on hold)', category: 'hold-checklist' },
  { taskId: 'd5b61182', rule: 'Add a brief internal note (no PHI): what was sent, where, and what you\'re waiting for', category: 'hold-checklist' },
  { taskId: 'b922e8d6', rule: 'SLA: Hold pauses SLA clock until record leaves Hold', category: 'hold-checklist' },
  { taskId: 'b790b4dd', rule: 'When leaving Hold: set Hold Ended At = now; do not change Hold Started At', category: 'hold-checklist' },
];

// ─── Document Repository ───────────────────────────────────────

interface DocumentRecord {
  taskId: string;
  title: string;
  category: string;
  fields: {
    documentType?: string;
    version?: string;
    fileUrl?: string;
    lastModified?: string;
  };
}

const DOCUMENT_REPOSITORY_DATA: DocumentRecord[] = [
  // Face Sheets
  { taskId: 'b8b8b8b8', title: 'Standard Patient Face Sheet v2.1', category: 'Face Sheet Templates', fields: { documentType: 'Template', version: 'v2.1', fileUrl: '/templates/standard-face-sheet-v2.1.pdf', lastModified: '2025-01-10' } },
  { taskId: 'c9c9c9c9', title: 'Emergency Admission Face Sheet', category: 'Face Sheet Templates', fields: { documentType: 'Template', version: 'v1.5', fileUrl: '/templates/emergency-face-sheet.pdf', lastModified: '2025-01-08' } },
  // Payer Requirements
  { taskId: 'e1e1e1e1', title: 'Medicare Authorization Requirements 2025', category: 'Payer-Specific Requirements', fields: { documentType: 'Requirements', version: '2025', fileUrl: '/payer-requirements/medicare-2025.pdf', lastModified: '2025-01-05' } },
  { taskId: 'f2f2f2f2', title: 'Blue Cross Blue Shield Pre-Auth Guidelines', category: 'Payer-Specific Requirements', fields: { documentType: 'Requirements', version: 'Q1 2025', fileUrl: '/payer-requirements/bcbs-preauth.pdf', lastModified: '2025-01-03' } },
  { taskId: 'a3a3a3a3', title: 'UnitedHealthcare Documentation Standards', category: 'Payer-Specific Requirements', fields: { documentType: 'Requirements', version: '2025', fileUrl: '/payer-requirements/uhc-standards.pdf', lastModified: '2025-01-07' } },
  // Exception Letters
  { taskId: 'c5c5c5c5', title: 'Medical Necessity Exception Template', category: 'Exception Letters', fields: { documentType: 'Letter Template', version: 'v1.3', fileUrl: '/exception-letters/medical-necessity.docx', lastModified: '2025-01-09' } },
  { taskId: 'd6d6d6d6', title: 'Out-of-Network Exception Request', category: 'Exception Letters', fields: { documentType: 'Letter Template', version: 'v2.0', fileUrl: '/exception-letters/out-of-network.docx', lastModified: '2025-01-11' } },
  { taskId: 'e7e7e7e7', title: 'Prior Authorization Appeal Letter', category: 'Exception Letters', fields: { documentType: 'Letter Template', version: 'v1.8', fileUrl: '/exception-letters/prior-auth-appeal.docx', lastModified: '2025-01-06' } },
  // SIU Support
  { taskId: 'a9a9a9a9', title: 'SIU Investigation Protocol Guide', category: 'SIU Support Documents', fields: { documentType: 'Protocol', version: 'v3.2', fileUrl: '/siu-support/investigation-protocol.pdf', lastModified: '2025-01-04' } },
  { taskId: 'b0b0b0b0', title: 'Fraud Detection Checklist', category: 'SIU Support Documents', fields: { documentType: 'Checklist', version: 'v2.4', fileUrl: '/siu-support/fraud-detection-checklist.pdf', lastModified: '2025-01-12' } },
  { taskId: 'c1c1c1c1', title: 'SIU Reporting Templates & Forms', category: 'SIU Support Documents', fields: { documentType: 'Forms', version: 'v1.9', fileUrl: '/siu-support/reporting-templates.zip', lastModified: '2025-01-02' } },
];

// ─── Team Directory ────────────────────────────────────────────

interface TeamMember {
  taskId: string;
  name: string;
  fields: {
    role?: string;
    medicalRecordsRole?: string;
    specialty?: string;
    email?: string;
    status?: string;
    coverageLevel?: string;
  };
}

const TEAM_DIRECTORY_DATA: TeamMember[] = [
  {
    taskId: '64e16dbd',
    name: 'Jason Ackner CEO/Founder',
    fields: {
      role: 'JTA',
      medicalRecordsRole: 'Executive',
      specialty: 'Making $',
      email: 'a.foster@medicalteam.com',
      status: 'In Progress (Working Queue)',
      coverageLevel: 'Reviewer',
    },
  },
];

// ─── Analytics & Metrics ──────────────────────────────────────

interface MetricRecord {
  taskId: string;
  title: string;
  fields: {
    metricName?: string;
    value?: number;
    category?: string;
    lastUpdated?: string;
    eventType?: string;
    originalAssignee?: string;
    escalatedTo?: string;
    recordId?: string;
    coverageLevelUsed?: string;
  };
}

const ANALYTICS_METRICS_DATA: MetricRecord[] = [
  {
    taskId: 'c3c3c3c3',
    title: 'Average Routing Time',
    fields: { metricName: 'Average Routing Time', value: 2.5, category: 'Efficiency', lastUpdated: '2025-01-12' },
  },
  {
    taskId: 'd4d4d4d4',
    title: 'Records Processed Today',
    fields: { metricName: 'Records Processed Today', value: 24, category: 'Workload', lastUpdated: '2025-01-12' },
  },
  {
    taskId: 'e5e5e5e5',
    title: 'Average Response Time (hours)',
    fields: { metricName: 'Average Response Time', value: 4.2, category: 'Response Time', lastUpdated: '2025-01-12' },
  },
  {
    taskId: 'f6f6f6f6',
    title: 'Routing Accuracy Rate',
    fields: { metricName: 'Routing Accuracy Rate', value: 96.5, category: 'Efficiency', lastUpdated: '2025-01-12' },
  },
];

// ─── Core Package Builder ──────────────────────────────────────

export function generateMigrationPackage(): PhoenixMigrationPackage {
  const totalRecords =
    MEDICAL_RECORDS_INTAKE_DATA.length +
    ROUTING_RULES_DATA.length +
    DOCUMENT_REPOSITORY_DATA.length +
    TEAM_DIRECTORY_DATA.length +
    ANALYTICS_METRICS_DATA.length;

  const pkg: PhoenixMigrationPackage = {
    _meta: {
      generatedAt: new Date().toISOString(),
      version: '2.0.0',
      spaceId: '0yh21sy6n5gp3ttt',
      appName: 'Phoenix Behavioral Healthcare — File Harmony Dashboard',
      description:
        'Complete migration package: all live project data, routing rules, documents, team members, metrics, agents, and automation flows.',
      totalRecords,
    },

    workspace: {
      agents: [
        {
          id: '01KEWH4Q7QH80WDR8VEP56498Z',
          name: 'Intake Flow Software Developer',
          publicId: '01KEWH7EG8DZ4DPV5PS1E3QRQY',
          publicUrl: 'https://www.taskade.com/a/01KEWH7EG8DZ4DPV5PS1E3QRQY',
          visibility: 'public',
          purpose: 'Assists with intake workflow development and automation',
          tools: ['@taskade/automade-internalpiece-taskade/create.project', '@taskade/automade-internalpiece-taskade/task.create'],
        },
        {
          id: '01KET1TBDZATD4MS15JR6QP2A8',
          name: 'Medical Records Assistant',
          publicId: '01KET1TN4TWE9NV5GZCT0KTVXF',
          publicUrl: 'https://www.taskade.com/a/01KET1TN4TWE9NV5GZCT0KTVXF',
          visibility: 'public',
          purpose: 'Guides users through medical record intake and processing',
          tools: ['@taskade/automade-internalpiece-taskade/tasks.find', '@taskade/automade-internalpiece-taskade/task.create'],
        },
        {
          id: '01KQGGNEJMBHCX1FR4GVBV0MC1',
          name: 'Workspace Assistant',
          publicId: undefined,
          publicUrl: undefined,
          visibility: 'private',
          purpose:
            'Comprehensive workspace guide — navigates staff across records, routing, analytics, team, documents, and all portal sections with contextual next-action suggestions',
          tools: ['@taskade/automade-internalpiece-media/web.search', '@taskade/automade-internalpiece-media/website.extract'],
        },
      ],
      flows: [
        {
          id: '01KEXM1Z0XA3A8YF8ZBQK8E2ZH',
          name: 'AI-Powered Task Completion Flow',
          url: 'https://www.taskade.com/flows/01KEXM1Z0XA3A8YF8ZBQK8E2ZH',
          purpose: 'Automates task completion with AI assistance',
        },
        {
          id: '01KET1RCEKBR0MCE890JW05JPX',
          name: '🔄 Smart Medical Records Routing',
          url: 'https://www.taskade.com/flows/01KET1RCEKBR0MCE890JW05JPX',
          purpose: 'Intelligent routing of medical records based on content analysis',
        },
      ],
      theme: {
        primaryColor: '#d4a574',
        secondaryColor: '#1a1a1a',
        logo: 'https://files.taskade.com/space-files/f078cf1d-d1a9-4492-9b1a-b6559d8dd5be/original/phoenix_web_logo.png',
        darkMode: true,
      },
    },

    projects: {
      medicalRecordsIntake: {
        projectId: 'ACuwFdiVnTyknrmj',
        name: '📋 Medical Records Intake',
        apiEndpoint: '/api/taskade/projects/ACuwFdiVnTyknrmj',
        purpose: 'Patient record intake and processing — all active and historical intake records',
        customFields: [
          { id: '@rec01', name: 'Patient Name', type: 'string' },
          { id: '@rec02', name: 'Record ID', type: 'string' },
          { id: '@7KNE0', name: 'Company Name', type: 'select', options: [
            { id: '26a046aa', title: 'TCOA', color: '#BD1E51' },
            { id: '9239fb3a', title: 'BHC', color: '#2AA652' },
            { id: '9d9296a8', title: 'OHM', color: '#F4C430' },
            { id: '229f4309', title: 'NPS', color: '#007BFF' },
            { id: '2b685369', title: 'OHS', color: '#008080' },
            { id: '2362b12f', title: 'APS', color: '#9600DD' },
          ]},
          { id: '@rec04', name: 'Priority', type: 'select', options: [
            { id: 'opt-critical', title: 'Critical', color: '#dc2626' },
            { id: 'opt-high', title: 'High', color: '#f59e0b' },
            { id: 'opt-medium', title: 'Medium', color: '#3b82f6' },
            { id: 'opt-low', title: 'Low', color: '#6b7280' },
          ]},
          { id: '@rec05', name: 'Status', type: 'select', options: [
            { id: 'opt-received', title: 'Received', color: '#6b7280' },
            { id: 'opt-routing', title: 'Routing', color: '#3b82f6' },
            { id: 'opt-assigned', title: 'Assigned', color: '#10b981' },
            { id: 'opt-review', title: 'In Review', color: '#f59e0b' },
            { id: 'opt-hold-med-sent', title: 'Hold - Med Records Sent to Insurance', color: '#a855f7' },
            { id: 'opt-hold-appeals-sent', title: 'Hold - Appeals Sent to Insurance', color: '#a855f7' },
            { id: 'opt-complete', title: 'Complete', color: '#059669' },
          ]},
          { id: '@rec06', name: 'Assigned To', type: 'string' },
          { id: '@rec07', name: 'Intake Date', type: 'datetime' },
          { id: '@rec08', name: 'Notes', type: 'string' },
          { id: '@rec09', name: 'Portal Receipt Date', type: 'datetime' },
          { id: '@rec18', name: 'Claim Outcome', type: 'select', options: [
            { id: 'opt-outcome-paid', title: 'Paid', color: '#22c55e' },
            { id: 'opt-outcome-denied', title: 'Denied', color: '#ef4444' },
            { id: 'opt-outcome-pending', title: 'Pending', color: '#f59e0b' },
          ]},
          { id: '@rec19', name: 'Denial Reason', type: 'select', options: [
            { id: 'opt-denial-med-necessity', title: 'Medical Necessity', color: '#ef4444' },
            { id: 'opt-denial-incomplete-docs', title: 'Incomplete Documentation', color: '#f59e0b' },
            { id: 'opt-denial-timely-filing', title: 'Timely Filing', color: '#8b5cf6' },
            { id: 'opt-denial-incorrect-codes', title: 'Incorrect Coding', color: '#3b82f6' },
            { id: 'opt-denial-other', title: 'Other', color: '#6b7280' },
          ]},
          { id: '@rec20', name: 'Appeal Result', type: 'select', options: [
            { id: 'opt-appeal-na', title: 'N/A', color: '#6b7280' },
            { id: 'opt-appeal-won', title: 'Won', color: '#22c55e' },
            { id: 'opt-appeal-lost', title: 'Lost', color: '#ef4444' },
          ]},
          { id: '@rec21', name: 'Revenue Impact ($)', type: 'number' },
          { id: '@rec24', name: 'Days Remaining (FL 30)', type: 'number' },
          { id: '@holdR', name: 'Hold Reason', type: 'select', options: [
            { id: 'opt-hold-waiting-payer', title: 'Waiting on Payer', color: '#a855f7' },
            { id: 'opt-hold-waiting-ack', title: 'Waiting on Acknowledgement', color: '#8b5cf6' },
            { id: 'opt-hold-addl-docs', title: 'Additional Docs Requested', color: '#f59e0b' },
            { id: 'opt-hold-payer-portal-issue', title: 'Payer Portal Issue', color: '#ef4444' },
            { id: 'opt-hold-other', title: 'Other', color: '#6b7280' },
          ]},
          { id: '@holdS', name: 'Hold Started At', type: 'datetime' },
          { id: '@holdE', name: 'Hold Ended At', type: 'datetime' },
        ],
        records: MEDICAL_RECORDS_INTAKE_DATA,
        recordCount: MEDICAL_RECORDS_INTAKE_DATA.length,
      },

      routingRules: {
        projectId: 'mKGafk4dCPYaqCoD',
        name: '🔄 Routing Rules & Logic',
        apiEndpoint: '/api/taskade/projects/mKGafk4dCPYaqCoD',
        purpose: 'AI-powered document routing rules — document-type rules, payer-specific overrides, priority escalation logic, and hold checklist',
        customFields: [],
        records: ROUTING_RULES_DATA,
        recordCount: ROUTING_RULES_DATA.length,
      },

      documentRepository: {
        projectId: 'QfxxwB95RwhnnuCT',
        name: '📁 Document Repository',
        apiEndpoint: '/api/taskade/projects/QfxxwB95RwhnnuCT',
        purpose: 'Central document library — face sheet templates, payer requirements, exception letters, SIU support documents',
        customFields: [
          { id: '@doc01', name: 'Document Type', type: 'string' },
          { id: '@doc02', name: 'Version', type: 'string' },
          { id: '@doc03', name: 'File URL', type: 'string' },
          { id: '@doc04', name: 'Last Modified', type: 'datetime' },
        ],
        records: DOCUMENT_REPOSITORY_DATA,
        recordCount: DOCUMENT_REPOSITORY_DATA.length,
      },

      teamDirectory: {
        projectId: 'BGexVH4WWFzKRHgp',
        name: '👥 Team Directory',
        apiEndpoint: '/api/taskade/projects/BGexVH4WWFzKRHgp',
        purpose: 'Staff roster with roles, specialties, availability status, and coverage levels',
        customFields: [
          { id: '@tm01', name: 'Team Member', type: 'string' },
          { id: '@tm02', name: 'Medical Records Role', type: 'select', options: [
            { id: 'opt-consultant', title: 'Consultant', color: '#3b82f6' },
            { id: 'opt-legal', title: 'Legal Team', color: '#8b5cf6' },
            { id: 'opt-executive', title: 'Executive', color: '#f59e0b' },
            { id: 'opt-escalation', title: 'Escalation Manager', color: '#ef4444' },
            { id: 'bc02d877', title: 'Working Manager', color: '#2AA652' },
          ]},
          { id: '@tm03', name: 'Specialty', type: 'string' },
          { id: '@tm04', name: 'Email', type: 'string' },
          { id: '@tm05', name: 'Status', type: 'select', options: [
            { id: 'opt-available', title: 'Available (Can Take New)', color: '#22c55e' },
            { id: 'opt-busy', title: 'In Progress (Working Queue)', color: '#f59e0b' },
            { id: 'opt-away', title: 'Out / Escalate Coverage', color: '#ef4444' },
          ]},
          { id: '@tm06', name: 'Coverage Level', type: 'select', options: [
            { id: 'opt-cov-backup', title: 'Backup', color: '#3b82f6' },
            { id: 'opt-cov-primary', title: 'Primary', color: '#22c55e' },
            { id: 'opt-cov-escalation', title: 'Escalation', color: '#ef4444' },
            { id: '6d1f5f02', title: 'Reviewer', color: '#F1B814' },
          ]},
        ],
        records: TEAM_DIRECTORY_DATA,
        recordCount: TEAM_DIRECTORY_DATA.length,
      },

      analyticsMetrics: {
        projectId: 'BAweoikS7a1pRZYk',
        name: '📊 Analytics & Metrics',
        apiEndpoint: '/api/taskade/projects/BAweoikS7a1pRZYk',
        purpose: 'Operational KPIs — routing time, throughput, response time, accuracy rate, escalation events',
        customFields: [
          { id: '@met01', name: 'Metric Name', type: 'string' },
          { id: '@met02', name: 'Value', type: 'number' },
          { id: '@met03', name: 'Category', type: 'select', options: [
            { id: 'opt-efficiency', title: 'Efficiency', color: '#10b981' },
            { id: 'opt-workload', title: 'Workload', color: '#3b82f6' },
            { id: 'opt-response', title: 'Response Time', color: '#f59e0b' },
          ]},
          { id: '@met04', name: 'Last Updated', type: 'datetime' },
          { id: '@met05', name: 'Event Type', type: 'select', options: [
            { id: 'opt-routing', title: 'Routing', color: '#3b82f6' },
            { id: 'opt-escalation', title: 'Escalation', color: '#ef4444' },
            { id: 'opt-coverage-gap', title: 'Coverage Gap', color: '#f97316' },
          ]},
        ],
        records: ANALYTICS_METRICS_DATA,
        recordCount: ANALYTICS_METRICS_DATA.length,
      },
    },
  };

  // ── Console summary ───────────────────────────────────────────
  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║   🔥 PHOENIX FULL MIGRATION PACKAGE GENERATED               ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`📅 Generated: ${pkg._meta.generatedAt}`);
  console.log(`📦 App: ${pkg._meta.appName}`);
  console.log(`🗂  Total records: ${pkg._meta.totalRecords}`);
  console.log('');
  console.log('📋 PROJECTS:');
  console.log(`   • Medical Records Intake  — ${pkg.projects.medicalRecordsIntake.recordCount} records`);
  console.log(`   • Routing Rules & Logic   — ${pkg.projects.routingRules.recordCount} rules`);
  console.log(`   • Document Repository     — ${pkg.projects.documentRepository.recordCount} documents`);
  console.log(`   • Team Directory          — ${pkg.projects.teamDirectory.recordCount} members`);
  console.log(`   • Analytics & Metrics     — ${pkg.projects.analyticsMetrics.recordCount} KPIs`);
  console.log('');
  console.log('🤖 AGENTS:');
  pkg.workspace.agents.forEach(a => {
    const tag = a.visibility === 'public' ? '🌐 public' : '🔒 private';
    console.log(`   • ${a.name} [${tag}]`);
  });
  console.log('');
  console.log('⚡ FLOWS:');
  pkg.workspace.flows.forEach(f => console.log(`   • ${f.name}`));
  console.log('');

  // Save to localStorage
  if (typeof window !== 'undefined') {
    localStorage.setItem('phoenixMigrationPackage', JSON.stringify(pkg, null, 2));
    console.log('💾 Saved to localStorage key: "phoenixMigrationPackage"');
  }

  // Auto-download
  _downloadJSON(pkg, 'phoenix-migration-package.json');

  console.log('');
  console.log('✅ phoenix-migration-package.json downloaded!');
  console.log('📖 Retrieve later with: getMigrationPackage()');
  console.log('');
  console.log('📌 TO IMPORT INTO A NEW APP:');
  console.log('   1. Copy the downloaded JSON');
  console.log('   2. Paste into UNIVERSAL-IMPORT.ts → IMPORTED_WORKSPACES[]');
  console.log('   3. Run: importAllWorkspaces()');

  return pkg;
}

/** Retrieve previously generated package from localStorage */
export function getMigrationPackage(): PhoenixMigrationPackage | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('phoenixMigrationPackage');
  return raw ? JSON.parse(raw) : null;
}

/** Preview a summary without downloading */
export function previewMigrationPackage() {
  const pkg = getMigrationPackage();
  if (!pkg) {
    console.log('⚠️  No package in localStorage. Run generateMigrationPackage() first.');
    return;
  }
  console.table({
    'Medical Records': pkg.projects.medicalRecordsIntake.recordCount,
    'Routing Rules': pkg.projects.routingRules.recordCount,
    'Documents': pkg.projects.documentRepository.recordCount,
    'Team Members': pkg.projects.teamDirectory.recordCount,
    'Metrics': pkg.projects.analyticsMetrics.recordCount,
    'Agents': pkg.workspace.agents.length,
    'Flows': pkg.workspace.flows.length,
  });
}

function _downloadJSON(data: unknown, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ── Register globally for browser console ─────────────────────
if (typeof window !== 'undefined') {
  (window as any).generateMigrationPackage = generateMigrationPackage;
  (window as any).getMigrationPackage = getMigrationPackage;
  (window as any).previewMigrationPackage = previewMigrationPackage;
}

console.log('✅ Phoenix Migration Package loaded!');
console.log('🚀 Run: generateMigrationPackage()   — build + download full package');
console.log('📖 Run: getMigrationPackage()        — retrieve from localStorage');
console.log('📊 Run: previewMigrationPackage()    — summary table');
