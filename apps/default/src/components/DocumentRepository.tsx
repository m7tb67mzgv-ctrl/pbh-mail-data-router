import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, ExternalLink, Search } from 'lucide-react';
import axios from 'axios';
import { cn } from '../lib/utils';

interface Document {
  id: string;
  title: string;
  documentType: string;
  version: string;
  fileUrl: string;
  lastModified: string;
}

export function DocumentRepository() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      const response = await axios.get('/api/taskade/projects/QfxxwB95RwhnnuCT/nodes');
      const nodes = response.data.payload.nodes || [];
      
      const docsData = nodes.map((node: any) => ({
        id: node.id,
        title: node.fieldValues['/text'] || 'Untitled Document',
        documentType: node.fieldValues['/attributes/@doc01'] || '',
        version: node.fieldValues['/attributes/@doc02'] || '',
        fileUrl: node.fieldValues['/attributes/@doc03'] || '',
        lastModified: node.fieldValues['/attributes/@doc04'] || ''
      }));
      
      setDocuments(docsData);
    } catch (error) {
      console.error('Failed to load documents:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredDocs = documents.filter(doc =>
    doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.documentType.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTypeColor = (type: string) => {
    const lowerType = type.toLowerCase();
    if (lowerType.includes('policy')) return 'from-blue-500 to-cyan-600';
    if (lowerType.includes('guide')) return 'from-emerald-500 to-green-600';
    if (lowerType.includes('template')) return 'from-purple-500 to-pink-600';
    return 'from-slate-500 to-gray-600';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-slate-400">Loading documents...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Document Repository</h2>
          <p className="text-slate-400 mt-1">Reference materials and resources</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Search documents..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={cn(
            'w-full pl-12 pr-4 py-3 rounded-xl',
            'bg-white/5 border border-white/10',
            'text-white placeholder:text-slate-500',
            'focus:outline-none focus:ring-2 focus:ring-cyan-500/50',
            'transition-all'
          )}
        />
      </div>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDocs.map((doc, index) => (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
              'relative overflow-hidden rounded-2xl border backdrop-blur-lg',
              'bg-white/5 border-white/10 hover:border-white/20',
              'transition-all duration-300 hover:scale-105'
            )}
          >
            {/* Gradient Background */}
            <div className={cn(
              'absolute inset-0 opacity-10 bg-gradient-to-br',
              getTypeColor(doc.documentType)
            )} />
            
            <div className="relative p-6">
              {/* Icon */}
              <div className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center mb-4',
                'bg-gradient-to-br',
                getTypeColor(doc.documentType)
              )}>
                <FileText className="w-6 h-6 text-white" />
              </div>

              {/* Document Info */}
              <h3 className="text-lg font-semibold text-white mb-2">
                {doc.title}
              </h3>
              
              {doc.documentType && (
                <p className="text-sm text-cyan-400 mb-1">
                  {doc.documentType}
                </p>
              )}

              {doc.version && (
                <p className="text-xs text-slate-500 mb-4">
                  Version {doc.version}
                </p>
              )}

              {/* Actions */}
              <div className="flex items-center gap-2 mt-4">
                {doc.fileUrl && (
                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'flex items-center gap-2 px-3 py-2 rounded-lg',
                      'bg-white/5 hover:bg-white/10',
                      'text-sm text-white transition-all'
                    )}
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open
                  </a>
                )}
              </div>

              {/* Last Modified */}
              {doc.lastModified && (
                <p className="text-xs text-slate-500 mt-4">
                  Modified {new Date(doc.lastModified).toLocaleDateString()}
                </p>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State */}
      {filteredDocs.length === 0 && !searchTerm && (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-300 mb-2">No documents yet</h3>
          <p className="text-slate-500">Reference materials will appear here</p>
        </div>
      )}

      {/* No Search Results */}
      {filteredDocs.length === 0 && searchTerm && (
        <div className="text-center py-12">
          <Search className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-300 mb-2">No results found</h3>
          <p className="text-slate-500">Try a different search term</p>
        </div>
      )}
    </div>
  );
}
