import { useState } from 'react';
import { useStore } from '../store/useStore';
import { ShotBoard } from '../components/board/ShotBoard';
import { TimelineView } from '../components/timeline/TimelineView';
import { ReferencePanel } from '../components/references/ReferencePanel';
import { Image as ImageIcon } from 'lucide-react';
import { cn } from '../utils/cn';

export const ProjectView = () => {
  const { activeProjectId, projects } = useStore();
  const [isReferencePanelOpen, setIsReferencePanelOpen] = useState(false);
  
  const project = projects.find(p => p.id === activeProjectId);
  if (!project) return null;

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden h-[calc(100vh-4rem)]">
      <div className="w-full h-12 border-b border-nothing-border bg-nothing-black/90 backdrop-blur-sm flex items-center justify-between px-6 z-10 flex-shrink-0">
        <div className="text-sm font-mono text-text-muted">
          {project.shots.length} SHOTS
        </div>
        <button
          onClick={() => setIsReferencePanelOpen(!isReferencePanelOpen)}
          className={cn(
            "flex items-center space-x-2 text-xs font-mono px-3 py-1.5 rounded border transition-colors",
            isReferencePanelOpen 
              ? "bg-nothing-white text-nothing-black border-nothing-white" 
              : "text-text-muted border-nothing-border hover:text-nothing-white hover:border-nothing-white/50"
          )}
        >
          <ImageIcon size={14} />
          <span>REFERENCES</span>
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden relative pb-24">
        <ShotBoard />
        <ReferencePanel isOpen={isReferencePanelOpen} onClose={() => setIsReferencePanelOpen(false)} />
      </div>

      <TimelineView />
    </div>
  );
};
