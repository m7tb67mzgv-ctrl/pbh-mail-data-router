import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings, Inbox, TrendingUp, Mail, Zap, AlertTriangle, Rocket, RefreshCw, AlertCircle } from 'lucide-react';
import { RoutingManager } from './RoutingManager';
import { DocumentInbox } from './DocumentInbox';
import { QuickStartGuide } from './QuickStartGuide';
import { useRoutingStore } from '@/store/routingStore';
import { cn } from '@/lib/utils';

type TabView = 'quickstart' | 'inbox' | 'rules' | 'setup';

export function IntelligentRoutingPage() {
  const [activeTab, setActiveTab] = useState<TabView>('quickstart');
  const {
    rules,
    documents,
    setRules,
    routeDocument,
    bulkRouteDocuments,
    syncStatus,
    syncError,
    loadFromBackend,
  } = useRoutingStore();

  // Load from backend on mount
  useEffect(() => {
    loadFromBackend();
  }, []);

  const pendingCount = documents.filter(d => d.status === 'pending').length;
  const autoRuleCount = rules.filter(r => r.enabled && r.action === 'auto').length;
  const isSyncing = syncStatus === 'loading' || syncStatus === 'saving';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Intelligent Document Routing</h1>
          <p className="text-white/60">
            Automated ingestion from clearinghouses and payer portals with smart routing
          </p>
        </div>
        <div className="flex items-center gap-2 mt-1">
          {syncStatus === 'error' && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/25 text-red-400 text-xs font-medium">
              <AlertCircle className="w-3.5 h-3.5" />
              {syncError ?? 'Sync error'}
            </span>
          )}
          {isSyncing && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-medium">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              {syncStatus === 'loading' ? 'Loading rules…' : 'Saving…'}
            </span>
          )}
          {syncStatus === 'idle' && (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
              Synced
            </span>
          )}
          <button
            onClick={loadFromBackend}
            disabled={isSyncing}
            className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-colors disabled:opacity-50"
            title="Refresh from backend"
          >
            <RefreshCw className={cn("w-4 h-4", isSyncing && "animate-spin")} />
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="backdrop-blur-lg bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <Inbox className="w-8 h-8 text-cyan-400" />
            <span className="text-3xl font-bold text-white">{pendingCount}</span>
          </div>
          <p className="text-sm text-white/60">Pending Review</p>
        </div>

        <div className="backdrop-blur-lg bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <Zap className="w-8 h-8 text-green-400" />
            <span className="text-3xl font-bold text-white">{autoRuleCount}</span>
          </div>
          <p className="text-sm text-white/60">Auto-Route Rules</p>
        </div>

        <div className="backdrop-blur-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-8 h-8 text-purple-400" />
            <span className="text-3xl font-bold text-white">{documents.length}</span>
          </div>
          <p className="text-sm text-white/60">Total Ingested</p>
        </div>

        <div className="backdrop-blur-lg bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <Mail className="w-8 h-8 text-amber-400" />
            <span className="text-3xl font-bold text-white">3</span>
          </div>
          <p className="text-sm text-white/60">Active Sources</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-2 flex gap-2">
        <button
          onClick={() => setActiveTab('quickstart')}
          className={cn(
            "flex-1 px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2",
            activeTab === 'quickstart'
              ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/25"
              : "text-white/60 hover:text-white hover:bg-white/5"
          )}
        >
          <Rocket className="w-5 h-5" />
          Quick Start
        </button>

        <button
          onClick={() => setActiveTab('inbox')}
          className={cn(
            "flex-1 px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2",
            activeTab === 'inbox'
              ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/25"
              : "text-white/60 hover:text-white hover:bg-white/5"
          )}
        >
          <Inbox className="w-5 h-5" />
          Document Inbox
          {pendingCount > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-amber-500 text-white text-xs font-bold rounded-full">
              {pendingCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('rules')}
          className={cn(
            "flex-1 px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2",
            activeTab === 'rules'
              ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/25"
              : "text-white/60 hover:text-white hover:bg-white/5"
          )}
        >
          <Settings className="w-5 h-5" />
          Routing Rules
        </button>

        <button
          onClick={() => setActiveTab('setup')}
          className={cn(
            "flex-1 px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2",
            activeTab === 'setup'
              ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/25"
              : "text-white/60 hover:text-white hover:bg-white/5"
          )}
        >
          <Mail className="w-5 h-5" />
          Integration Setup
        </button>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'quickstart' && (
          <motion.div
            key="quickstart"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <QuickStartGuide />
          </motion.div>
        )}

        {activeTab === 'inbox' && (
          <motion.div
            key="inbox"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <DocumentInbox
              documents={documents}
              onRouteDocument={routeDocument}
              onBulkRoute={bulkRouteDocuments}
            />
          </motion.div>
        )}

        {activeTab === 'rules' && (
          <motion.div
            key="rules"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <RoutingManager
              rules={rules}
            />
          </motion.div>
        )}

        {activeTab === 'setup' && (
          <motion.div
            key="setup"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <IntegrationSetup />
          </motion.div>
        )}
      </div>
    </div>
  );
}

function IntegrationSetup() {
  const [emailMethod, setEmailMethod] = useState<'taskade' | 'custom'>('taskade');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Integration Setup</h2>
        <p className="text-white/60">
          Configure how documents are automatically ingested into the system
        </p>
      </div>

      {/* Method Selection */}
      <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Ingestion Method</h3>
        
        <div className="grid gap-4">
          {/* Email Forwarding Method */}
          <div
            onClick={() => setEmailMethod('taskade')}
            className={cn(
              "p-6 rounded-xl border-2 cursor-pointer transition-all",
              emailMethod === 'taskade'
                ? "bg-cyan-500/10 border-cyan-500/50"
                : "bg-white/5 border-white/10 hover:border-white/20"
            )}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center flex-shrink-0">
                <Mail className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="text-white font-semibold mb-2">
                  Taskade Email Forwarding (Recommended)
                </h4>
                <p className="text-sm text-white/60 mb-4">
                  Forward Availity/payer notifications to a dedicated Taskade email address. 
                  Documents are automatically extracted and routed.
                </p>
                {emailMethod === 'taskade' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-4"
                  >
                    <div className="p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-lg">
                      <p className="text-sm text-white/80 mb-2 font-medium">Your Dedicated Email:</p>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 px-4 py-2 bg-black/20 border border-white/10 rounded text-cyan-400 font-mono text-sm">
                          records-intake@phoenix.taskade.email
                        </code>
                        <button className="px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors text-sm font-medium">
                          Copy
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="text-sm font-medium text-white">Setup Instructions:</p>
                      <ol className="space-y-2 text-sm text-white/70">
                        <li className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs font-bold">
                            1
                          </span>
                          <span>Log into your Availity account</span>
                        </li>
                        <li className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs font-bold">
                            2
                          </span>
                          <span>Go to Settings → Notifications → Email Preferences</span>
                        </li>
                        <li className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs font-bold">
                            3
                          </span>
                          <span>Add the email address above to your notification list</span>
                        </li>
                        <li className="flex gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs font-bold">
                            4
                          </span>
                          <span>Repeat for each payer portal you use</span>
                        </li>
                      </ol>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </div>

          {/* Custom Email Method */}
          <div
            onClick={() => setEmailMethod('custom')}
            className={cn(
              "p-6 rounded-xl border-2 cursor-pointer transition-all",
              emailMethod === 'custom'
                ? "bg-cyan-500/10 border-cyan-500/50"
                : "bg-white/5 border-white/10 hover:border-white/20"
            )}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h4 className="text-white font-semibold mb-2">
                  Custom Email Integration
                </h4>
                <p className="text-sm text-white/60 mb-4">
                  Use your own email address with automatic forwarding rules. 
                  Requires additional setup but gives you more control.
                </p>
                {emailMethod === 'custom' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-sm font-medium text-white/80 mb-2">
                        Your Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="intake@yourpractice.com"
                        className="w-full px-4 py-2 bg-black/20 border border-white/10 rounded-lg text-white placeholder-white/40 focus:border-cyan-500 focus:outline-none"
                      />
                    </div>
                    <p className="text-xs text-white/50">
                      Note: You'll need to set up email forwarding rules manually in your email provider
                    </p>
                  </motion.div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* How It Actually Works */}
      <div className="backdrop-blur-lg bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
          Real-World Implementation
        </h3>
        
        <div className="space-y-4 text-white/80">
          <p className="leading-relaxed">
            <strong className="text-white">No fake API promises.</strong> Availity developer access takes 3-6 months and requires legal contracts. 
            Most payers don't have public APIs.
          </p>
          
          <div className="p-4 bg-black/20 border border-white/10 rounded-lg">
            <p className="font-semibold text-cyan-400 mb-2">What Actually Works Today:</p>
            <ol className="space-y-2 text-sm">
              <li className="flex gap-2">
                <span className="text-cyan-400">1.</span>
                <span>Forward clearinghouse/payer emails to your dedicated Taskade inbox</span>
              </li>
              <li className="flex gap-2">
                <span className="text-cyan-400">2.</span>
                <span>Attachments are automatically extracted and classified</span>
              </li>
              <li className="flex gap-2">
                <span className="text-cyan-400">3.</span>
                <span>Routing rules you configure above determine auto-routing vs manual review</span>
              </li>
              <li className="flex gap-2">
                <span className="text-cyan-400">4.</span>
                <span>Your team gets documents in real-time without manual data entry</span>
              </li>
            </ol>
          </div>

          <p className="text-sm text-white/60">
            This eliminates the 2500 missed records problem because emails don't get "missed" - 
            they're automatically ingested, classified, and routed based on YOUR rules.
          </p>
        </div>
      </div>
    </div>
  );
}
