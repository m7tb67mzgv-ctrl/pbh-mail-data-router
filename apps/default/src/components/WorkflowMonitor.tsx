import { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Clock, CheckCircle2, AlertCircle, Mail, MessageSquare, Bell, TestTube } from 'lucide-react';
import { cn } from '../lib/utils';
import { WorkflowTester } from './WorkflowTester';

interface Workflow {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'error';
  trigger: string;
  lastRun?: string;
  nextRun?: string;
  executionCount: number;
  icon: 'sync' | 'email' | 'escalation' | 'audit';
}

const workflows: Workflow[] = [
  {
    id: '01KFYAFHQ1DMJYDHEN7ZDR9KT0',
    name: 'Availity Medical Records Sync',
    status: 'active',
    trigger: 'Daily at 6:00 AM CST',
    nextRun: 'Tomorrow 6:00 AM',
    executionCount: 0,
    icon: 'sync',
  },
  {
    id: '01KFYAGKE2KQKW1Y11N96D9VVW',
    name: 'Smart Routing & Email Notifications',
    status: 'active',
    trigger: 'When medical record added',
    lastRun: 'Just now',
    executionCount: 0,
    icon: 'email',
  },
  {
    id: '01KFYAHQD7NE2ZSGVCMXHFTQKQ',
    name: 'Overdue Escalation & SMS Alerts',
    status: 'active',
    trigger: 'Every hour',
    nextRun: 'In 42 minutes',
    executionCount: 0,
    icon: 'escalation',
  },
  {
    id: '01KFYAJ158CA7AGWJNV90C4CKC',
    name: 'Submission Tracking & Audit Log',
    status: 'active',
    trigger: 'When record completed',
    lastRun: 'Never',
    executionCount: 0,
    icon: 'audit',
  },
];

function getWorkflowIcon(type: Workflow['icon']) {
  switch (type) {
    case 'sync':
      return Zap;
    case 'email':
      return Mail;
    case 'escalation':
      return Bell;
    case 'audit':
      return CheckCircle2;
  }
}

export function WorkflowMonitor() {
  const activeWorkflows = workflows.filter(w => w.status === 'active').length;
  const [activeTab, setActiveTab] = useState<'monitor' | 'tester'>('monitor');

  return (
    <div className="space-y-6">
      {/* Tab Switcher */}
      <div className="flex items-center gap-2 p-1 rounded-xl bg-white/5 border border-white/10 w-fit">
        <button
          onClick={() => setActiveTab('monitor')}
          className={cn(
            "px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-all",
            activeTab === 'monitor'
              ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
              : "text-slate-400 hover:text-white"
          )}
        >
          <Zap className="w-4 h-4" />
          Monitor
        </button>
        <button
          onClick={() => setActiveTab('tester')}
          className={cn(
            "px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-all",
            activeTab === 'tester'
              ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
              : "text-slate-400 hover:text-white"
          )}
        >
          <TestTube className="w-4 h-4" />
          Test Workflows
        </button>
      </div>

      {activeTab === 'tester' ? (
        <WorkflowTester />
      ) : (
        <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl backdrop-blur-lg bg-gradient-to-br from-cyan-500/10 via-blue-500/5 to-transparent border border-white/10 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-1">Active Workflows</p>
              <p className="text-3xl font-bold text-white">{activeWorkflows}</p>
            </div>
            <div className="p-3 rounded-xl bg-cyan-500/20 border border-cyan-500/30">
              <Zap className="w-6 h-6 text-cyan-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative overflow-hidden rounded-2xl backdrop-blur-lg bg-gradient-to-br from-green-500/10 via-emerald-500/5 to-transparent border border-white/10 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-1">Total Executions</p>
              <p className="text-3xl font-bold text-white">
                {workflows.reduce((sum, w) => sum + w.executionCount, 0)}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-green-500/20 border border-green-500/30">
              <CheckCircle2 className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="relative overflow-hidden rounded-2xl backdrop-blur-lg bg-gradient-to-br from-purple-500/10 via-pink-500/5 to-transparent border border-white/10 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-1">System Status</p>
              <p className="text-lg font-semibold text-green-400">Operational</p>
            </div>
            <div className="p-3 rounded-xl bg-green-500/20 border border-green-500/30">
              <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse"></div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Workflow Cards */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-white">Automation Workflows</h3>
        
        <div className="grid gap-4">
          {workflows.map((workflow, index) => {
            const Icon = getWorkflowIcon(workflow.icon);
            const isActive = workflow.status === 'active';

            return (
              <motion.div
                key={workflow.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={cn(
                  "relative overflow-hidden rounded-2xl backdrop-blur-lg border transition-all duration-300",
                  isActive
                    ? "bg-white/5 border-white/10 hover:bg-white/[0.07] hover:border-white/20"
                    : "bg-red-500/10 border-red-500/30"
                )}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "p-3 rounded-xl border",
                        isActive
                          ? "bg-cyan-500/20 border-cyan-500/30"
                          : "bg-red-500/20 border-red-500/30"
                      )}>
                        <Icon className={cn(
                          "w-6 h-6",
                          isActive ? "text-cyan-400" : "text-red-400"
                        )} />
                      </div>
                      <div>
                        <h4 className="text-lg font-semibold text-white mb-1">
                          {workflow.name}
                        </h4>
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <Clock className="w-4 h-4" />
                          <span>{workflow.trigger}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isActive ? (
                        <div className="px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-xs font-medium">
                          Active
                        </div>
                      ) : (
                        <div className="px-3 py-1 rounded-full bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-medium">
                          Error
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Last Run</p>
                      <p className="text-sm text-slate-300">
                        {workflow.lastRun || 'Never'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Next Run</p>
                      <p className="text-sm text-slate-300">
                        {workflow.nextRun || 'Event-based'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Executions</p>
                      <p className="text-sm text-slate-300">
                        {workflow.executionCount}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Subtle gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.02] to-transparent pointer-events-none" />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Integration Status */}
      <div className="rounded-2xl backdrop-blur-lg bg-white/5 border border-white/10 p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Integration Status</h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-slate-300">Availity Portal API</span>
            </div>
            <span className="text-xs text-green-400">Connected</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-yellow-400" />
              <span className="text-slate-300">Gmail Notifications</span>
            </div>
            <span className="text-xs text-yellow-400">Setup Required</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-white/5">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-yellow-400" />
              <span className="text-slate-300">Twilio SMS Alerts</span>
            </div>
            <span className="text-xs text-yellow-400">Setup Required</span>
          </div>
        </div>
      </div>
        </div>
      )}
    </div>
  );
}
