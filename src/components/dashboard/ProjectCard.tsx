import React from 'react';
import { motion } from 'framer-motion';
import { Trash2, FolderOpen, Star, Copy, Archive, ArchiveRestore } from 'lucide-react';
import type { Project } from '../../store/useStore';

interface ProjectCardProps {
  project: Project;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onArchive: (id: string, archive: boolean) => void;
  onDuplicate: (id: string) => void;
  onToggleStar: (id: string) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onSelect, onDelete, onArchive, onDuplicate, onToggleStar }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -4 }}
      className="glass-panel p-6 group cursor-pointer relative overflow-hidden"
      onClick={() => onSelect(project.id)}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-nothing-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className="p-3 bg-nothing-dark rounded-lg border border-nothing-border group-hover:border-nothing-accent/50 transition-colors">
          <FolderOpen size={24} className="text-nothing-white group-hover:text-nothing-accent transition-colors" />
        </div>
        <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
          <button
            onClick={(e) => { e.stopPropagation(); onToggleStar(project.id); }}
            className={`p-2 rounded-lg transition-colors ${project.isStarred ? 'text-nothing-accent hover:text-nothing-white' : 'text-text-muted hover:text-nothing-accent hover:bg-nothing-accent/10'}`}
            title={project.isStarred ? "Unstar" : "Star"}
          >
            <Star size={16} fill={project.isStarred ? "currentColor" : "none"} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDuplicate(project.id); }}
            className="p-2 text-text-muted hover:text-nothing-white rounded-lg hover:bg-nothing-white/10 transition-colors"
            title="Duplicate"
          >
            <Copy size={16} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onArchive(project.id, !project.isArchived); }}
            className="p-2 text-text-muted hover:text-nothing-white rounded-lg hover:bg-nothing-white/10 transition-colors"
            title={project.isArchived ? "Unarchive" : "Archive"}
          >
            {project.isArchived ? <ArchiveRestore size={16} /> : <Archive size={16} />}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(project.id); }}
            className="p-2 text-text-muted hover:text-red-500 rounded-lg hover:bg-red-500/10 transition-colors"
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <h3 className="text-lg font-dot-matrix text-nothing-white mb-2 relative z-10 truncate">{project.name}</h3>
      
      <div className="flex justify-between items-center text-xs text-text-muted font-mono relative z-10">
        <span>{project.shots.length} shots</span>
        <span>{new Date(project.updatedAt).toLocaleDateString()}</span>
      </div>
    </motion.div>
  );
};
