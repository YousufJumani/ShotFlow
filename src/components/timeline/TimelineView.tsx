
import { useStore } from '../../store/useStore';
import { motion } from 'framer-motion';

export const TimelineView = () => {
  const { projects, activeProjectId } = useStore();
  const project = projects.find(p => p.id === activeProjectId);

  if (!project || project.shots.length === 0) return null;

  const totalDuration = project.shots.reduce((acc, shot) => acc + shot.duration, 0);

  return (
    <div className="h-24 w-full bg-nothing-dark border-t border-nothing-border flex flex-col justify-center px-6 fixed bottom-0 left-0 z-40">
      <div className="flex justify-between text-xs font-mono text-text-muted mb-2">
        <span>00:00:00</span>
        <span className="text-nothing-white">Total: {totalDuration.toFixed(1)}s</span>
      </div>
      <div className="w-full h-8 bg-nothing-black rounded border border-nothing-border flex overflow-hidden">
        {project.shots.map((shot, idx) => {
          const widthPercentage = (shot.duration / totalDuration) * 100;
          return (
            <motion.div
              key={shot.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full border-r border-nothing-black/50 relative group cursor-pointer"
              style={{ 
                width: `${widthPercentage}%`,
                backgroundColor: idx % 2 === 0 ? '#1E1E1E' : '#2A2A2A'
              }}
              title={`${shot.title} (${shot.duration}s)`}
            >
              <div className="absolute inset-0 bg-nothing-accent/0 group-hover:bg-nothing-accent/20 transition-colors" />
              {widthPercentage > 5 && (
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono text-text-muted truncate px-1">
                  {shot.title}
                </span>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
