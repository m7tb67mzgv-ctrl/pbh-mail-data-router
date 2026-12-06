import { motion } from 'framer-motion';
import { CheckCircle2, Clock, AlertCircle, FileText, ExternalLink, RefreshCw } from 'lucide-react';
import { useState } from 'react';

export function IntakeMonitor() {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setRefreshing(false);
      window.open('https://www.taskade.com/d/ACuwFdiVnTyknrmj', '_blank');
    }, 500);
  };

  // Current status from the project
  const stats = {
    total: 15,
    completed: 1,
    inProgress: 14,
    critical: 6,
    high: 6,
    medium: 2,
    low: 1
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="backdrop-blur-lg bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-2xl p-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-3">📋 Medical Records Intake Monitor</h1>
            <p className="text-white/70 text-lg">
              Live view of all documents in the intake queue
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-500/50 text-white rounded-lg font-medium transition-all flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? 'Opening...' : 'View Live Project'}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-white/60 text-sm">Total Records</p>
            <FileText className="w-5 h-5 text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats.total}</p>
          <p className="text-xs text-white/50 mt-1">In intake queue</p>
        </div>

        <div className="backdrop-blur-lg bg-green-500/10 border border-green-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-green-400/80 text-sm">Completed</p>
            <CheckCircle2 className="w-5 h-5 text-green-400" />
          </div>
          <p className="text-3xl font-bold text-green-400">{stats.completed}</p>
          <p className="text-xs text-green-400/50 mt-1">Successfully processed</p>
        </div>

        <div className="backdrop-blur-lg bg-amber-500/10 border border-amber-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-amber-400/80 text-sm">In Progress</p>
            <Clock className="w-5 h-5 text-amber-400" />
          </div>
          <p className="text-3xl font-bold text-amber-400">{stats.inProgress}</p>
          <p className="text-xs text-amber-400/50 mt-1">Being processed</p>
        </div>

        <div className="backdrop-blur-lg bg-red-500/10 border border-red-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-red-400/80 text-sm">Critical</p>
            <AlertCircle className="w-5 h-5 text-red-400" />
          </div>
          <p className="text-3xl font-bold text-red-400">{stats.critical}</p>
          <p className="text-xs text-red-400/50 mt-1">Need immediate attention</p>
        </div>
      </div>

      {/* Priority Breakdown */}
      <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4">Priority Breakdown</h2>
        
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <div className="w-32 text-sm text-white/70">Critical</div>
            <div className="flex-1 bg-white/5 rounded-full h-8 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(stats.critical / stats.total) * 100}%` }}
                transition={{ duration: 1, delay: 0.2 }}
                className="h-full bg-gradient-to-r from-red-500 to-red-600 flex items-center justify-end pr-3"
              >
                <span className="text-white text-xs font-bold">{stats.critical}</span>
              </motion.div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-32 text-sm text-white/70">High</div>
            <div className="flex-1 bg-white/5 rounded-full h-8 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(stats.high / stats.total) * 100}%` }}
                transition={{ duration: 1, delay: 0.3 }}
                className="h-full bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-end pr-3"
              >
                <span className="text-white text-xs font-bold">{stats.high}</span>
              </motion.div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-32 text-sm text-white/70">Medium</div>
            <div className="flex-1 bg-white/5 rounded-full h-8 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(stats.medium / stats.total) * 100}%` }}
                transition={{ duration: 1, delay: 0.4 }}
                className="h-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-end pr-3"
              >
                <span className="text-white text-xs font-bold">{stats.medium}</span>
              </motion.div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-32 text-sm text-white/70">Low</div>
            <div className="flex-1 bg-white/5 rounded-full h-8 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(stats.low / stats.total) * 100}%` }}
                transition={{ duration: 1, delay: 0.5 }}
                className="h-full bg-gradient-to-r from-gray-500 to-gray-600 flex items-center justify-end pr-3"
              >
                <span className="text-white text-xs font-bold">{stats.low}</span>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Recent Documents</h2>
          <a
            href="https://www.taskade.com/d/ACuwFdiVnTyknrmj"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
          >
            View All <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <div className="space-y-3">
          <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <p className="text-white font-medium">🧪 TEST - Critical Priority Workflow Demo</p>
                <p className="text-xs text-white/50 mt-1">Test Patient Demo • TEST-WORKFLOW-001</p>
              </div>
              <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs font-medium">
                Completed
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-white/60">
              <span>Assigned: Marcus Williams</span>
              <span>•</span>
              <span>Jan 26, 2025</span>
            </div>
          </div>

          <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <p className="text-white font-medium">Blue Cross Blue Shield - Sarah Martinez - Lab Results</p>
                <p className="text-xs text-white/50 mt-1">Sarah Martinez • MR-2025-001</p>
              </div>
              <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs font-medium">
                Completed
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-white/60">
              <span>Assigned: Dr. Amanda Foster</span>
              <span>•</span>
              <span>Jan 12, 2025</span>
            </div>
          </div>

          <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <p className="text-white font-medium">Blue Cross Blue Shield - Michael Chen - Treatment Summary</p>
                <p className="text-xs text-white/50 mt-1">Michael Chen • MR-2025-002</p>
              </div>
              <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs font-medium">
                Critical
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-white/60">
              <span>Assigned: Dr. Amanda Foster</span>
              <span>•</span>
              <span>Jan 11, 2025 • 9 days outstanding</span>
            </div>
          </div>
        </div>
      </div>

      {/* Waiting for Test */}
      <div className="backdrop-blur-lg bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/20 flex items-center justify-center flex-shrink-0">
            <FileText className="w-6 h-6 text-cyan-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-white font-semibold mb-2">✨ Ready for Test Documents</h3>
            <p className="text-white/70 text-sm mb-4">
              No scanner test documents detected yet. Send a test email or upload via the Test Scanner page to see the automation in action.
            </p>
            <div className="flex gap-3">
              <a
                href="https://www.taskade.com/flows/01KGPP44Z7GKC1QH9E02NX0VCE"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg font-medium transition-all flex items-center gap-2 text-sm"
              >
                <ExternalLink className="w-4 h-4" />
                View Email Workflow
              </a>
              <a
                href="https://www.taskade.com/flows/01KGPNXYA4J5QQKKK19F5995JC"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-all flex items-center gap-2 text-sm"
              >
                <ExternalLink className="w-4 h-4" />
                View Drive Workflow
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="backdrop-blur-lg bg-amber-500/10 border border-amber-500/20 rounded-xl p-6">
        <h3 className="text-amber-400 font-semibold mb-3">How to Send a Test Document</h3>
        <ol className="space-y-2 text-white/70 text-sm">
          <li className="flex items-start gap-2">
            <span className="text-amber-400 font-bold">1.</span>
            <span>Click "View Email Workflow" above to get your unique mailhook email address</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-amber-400 font-bold">2.</span>
            <span>Send an email to that address with subject "Test - Denial Notice" and attach any PDF</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-amber-400 font-bold">3.</span>
            <span>Wait 5-15 seconds and refresh this page - your test document will appear!</span>
          </li>
        </ol>
      </div>
    </div>
  );
}
