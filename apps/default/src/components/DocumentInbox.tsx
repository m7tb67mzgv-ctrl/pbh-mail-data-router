import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Clock, CheckCircle2, AlertTriangle, ExternalLink, Filter, Search, ChevronDown, Send, Eye } from 'lucide-react';
import { useState } from 'react';
import { IngestedDocument, Department, RoutingAction } from '@/types/routing';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface DocumentInboxProps {
  documents: IngestedDocument[];
  onRouteDocument: (id: string, department: Department, action: RoutingAction) => void;
  onBulkRoute: (ids: string[], department: Department) => void;
}

const departmentLabels: Record<Department, string> = {
  billing: 'Billing',
  clinical: 'Clinical',
  physicians: 'Physicians',
  authorization: 'Authorization',
  appeals: 'Appeals',
  compliance: 'Compliance',
  medical_records: 'Medical Records',
  unassigned: 'Unassigned'
};

export function DocumentInbox({ documents, onRouteDocument, onBulkRoute }: DocumentInboxProps) {
  const [selectedDocs, setSelectedDocs] = useState<Set<string>>(new Set());
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'routed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showBulkActions, setShowBulkActions] = useState(false);

  const toggleDoc = (id: string) => {
    const newSelected = new Set(selectedDocs);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedDocs(newSelected);
    setShowBulkActions(newSelected.size > 0);
  };

  const toggleAll = () => {
    if (selectedDocs.size === filteredDocs.length) {
      setSelectedDocs(new Set());
      setShowBulkActions(false);
    } else {
      setSelectedDocs(new Set(filteredDocs.map(d => d.id)));
      setShowBulkActions(true);
    }
  };

  const handleBulkRoute = (department: Department) => {
    onBulkRoute(Array.from(selectedDocs), department);
    setSelectedDocs(new Set());
    setShowBulkActions(false);
  };

  // Filter documents
  const filteredDocs = documents.filter(doc => {
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'pending' && doc.status === 'pending') ||
      (filterStatus === 'routed' && doc.status === 'routed');
    
    const matchesSearch = searchQuery === '' || 
      doc.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.memberNumber.includes(searchQuery) ||
      doc.payer.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const pendingCount = documents.filter(d => d.status === 'pending').length;
  const routedTodayCount = documents.filter(d => {
    const receivedDate = new Date(d.receivedAt);
    const today = new Date();
    return d.status === 'routed' && receivedDate.toDateString() === today.toDateString();
  }).length;

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Document Inbox</h2>
        <p className="text-sm text-white/60">Real-time ingestion from clearinghouse and payer portals</p>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-sm text-white/60">Pending Review</p>
              <p className="text-2xl font-bold text-white">{pendingCount}</p>
            </div>
          </div>
        </div>

        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-white/60">Routed Today</p>
              <p className="text-2xl font-bold text-white">{routedTodayCount}</p>
            </div>
          </div>
        </div>

        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-white/60">Total Ingested</p>
              <p className="text-2xl font-bold text-white">{documents.length}</p>
            </div>
          </div>
        </div>

        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
              <Send className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-white/60">Auto-Routed</p>
              <p className="text-2xl font-bold text-white">
                {documents.filter(d => d.routingAction === 'auto').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="Search by patient, member number, or payer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setFilterStatus('all')}
            className={cn(
              "px-4 py-2 rounded-lg font-medium text-sm transition-all",
              filterStatus === 'all'
                ? "bg-cyan-500 text-white"
                : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            All
          </button>
          <button
            onClick={() => setFilterStatus('pending')}
            className={cn(
              "px-4 py-2 rounded-lg font-medium text-sm transition-all",
              filterStatus === 'pending'
                ? "bg-amber-500 text-white"
                : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            Pending ({pendingCount})
          </button>
          <button
            onClick={() => setFilterStatus('routed')}
            className={cn(
              "px-4 py-2 rounded-lg font-medium text-sm transition-all",
              filterStatus === 'routed'
                ? "bg-green-500 text-white"
                : "bg-white/5 text-white/60 hover:bg-white/10"
            )}
          >
            Routed
          </button>
        </div>
      </div>

      {/* Bulk Actions Bar */}
      <AnimatePresence>
        {showBulkActions && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="backdrop-blur-lg bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-xl p-4"
          >
            <div className="flex items-center justify-between">
              <div className="text-white font-medium">
                {selectedDocs.size} document{selectedDocs.size !== 1 ? 's' : ''} selected
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-white/60 mr-2">Bulk route to:</span>
                {Object.entries(departmentLabels).filter(([key]) => key !== 'unassigned').map(([value, label]) => (
                  <motion.button
                    key={value}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleBulkRoute(value as Department)}
                    className="px-3 py-1 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-sm text-white transition-all"
                  >
                    {label}
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Documents List */}
      <div className="space-y-3">
        {/* Select All Header */}
        <div className="flex items-center gap-3 px-4 py-2 backdrop-blur-lg bg-white/5 border border-white/10 rounded-lg">
          <input
            type="checkbox"
            checked={selectedDocs.size === filteredDocs.length && filteredDocs.length > 0}
            onChange={toggleAll}
            className="w-4 h-4 rounded border-white/20 bg-black/20 text-cyan-500 focus:ring-cyan-500"
          />
          <span className="text-sm text-white/60 font-medium">Select All</span>
        </div>

        <AnimatePresence>
          {filteredDocs.map((doc) => (
            <DocumentCard
              key={doc.id}
              document={doc}
              isSelected={selectedDocs.has(doc.id)}
              onToggle={() => toggleDoc(doc.id)}
              onRoute={onRouteDocument}
            />
          ))}
        </AnimatePresence>

        {filteredDocs.length === 0 && (
          <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-12 text-center">
            <FileText className="w-16 h-16 text-white/20 mx-auto mb-4" />
            <p className="text-white/60 text-lg">No documents found</p>
            <p className="text-white/40 text-sm mt-2">
              {searchQuery ? 'Try adjusting your search criteria' : 'Documents will appear here as they are ingested'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function DocumentCard({ 
  document, 
  isSelected, 
  onToggle, 
  onRoute 
}: { 
  document: IngestedDocument; 
  isSelected: boolean;
  onToggle: () => void;
  onRoute: (id: string, department: Department, action: RoutingAction) => void;
}) {
  const [showRouting, setShowRouting] = useState(false);
  const [selectedDept, setSelectedDept] = useState<Department>(document.routedTo || 'unassigned');

  const handleRoute = () => {
    onRoute(document.id, selectedDept, 'manual');
    setShowRouting(false);
  };

  const statusColors = {
    pending: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    routed: 'bg-green-500/20 text-green-400 border-green-500/30',
    processing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    completed: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    error: 'bg-red-500/20 text-red-400 border-red-500/30'
  };

  const actionIcons = {
    auto: <CheckCircle2 className="w-4 h-4" />,
    manual: <Eye className="w-4 h-4" />,
    review: <AlertTriangle className="w-4 h-4" />
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={cn(
        "backdrop-blur-lg border rounded-xl p-4 transition-all",
        isSelected 
          ? "bg-cyan-500/10 border-cyan-500/30" 
          : "bg-white/5 border-white/10 hover:border-white/20"
      )}
    >
      <div className="flex items-start gap-4">
        {/* Checkbox */}
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onToggle}
          className="mt-1 w-4 h-4 rounded border-white/20 bg-black/20 text-cyan-500 focus:ring-cyan-500"
        />

        {/* Document Icon */}
        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center flex-shrink-0">
          <FileText className="w-6 h-6 text-cyan-400" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-2">
            <div className="flex-1">
              <h3 className="text-white font-semibold">{document.patientName}</h3>
              <div className="flex items-center gap-3 mt-1 text-sm text-white/60">
                <span>Member: {document.memberNumber}</span>
                <span>•</span>
                <span>{document.payer}</span>
                <span>•</span>
                <span>{format(new Date(document.receivedAt), 'MMM d, yyyy h:mm a')}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className={cn("px-3 py-1 rounded-lg text-xs font-medium border", statusColors[document.status])}>
                {document.status}
              </div>
              {document.metadata.fileUrl && (
                <a
                  href={document.metadata.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 mb-3">
            <span className="text-sm text-white/60">Type:</span>
            <span className="text-sm text-cyan-400 font-medium">
              {document.documentType.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
            </span>
            
            {document.routingAction && (
              <>
                <span className="text-white/40">•</span>
                <div className="flex items-center gap-1 text-sm text-white/60">
                  {actionIcons[document.routingAction]}
                  <span>
                    {document.routingAction === 'auto' && 'Auto-routed'}
                    {document.routingAction === 'manual' && 'Manual review'}
                    {document.routingAction === 'review' && 'Needs review'}
                  </span>
                </div>
              </>
            )}

            {document.routedTo && (
              <>
                <span className="text-white/40">•</span>
                <span className="text-sm text-green-400">
                  → {departmentLabels[document.routedTo]}
                </span>
              </>
            )}
          </div>

          {/* Routing Controls */}
          {document.status === 'pending' && (
            <div>
              {!showRouting ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowRouting(true)}
                  className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg text-sm font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all"
                >
                  Route Document
                </motion.button>
              ) : (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-3"
                >
                  <select
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value as Department)}
                    className="px-3 py-2 bg-black/20 border border-white/10 rounded-lg text-white text-sm focus:border-cyan-500 focus:outline-none"
                  >
                    {Object.entries(departmentLabels).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleRoute}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition-colors"
                  >
                    Confirm
                  </motion.button>
                  <button
                    onClick={() => setShowRouting(false)}
                    className="px-4 py-2 bg-white/5 border border-white/10 text-white rounded-lg text-sm hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
