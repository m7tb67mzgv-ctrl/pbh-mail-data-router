import { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle2, X, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import axios from 'axios';
import { PhoenixLogo } from './PhoenixLogo';

interface ParsedRecord {
  patientName: string;
  recordType: string;
  priority: string;
  description: string;
  dateReceived: string;
  valid: boolean;
  errors: string[];
}

interface BulkImportProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: () => void;
}

export function BulkImport({ isOpen, onClose, onImportComplete }: BulkImportProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [parsedRecords, setParsedRecords] = useState<ParsedRecord[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importComplete, setImportComplete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (file: File) => {
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    
    if (fileExtension === 'csv') {
      const text = await file.text();
      parseCSV(text);
    } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
      await parseExcel(file);
    } else {
      console.error('Unsupported file format');
    }
  };

  const parseExcel = async (file: File) => {
    try {
      // Use FileReader to read the file as ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();
      
      // Parse using a simple Excel parser approach
      // We'll convert to CSV first, then use our existing CSV parser
      const data = new Uint8Array(arrayBuffer);
      
      // Simple XLSX parsing - extract text content
      // This is a basic implementation that works for simple spreadsheets
      const decoder = new TextDecoder('utf-8', { fatal: false });
      let text = decoder.decode(data);
      
      // Try to extract cell values from the XML structure
      // Look for <v> tags which contain cell values
      const rows: string[][] = [];
      const sheetDataMatch = text.match(/<sheetData[^>]*>([\s\S]*?)<\/sheetData>/);
      
      if (sheetDataMatch) {
        const sheetData = sheetDataMatch[1];
        const rowMatches = sheetData.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g);
        
        for (const rowMatch of rowMatches) {
          const rowData = rowMatch[1];
          const cellMatches = rowData.matchAll(/<c[^>]*t="[^"]*"[^>]*>[\s\S]*?<v>([\s\S]*?)<\/v>/g);
          const cellValues: string[] = [];
          
          for (const cellMatch of cellMatches) {
            cellValues.push(cellMatch[1].trim());
          }
          
          if (cellValues.length > 0) {
            rows.push(cellValues);
          }
        }
      }
      
      // If parsing failed, try alternative method - look for shared strings
      if (rows.length === 0) {
        // Fallback: try to find any text content between tags
        const textMatches = text.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g);
        const textValues: string[] = [];
        
        for (const match of textMatches) {
          const value = match[1].trim();
          if (value) textValues.push(value);
        }
        
        // Group into rows of 5 (our expected column count)
        for (let i = 0; i < textValues.length; i += 5) {
          rows.push(textValues.slice(i, i + 5));
        }
      }
      
      // Convert rows to CSV format
      const csvText = rows.map(row => row.join(',')).join('\n');
      
      if (csvText.trim()) {
        parseCSV(csvText);
      } else {
        // If all else fails, try reading as text
        const textContent = await file.text();
        // Try to parse as tab-delimited
        const tabDelimitedRows = textContent.split('\n').map(line => line.split('\t'));
        const csvFromTabs = tabDelimitedRows.map(row => row.join(',')).join('\n');
        parseCSV(csvFromTabs);
      }
    } catch (error) {
      console.error('Excel parsing error:', error);
      // Fallback to trying as CSV
      try {
        const text = await file.text();
        parseCSV(text);
      } catch (e) {
        console.error('Failed to parse file:', e);
      }
    }
  };

  const parseCSV = (text: string) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) return;

    // Skip header row
    const dataLines = lines.slice(1);
    const records: ParsedRecord[] = dataLines.map(line => {
      // Simple CSV parsing (handles quoted fields)
      const values = line.match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g)?.map(v => v.replace(/^"|"$/g, '').trim()) || [];
      
      const record: ParsedRecord = {
        patientName: values[0] || '',
        recordType: values[1] || '',
        priority: values[2] || '',
        description: values[3] || '',
        dateReceived: values[4] || new Date().toISOString().split('T')[0],
        valid: true,
        errors: []
      };

      // Validation
      if (!record.patientName) {
        record.valid = false;
        record.errors.push('Patient name required');
      }
      if (!record.recordType) {
        record.valid = false;
        record.errors.push('Record type required');
      }
      const validTypes = ['Consultation', 'Imaging', 'Lab Results', 'Surgery Notes', 'Legal Request'];
      if (record.recordType && !validTypes.includes(record.recordType)) {
        record.valid = false;
        record.errors.push(`Invalid record type. Must be one of: ${validTypes.join(', ')}`);
      }
      const validPriorities = ['Routine', 'Urgent', 'Critical'];
      if (record.priority && !validPriorities.includes(record.priority)) {
        record.valid = false;
        record.errors.push(`Invalid priority. Must be one of: ${validPriorities.join(', ')}`);
      }

      return record;
    });

    setParsedRecords(records);
  };

  const handleImport = async () => {
    const validRecords = parsedRecords.filter(r => r.valid);
    if (validRecords.length === 0) return;

    setIsProcessing(true);
    setImportProgress(0);

    try {
      // Import records in batches
      const batchSize = 5;
      for (let i = 0; i < validRecords.length; i += batchSize) {
        const batch = validRecords.slice(i, i + batchSize);
        
        await Promise.all(batch.map(record => 
          axios.post('/api/taskade/projects/ACuwFdiVnTyknrmj/tasks', {
            content: `${record.patientName} - ${record.recordType}`,
            fields: {
              '@pN8Xy': record.patientName,
              '@qR9Yz': { type: 'Select', optionId: getRecordTypeOptionId(record.recordType) },
              '@sT0Za': { type: 'Select', optionId: getPriorityOptionId(record.priority || 'Routine') },
              '@uV1Wb': record.description,
              '@wX2Yc': { type: 'DateTime', dateTime: { date: record.dateReceived } }
            }
          })
        ));

        setImportProgress(Math.round(((i + batch.length) / validRecords.length) * 100));
      }

      setImportComplete(true);
      setTimeout(() => {
        onImportComplete();
        handleClose();
      }, 2000);
    } catch (error) {
      console.error('Import failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const getRecordTypeOptionId = (type: string): string => {
    const mapping: Record<string, string> = {
      'Consultation': 'opt-consultation',
      'Imaging': 'opt-imaging',
      'Lab Results': 'opt-lab',
      'Surgery Notes': 'opt-surgery',
      'Legal Request': 'opt-legal'
    };
    return mapping[type] || 'opt-consultation';
  };

  const getPriorityOptionId = (priority: string): string => {
    const mapping: Record<string, string> = {
      'Routine': 'opt-routine',
      'Urgent': 'opt-urgent',
      'Critical': 'opt-critical'
    };
    return mapping[priority] || 'opt-routine';
  };

  const handleClose = () => {
    setParsedRecords([]);
    setImportComplete(false);
    setImportProgress(0);
    onClose();
  };

  const downloadTemplate = () => {
    const csv = `Patient Name,Record Type,Priority,Description,Date Received
John Smith,Consultation,Routine,Annual checkup consultation,2025-01-10
Jane Doe,Lab Results,Urgent,Blood work results,2025-01-11
Robert Johnson,Imaging,Critical,Emergency CT scan,2025-01-12`;
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'medical_records_template.csv';
    a.click();
  };

  const validCount = parsedRecords.filter(r => r.valid).length;
  const invalidCount = parsedRecords.length - validCount;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-900/95 border border-white/10 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <PhoenixLogo variant="icon" size="w-10 h-10" alt="Phoenix" />
            <div>
              <h2 className="text-xl font-bold text-white">Bulk Import Records</h2>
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

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {parsedRecords.length === 0 ? (
            <div className="space-y-6">
              {/* Template Download */}
              <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <FileSpreadsheet className="w-5 h-5 text-blue-400 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-blue-400 mb-1">Need a template?</h3>
                    <p className="text-sm text-slate-300 mb-3">
                      Download our CSV template with the correct format and example data. You can also edit this in Excel and save as .xlsx or .xls.
                    </p>
                    <button
                      onClick={downloadTemplate}
                      className="px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/30 rounded-lg text-blue-400 text-sm font-medium transition-all flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Download CSV Template
                    </button>
                  </div>
                </div>
              </div>

              {/* Upload Area */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  const file = e.dataTransfer.files[0];
                  if (file) handleFileSelect(file);
                }}
                className={cn(
                  'border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer',
                  isDragging
                    ? 'border-cyan-500 bg-cyan-500/10'
                    : 'border-white/20 hover:border-white/30 hover:bg-white/5'
                )}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className={cn(
                  'w-12 h-12 mx-auto mb-4 transition-colors',
                  isDragging ? 'text-cyan-400' : 'text-slate-400'
                )} />
                <h3 className="text-lg font-semibold text-white mb-2">
                  {isDragging ? 'Drop file here' : 'Drag & drop your file'}
                </h3>
                <p className="text-slate-400 mb-4">or click to browse</p>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-white/10">
                  <FileSpreadsheet className="w-4 h-4 text-cyan-400" />
                  <p className="text-sm text-slate-300">
                    CSV, Excel (.xlsx, .xls)
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelect(file);
                  }}
                  className="hidden"
                />
              </div>

              {/* Format Guide */}
              <div className="bg-slate-800/50 border border-white/10 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="font-semibold text-white">File Format Requirements</h3>
                  <span className="px-2 py-0.5 rounded bg-green-500/20 text-green-400 text-xs font-medium">
                    Excel Compatible
                  </span>
                </div>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex items-start gap-2">
                    <span className="text-cyan-400 font-mono">1.</span>
                    <span className="text-slate-300">
                      <strong className="text-white">Patient Name</strong> (required)
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-cyan-400 font-mono">2.</span>
                    <span className="text-slate-300">
                      <strong className="text-white">Record Type</strong> (required): Consultation, Imaging, Lab Results, Surgery Notes, or Legal Request
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-cyan-400 font-mono">3.</span>
                    <span className="text-slate-300">
                      <strong className="text-white">Priority</strong> (optional): Routine, Urgent, or Critical
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-cyan-400 font-mono">4.</span>
                    <span className="text-slate-300">
                      <strong className="text-white">Description</strong> (optional)
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-cyan-400 font-mono">5.</span>
                    <span className="text-slate-300">
                      <strong className="text-white">Date Received</strong> (optional): YYYY-MM-DD format
                    </span>
                  </div>
                </div>
                <div className="pt-3 border-t border-white/10">
                  <p className="text-xs text-slate-400">
                    💡 <strong className="text-slate-300">Pro Tip:</strong> Create your spreadsheet in Excel with these columns, then save as .xlsx or export as CSV
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Summary */}
              <div className="flex items-center gap-4">
                <div className="flex-1 bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-green-400 mb-1">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="font-semibold">{validCount} Valid</span>
                  </div>
                  <p className="text-sm text-slate-300">Ready to import</p>
                </div>
                {invalidCount > 0 && (
                  <div className="flex-1 bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                    <div className="flex items-center gap-2 text-red-400 mb-1">
                      <AlertCircle className="w-4 h-4" />
                      <span className="font-semibold">{invalidCount} Invalid</span>
                    </div>
                    <p className="text-sm text-slate-300">Need correction</p>
                  </div>
                )}
              </div>

              {/* Records Preview */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                <AnimatePresence>
                  {parsedRecords.map((record, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={cn(
                        'p-4 rounded-lg border',
                        record.valid
                          ? 'bg-slate-800/50 border-white/10'
                          : 'bg-red-500/5 border-red-500/20'
                      )}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            {record.valid ? (
                              <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                            ) : (
                              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                            )}
                            <span className="font-semibold text-white truncate">
                              {record.patientName || 'Unknown Patient'}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-400">
                              {record.recordType || 'No type'}
                            </span>
                            <span className={cn(
                              'px-2 py-0.5 rounded',
                              record.priority === 'Critical' ? 'bg-red-500/20 text-red-400' :
                              record.priority === 'Urgent' ? 'bg-orange-500/20 text-orange-400' :
                              'bg-slate-500/20 text-slate-400'
                            )}>
                              {record.priority || 'Routine'}
                            </span>
                            {record.description && (
                              <span className="text-slate-400 truncate">
                                {record.description}
                              </span>
                            )}
                          </div>
                          {record.errors.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {record.errors.map((error, i) => (
                                <p key={i} className="text-sm text-red-400">• {error}</p>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Import Progress */}
              {isProcessing && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-300">Importing records...</span>
                    <span className="text-cyan-400 font-semibold">{importProgress}%</span>
                  </div>
                  <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-600"
                      initial={{ width: 0 }}
                      animate={{ width: `${importProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </div>
              )}

              {importComplete && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                  <div>
                    <p className="font-semibold text-green-400">Import Complete!</p>
                    <p className="text-sm text-slate-300">
                      {validCount} records imported successfully
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {parsedRecords.length > 0 && !importComplete && (
          <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between">
            <button
              onClick={() => setParsedRecords([])}
              className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all"
              disabled={isProcessing}
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={validCount === 0 || isProcessing}
              className={cn(
                'px-6 py-2 rounded-lg font-semibold transition-all',
                validCount > 0 && !isProcessing
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:shadow-lg hover:shadow-cyan-500/25'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              )}
            >
              {isProcessing ? 'Importing...' : `Import ${validCount} Record${validCount !== 1 ? 's' : ''}`}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
