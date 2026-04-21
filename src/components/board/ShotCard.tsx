import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Camera, Box, GripHorizontal, Trash2, Copy, Image as ImageIcon, Upload } from 'lucide-react';
import type { Shot } from '../../store/useStore';
import { cn } from '../../utils/cn';

interface ShotCardProps {
  shot: Shot;
  projectId: string;
  updateShot: (projectId: string, shotId: string, updates: Partial<Shot>) => void;
  deleteShot: (projectId: string, shotId: string) => void;
  duplicateShot: (projectId: string, shotId: string) => void;
  isClientMode?: boolean;
}

export const ShotCard: React.FC<ShotCardProps> = ({ shot, projectId, updateShot, deleteShot, duplicateShot, isClientMode }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: shot.id });

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      updateShot(projectId, shot.id, { referenceUrl: base64 });
    };
    reader.readAsDataURL(file);
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "glass-panel w-72 flex-shrink-0 flex flex-col group relative",
        isDragging && "opacity-50 z-50 shadow-2xl scale-105 border-nothing-accent glow-accent"
      )}
    >
      {!isClientMode && (
        <div className="flex items-center justify-between p-3 border-b border-nothing-border bg-nothing-dark/50 rounded-t-xl">
          <div 
            {...attributes} 
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 hover:bg-nothing-border rounded"
          >
            <GripHorizontal size={16} className="text-text-muted" />
          </div>
          <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => duplicateShot(projectId, shot.id)} className="p-1 hover:text-nothing-white text-text-muted rounded transition-colors">
              <Copy size={14} />
            </button>
            <button onClick={() => deleteShot(projectId, shot.id)} className="p-1 hover:text-nothing-accent text-text-muted rounded transition-colors">
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      )}

      <div className={`p-4 flex flex-col space-y-4 ${isClientMode ? 'mt-2' : ''}`}>
        <div className="flex space-x-2">
          <input
            type="text"
            value={shot.title}
            readOnly={isClientMode}
            onChange={(e) => updateShot(projectId, shot.id, { title: e.target.value })}
            className={`flex-1 bg-transparent border-b ${isClientMode ? 'border-transparent' : 'border-nothing-border focus:border-nothing-white'} outline-none text-nothing-white font-dot-matrix px-1 py-1 text-sm transition-colors`}
            placeholder="Shot Title"
          />
          <div className={`flex items-center space-x-1 border-b px-1 transition-colors ${isClientMode ? 'border-transparent' : 'border-nothing-border group-focus-within:border-nothing-white'}`}>
            <input
              type="number"
              value={shot.duration}
              readOnly={isClientMode}
              onChange={(e) => updateShot(projectId, shot.id, { duration: Number(e.target.value) })}
              className="w-12 bg-transparent outline-none text-right text-nothing-white font-mono text-sm"
              min="0.1"
              step="0.1"
            />
            <span className="text-xs text-text-muted font-mono">s</span>
          </div>
        </div>

        <div className="w-full h-32 border border-dashed border-nothing-border rounded-lg flex items-center justify-center bg-nothing-dark/30 overflow-hidden relative group/image">
          {shot.referenceUrl ? (
            shot.referenceUrl.startsWith('data:video') ? (
              <video src={shot.referenceUrl} autoPlay loop muted playsInline className="object-cover w-full h-full" />
            ) : (
              <img src={shot.referenceUrl} alt="Reference" className="object-cover w-full h-full" />
            )
          ) : (
            <div className="flex flex-col items-center text-text-muted">
              <ImageIcon size={20} className="mb-2 opacity-50" />
              <span className="text-xs font-mono opacity-50">No Reference</span>
            </div>
          )}
          {/* File Upload Overlay */}
          {!isClientMode && (
            <div 
              className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover/image:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="flex flex-col items-center text-nothing-white">
                <Upload size={24} className="mb-2" />
                <span className="text-xs font-mono font-bold tracking-wider">UPLOAD MEDIA</span>
              </div>
              <input 
                type="file"
                ref={fileInputRef}
                accept="image/*,video/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>
          )}
        </div>

        <textarea
          value={shot.notes}
          readOnly={isClientMode}
          onChange={(e) => updateShot(projectId, shot.id, { notes: e.target.value })}
          className={`w-full bg-nothing-dark/50 border ${isClientMode ? 'border-transparent bg-transparent resize-none' : 'border-nothing-border resize-y focus:border-nothing-white'} rounded p-2 text-sm text-nothing-white outline-none font-sans transition-colors`}
          rows={3}
          placeholder="Shot notes..."
        />

        <div className="flex space-x-2 pt-2 border-t border-nothing-border">
          <button
            disabled={isClientMode}
            onClick={() => updateShot(projectId, shot.id, { motionCamera: !shot.motionCamera })}
            className={cn(
              "flex-1 flex items-center justify-center space-x-2 py-1.5 rounded border transition-colors",
              shot.motionCamera ? "border-nothing-accent text-nothing-accent bg-nothing-accent/10" : "border-nothing-border text-text-muted",
              !isClientMode && !shot.motionCamera && "hover:text-nothing-white hover:border-nothing-white/50"
            )}
            title="Camera Motion"
          >
            <Camera size={14} />
          </button>
          <button
            disabled={isClientMode}
            onClick={() => updateShot(projectId, shot.id, { motionObject: !shot.motionObject })}
            className={cn(
              "flex-1 flex items-center justify-center space-x-2 py-1.5 rounded border transition-colors",
              shot.motionObject ? "border-nothing-accent text-nothing-accent bg-nothing-accent/10" : "border-nothing-border text-text-muted",
              !isClientMode && !shot.motionObject && "hover:text-nothing-white hover:border-nothing-white/50"
            )}
            title="Object Motion"
          >
            <Box size={14} />
          </button>
        </div>

        {/* Pro Artist Metadata */}
        <div className="flex flex-col space-y-2 pt-2 border-t border-nothing-border">
          <div className="flex space-x-2">
            <select
              disabled={isClientMode}
              value={shot.shotSize || ''}
              onChange={(e) => updateShot(projectId, shot.id, { shotSize: e.target.value })}
              className="flex-1 bg-transparent text-xs text-text-muted border border-nothing-border rounded outline-none p-1 focus:border-nothing-white"
            >
              <option value="">Shot Size...</option>
              <option value="Wide">Wide</option>
              <option value="Medium">Medium</option>
              <option value="Close-up">Close-up</option>
              <option value="Macro">Macro</option>
            </select>
            <select
              disabled={isClientMode}
              value={shot.lens || ''}
              onChange={(e) => updateShot(projectId, shot.id, { lens: e.target.value })}
              className="flex-1 bg-transparent text-xs text-text-muted border border-nothing-border rounded outline-none p-1 focus:border-nothing-white"
            >
              <option value="">Lens...</option>
              <option value="14mm">14mm</option>
              <option value="24mm">24mm</option>
              <option value="35mm">35mm</option>
              <option value="50mm">50mm</option>
              <option value="85mm">85mm</option>
            </select>
          </div>
          <select
            disabled={isClientMode}
            value={shot.cameraAngle || ''}
            onChange={(e) => updateShot(projectId, shot.id, { cameraAngle: e.target.value })}
            className="w-full bg-transparent text-xs text-text-muted border border-nothing-border rounded outline-none p-1 focus:border-nothing-white"
          >
            <option value="">Camera Angle...</option>
            <option value="Eye-level">Eye-level</option>
            <option value="High Angle">High Angle</option>
            <option value="Low Angle">Low Angle</option>
            <option value="Dutch Angle">Dutch Angle</option>
            <option value="Over-the-shoulder">Over-the-shoulder</option>
          </select>
        </div>
      </div>
    </div>
  );
};
