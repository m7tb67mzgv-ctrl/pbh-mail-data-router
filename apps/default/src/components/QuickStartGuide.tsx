import { motion } from 'framer-motion';
import { CheckCircle2, Mail, Scan, FolderSync, Zap, ArrowRight, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export function QuickStartGuide() {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const copyEmail = () => {
    navigator.clipboard.writeText('records-intake@phoenix.taskade.email');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="backdrop-blur-lg bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-2xl p-8">
        <h1 className="text-3xl font-bold text-white mb-3">Get Live in 30 Minutes</h1>
        <p className="text-white/70 text-lg">
          Two parallel systems running today - no waiting for API approvals or contracts
        </p>
      </div>

      {/* System 1: Office Mail Routing */}
      <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-6">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
            <Mail className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">System 1: Office Mail Auto-Router</h2>
            <p className="text-white/60">
              Denials, EOBs, auth requests, correspondence - everything routed automatically
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Step 1 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
              1
            </div>
            <div className="flex-1">
              <h3 className="text-white font-semibold mb-2">Forward All Medical Emails Here</h3>
              <div className="flex items-center gap-2 mb-3">
                <code className="flex-1 px-4 py-3 bg-black/40 border border-white/10 rounded-lg text-cyan-400 font-mono">
                  records-intake@phoenix.taskade.email
                </code>
                <button
                  onClick={copyEmail}
                  className={cn(
                    "px-4 py-3 rounded-lg font-medium transition-all flex items-center gap-2",
                    copiedEmail
                      ? "bg-green-500 text-white"
                      : "bg-purple-500 hover:bg-purple-600 text-white"
                  )}
                >
                  {copiedEmail ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <p className="text-sm text-white/60">
                Set up auto-forwarding rules in Outlook/Gmail for:
              </p>
              <ul className="mt-2 space-y-1 text-sm text-white/70">
                <li className="flex items-center gap-2">
                  <div className="w-1 h-1 rounded-full bg-purple-400" />
                  Emails from @availity.com
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1 h-1 rounded-full bg-purple-400" />
                  Emails from @bcbs.com, @uhc.com, @aetna.com (your payers)
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1 h-1 rounded-full bg-purple-400" />
                  Emails with "EOB", "Denial", "Authorization" in subject
                </li>
              </ul>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
              2
            </div>
            <div className="flex-1">
              <h3 className="text-white font-semibold mb-2">System Auto-Routes Based on Your Rules</h3>
              <p className="text-white/60 text-sm">
                Already configured smart defaults in the Routing Rules tab:
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="p-3 bg-black/20 border border-white/10 rounded-lg">
                  <p className="text-xs text-white/50 mb-1">Denials</p>
                  <p className="text-white font-medium text-sm">→ Billing Dept</p>
                </div>
                <div className="p-3 bg-black/20 border border-white/10 rounded-lg">
                  <p className="text-xs text-white/50 mb-1">Auth Requests</p>
                  <p className="text-white font-medium text-sm">→ Authorization</p>
                </div>
                <div className="p-3 bg-black/20 border border-white/10 rounded-lg">
                  <p className="text-xs text-white/50 mb-1">EOBs/Payments</p>
                  <p className="text-white font-medium text-sm">→ Billing Dept</p>
                </div>
                <div className="p-3 bg-black/20 border border-white/10 rounded-lg">
                  <p className="text-xs text-white/50 mb-1">Unknown/Other</p>
                  <p className="text-white font-medium text-sm">→ Manual Review</p>
                </div>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
              3
            </div>
            <div className="flex-1">
              <h3 className="text-white font-semibold mb-2">Team Gets Notifications Instantly</h3>
              <p className="text-white/60 text-sm">
                No more 2500 missed records - everything flows to the right person automatically
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
          <div className="flex items-center gap-2 text-green-400 font-medium mb-1">
            <CheckCircle2 className="w-5 h-5" />
            Result: Zero manual sorting of medical office emails
          </div>
          <p className="text-sm text-white/60">
            Every denial, EOB, auth request automatically routed to the right department
          </p>
        </div>
      </div>

      {/* System 2: Scanner Integration */}
      <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl p-6">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center flex-shrink-0">
            <Scan className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">System 2: Scanner → Records System</h2>
            <p className="text-white/60">
              Walk-in patients, faxes, paper records - all digitized and routed
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Option A: Google Drive */}
          <div className="p-5 bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-cyan-500/20 rounded-xl">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <FolderSync className="w-5 h-5 text-cyan-400" />
              Option A: Scanner → Google Drive (Recommended)
            </h3>
            
            <div className="space-y-3">
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs font-bold">
                  1
                </div>
                <div>
                  <p className="text-white font-medium">Configure Scanner to Upload to Google Drive</p>
                  <p className="text-sm text-white/60 mt-1">
                    Most office scanners (Canon, HP, Brother, Xerox) support "Scan to Google Drive"
                  </p>
                  <p className="text-xs text-white/50 mt-1">Check your scanner manual for "Cloud Upload" or "Google Drive Integration"</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs font-bold">
                  2
                </div>
                <div>
                  <p className="text-white font-medium">Create Google Drive Folder</p>
                  <code className="inline-block mt-1 px-3 py-1 bg-black/40 border border-white/10 rounded text-cyan-400 text-sm font-mono">
                    Medical Records Intake
                  </code>
                  <p className="text-xs text-white/50 mt-1">Point your scanner to upload PDFs here</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs font-bold">
                  3
                </div>
                <div>
                  <p className="text-white font-medium">Connect Google Drive in Taskade</p>
                  <a 
                    href="https://www.taskade.com/flows/01KGPNXYA4J5QQKKK19F5995JC"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-2 px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors text-sm font-medium"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Configure Scanner Workflow
                  </a>
                  <p className="text-xs text-white/50 mt-2">Automatically watches the folder and ingests PDFs as they're scanned</p>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-lg">
              <p className="text-sm text-cyan-400 font-medium">✓ No new hardware needed</p>
              <p className="text-xs text-white/50 mt-1">Uses your existing scanner's Google Drive integration</p>
            </div>
          </div>

          {/* Option B: Email */}
          <div className="p-5 bg-white/5 border border-white/10 rounded-xl">
            <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
              <Mail className="w-5 h-5 text-purple-400" />
              Option B: Scan-to-Email (Alternative)
            </h3>
            
            <p className="text-white/60 text-sm mb-3">
              If your scanner can't do Dropbox, use scan-to-email instead:
            </p>

            <div className="p-3 bg-black/20 border border-white/10 rounded-lg">
              <p className="text-white font-medium text-sm mb-1">Scanner email target:</p>
              <code className="text-cyan-400 font-mono text-sm">scanner-intake@phoenix.taskade.email</code>
            </div>

            <p className="text-xs text-white/50 mt-3">
              Same result - PDFs auto-ingest, classify, and route to medical records team
            </p>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="backdrop-blur-lg bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Zap className="w-6 h-6 text-green-400" />
          What You Need to Do Right Now
        </h2>

        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-white font-medium">Set up email forwarding rules</p>
              <p className="text-sm text-white/60">Takes 5 minutes in Outlook/Gmail settings</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-white font-medium">Configure scanner to Dropbox or email</p>
              <p className="text-sm text-white/60">Check your scanner manual or call IT support</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-white font-medium">Test with one document</p>
              <p className="text-sm text-white/60">Forward one email or scan one page to verify it works</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-white font-medium">Adjust routing rules if needed</p>
              <p className="text-sm text-white/60">Go to Routing Rules tab to customize department routing</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reality Check */}
      <div className="backdrop-blur-lg bg-amber-500/10 border border-amber-500/20 rounded-xl p-6">
        <h3 className="text-white font-semibold mb-3">What This Actually Solves</h3>
        <div className="space-y-2 text-white/70">
          <div className="flex items-start gap-2">
            <ArrowRight className="w-4 h-4 text-amber-400 flex-shrink-0 mt-1" />
            <p><strong className="text-white">2500 missed records problem:</strong> Every email/scan gets captured and routed automatically</p>
          </div>
          <div className="flex items-start gap-2">
            <ArrowRight className="w-4 h-4 text-amber-400 flex-shrink-0 mt-1" />
            <p><strong className="text-white">Manual sorting waste:</strong> Zero time spent deciding where documents go</p>
          </div>
          <div className="flex items-start gap-2">
            <ArrowRight className="w-4 h-4 text-amber-400 flex-shrink-0 mt-1" />
            <p><strong className="text-white">Delayed processing:</strong> Team gets documents in real-time, not days later</p>
          </div>
          <div className="flex items-start gap-2">
            <ArrowRight className="w-4 h-4 text-amber-400 flex-shrink-0 mt-1" />
            <p><strong className="text-white">Paper chaos:</strong> Scanner uploads go straight to digital system with classification</p>
          </div>
        </div>
      </div>
    </div>
  );
}
