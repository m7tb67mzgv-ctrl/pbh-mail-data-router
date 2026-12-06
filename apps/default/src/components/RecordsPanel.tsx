import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Filter, Upload } from 'lucide-react';
import axios from 'axios';
import { cn } from '../lib/utils';
import { BulkImport } from './BulkImport';
import { NewRecordDialog } from './NewRecordDialog';

interface Record {
  id: string;
  patientName: string;
  recordId: string;
  recordType: string;
  priority: string;
  status: string;
  assignedTo: string;
  intakeDate: string;
  notes: string;
}

export function RecordsPanel() {
  const [records, setRecords] = useState<Record[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [isNewRecordOpen, setIsNewRecordOpen] = useState(false);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('/api/taskade/projects/ACuwFdiVnTyknrmj/nodes');
      const nodes = response.data.payload.nodes || [];
      
      const recordsData = nodes.map((node: any) => ({
        id: node.id,
        patientName: node.fieldValues['/attributes/@rec01'] || node.fieldValues['/text'] || '',
        recordId: node.fieldValues['/attributes/@rec02'] || '',
        recordType: node.fieldValues['/attributes/@7KNE0'] || '',
        priority: node.fieldValues['/attributes/@rec04'] || '',
        status: node.fieldValues['/attributes/@rec05'] || '',
        assignedTo: node.fieldValues['/attributes/@rec06'] || '',
        intakeDate: node.fieldValues['/attributes/@rec07'] || '',
        notes: node.fieldValues['/attributes/@rec08'] || ''
      }));
      
      setRecords(recordsData);
    } catch (error) {
      console.error('Failed to load records:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredRecords = records.filter(record => {
    const matchesSearch = record.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.recordId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || record.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    const statusLower = (status || '').toLowerCase();
    if (statusLower.includes('received')) return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    if (statusLower.includes('routing')) return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    if (statusLower.includes('assigned')) return 'bg-green-500/20 text-green-300 border-green-500/30';
    if (statusLower.includes('review')) return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
    if (statusLower.includes('complete')) return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
  };

  const getPriorityColor = (priority: string) => {
    const priorityLower = (priority || '').toLowerCase();
    if (priorityLower.includes('critical')) return 'text-red-400';
    if (priorityLower.includes('high')) return 'text-orange-400';
    if (priorityLower.includes('medium')) return 'text-blue-400';
    if (priorityLower.includes('low')) return 'text-slate-400';
    return 'text-slate-400';
  };
  
  const getStatusLabel = (status: string) => {
    if (!status) return 'Unknown';
    return status.replace('opt-', '').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };
  
  const getPriorityLabel = (priority: string) => {
    if (!priority) return 'Normal';
    return priority.replace('opt-', '').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Medical Records</h2>
          <p className="text-slate-400 mt-1">{filteredRecords.length} records</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsBulkImportOpen(true)}
            className="px-4 py-2 rounded-lg backdrop-blur-lg bg-white/5 border border-white/10 text-white font-medium hover:bg-white/10 transition-all flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline">Bulk Import</span>
          </button>
          <button 
            onClick={() => setIsNewRecordOpen(true)}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-medium hover:shadow-lg hover:shadow-amber-500/50 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Record</span>
          </button>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by patient name or record ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg backdrop-blur-lg bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>
        <div className="relative min-w-[200px]">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg backdrop-blur-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-amber-500/50 appearance-none"
          >
            <option value="all">All Status</option>
            <option value="opt-received">Received</option>
            <option value="opt-routing">Routing</option>
            <option value="opt-assigned">Assigned</option>
            <option value="opt-review">In Review</option>
            <option value="opt-complete">Complete</option>
          </select>
        </div>
      </div>

      {/* Records Table */}
      <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-white/10">
              <tr className="text-left">
                <th className="px-6 py-4 text-sm font-semibold text-slate-400">Patient</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-400">Record ID</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-400">Type</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-400">Priority</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-400">Status</th>
                <th className="px-6 py-4 text-sm font-semibold text-slate-400">Assigned To</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                      Loading records...
                    </td>
                  </tr>
                ) : filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                      No records found
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((record, index) => (
                    <motion.tr
                      key={record.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="font-medium text-white">{record.patientName || 'Unknown'}</div>
                        <div className="text-sm text-slate-400">{record.intakeDate ? new Date(record.intakeDate).toLocaleDateString() : 'N/A'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <code className="text-amber-400 text-sm">{record.recordId || 'N/A'}</code>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-white">{record.recordType || 'General'}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn('font-medium', getPriorityColor(record.priority))}>
                          {getPriorityLabel(record.priority)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={cn('px-3 py-1 rounded-full text-xs font-medium border inline-block', getStatusColor(record.status))}>
                          {getStatusLabel(record.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-white">{record.assignedTo || 'Unassigned'}</span>
                      </td>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </div>

      {/* New Record Dialog */}
      <NewRecordDialog
        isOpen={isNewRecordOpen}
        onClose={() => setIsNewRecordOpen(false)}
        onRecordCreated={() => {
          loadRecords();
        }}
      />

      {/* Bulk Import Modal */}
      <BulkImport 
        isOpen={isBulkImportOpen}
        onClose={() => setIsBulkImportOpen(false)}
        onImportComplete={() => {
          loadRecords();
        }}
      />
    </div>
  );
}
