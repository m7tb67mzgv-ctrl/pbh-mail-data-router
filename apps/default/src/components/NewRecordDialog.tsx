import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Plus, Loader2, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import axios from 'axios';
import { PhoenixLogo } from './PhoenixLogo';

interface NewRecordDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onRecordCreated: () => void;
}

const COMPANIES = [
  { id: '26a046aa-4cf0-444f-a4f0-b4e4f2578416', name: 'TCOA' },
  { id: '9239fb3a-1363-4f58-a254-e28053e24ef9', name: 'BHC' },
  { id: '9d9296a8-25eb-486a-8ffe-d01cdfae6cb4', name: 'OHM' },
  { id: '229f4309-d606-426a-99e1-ef7ef9af6626', name: 'NPS' },
  { id: '2b685369-9bac-4032-8b2e-a352c7796cf0', name: 'OHS' },
  { id: '2362b12f-4d0c-4663-947b-b93ecc0cba5a', name: 'APS' },
];

const PRIORITIES = [
  { id: 'opt-critical', label: 'Critical', color: 'text-red-400' },
  { id: 'opt-high', label: 'High', color: 'text-orange-400' },
  { id: 'opt-medium', label: 'Medium', color: 'text-blue-400' },
  { id: 'opt-low', label: 'Low', color: 'text-slate-400' },
];

export function NewRecordDialog({ isOpen, onClose, onRecordCreated }: NewRecordDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    patientName: '',
    recordId: '',
    company: '',
    priority: 'opt-medium',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await axios.post('/api/taskade/projects/ACuwFdiVnTyknrmj/nodes', {
        '/text': formData.patientName,
        '/attributes/@rec01': formData.patientName,
        '/attributes/@rec02': formData.recordId || `MR-${Date.now()}`,
        '/attributes/@7KNE0': formData.company,
        '/attributes/@rec04': formData.priority,
        '/attributes/@rec05': 'opt-received',
        '/attributes/@rec07': new Date().toISOString(),
        '/attributes/@rec08': formData.notes,
      });

      setIsSuccess(true);
      setTimeout(() => {
        onRecordCreated();
        handleClose();
      }, 1500);
    } catch (error) {
      console.error('Failed to create record:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      patientName: '',
      recordId: '',
      company: '',
      priority: 'opt-medium',
      notes: '',
    });
    setIsSuccess(false);
    onClose();
  };

  const isFormValid = formData.patientName.trim() && formData.company;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-900/95 border border-white/10 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PhoenixLogo variant="icon" size="w-10 h-10" alt="Phoenix" />
            <div>
              <h2 className="text-xl font-bold text-white">New Medical Record</h2>
              <p className="text-sm text-slate-400">Phoenix Intake System</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Patient Name */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Patient Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.patientName}
              onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
              placeholder="Enter patient name"
              className="w-full px-4 py-2 rounded-lg backdrop-blur-lg bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/50"
              disabled={isSubmitting}
              required
            />
          </div>

          {/* Record ID */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Record ID <span className="text-slate-500">(optional)</span>
            </label>
            <input
              type="text"
              value={formData.recordId}
              onChange={(e) => setFormData({ ...formData, recordId: e.target.value })}
              placeholder="Auto-generated if left empty"
              className="w-full px-4 py-2 rounded-lg backdrop-blur-lg bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/50"
              disabled={isSubmitting}
            />
          </div>

          {/* Company */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Company <span className="text-red-400">*</span>
            </label>
            <select
              value={formData.company}
              onChange={(e) => setFormData({ ...formData, company: e.target.value })}
              className="w-full px-4 py-2 rounded-lg backdrop-blur-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-cyan-500/50 appearance-none"
              disabled={isSubmitting}
              required
            >
              <option value="">Select company</option>
              {COMPANIES.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">Priority</label>
            <div className="grid grid-cols-2 gap-2">
              {PRIORITIES.map((priority) => (
                <button
                  key={priority.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, priority: priority.id })}
                  disabled={isSubmitting}
                  className={cn(
                    'px-4 py-2 rounded-lg border transition-all text-sm font-medium',
                    formData.priority === priority.id
                      ? 'border-amber-500/50 bg-amber-500/20 text-amber-300'
                      : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:bg-white/10'
                  )}
                >
                  {priority.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Notes <span className="text-slate-500">(optional)</span>
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Additional information..."
              rows={3}
              className="w-full px-4 py-2 rounded-lg backdrop-blur-lg bg-white/5 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/50 resize-none"
              disabled={isSubmitting}
            />
          </div>

          {/* Success Message */}
          {isSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 flex items-center gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              <div>
                <p className="font-semibold text-green-400">Record Created!</p>
                <p className="text-sm text-slate-300">Adding to intake queue...</p>
              </div>
            </motion.div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isFormValid || isSubmitting || isSuccess}
              className={cn(
                'px-6 py-2 rounded-lg font-semibold transition-all flex items-center gap-2',
                isFormValid && !isSubmitting && !isSuccess
                  ? 'bg-gradient-to-r from-amber-500 to-yellow-600 text-white hover:shadow-lg hover:shadow-amber-500/25'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              )}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </>
              ) : isSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Created
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Create Record
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
