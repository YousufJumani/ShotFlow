import React from 'react';
import { useStore } from '../../store/useStore';
import { X, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ReferencePanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ReferencePanel: React.FC<ReferencePanelProps> = ({ isOpen, onClose }) => {
  const { projects, activeProjectId } = useStore();
  const project = projects.find(p => p.id === activeProjectId);

  if (!project) return null;

  const references = project.shots
    .filter(s => s.referenceUrl)
    .map(s => ({ id: s.id, title: s.title, url: s.referenceUrl as string }));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed top-16 right-0 bottom-24 w-80 bg-nothing-dark border-l border-nothing-border z-40 flex flex-col shadow-2xl"
        >
          <div className="p-4 border-b border-nothing-border flex justify-between items-center bg-nothing-black/50 backdrop-blur-md">
            <h2 className="font-dot-matrix text-nothing-white tracking-widest uppercase">References</h2>
            <button onClick={onClose} className="text-text-muted hover:text-nothing-white transition-colors">
              <X size={18} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {references.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-text-muted">
                <span className="font-mono text-xs opacity-50">No references found.</span>
                <span className="font-mono text-[10px] mt-2 text-center opacity-30">Add image URLs to your shots to see them here.</span>
              </div>
            ) : (
              references.map(ref => (
                <div key={ref.id} className="group relative rounded-lg border border-nothing-border overflow-hidden bg-nothing-black">
                  <div className="h-40 w-full relative">
                    <img src={ref.url} alt={ref.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                      <a href={ref.url} target="_blank" rel="noopener noreferrer" className="p-2 bg-nothing-white/10 rounded-full hover:bg-nothing-white/20 text-nothing-white transition-colors">
                        <ExternalLink size={20} />
                      </a>
                    </div>
                  </div>
                  <div className="p-2 bg-nothing-dark/80 text-xs font-mono text-nothing-white truncate border-t border-nothing-border">
                    {ref.title}
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
