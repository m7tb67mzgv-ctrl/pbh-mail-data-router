import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Video, 
  CheckCircle2, 
  FileText, 
  Users, 
  Shield,
  AlertCircle,
  Download,
  PlayCircle
} from 'lucide-react';
import { useState } from 'react';

interface TrainingPageProps {
  onComplete: () => void;
}

export function TrainingPage({ onComplete }: TrainingPageProps) {
  const [completedSections, setCompletedSections] = useState<Set<string>>(new Set());

  const toggleSection = (sectionId: string) => {
    const newCompleted = new Set(completedSections);
    if (newCompleted.has(sectionId)) {
      newCompleted.delete(sectionId);
    } else {
      newCompleted.add(sectionId);
    }
    setCompletedSections(newCompleted);
  };

  const allSectionsComplete = completedSections.size >= 6;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-2xl bg-amber-500/20 border border-amber-500/30">
              <BookOpen className="w-12 h-12 text-amber-400" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Employee Training Program</h1>
          <p className="text-slate-400">Complete all sections to access the system</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <div className="px-4 py-2 rounded-lg bg-slate-800/50 border border-white/10">
              <span className="text-sm text-slate-400">Progress: </span>
              <span className="text-amber-400 font-semibold">{completedSections.size}/6</span>
            </div>
          </div>
        </motion.div>

        {/* Training Sections */}
        <div className="space-y-6">
          {/* Section 1: System Overview */}
          <TrainingSection
            id="overview"
            title="1. System Overview"
            icon={<FileText className="w-6 h-6" />}
            completed={completedSections.has('overview')}
            onToggle={() => toggleSection('overview')}
          >
            <div className="space-y-4">
              <div className="aspect-video bg-slate-900/50 rounded-xl border border-white/10 flex items-center justify-center">
                <div className="text-center">
                  <PlayCircle className="w-16 h-16 text-amber-400 mx-auto mb-3" />
                  <p className="text-slate-400">Introduction Video (5:30)</p>
                  <button className="mt-2 px-4 py-2 bg-amber-500/20 text-amber-400 rounded-lg hover:bg-amber-500/30 transition-colors">
                    Play Video
                  </button>
                </div>
              </div>
              <div className="prose prose-invert max-w-none">
                <h4 className="text-white font-semibold mb-2">Key Learning Points:</h4>
                <ul className="text-slate-300 space-y-2 text-sm">
                  <li>Understanding the medical records intake workflow</li>
                  <li>Navigating the Phoenix system interface</li>
                  <li>Importance of accurate data entry</li>
                  <li>HIPAA compliance in daily operations</li>
                  <li>Emergency procedures and escalation paths</li>
                </ul>
              </div>
            </div>
          </TrainingSection>

          {/* Section 2: HIPAA Compliance */}
          <TrainingSection
            id="hipaa"
            title="2. HIPAA Compliance & Privacy"
            icon={<Shield className="w-6 h-6" />}
            completed={completedSections.has('hipaa')}
            onToggle={() => toggleSection('hipaa')}
          >
            <div className="space-y-4">
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                <div className="flex gap-3">
                  <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-red-400 font-semibold mb-2">Critical Compliance Requirements</h4>
                    <ul className="text-slate-300 space-y-1 text-sm">
                      <li>• Never share patient information outside secure channels</li>
                      <li>• Always verify recipient identity before sharing records</li>
                      <li>• Log out immediately when leaving workstation</li>
                      <li>• Report any suspected breaches within 1 hour</li>
                      <li>• Minimum necessary standard applies to all disclosures</li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="prose prose-invert max-w-none text-sm text-slate-300">
                <p><strong>Protected Health Information (PHI)</strong> includes:</p>
                <ul>
                  <li>Names, addresses, dates (except year)</li>
                  <li>Telephone/fax numbers, email addresses</li>
                  <li>Social Security numbers, medical record numbers</li>
                  <li>Health plan beneficiary numbers</li>
                  <li>Any unique identifying characteristics</li>
                </ul>
                <p className="mt-3"><strong>Penalties for violations:</strong> $100 - $50,000 per violation, up to $1.5M annually</p>
              </div>
            </div>
          </TrainingSection>

          {/* Section 3: Record Intake Process */}
          <TrainingSection
            id="intake"
            title="3. Medical Records Intake Process"
            icon={<FileText className="w-6 h-6" />}
            completed={completedSections.has('intake')}
            onToggle={() => toggleSection('intake')}
          >
            <div className="space-y-4">
              <div className="bg-slate-900/50 rounded-xl p-4 border border-white/10">
                <h4 className="text-white font-semibold mb-3">Step-by-Step Process:</h4>
                <ol className="space-y-3">
                  {[
                    'Verify patient identity and authorization',
                    'Select record type and urgency level',
                    'Enter complete patient demographics',
                    'Upload all supporting documents (PDF format preferred)',
                    'Select appropriate insurance payer',
                    'Double-check all entries for accuracy',
                    'Submit for routing and processing'
                  ].map((step, idx) => (
                    <li key={idx} className="flex gap-3 text-slate-300 text-sm">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-semibold">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                <h4 className="text-blue-400 font-semibold mb-2">Quality Control Checklist:</h4>
                <ul className="text-slate-300 space-y-1 text-sm">
                  <li>✓ All required fields completed</li>
                  <li>✓ Documents are legible and complete</li>
                  <li>✓ Patient name matches across all documents</li>
                  <li>✓ Date of birth verified</li>
                  <li>✓ Insurance information current</li>
                </ul>
              </div>
            </div>
          </TrainingSection>

          {/* Section 4: Document Management */}
          <TrainingSection
            id="documents"
            title="4. Document Management & Security"
            icon={<Download className="w-6 h-6" />}
            completed={completedSections.has('documents')}
            onToggle={() => toggleSection('documents')}
          >
            <div className="space-y-4">
              <div className="prose prose-invert max-w-none text-sm text-slate-300">
                <h4 className="text-white font-semibold mb-2">Acceptable Document Formats:</h4>
                <ul>
                  <li><strong>Preferred:</strong> PDF (encrypted when possible)</li>
                  <li><strong>Accepted:</strong> JPG, PNG, TIFF (for scanned documents)</li>
                  <li><strong>Maximum file size:</strong> 100 MB per upload</li>
                </ul>
                <h4 className="text-white font-semibold mt-4 mb-2">Document Naming Convention:</h4>
                <div className="bg-slate-900/50 rounded-lg p-3 font-mono text-xs">
                  PatientLastName_FirstName_DOB_RecordType_Date.pdf
                  <br />
                  <span className="text-amber-400">Example: Smith_John_19850615_LabResults_20250115.pdf</span>
                </div>
                <h4 className="text-white font-semibold mt-4 mb-2">Security Requirements:</h4>
                <ul>
                  <li>Never email PHI without encryption</li>
                  <li>Use secure upload portal only</li>
                  <li>Delete local copies after successful upload</li>
                  <li>Shred physical documents per retention policy</li>
                </ul>
              </div>
            </div>
          </TrainingSection>

          {/* Section 5: Communication Protocols */}
          <TrainingSection
            id="communication"
            title="5. Communication & Escalation"
            icon={<Users className="w-6 h-6" />}
            completed={completedSections.has('communication')}
            onToggle={() => toggleSection('communication')}
          >
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-slate-900/50 rounded-xl p-4 border border-white/10">
                  <h4 className="text-white font-semibold mb-3">Internal Communication:</h4>
                  <ul className="text-slate-300 space-y-2 text-sm">
                    <li>• Use secure messaging system only</li>
                    <li>• Never discuss PHI in public areas</li>
                    <li>• Tag urgent cases appropriately</li>
                    <li>• Document all communications</li>
                  </ul>
                </div>
                <div className="bg-slate-900/50 rounded-xl p-4 border border-white/10">
                  <h4 className="text-white font-semibold mb-3">Escalation Path:</h4>
                  <ol className="text-slate-300 space-y-2 text-sm">
                    <li>1. Immediate supervisor</li>
                    <li>2. Department manager</li>
                    <li>3. Compliance officer</li>
                    <li>4. CEO (critical issues only)</li>
                  </ol>
                </div>
              </div>
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
                <h4 className="text-amber-400 font-semibold mb-2">When to Escalate Immediately:</h4>
                <ul className="text-slate-300 space-y-1 text-sm">
                  <li>• Suspected HIPAA violation or data breach</li>
                  <li>• Technical system failure preventing access</li>
                  <li>• Patient safety concerns</li>
                  <li>• Legal or subpoena requests</li>
                  <li>• Media inquiries</li>
                </ul>
              </div>
            </div>
          </TrainingSection>

          {/* Section 6: System Tools & AI Assistant */}
          <TrainingSection
            id="tools"
            title="6. System Tools & AI Assistant"
            icon={<Video className="w-6 h-6" />}
            completed={completedSections.has('tools')}
            onToggle={() => toggleSection('tools')}
          >
            <div className="space-y-4">
              <div className="prose prose-invert max-w-none text-sm text-slate-300">
                <h4 className="text-white font-semibold mb-2">Available Tools:</h4>
                <ul>
                  <li><strong>Intake Tab:</strong> Submit new medical records</li>
                  <li><strong>Team Tab:</strong> View workload and assignments</li>
                  <li><strong>Analytics Tab:</strong> Track performance metrics</li>
                  <li><strong>Docs Tab:</strong> Access templates and resources</li>
                </ul>
                <h4 className="text-white font-semibold mt-4 mb-2">AI Assistant Usage:</h4>
                <div className="bg-slate-900/50 rounded-lg p-3">
                  <p className="mb-2">The AI chat button (bottom-right) can help with:</p>
                  <ul className="ml-4">
                    <li>Finding specific records or information</li>
                    <li>Answering process questions</li>
                    <li>Providing guidance on workflows</li>
                    <li>Suggesting next actions</li>
                  </ul>
                  <p className="mt-2 text-amber-400 text-xs">
                    ⚠️ Never paste full PHI into AI chat - use patient IDs only
                  </p>
                </div>
              </div>
            </div>
          </TrainingSection>
        </div>

        {/* Complete Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-8 text-center"
        >
          {!allSectionsComplete ? (
            <div className="bg-slate-800/50 border border-white/10 rounded-xl p-6">
              <AlertCircle className="w-12 h-12 text-amber-400 mx-auto mb-3" />
              <p className="text-slate-400">
                Please complete all training sections above to continue
              </p>
            </div>
          ) : (
            <button
              onClick={onComplete}
              className="px-8 py-4 bg-gradient-to-r from-amber-500 to-yellow-600 text-white font-semibold rounded-xl hover:from-amber-600 hover:to-yellow-700 transition-all shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40"
            >
              Continue to Rules & Regulations Acknowledgment
            </button>
          )}
        </motion.div>
      </div>
    </div>
  );
}

interface TrainingSectionProps {
  id: string;
  title: string;
  icon: React.ReactNode;
  completed: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function TrainingSection({ title, icon, completed, onToggle, children }: TrainingSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl overflow-hidden"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-4">
          <div className={`p-2 rounded-lg ${completed ? 'bg-green-500/20' : 'bg-amber-500/20'}`}>
            {completed ? (
              <CheckCircle2 className="w-6 h-6 text-green-400" />
            ) : (
              <div className="text-amber-400">{icon}</div>
            )}
          </div>
          <span className="text-lg font-medium text-white">{title}</span>
        </div>
        <div className="flex items-center gap-3">
          {completed && (
            <span className="text-sm text-green-400 font-medium">Completed</span>
          )}
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            className="text-slate-400"
          >
            ▼
          </motion.div>
        </div>
      </button>

      {isOpen && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="px-6 pb-6"
        >
          <div className="pt-4 border-t border-white/10">
            {children}
            <div className="mt-6 flex justify-end">
              <button
                onClick={onToggle}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  completed
                    ? 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                    : 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border border-amber-500/30'
                }`}
              >
                {completed ? 'Mark Incomplete' : 'Mark as Complete'}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
