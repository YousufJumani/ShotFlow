import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { ShotCard } from './ShotCard';
import { useStore, type Shot } from '../../store/useStore';

export const ShotBoard = () => {
  const { projects, activeProjectId, addShot, updateShot, deleteShot, reorderShots, duplicateShot } = useStore();
  const activeProject = projects.find(p => p.id === activeProjectId);
  const [activeShot, setActiveShot] = useState<Shot | null>(null);
  
  const isClientMode = new URLSearchParams(window.location.search).get('mode') === 'client';

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  if (!activeProject) return null;

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const shot = activeProject.shots.find(s => s.id === active.id);
    if (shot) setActiveShot(shot);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveShot(null);

    if (over && active.id !== over.id) {
      const oldIndex = activeProject.shots.findIndex(s => s.id === active.id);
      const newIndex = activeProject.shots.findIndex(s => s.id === over.id);
      reorderShots(activeProject.id, oldIndex, newIndex);
    }
  };

  const dropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: '0.4' } } }),
  };

  return (
    <div id="shot-board-container" className="flex-1 w-full overflow-x-auto overflow-y-hidden bg-transparent p-6 flex items-start space-x-6">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={isClientMode ? undefined : handleDragStart}
        onDragEnd={isClientMode ? undefined : handleDragEnd}
      >
        <SortableContext
          items={activeProject.shots.map(s => s.id)}
          strategy={horizontalListSortingStrategy}
        >
          {activeProject.shots.map((shot) => (
            <ShotCard
              key={shot.id}
              shot={shot}
              projectId={activeProject.id}
              updateShot={updateShot}
              deleteShot={deleteShot}
              duplicateShot={duplicateShot}
              isClientMode={isClientMode}
            />
          ))}
        </SortableContext>

        <DragOverlay dropAnimation={dropAnimation}>
          {activeShot ? (
            <ShotCard
              shot={activeShot}
              projectId={activeProject.id}
              updateShot={() => {}}
              deleteShot={() => {}}
              duplicateShot={() => {}}
              isClientMode={isClientMode}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {!isClientMode && (
        <button
          onClick={() => addShot(activeProject.id)}
          className="w-72 h-[420px] flex-shrink-0 border-2 border-dashed border-nothing-border rounded-xl flex flex-col items-center justify-center text-text-muted hover:text-nothing-white hover:border-nothing-white/50 hover:bg-nothing-white/5 transition-all duration-300 group"
        >
          <div className="p-4 rounded-full bg-nothing-dark group-hover:bg-nothing-white/10 mb-4 transition-colors">
            <Plus size={32} />
          </div>
          <span className="font-dot-matrix uppercase tracking-widest text-sm">Add Shot</span>
        </button>
      )}
    </div>
  );
};
