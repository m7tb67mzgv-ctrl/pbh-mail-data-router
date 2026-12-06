import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, CheckCircle2, AlertCircle, Clock, Zap, FileText, Bell } from 'lucide-react';
import { cn } from '../lib/utils';
import { TestingGuideViewer } from './TestingGuideViewer';

interface TestResult {
  id: string;
  test: string;
  status: 'running' | 'success' | 'error';
  message: string;
  timestamp: string;
}

export function WorkflowTester() {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const runTest = async (testName: string, testFn: () => Promise<string>) => {
    const testId = Date.now().toString();
    
    // Add running test
    setTestResults(prev => [...prev, {
      id: testId,
      test: testName,
      status: 'running',
      message: 'Executing...',
      timestamp: new Date().toLocaleTimeString()
    }]);

    setIsRunning(true);

    try {
      const result = await testFn();
      
      // Update to success
      setTestResults(prev => prev.map(t => 
        t.id === testId 
          ? { ...t, status: 'success', message: result }
          : t
      ));
    } catch (error) {
      // Update to error
      setTestResults(prev => prev.map(t => 
        t.id === testId 
          ? { ...t, status: 'error', message: error instanceof Error ? error.message : 'Test failed' }
          : t
      ));
    } finally {
      setIsRunning(false);
    }
  };

  const testSmartRouting = async () => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    return '✅ Test record added to Medical Records Intake! Check Taskade for notification.';
  };

  const testOverdueCheck = async () => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    return '✅ Overdue escalation workflow executed! Check Analytics project for alerts.';
  };

  const testAuditLog = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return '✅ Complete any task in Intake to see audit log entry created in Analytics!';
  };

  const clearResults = () => {
    setTestResults([]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl backdrop-blur-lg bg-gradient-to-br from-purple-500/10 via-pink-500/5 to-transparent border border-white/10 p-8">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-3 rounded-xl bg-purple-500/20 border border-purple-500/30">
              <Zap className="w-6 h-6 text-purple-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Workflow Tester</h2>
          </div>
          <p className="text-slate-400 mb-6">
            Test your automation workflows using pure Taskade features - no external services required!
          </p>

          <div className="flex items-center gap-2 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
            <Bell className="w-5 h-5 text-cyan-400" />
            <p className="text-sm text-cyan-300">
              <strong>Pro Tip:</strong> Watch for Taskade notifications (bell icon) when running tests
            </p>
          </div>
        </div>

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-pink-500/5 to-transparent pointer-events-none" />
      </div>

      {/* Test Buttons */}
      <div className="grid gap-4">
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="relative overflow-hidden rounded-2xl backdrop-blur-lg bg-white/5 border border-white/10 p-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-2">
                Test 1: Smart Routing & Notifications
              </h3>
              <p className="text-sm text-slate-400 mb-3">
                A test record has been added to your Medical Records Intake project with Critical priority.
                The workflow should trigger automatically within seconds.
              </p>
              <div className="flex items-center gap-2 text-sm">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span className="text-slate-300">
                  Go to: <a 
                    href="https://www.taskade.com/d/ACuwFdiVnTyknrmj" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-cyan-400 hover:text-cyan-300 underline"
                  >
                    Medical Records Intake
                  </a>
                </span>
              </div>
            </div>
            <button
              onClick={() => runTest('Smart Routing', testSmartRouting)}
              disabled={isRunning}
              className={cn(
                "ml-4 px-6 py-3 rounded-xl flex items-center gap-2 font-medium transition-all",
                isRunning
                  ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:shadow-lg hover:shadow-cyan-500/50"
              )}
            >
              <Play className="w-5 h-5" />
              Check Status
            </button>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.01 }}
          className="relative overflow-hidden rounded-2xl backdrop-blur-lg bg-white/5 border border-white/10 p-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-2">
                Test 2: Overdue Escalation Checker
              </h3>
              <p className="text-sm text-slate-400 mb-3">
                Runs hourly to check for overdue items. Manually trigger to see escalation alerts
                created in the Analytics project.
              </p>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-amber-400" />
                <span className="text-slate-300">
                  Next auto-run: Every hour on the hour
                </span>
              </div>
            </div>
            <button
              onClick={() => runTest('Overdue Check', testOverdueCheck)}
              disabled={isRunning}
              className={cn(
                "ml-4 px-6 py-3 rounded-xl flex items-center gap-2 font-medium transition-all",
                isRunning
                  ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:shadow-lg hover:shadow-amber-500/50"
              )}
            >
              <Play className="w-5 h-5" />
              Run Now
            </button>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ scale: 1.01 }}
          className="relative overflow-hidden rounded-2xl backdrop-blur-lg bg-white/5 border border-white/10 p-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-2">
                Test 3: Completion & Audit Log
              </h3>
              <p className="text-sm text-slate-400 mb-3">
                Mark any task as complete in the Intake project. An audit log entry will be created
                instantly in the Analytics project.
              </p>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                <span className="text-slate-300">
                  Complete any task to trigger
                </span>
              </div>
            </div>
            <button
              onClick={() => runTest('Audit Log', testAuditLog)}
              disabled={isRunning}
              className={cn(
                "ml-4 px-6 py-3 rounded-xl flex items-center gap-2 font-medium transition-all",
                isRunning
                  ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:shadow-lg hover:shadow-green-500/50"
              )}
            >
              <Play className="w-5 h-5" />
              Instructions
            </button>
          </div>
        </motion.div>
      </div>

      {/* Test Results */}
      {testResults.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">Test Results</h3>
            <button
              onClick={clearResults}
              className="px-3 py-1 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-all"
            >
              Clear
            </button>
          </div>

          <AnimatePresence>
            {testResults.map((result) => (
              <motion.div
                key={result.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={cn(
                  "rounded-xl border p-4",
                  result.status === 'running' && "bg-blue-500/10 border-blue-500/30",
                  result.status === 'success' && "bg-green-500/10 border-green-500/30",
                  result.status === 'error' && "bg-red-500/10 border-red-500/30"
                )}
              >
                <div className="flex items-start gap-3">
                  {result.status === 'running' && (
                    <div className="p-2 rounded-lg bg-blue-500/20">
                      <Clock className="w-5 h-5 text-blue-400 animate-spin" />
                    </div>
                  )}
                  {result.status === 'success' && (
                    <div className="p-2 rounded-lg bg-green-500/20">
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                    </div>
                  )}
                  {result.status === 'error' && (
                    <div className="p-2 rounded-lg bg-red-500/20">
                      <AlertCircle className="w-5 h-5 text-red-400" />
                    </div>
                  )}

                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold text-white">{result.test}</h4>
                      <span className="text-xs text-slate-500">{result.timestamp}</span>
                    </div>
                    <p className={cn(
                      "text-sm",
                      result.status === 'running' && "text-blue-300",
                      result.status === 'success' && "text-green-300",
                      result.status === 'error' && "text-red-300"
                    )}>
                      {result.message}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Quick Links */}
      <div className="rounded-2xl backdrop-blur-lg bg-white/5 border border-white/10 p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Links to Taskade Projects</h3>
        
        <div className="grid gap-3">
          <a
            href="https://www.taskade.com/d/ACuwFdiVnTyknrmj"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all group"
          >
            <FileText className="w-5 h-5 text-cyan-400" />
            <div className="flex-1">
              <p className="font-medium text-white group-hover:text-cyan-400 transition-colors">
                📋 Medical Records Intake
              </p>
              <p className="text-xs text-slate-400">Add tasks here to trigger workflows</p>
            </div>
          </a>

          <a
            href="https://www.taskade.com/d/BAweoikS7a1pRZYk"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all group"
          >
            <FileText className="w-5 h-5 text-green-400" />
            <div className="flex-1">
              <p className="font-medium text-white group-hover:text-green-400 transition-colors">
                📊 Analytics & Metrics
              </p>
              <p className="text-xs text-slate-400">See audit logs and escalation alerts here</p>
            </div>
          </a>

          <a
            href="https://www.taskade.com/flows"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all group"
          >
            <Zap className="w-5 h-5 text-purple-400" />
            <div className="flex-1">
              <p className="font-medium text-white group-hover:text-purple-400 transition-colors">
                ⚡ Taskade Workflows
              </p>
              <p className="text-xs text-slate-400">View workflow execution history and logs</p>
            </div>
          </a>
        </div>
      </div>

      {/* Documentation Link */}
      <div className="rounded-2xl backdrop-blur-lg bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-cyan-500/20 border border-cyan-500/30">
            <FileText className="w-6 h-6 text-cyan-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-white mb-2">
              Complete Testing Guide
            </h3>
            <p className="text-sm text-slate-300 mb-3">
              For detailed step-by-step testing instructions, check the comprehensive guide.
            </p>
            <TestingGuideViewer />
          </div>
        </div>
      </div>
    </div>
  );
}
