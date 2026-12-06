import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Info, ChevronDown, ChevronUp, KeyRound, ArrowLeft, AlertCircle, CheckCircle, Zap } from 'lucide-react';
import { User } from '../types/user';
import { authService } from '../services/auth.service';
import { PhoenixLogo } from './PhoenixLogo';

// ── Dev bypass accounts (remove before production) ────────────────────────────
const DEV_ACCOUNTS = [
  { label: 'CEO',       username: 'ceo',       password: 'ChangeMe!CEO2025'  },
  { label: 'Executive', username: 'executive', password: 'ChangeMe!Exec2025' },
  { label: 'Manager',   username: 'manager',   password: 'ChangeMe!Mgr2025'  },
  { label: 'Staff',     username: 'staff',     password: 'ChangeMe!Staff2025' },
];

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

type LoginMode = 'login' | 'reset';

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [mode, setMode] = useState<LoginMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showInstructions, setShowInstructions] = useState(true);
  const [showGovernance, setShowGovernance] = useState(false);
  const [acknowledgedHIPAA, setAcknowledgedHIPAA] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!acknowledgedHIPAA) {
      setError('You must acknowledge the HIPAA Compliance and Security Governance before logging in');
      setShowGovernance(true);
      return;
    }

    const user = await authService.loginAsync(username, password);
    if (user) {
      onLogin(user);
    } else {
      setError('Invalid username or password');
    }
  };

  const handlePasswordReset = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!username.trim()) {
      setError('Please enter your username');
      return;
    }

    if (!newPassword || newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const resetSuccess = authService.resetPassword({
      username,
      newPassword
    });

    if (resetSuccess) {
      setSuccess('Password reset request submitted. Contact your administrator to complete the process.');
      setTimeout(() => {
        setMode('login');
        setError('');
        setSuccess('');
        setNewPassword('');
        setConfirmPassword('');
      }, 3000);
    } else {
      setError('Password reset failed. Please contact your administrator.');
    }
  };

  const isLoginMode = mode === 'login';

  const handleDevBypass = async (account: typeof DEV_ACCOUNTS[number]) => {
    setError('');
    const user = await authService.loginAsync(account.username, account.password);
    if (user) onLogin(user);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-5xl"
      >
        {/* Logo and Title Section */}
        <div className="text-center mb-12">
          <div className="flex flex-col items-center gap-6 mb-8">
            {/* Large Logo — renders final PDF as PNG via PhoenixLogo */}
            <PhoenixLogo variant="hero" />
            
            {/* Subtitle */}
            <div>
              <h2 className="text-2xl font-semibold text-slate-300">Medical Records Intake System</h2>
            </div>
          </div>

          {/* HIPAA Governance Panel */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="mb-4 backdrop-blur-lg bg-red-500/10 border border-red-500/30 rounded-2xl overflow-hidden"
          >
            <button
              onClick={() => setShowGovernance(!showGovernance)}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-red-500/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-red-500/20">
                  <Lock className="w-5 h-5 text-red-400" />
                </div>
                <span className="text-lg font-medium text-white">HIPAA Compliance & Security Governance (Required)</span>
              </div>
              {showGovernance ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </button>

            {showGovernance && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="px-6 pb-6"
              >
                <div className="space-y-4 text-slate-300 text-left max-h-96 overflow-y-auto custom-scrollbar">
                  <div className="bg-slate-900/50 rounded-xl p-5 border border-red-500/20">
                    <h3 className="font-bold text-red-400 mb-4 text-lg">⚖️ HIPAA Compliance Acknowledgment</h3>
                    
                    <div className="space-y-4 text-sm">
                      <p className="leading-relaxed">
                        By accessing this system, you acknowledge and agree to comply with the Health Insurance Portability and Accountability Act (HIPAA) and all applicable federal and state privacy and security regulations.
                      </p>

                      <div>
                        <h4 className="font-semibold text-white mb-2">🔒 Protected Health Information (PHI)</h4>
                        <ul className="space-y-1.5 ml-4 text-slate-400">
                          <li>• All patient medical records contain PHI and must be handled with strict confidentiality</li>
                          <li>• Access to PHI is granted on a need-to-know basis only</li>
                          <li>• Unauthorized disclosure of PHI is a federal offense subject to criminal penalties</li>
                          <li>• You must not access records unrelated to your assigned duties</li>
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold text-white mb-2">🛡️ Security Requirements</h4>
                        <ul className="space-y-1.5 ml-4 text-slate-400">
                          <li>• Maintain password confidentiality - never share your credentials</li>
                          <li>• Lock your workstation when stepping away (required within 2 minutes)</li>
                          <li>• Report any suspected security breaches immediately</li>
                          <li>• Use only approved devices and secure networks to access this system</li>
                          <li>• Do not download, copy, or transmit PHI to unauthorized locations</li>
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold text-white mb-2">📋 Documentation & Record Handling</h4>
                        <ul className="space-y-1.5 ml-4 text-slate-400">
                          <li>• Verify patient identity before processing any medical records</li>
                          <li>• Ensure all uploaded documents are accurate and complete</li>
                          <li>• Route records only to authorized personnel</li>
                          <li>• Document all actions taken within the system for audit trail compliance</li>
                          <li>• Follow proper retention and destruction policies for physical copies</li>
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold text-white mb-2">⚠️ Prohibited Activities</h4>
                        <ul className="space-y-1.5 ml-4 text-slate-400">
                          <li>• Accessing records out of curiosity or for personal reasons</li>
                          <li>• Sharing login credentials with colleagues</li>
                          <li>• Using personal email or unsecured messaging to transmit PHI</li>
                          <li>• Taking photos or screenshots of patient records</li>
                          <li>• Discussing patient information in public areas</li>
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold text-white mb-2">🔍 Audit & Monitoring</h4>
                        <ul className="space-y-1.5 ml-4 text-slate-400">
                          <li>• All system access and activities are logged and monitored</li>
                          <li>• Random audits are conducted to ensure compliance</li>
                          <li>• Violations may result in disciplinary action up to and including termination</li>
                          <li>• Civil and criminal penalties may apply for HIPAA violations</li>
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold text-white mb-2">🚨 Breach Reporting</h4>
                        <ul className="space-y-1.5 ml-4 text-slate-400">
                          <li>• Report any suspected breach or unauthorized access within 1 hour</li>
                          <li>• Contact: HIPAA Privacy Officer immediately</li>
                          <li>• Do not attempt to investigate breaches independently</li>
                          <li>• Preserve all evidence and document the incident</li>
                        </ul>
                      </div>

                      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mt-6">
                        <h4 className="font-bold text-red-400 mb-2">⚡ Penalties for Non-Compliance</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          HIPAA violations carry severe penalties: Civil fines range from $100 to $50,000 per violation (up to $1.5M per year). 
                          Criminal penalties include fines up to $250,000 and imprisonment up to 10 years for knowingly obtaining or disclosing PHI. 
                          Phoenix Behavioral Healthcare has zero tolerance for HIPAA violations.
                        </p>
                      </div>

                      <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 mt-4">
                        <h4 className="font-bold text-amber-400 mb-2">✅ Your Commitment</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          By checking the box below and logging in, you certify that you have read, understood, and agree to comply with all HIPAA regulations, 
                          Phoenix Behavioral Healthcare security policies, and the terms outlined above. You understand that violation of these policies may result 
                          in immediate termination and legal action.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Acknowledgment Checkbox */}
                <div className="mt-4 flex items-start gap-3 bg-slate-900/50 border border-amber-500/30 rounded-xl p-4">
                  <input
                    type="checkbox"
                    id="hipaa-acknowledgment"
                    checked={acknowledgedHIPAA}
                    onChange={(e) => setAcknowledgedHIPAA(e.target.checked)}
                    className="mt-1 w-5 h-5 rounded border-amber-500/50 bg-slate-900 text-amber-500 focus:ring-2 focus:ring-amber-500/50 cursor-pointer"
                  />
                  <label htmlFor="hipaa-acknowledgment" className="text-sm text-slate-300 cursor-pointer select-none">
                    <span className="font-semibold text-amber-400">I acknowledge</span> that I have read and understand the HIPAA Compliance and Security Governance requirements. 
                    I agree to handle all Protected Health Information in accordance with federal regulations and Phoenix Behavioral Healthcare policies.
                  </label>
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Instructions Panel */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-8 backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl overflow-hidden"
          >
            <button
              onClick={() => setShowInstructions(!showInstructions)}
              className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-amber-500/20">
                  <Info className="w-5 h-5 text-amber-400" />
                </div>
                <span className="text-lg font-medium text-white">System Instructions</span>
              </div>
              {showInstructions ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </button>

            {showInstructions && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="px-6 pb-6"
              >
                <div className="space-y-4 text-slate-300 text-left">
                  <div className="bg-slate-900/50 rounded-xl p-4 border border-white/5">
                    <h3 className="font-semibold text-amber-400 mb-3">Welcome to Phoenix Behavioral Healthcare</h3>
                    <p className="text-sm leading-relaxed mb-4">
                      This Medical Records Intake System streamlines the submission, routing, and processing of patient medical records.
                    </p>
                    
                    <div className="space-y-3 text-sm">
                      <div>
                        <h4 className="font-semibold text-white mb-2">📋 Intake Process:</h4>
                        <ul className="space-y-1 ml-4 text-slate-400">
                          <li>• Submit new medical records via the Intake tab</li>
                          <li>• Upload supporting documents and files</li>
                          <li>• Track submission status in real-time</li>
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold text-white mb-2">🔄 Routing System:</h4>
                        <ul className="space-y-1 ml-4 text-slate-400">
                          <li>• AI-powered automatic record classification</li>
                          <li>• Intelligent assignment to appropriate specialists</li>
                          <li>• Visual workflow tracking via flowchart view</li>
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold text-white mb-2">👥 Team Collaboration:</h4>
                        <ul className="space-y-1 ml-4 text-slate-400">
                          <li>• Real-time workload monitoring</li>
                          <li>• Automated task assignments</li>
                          <li>• Performance analytics and insights</li>
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-semibold text-white mb-2">🤖 AI Assistant:</h4>
                        <ul className="space-y-1 ml-4 text-slate-400">
                          <li>• Get instant help via the chat button (bottom-right)</li>
                          <li>• Ask questions about records and workflows</li>
                          <li>• Receive intelligent suggestions and guidance</li>
                        </ul>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-white/10">
                      <p className="text-xs text-slate-500">
                        For support or questions, contact your system administrator.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Login/Reset Form */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="max-w-md mx-auto"
        >
          <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-8 shadow-2xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-amber-500/20">
                {isLoginMode ? (
                  <Lock className="w-5 h-5 text-amber-400" />
                ) : (
                  <KeyRound className="w-5 h-5 text-amber-400" />
                )}
              </div>
              <h2 className="text-xl font-semibold text-white">
                {isLoginMode ? 'Staff Login' : 'Reset Password'}
              </h2>
            </div>

            {/* Error/Success Messages */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-3"
              >
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-300">{error}</p>
              </motion.div>
            )}

            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-start gap-3"
              >
                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-green-300">{success}</p>
              </motion.div>
            )}

            {isLoginMode ? (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-slate-300 mb-2">
                    Username
                  </label>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
                    placeholder="Enter your username"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">
                    Password
                  </label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
                    placeholder="Enter your password"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-semibold rounded-xl hover:from-amber-600 hover:to-yellow-700 transition-all shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40"
                >
                  Sign In
                </button>

                <div className="text-center space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setError('');
                    }}
                    className="text-sm text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    Forgot password?
                  </button>
                  
                  <div className="text-sm text-slate-500">
                    Secure access for authorized personnel only
                  </div>
                  

                </div>
              </form>
            ) : (
              <form onSubmit={handlePasswordReset} className="space-y-5">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setSuccess('');
                  }}
                  className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-300 transition-colors mb-4"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to login
                </button>

                <div>
                  <label htmlFor="reset-username" className="block text-sm font-medium text-slate-300 mb-2">
                    Username
                  </label>
                  <input
                    id="reset-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
                    placeholder="Enter your username"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="new-password" className="block text-sm font-medium text-slate-300 mb-2">
                    New Password
                  </label>
                  <input
                    id="new-password"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
                    placeholder="Enter new password (min 8 characters)"
                    required
                    minLength={8}
                  />
                </div>

                <div>
                  <label htmlFor="confirm-password" className="block text-sm font-medium text-slate-300 mb-2">
                    Confirm Password
                  </label>
                  <input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
                    placeholder="Confirm new password"
                    required
                    minLength={8}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-semibold rounded-xl hover:from-amber-600 hover:to-yellow-700 transition-all shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40"
                >
                  Request Password Reset
                </button>

                <p className="text-xs text-slate-500 text-center">
                  Your administrator will be notified to approve the password change.
                </p>
              </form>
            )}
          </div>
        </motion.div>

        {/* ── Dev bypass panel ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="max-w-md mx-auto mt-4"
        >
          <div className="backdrop-blur-lg bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Dev Bypass — remove before production</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DEV_ACCOUNTS.map((acct) => (
                <button
                  key={acct.username}
                  type="button"
                  onClick={() => handleDevBypass(acct)}
                  className="px-3 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-500/40 text-amber-300 text-xs font-medium transition-all text-left"
                >
                  <span className="font-bold">{acct.label}</span>
                  <span className="block text-amber-400/60 text-[10px] mt-0.5">{acct.username}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <div className="text-center mt-8 text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} Phoenix Behavioral Healthcare. All rights reserved.</p>
        </div>
      </motion.div>
    </div>
  );
}
