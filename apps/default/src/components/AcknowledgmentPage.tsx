import { motion } from 'framer-motion';
import { Shield, AlertTriangle, CheckCircle2, FileSignature } from 'lucide-react';
import { useState } from 'react';

interface AcknowledgmentPageProps {
  userName: string;
  onAcknowledge: () => void;
}

export function AcknowledgmentPage({ userName, onAcknowledge }: AcknowledgmentPageProps) {
  const [acknowledgments, setAcknowledgments] = useState({
    hipaa: false,
    confidentiality: false,
    security: false,
    conduct: false,
    compliance: false,
    termination: false
  });
  const [signature, setSignature] = useState('');

  const toggleAcknowledgment = (key: keyof typeof acknowledgments) => {
    setAcknowledgments(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const allAcknowledged = Object.values(acknowledgments).every(v => v) && signature.trim().length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-2xl bg-amber-500/20 border border-amber-500/30">
              <FileSignature className="w-12 h-12 text-amber-400" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Rules & Regulations Acknowledgment
          </h1>
          <p className="text-slate-400">
            Please read and acknowledge all policies before accessing the system
          </p>
        </motion.div>

        {/* Warning Banner */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-8 bg-red-500/10 border border-red-500/30 rounded-2xl p-6"
        >
          <div className="flex gap-4">
            <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0" />
            <div>
              <h3 className="text-red-400 font-semibold mb-2">Important Legal Notice</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                By accessing this system, you agree to comply with all federal and state regulations 
                including HIPAA, HITECH Act, and applicable privacy laws. Violations may result in 
                immediate termination, civil penalties, and criminal prosecution.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Acknowledgment Sections */}
        <div className="space-y-4 mb-8">
          {/* HIPAA Compliance */}
          <AcknowledgmentItem
            checked={acknowledgments.hipaa}
            onToggle={() => toggleAcknowledgment('hipaa')}
            title="HIPAA Compliance & Privacy Protection"
            icon={<Shield className="w-5 h-5" />}
          >
            <ul className="text-slate-300 text-sm space-y-2">
              <li>• I understand that Protected Health Information (PHI) is confidential and must be handled according to HIPAA regulations</li>
              <li>• I will only access patient records necessary for my job duties (minimum necessary standard)</li>
              <li>• I will not share login credentials or allow unauthorized access to the system</li>
              <li>• I will report any suspected privacy breaches or security incidents within 1 hour of discovery</li>
              <li>• I understand that violations may result in fines up to $50,000 per violation and potential imprisonment</li>
            </ul>
          </AcknowledgmentItem>

          {/* Confidentiality Agreement */}
          <AcknowledgmentItem
            checked={acknowledgments.confidentiality}
            onToggle={() => toggleAcknowledgment('confidentiality')}
            title="Confidentiality Agreement"
            icon={<Shield className="w-5 h-5" />}
          >
            <ul className="text-slate-300 text-sm space-y-2">
              <li>• I will maintain strict confidentiality of all patient information</li>
              <li>• I will not discuss patient cases in public areas or with unauthorized individuals</li>
              <li>• I will not access records of family members, friends, or myself unless authorized</li>
              <li>• I will not disclose information to patients' family members without proper authorization</li>
              <li>• I understand this obligation continues after termination of employment</li>
            </ul>
          </AcknowledgmentItem>

          {/* Security Protocols */}
          <AcknowledgmentItem
            checked={acknowledgments.security}
            onToggle={() => toggleAcknowledgment('security')}
            title="Security Protocols & Access Control"
            icon={<Shield className="w-5 h-5" />}
          >
            <ul className="text-slate-300 text-sm space-y-2">
              <li>• I will lock my workstation immediately when leaving my desk</li>
              <li>• I will use strong, unique passwords and change them every 90 days</li>
              <li>• I will not write down or share passwords with anyone</li>
              <li>• I will only use approved devices and networks to access the system</li>
              <li>• I will not download, copy, or transmit PHI to unauthorized locations</li>
              <li>• I will immediately report lost/stolen devices containing PHI</li>
            </ul>
          </AcknowledgmentItem>

          {/* Professional Conduct */}
          <AcknowledgmentItem
            checked={acknowledgments.conduct}
            onToggle={() => toggleAcknowledgment('conduct')}
            title="Professional Conduct & Ethics"
            icon={<Shield className="w-5 h-5" />}
          >
            <ul className="text-slate-300 text-sm space-y-2">
              <li>• I will perform my duties with accuracy, integrity, and professionalism</li>
              <li>• I will not falsify, alter, or destroy medical records</li>
              <li>• I will verify patient identity before releasing any information</li>
              <li>• I will complete all required training and maintain current certifications</li>
              <li>• I will follow all company policies and procedures</li>
            </ul>
          </AcknowledgmentItem>

          {/* Compliance & Reporting */}
          <AcknowledgmentItem
            checked={acknowledgments.compliance}
            onToggle={() => toggleAcknowledgment('compliance')}
            title="Compliance Monitoring & Reporting"
            icon={<Shield className="w-5 h-5" />}
          >
            <ul className="text-slate-300 text-sm space-y-2">
              <li>• I understand my system usage will be monitored and audited</li>
              <li>• I will cooperate fully with compliance audits and investigations</li>
              <li>• I will report violations through proper channels without fear of retaliation</li>
              <li>• I understand that audit trails are maintained for all system access</li>
              <li>• I will participate in mandatory compliance training annually</li>
            </ul>
          </AcknowledgmentItem>

          {/* Consequences */}
          <AcknowledgmentItem
            checked={acknowledgments.termination}
            onToggle={() => toggleAcknowledgment('termination')}
            title="Consequences of Violations"
            icon={<AlertTriangle className="w-5 h-5 text-red-400" />}
          >
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
              <p className="text-slate-300 text-sm mb-3">
                I understand that violations of these policies may result in:
              </p>
              <ul className="text-slate-300 text-sm space-y-2">
                <li>• Immediate termination of employment</li>
                <li>• Civil penalties ranging from $100 to $50,000 per violation</li>
                <li>• Criminal prosecution with potential imprisonment</li>
                <li>• Loss of professional licenses and certifications</li>
                <li>• Personal liability for damages</li>
                <li>• Permanent record affecting future employment</li>
              </ul>
            </div>
          </AcknowledgmentItem>
        </div>

        {/* Signature Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-6 mb-8"
        >
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <FileSignature className="w-5 h-5 text-amber-400" />
            Electronic Signature Required
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Full Legal Name (Type to sign)
              </label>
              <input
                type="text"
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
                placeholder="Type your full legal name"
                className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
              />
            </div>
            <div className="bg-slate-900/50 rounded-lg p-4 text-sm text-slate-400">
              <p className="mb-2"><strong className="text-white">Employee:</strong> {userName}</p>
              <p><strong className="text-white">Date:</strong> {new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</p>
            </div>
          </div>
        </motion.div>

        {/* Submit Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center"
        >
          {!allAcknowledged ? (
            <div className="bg-slate-800/50 border border-white/10 rounded-xl p-6">
              <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto mb-3" />
              <p className="text-slate-400">
                Please acknowledge all policies and provide your signature to continue
              </p>
            </div>
          ) : (
            <button
              onClick={onAcknowledge}
              className="px-8 py-4 bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-semibold rounded-xl hover:from-amber-600 hover:to-yellow-700 transition-all shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40"
            >
              I Acknowledge and Agree - Access System
            </button>
          )}
        </motion.div>
      </div>
    </div>
  );
}

interface AcknowledgmentItemProps {
  checked: boolean;
  onToggle: () => void;
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

function AcknowledgmentItem({ checked, onToggle, title, icon, children }: AcknowledgmentItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-xl overflow-hidden"
    >
      <div className="p-6">
        <label className="flex items-start gap-4 cursor-pointer group">
          <div className="flex-shrink-0 mt-1">
            <input
              type="checkbox"
              checked={checked}
              onChange={onToggle}
              className="w-5 h-5 rounded border-white/20 bg-slate-900/50 text-amber-500 focus:ring-2 focus:ring-amber-500/50 cursor-pointer"
            />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <div className={`p-1.5 rounded-lg ${checked ? 'bg-green-500/20' : 'bg-amber-500/20'}`}>
                {checked ? (
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                ) : (
                  <div className="text-amber-400">{icon}</div>
                )}
              </div>
              <h4 className="text-white font-semibold">{title}</h4>
            </div>
            {children}
          </div>
        </label>
      </div>
    </motion.div>
  );
}
