import { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, Mail, FileCheck, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { IntakeMonitor } from './IntakeMonitor';

export function ScannerTestPage() {
  const [activeTab, setActiveTab] = useState<'test' | 'monitor'>('test');
  const [testStep, setTestStep] = useState<'upload' | 'processing' | 'success' | 'error'>('upload');
  const [fileName, setFileName] = useState('');
  const [classificationResult, setClassificationResult] = useState<any>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setTestStep('processing');

    // Simulate document classification
    setTimeout(() => {
      const mockClassification = {
        documentType: file.name.toLowerCase().includes('denial') ? 'claim_denial' :
                     file.name.toLowerCase().includes('eob') ? 'payment_eob' :
                     file.name.toLowerCase().includes('auth') ? 'authorization_request' :
                     'other',
        priority: file.name.toLowerCase().includes('urgent') ? 'urgent' : 'normal',
        routedTo: file.name.toLowerCase().includes('denial') ? 'Billing Department' :
                  file.name.toLowerCase().includes('eob') ? 'Billing Department' :
                  file.name.toLowerCase().includes('auth') ? 'Authorization Team' :
                  'Manual Review Queue'
      };

      setClassificationResult(mockClassification);
      setTestStep('success');
    }, 2000);
  };

  const resetTest = () => {
    setTestStep('upload');
    setFileName('');
    setClassificationResult(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="backdrop-blur-lg bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-2xl p-8">
        <h1 className="text-3xl font-bold text-white mb-3">Scanner Integration Testing</h1>
        <p className="text-white/70 text-lg">
          Test the system or monitor live intake queue
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-2 flex gap-2">
        <button
          onClick={() => setActiveTab('test')}
          className={cn(
            "flex-1 px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2",
            activeTab === 'test'
              ? "bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/25"
              : "text-white/60 hover:text-white hover:bg-white/5"
          )}
        >
          <Upload className="w-5 h-5" />
          Test Integration
        </button>

        <button
          onClick={() => setActiveTab('monitor')}
          className={cn(
            "flex-1 px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2",
            activeTab === 'monitor'
              ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25"
              : "text-white/60 hover:text-white hover:bg-white/5"
          )}
        >
          <Activity className="w-5 h-5" />
          Monitor Intake Queue
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'monitor' && <IntakeMonitor />}

      {activeTab === 'test' && (
      <div className="space-y-6">

      {/* Test Options */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Option 1: File Upload Test */}
        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center flex-shrink-0">
              <Upload className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white mb-2">Test #1: Upload Simulation</h2>
              <p className="text-white/60 text-sm">
                See how the system classifies and routes documents
              </p>
            </div>
          </div>

          {testStep === 'upload' && (
            <div className="space-y-4">
              <div className="p-6 border-2 border-dashed border-white/20 rounded-xl hover:border-cyan-500/50 transition-colors">
                <label className="flex flex-col items-center gap-4 cursor-pointer">
                  <Upload className="w-12 h-12 text-white/40" />
                  <div className="text-center">
                    <p className="text-white font-medium mb-1">Click to upload a PDF</p>
                    <p className="text-xs text-white/50">Or drag and drop a sample document</p>
                  </div>
                  <input
                    type="file"
                    accept=".pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                <p className="text-sm text-amber-400 font-medium mb-2">💡 Pro Tip: Name your file strategically</p>
                <p className="text-xs text-white/60">
                  Try names like "denial_notice.pdf" or "urgent_auth_request.pdf" to see smart classification
                </p>
              </div>
            </div>
          )}

          {testStep === 'processing' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-6"
            >
              <div className="flex items-center gap-4 p-4 bg-white/5 border border-white/10 rounded-lg">
                <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
                <div className="flex-1">
                  <p className="text-white font-medium">{fileName}</p>
                  <p className="text-xs text-white/50 mt-1">Processing document...</p>
                </div>
              </div>

              <div className="space-y-3">
                {['Extracting text content', 'Analyzing document type', 'Determining priority', 'Routing to department'].map((step, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.3 }}
                    className="flex items-center gap-3 text-white/60 text-sm"
                  >
                    <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                    {step}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {testStep === 'success' && classificationResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle2 className="w-6 h-6 text-green-400" />
                  <p className="text-green-400 font-semibold">Document Processed Successfully</p>
                </div>
                <p className="text-sm text-white/60">{fileName}</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                  <p className="text-xs text-white/50 mb-1">Document Type</p>
                  <p className="text-white font-medium capitalize">
                    {classificationResult.documentType.replace(/_/g, ' ')}
                  </p>
                </div>
                <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
                  <p className="text-xs text-white/50 mb-1">Priority</p>
                  <p className={cn(
                    "font-medium capitalize",
                    classificationResult.priority === 'urgent' ? 'text-red-400' :
                    classificationResult.priority === 'high' ? 'text-orange-400' :
                    'text-green-400'
                  )}>
                    {classificationResult.priority}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-lg">
                <p className="text-xs text-white/50 mb-1">Auto-Routed To</p>
                <p className="text-cyan-400 font-semibold text-lg">{classificationResult.routedTo}</p>
              </div>

              <button
                onClick={resetTest}
                className="w-full px-4 py-3 bg-white/10 hover:bg-white/15 border border-white/10 text-white rounded-lg font-medium transition-all"
              >
                Test Another Document
              </button>
            </motion.div>
          )}
        </div>

        {/* Option 2: Email Test */}
        <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-6">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white mb-2">Test #2: Email Integration</h2>
              <p className="text-white/60 text-sm">
                Send a test email to verify the ingestion pipeline
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
              <p className="text-white font-medium mb-3">Send test email to:</p>
              <div className="flex items-center gap-2 mb-4">
                <code className="flex-1 px-4 py-3 bg-black/40 border border-white/10 rounded-lg text-cyan-400 font-mono text-sm">
                  scanner-intake@phoenix.taskade.email
                </code>
              </div>
              
              <div className="space-y-2 text-sm text-white/70">
                <p className="font-medium text-white">What to include:</p>
                <ul className="space-y-1">
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>Subject: "Test - Denial Notice" or "Test - Auth Request"</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>Attachment: Any PDF document</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>Body: Optional description of the document</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <div className="flex items-start gap-3">
                <FileCheck className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-green-400 font-medium mb-1">What Happens Next</p>
                  <ol className="space-y-1 text-xs text-white/60">
                    <li>1. Email arrives at intake address</li>
                    <li>2. PDF attachment is extracted automatically</li>
                    <li>3. AI classifies document type and priority</li>
                    <li>4. Document appears in Smart Routing inbox</li>
                    <li>5. Auto-routed based on your rules</li>
                  </ol>
                </div>
              </div>
            </div>

            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg">
              <p className="text-sm text-amber-400 font-medium mb-1">⏱ Processing Time</p>
              <p className="text-xs text-white/60">
                Typically 5-15 seconds from send to appearing in your inbox
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Real Scanner Setup */}
      <div className="backdrop-blur-lg bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/20 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <FileText className="w-6 h-6 text-blue-400" />
          Ready for Production?
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
            <h3 className="text-white font-semibold mb-2">Option A: Scanner → Email</h3>
            <p className="text-sm text-white/60 mb-3">
              Configure your office scanner to send scanned PDFs to the email address above
            </p>
            <div className="space-y-1 text-xs text-white/50">
              <p>✓ Works with any scanner</p>
              <p>✓ No cloud storage needed</p>
              <p>✓ Instant processing</p>
            </div>
          </div>

          <div className="p-4 bg-white/5 border border-white/10 rounded-lg">
            <h3 className="text-white font-semibold mb-2">Option B: Scanner → Google Drive</h3>
            <p className="text-sm text-white/60 mb-3">
              Point scanner to upload to Google Drive, then connect workflow
            </p>
            <a 
              href="https://www.taskade.com/flows/01KGPNXYA4J5QQKKK19F5995JC"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium mt-2"
            >
              Configure Google Drive Workflow →
            </a>
          </div>
        </div>
      </div>
      </div>
      )}
    </div>
  );
}
