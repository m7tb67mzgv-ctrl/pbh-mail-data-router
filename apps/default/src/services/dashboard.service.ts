import axios from 'axios';

const MEDICAL_RECORDS_PROJECT_ID = 'ACuwFdiVnTyknrmj';

interface TaskadeNode {
  id: string;
  fieldValues: Record<string, any>;
  parentId: string | null;
}

interface MedicalRecord {
  id: string;
  patientName: string;
  recordId: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  status: 'received' | 'routing' | 'assigned' | 'review' | 'complete';
  assignedTo: string;
  intakeDate: string;
  daysOutstanding: number;
  notes: string;
  insuranceCompany: string;
  location: string;
}

interface GroupMetrics {
  name: string;
  total: number;
  urgent: number;
  highPriority: number;
  avgDaysOutstanding: number;
  completionRate: number;
  trend: 'up' | 'down' | 'stable';
  requests: MedicalRecord[];
}

interface DashboardMetrics {
  totalRequests: number;
  urgentRequests: number;
  highPriorityRequests: number;
  avgProcessingTime: number;
  overallCompletionRate: number;
  insuranceCompanies: GroupMetrics[];
  physicians: GroupMetrics[];
  locations: GroupMetrics[];
  therapists: GroupMetrics[];
  lastUpdated: string;
}

const PRIORITY_MAP: Record<string, 'critical' | 'high' | 'medium' | 'low'> = {
  'opt-critical': 'critical',
  'opt-high': 'high',
  'opt-medium': 'medium',
  'opt-low': 'low'
};

const STATUS_MAP: Record<string, 'received' | 'routing' | 'assigned' | 'review' | 'complete'> = {
  'opt-received': 'received',
  'opt-routing': 'routing',
  'opt-assigned': 'assigned',
  'opt-review': 'review',
  'opt-complete': 'complete'
};

const COMPANY_MAP: Record<string, string> = {
  '26a046aa-4cf0-444f-a4f0-b4e4f2578416': 'TCOA',
  '9239fb3a-1363-4f58-a254-e28053e24ef9': 'BHC',
  '9d9296a8-25eb-486a-8ffe-d01cdfae6cb4': 'OHM',
  '229f4309-d606-426a-99e1-ef7ef9af6626': 'NPS',
  '2b685369-9bac-4032-8b2e-a352c7796cf0': 'OHS',
  '2362b12f-4d0c-4663-947b-b93ecc0cba5a': 'APS'
};

// Map company codes to insurance names
const INSURANCE_MAP: Record<string, string> = {
  'TCOA': 'Blue Cross Blue Shield',
  'BHC': 'UnitedHealthcare',
  'OHM': 'Aetna',
  'NPS': 'Cigna',
  'OHS': 'Humana',
  'APS': 'Medicare'
};

// Extract location from notes (simplified - in production would be a custom field)
const extractLocation = (notes: string): string => {
  if (notes.toLowerCase().includes('downtown medical center')) return 'Downtown Medical Center';
  if (notes.toLowerCase().includes('northside clinic')) return 'Northside Clinic';
  if (notes.toLowerCase().includes('eastgate wellness')) return 'Eastgate Wellness Center';
  if (notes.toLowerCase().includes('westside behavioral')) return 'Westside Behavioral Health';
  return 'Unknown Location';
};

const calculateDaysOutstanding = (intakeDate: string): number => {
  const intake = new Date(intakeDate);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - intake.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

const parseMedicalRecord = (node: TaskadeNode): MedicalRecord | null => {
  const fv = node.fieldValues ?? {};
  // Skip non-record nodes (e.g. section headers without a patient name)
  if (!fv['/attributes/@rec01'] && !fv['/text']) return null;

  const intakeDate = fv['/attributes/@rec07'] || new Date().toISOString().split('T')[0];
  const companyId = fv['/attributes/@7KNE0'];
  const companyCode = companyId ? COMPANY_MAP[companyId] : 'TCOA';

  return {
    id: node.id,
    patientName: fv['/attributes/@rec01'] || fv['/text'] || 'Unknown Patient',
    recordId: fv['/attributes/@rec02'] || 'Unknown ID',
    priority: PRIORITY_MAP[fv['/attributes/@rec04'] || 'opt-medium'] || 'medium',
    status: STATUS_MAP[fv['/attributes/@rec05'] || 'opt-received'] || 'received',
    assignedTo: fv['/attributes/@rec06'] || 'Unassigned',
    intakeDate,
    daysOutstanding: calculateDaysOutstanding(intakeDate),
    notes: fv['/attributes/@rec08'] || fv['/attributes/note'] || '',
    insuranceCompany: INSURANCE_MAP[companyCode] || 'Unknown Insurance',
    location: extractLocation(fv['/attributes/@rec08'] || fv['/attributes/note'] || '')
  };
};

const calculateGroupMetrics = (
  records: MedicalRecord[],
  groupByField: keyof MedicalRecord
): GroupMetrics[] => {
  const groups = new Map<string, MedicalRecord[]>();

  records.forEach(record => {
    const key = String(record[groupByField]);
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key)!.push(record);
  });

  const metrics: GroupMetrics[] = [];

  groups.forEach((groupRecords, name) => {
    const total = groupRecords.length;
    const urgent = groupRecords.filter(r => r.priority === 'critical').length;
    const highPriority = groupRecords.filter(r => r.priority === 'high').length;
    const avgDaysOutstanding = groupRecords.reduce((sum, r) => sum + r.daysOutstanding, 0) / total;
    
    // Calculate completion rate (simplified - complete vs total)
    const completed = groupRecords.filter(r => r.status === 'complete').length;
    const completionRate = Math.round((completed / total) * 100);

    // Simple trend calculation based on avg days (lower is better = trending up)
    const hasUrgent = urgent > 0;
    const avgDaysHigh = avgDaysOutstanding > 7;
    const trend: 'up' | 'down' | 'stable' = avgDaysHigh ? 'down' : avgDaysOutstanding < 6 ? 'up' : 'stable';

    metrics.push({
      name,
      total,
      urgent,
      highPriority,
      avgDaysOutstanding,
      completionRate,
      trend,
      requests: groupRecords
    });
  });

  return metrics.sort((a, b) => b.total - a.total);
};

export const dashboardService = {
  async fetchDashboardMetrics(): Promise<DashboardMetrics> {
    try {
      // Fetch nodes from Taskade project
      const response = await axios.get(`/api/taskade/projects/${MEDICAL_RECORDS_PROJECT_ID}/nodes`);
      const nodes: TaskadeNode[] = response.data?.payload?.nodes || [];

      // Parse records
      const records = nodes
        .map(parseMedicalRecord)
        .filter((r): r is MedicalRecord => r !== null)
        .filter(r => r.status !== 'complete'); // Only outstanding requests

      // Calculate overall metrics
      const totalRequests = records.length;
      const urgentRequests = records.filter(r => r.priority === 'critical').length;
      const highPriorityRequests = records.filter(r => r.priority === 'high').length;
      const avgProcessingTime = records.reduce((sum, r) => sum + r.daysOutstanding, 0) / totalRequests;
      
      // Mock completion rate for now (would need historical data)
      const overallCompletionRate = 78;

      // Group by different dimensions
      const insuranceCompanies = calculateGroupMetrics(records, 'insuranceCompany');
      const physicians = calculateGroupMetrics(records, 'assignedTo')
        .filter(m => m.name.startsWith('Dr.'));
      const therapists = calculateGroupMetrics(records, 'assignedTo')
        .filter(m => !m.name.startsWith('Dr.') && m.name !== 'Unassigned');
      const locations = calculateGroupMetrics(records, 'location')
        .filter(m => m.name !== 'Unknown Location');

      return {
        totalRequests,
        urgentRequests,
        highPriorityRequests,
        avgProcessingTime,
        overallCompletionRate,
        insuranceCompanies,
        physicians,
        locations,
        therapists,
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
      // Return empty metrics on error
      return {
        totalRequests: 0,
        urgentRequests: 0,
        highPriorityRequests: 0,
        avgProcessingTime: 0,
        overallCompletionRate: 0,
        insuranceCompanies: [],
        physicians: [],
        locations: [],
        therapists: [],
        lastUpdated: new Date().toISOString()
      };
    }
  }
};
