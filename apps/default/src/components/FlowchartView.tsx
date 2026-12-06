import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, AlertCircle, Scale, Briefcase, AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import axios from 'axios';
import { PhoenixLogo } from './PhoenixLogo';

interface MedRecord {
  id: string;
  patientName: string;
  recordType: string;
  priority: string;
  status: string;
  assignedTo: string;
}

const ROUTING_DESTINATIONS = [
  { id: 'dr-smith', name: 'Dr. Sarah Smith', role: 'Psychiatrist', department: 'Mental Health' },
  { id: 'dr-johnson', name: 'Dr. Michael Johnson', role: 'Psychologist', department: 'Therapy' },
  { id: 'dr-chen', name: 'Dr. Lisa Chen', role: 'Addiction Specialist', department: 'Substance Abuse' },
  { id: 'nurse-rodriguez', name: 'Maria Rodriguez, RN', role: 'Case Manager', department: 'Care Coordination' },
  { id: 'legal-team', name: 'Legal Department', role: 'Legal Review', department: 'Compliance' },
  { id: 'billing', name: 'Billing Department', role: 'Insurance Processing', department: 'Revenue Cycle' },
  { id: 'records', name: 'Medical Records Team', role: 'Archive/Filing', department: 'Records Management' }
];

export function FlowchartView() {
  const [records, setRecords] = useState<MedRecord[]>([]);
  const [activeRecord, setActiveRecord] = useState<string | null>(null);
  const [selectedRouting, setSelectedRouting] = useState<Record<string, string>>({});
  const [routingInProgress, setRoutingInProgress] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadRecords();
    const interval = setInterval(loadRecords, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadRecords = async () => {
    try {
      const response = await axios.get('/api/taskade/projects/ACuwFdiVnTyknrmj/nodes');
      const nodes = response.data.payload.nodes || [];
      
      const recordsData = nodes.map((node: any) => ({
        id: node.id,
        patientName: node.fieldValues['/attributes/@rec01'] || node.fieldValues['/text'] || '',
        recordType: node.fieldValues['/attributes/@7KNE0'] || '',
        priority: node.fieldValues['/attributes/@rec04'] || '',
        status: node.fieldValues['/attributes/@rec05'] || '',
        assignedTo: node.fieldValues['/attributes/@rec06'] || ''
      }));
      
      setRecords(recordsData);
    } catch (error) {
      console.error('Failed to load records:', error);
    }
  };

  // Write routing decision back to Taskade Intake project
  const routeRecord = async (recordId: string, destinationId: string) => {
    const dest = ROUTING_DESTINATIONS.find(d => d.id === destinationId);
    if (!dest) return;
    setRoutingInProgress(prev => ({ ...prev, [recordId]: true }));
    try {
      await axios.patch(`/api/taskade/projects/ACuwFdiVnTyknrmj/nodes/${recordId}`, {
        '/attributes/@rec05': 'opt-assigned',
        '/attributes/@rec06': dest.name,
      });
      // Optimistic local update
      setRecords(prev => prev.map(r =>
        r.id === recordId ? { ...r, status: 'opt-assigned', assignedTo: dest.name } : r
      ));
    } catch (err) {
      console.error('Failed to route record:', err);
    } finally {
      setRoutingInProgress(prev => ({ ...prev, [recordId]: false }));
    }
  };

  const getRecordIcon = (type: string) => {
    switch (type) {
      case 'opt-consultation': return <Briefcase className="w-5 h-5" />;
      case 'opt-legal': return <Scale className="w-5 h-5" />;
      case 'opt-executive': return <AlertCircle className="w-5 h-5" />;
      case 'opt-escalation': return <AlertTriangle className="w-5 h-5" />;
      default: return <FileText className="w-5 h-5" />;
    }
  };

  const getRecordColor = (priority: string) => {
    switch (priority) {
      case 'opt-critical': return 'from-red-500 to-orange-600';
      case 'opt-high': return 'from-orange-500 to-yellow-600';
      case 'opt-medium': return 'from-blue-500 to-cyan-600';
      case 'opt-low': return 'from-slate-500 to-slate-600';
      default: return 'from-slate-500 to-slate-600';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'opt-received': return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
      case 'opt-routing': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'opt-assigned': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'opt-review': return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      case 'opt-complete': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      default: return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-8">
      {/* Flowchart Title */}
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-white">Live Routing Flowchart</h2>
        <p className="text-slate-400">Real-time visualization of medical records intake and routing</p>
      </div>

      {/* Flowchart Diagram */}
      <div className="relative">
        {/* Background Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px] rounded-2xl" />
        
        <div className="relative backdrop-blur-sm bg-white/5 border border-white/10 rounded-2xl p-8">
          {/* Intake Node */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-12"
          >
            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-yellow-600 rounded-2xl blur-xl opacity-50" />
                <div className="relative backdrop-blur-lg bg-gradient-to-br from-amber-500/20 to-yellow-600/20 border border-amber-500/30 rounded-2xl p-6 min-w-[280px]">
                  <div className="flex items-center gap-3 mb-2">
                    <PhoenixLogo variant="icon" size="w-12 h-12" alt="Phoenix" />
                    <div>
                      <h3 className="text-lg font-bold bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent">Phoenix Medical Records</h3>
                      <p className="text-sm text-amber-300">{records.length} active records</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Arrow Down */}
          <div className="flex justify-center mb-8">
            <ArrowRight className="w-6 h-6 text-cyan-400 rotate-90" />
          </div>

          {/* Decision Node */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-12"
          >
            <div className="flex justify-center">
              <div className="backdrop-blur-lg bg-purple-500/10 border border-purple-500/30 rounded-2xl p-6 min-w-[280px]">
                <h3 className="text-lg font-bold text-white text-center mb-2">Intelligent Routing Logic</h3>
                <p className="text-sm text-purple-300 text-center">Priority & Type Analysis</p>
              </div>
            </div>
          </motion.div>

          {/* Routing Paths */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Critical → Escalation */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="space-y-3"
            >
              <div className="flex justify-center mb-2">
                <ArrowRight className="w-5 h-5 text-red-400" />
              </div>
              <div className="backdrop-blur-lg bg-gradient-to-br from-red-500/20 to-orange-600/20 border border-red-500/30 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                  <h4 className="font-bold text-white">Critical Priority</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Route to:</span>
                    <span className="text-red-300 font-medium">Escalation</span>
                  </div>
                  <div className="text-xs text-slate-500">Immediate response required</div>
                </div>
              </div>
            </motion.div>

            {/* Legal Review */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="space-y-3"
            >
              <div className="flex justify-center mb-2">
                <ArrowRight className="w-5 h-5 text-purple-400" />
              </div>
              <div className="backdrop-blur-lg bg-gradient-to-br from-purple-500/20 to-violet-600/20 border border-purple-500/30 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Scale className="w-5 h-5 text-purple-400" />
                  <h4 className="font-bold text-white">Legal Review</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Route to:</span>
                    <span className="text-purple-300 font-medium">Legal Team</span>
                  </div>
                  <div className="text-xs text-slate-500">HIPAA & compliance review</div>
                </div>
              </div>
            </motion.div>

            {/* Executive Review */}
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="space-y-3"
            >
              <div className="flex justify-center mb-2">
                <ArrowRight className="w-5 h-5 text-orange-400" />
              </div>
              <div className="backdrop-blur-lg bg-gradient-to-br from-orange-500/20 to-yellow-600/20 border border-orange-500/30 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="w-5 h-5 text-orange-400" />
                  <h4 className="font-bold text-white">Executive Review</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Route to:</span>
                    <span className="text-orange-300 font-medium">Executive</span>
                  </div>
                  <div className="text-xs text-slate-500">Leadership decision needed</div>
                </div>
              </div>
            </motion.div>

            {/* Consultation */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="space-y-3"
            >
              <div className="flex justify-center mb-2">
                <ArrowRight className="w-5 h-5 text-blue-400" />
              </div>
              <div className="backdrop-blur-lg bg-gradient-to-br from-blue-500/20 to-cyan-600/20 border border-blue-500/30 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Briefcase className="w-5 h-5 text-blue-400" />
                  <h4 className="font-bold text-white">Consultation</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Route to:</span>
                    <span className="text-blue-300 font-medium">Specialist</span>
                  </div>
                  <div className="text-xs text-slate-500">Matched by specialty</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Active Records Stream */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white">Live Record Stream</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <AnimatePresence mode="popLayout">
            {records.slice(0, 6).map((record, index) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setActiveRecord(activeRecord === record.id ? null : record.id)}
                className="cursor-pointer"
              >
                <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={cn('w-10 h-10 rounded-lg bg-gradient-to-br flex items-center justify-center', getRecordColor(record.priority))}>
                        {getRecordIcon(record.recordType)}
                      </div>
                      <div>
                        <h4 className="font-bold text-white">{record.patientName || 'Unknown Patient'}</h4>
                        <p className="text-sm text-slate-400">{record.assignedTo || 'Awaiting assignment'}</p>
                      </div>
                    </div>
                    <div className={cn('px-3 py-1 rounded-full text-xs font-medium border', getStatusColor(record.status))}>
                      {record.status.replace('opt-', '')}
                    </div>
                  </div>
                  
                  {activeRecord === record.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="pt-3 border-t border-white/10 space-y-3 text-sm"
                    >
                      <div className="flex justify-between">
                        <span className="text-slate-400">Type:</span>
                        <span className="text-white">{record.recordType.replace('opt-', '')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Priority:</span>
                        <span className="text-white">{record.priority.replace('opt-', '')}</span>
                      </div>
                      {record.status !== 'opt-assigned' && record.status !== 'opt-complete' && (
                        <div className="flex gap-2 pt-1" onClick={e => e.stopPropagation()}>
                          <select
                            value={selectedRouting[record.id] || ''}
                            onChange={e => setSelectedRouting(prev => ({ ...prev, [record.id]: e.target.value }))}
                            className="flex-1 px-3 py-1.5 bg-black/20 border border-white/10 rounded-lg text-white text-xs focus:border-cyan-500 focus:outline-none"
                          >
                            <option value="">Route to…</option>
                            {ROUTING_DESTINATIONS.map(d => (
                              <option key={d.id} value={d.id}>{d.name} — {d.role}</option>
                            ))}
                          </select>
                          <button
                            disabled={!selectedRouting[record.id] || routingInProgress[record.id]}
                            onClick={() => routeRecord(record.id, selectedRouting[record.id])}
                            className="px-3 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg text-xs font-medium disabled:opacity-40 hover:shadow-lg hover:shadow-cyan-500/25 transition-all flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Route
                          </button>
                        </div>
                      )}
                      {(record.status === 'opt-assigned' || record.status === 'opt-complete') && (
                        <div className="flex items-center gap-1.5 text-green-400 text-xs">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Routed to {record.assignedTo}
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
