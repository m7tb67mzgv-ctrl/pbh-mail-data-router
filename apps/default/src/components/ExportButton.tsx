import { Download } from 'lucide-react';
import { useState } from 'react';
import { generateMigrationPackage } from '@/lib/export-workspace-dna';

export function ExportButton() {
  const [isExporting, setIsExporting] = useState(false);
  const [exported, setExported] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await generateMigrationPackage();
      setExported(true);
      setTimeout(() => setExported(false), 3000);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Check console for details.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={isExporting}
      className="fixed bottom-6 right-6 flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed z-50"
    >
      <Download className="w-4 h-4" />
      {isExporting ? 'Exporting...' : exported ? 'Exported!' : 'Export for Migration'}
    </button>
  );
}
