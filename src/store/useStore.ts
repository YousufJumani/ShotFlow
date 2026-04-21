import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { get, set, del } from 'idb-keyval';

// IndexedDB storage adapter for zustand
const idbStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return (await get(name)) || null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await set(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await del(name);
  },
};

export type Shot = {
  id: string;
  title: string;
  duration: number; // in seconds
  notes: string;
  referenceUrl?: string;
  motionCamera: boolean;
  motionObject: boolean;
  shotSize?: string;
  cameraAngle?: string;
  lens?: string;
};

export type ProjectVersion = {
  id: string;
  timestamp: number;
  data: Omit<Project, 'versions'>;
};

export type Project = {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  isArchived?: boolean;
  isStarred?: boolean;
  versions?: ProjectVersion[];
  shots: Shot[];
};

type StoreState = {
  projects: Project[];
  activeProjectId: string | null;
  
  // Actions
  createProject: (name: string) => void;
  deleteProject: (id: string) => void;
  setActiveProject: (id: string | null) => void;
  importProject: (project: Project) => void;
  duplicateProject: (id: string) => void;
  archiveProject: (id: string, archive: boolean) => void;
  toggleStarProject: (id: string) => void;
  saveVersion: (projectId: string) => void;
  restoreVersion: (projectId: string, versionId: string) => void;
  
  // Shot Actions
  addShot: (projectId: string, shot?: Partial<Shot>) => void;
  updateShot: (projectId: string, shotId: string, updates: Partial<Shot>) => void;
  deleteShot: (projectId: string, shotId: string) => void;
  reorderShots: (projectId: string, startIndex: number, endIndex: number) => void;
  duplicateShot: (projectId: string, shotId: string) => void;
};

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      projects: [],
      activeProjectId: null,

      createProject: (name) => set((state) => {
        const newProject: Project = {
          id: uuidv4(),
          name,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          shots: []
        };
        return {
          projects: [...state.projects, newProject],
          activeProjectId: newProject.id, // Auto-select new project
        };
      }),

      deleteProject: (id) => set((state) => ({
        projects: state.projects.filter(p => p.id !== id),
        activeProjectId: state.activeProjectId === id ? null : state.activeProjectId,
      })),

      setActiveProject: (id) => set({ activeProjectId: id }),

      importProject: (project) => set((state) => ({
        projects: [...state.projects, project],
        activeProjectId: project.id
      })),

      duplicateProject: (id) => set((state) => {
        const project = state.projects.find(p => p.id === id);
        if (!project) return state;
        const newProject: Project = {
          ...project,
          id: uuidv4(),
          name: `${project.name} (Copy)`,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          isStarred: false,
          isArchived: false,
          versions: [],
          shots: project.shots.map(s => ({ ...s, id: uuidv4() }))
        };
        return { projects: [...state.projects, newProject] };
      }),

      archiveProject: (id, archive) => set((state) => ({
        projects: state.projects.map(p => p.id === id ? { ...p, isArchived: archive, updatedAt: Date.now() } : p),
        activeProjectId: archive && state.activeProjectId === id ? null : state.activeProjectId
      })),

      toggleStarProject: (id) => set((state) => ({
        projects: state.projects.map(p => p.id === id ? { ...p, isStarred: !p.isStarred, updatedAt: Date.now() } : p)
      })),

      saveVersion: (projectId) => set((state) => ({
        projects: state.projects.map(p => {
          if (p.id !== projectId) return p;
          const { versions, ...projectData } = p;
          const newVersion: ProjectVersion = {
            id: uuidv4(),
            timestamp: Date.now(),
            data: projectData
          };
          const currentVersions = p.versions || [];
          const newVersions = [newVersion, ...currentVersions].slice(0, 5); // Keep last 5 versions
          return { ...p, versions: newVersions };
        })
      })),

      restoreVersion: (projectId, versionId) => set((state) => ({
        projects: state.projects.map(p => {
          if (p.id !== projectId) return p;
          const version = p.versions?.find(v => v.id === versionId);
          if (!version) return p;
          return {
            ...p,
            ...version.data,
            updatedAt: Date.now()
          };
        })
      })),

      addShot: (projectId, shotData) => set((state) => ({
        projects: state.projects.map(p => {
          if (p.id !== projectId) return p;
          const newShot: Shot = {
            id: uuidv4(),
            title: shotData?.title || `Shot ${p.shots.length + 1}`,
            duration: shotData?.duration ?? 5,
            notes: shotData?.notes || '',
            referenceUrl: shotData?.referenceUrl || '',
            motionCamera: shotData?.motionCamera ?? false,
            motionObject: shotData?.motionObject ?? false,
            shotSize: shotData?.shotSize || '',
            cameraAngle: shotData?.cameraAngle || '',
            lens: shotData?.lens || '',
          };
          return { ...p, shots: [...p.shots, newShot], updatedAt: Date.now() };
        })
      })),

      updateShot: (projectId, shotId, updates) => set((state) => ({
        projects: state.projects.map(p => {
          if (p.id !== projectId) return p;
          return {
            ...p,
            shots: p.shots.map(s => s.id === shotId ? { ...s, ...updates } : s),
            updatedAt: Date.now()
          };
        })
      })),

      deleteShot: (projectId, shotId) => set((state) => ({
        projects: state.projects.map(p => {
          if (p.id !== projectId) return p;
          return {
            ...p,
            shots: p.shots.filter(s => s.id !== shotId),
            updatedAt: Date.now()
          };
        })
      })),

      reorderShots: (projectId, startIndex, endIndex) => set((state) => ({
        projects: state.projects.map(p => {
          if (p.id !== projectId) return p;
          const newShots = Array.from(p.shots);
          const [removed] = newShots.splice(startIndex, 1);
          newShots.splice(endIndex, 0, removed);
          return { ...p, shots: newShots, updatedAt: Date.now() };
        })
      })),

      duplicateShot: (projectId, shotId) => set((state) => ({
        projects: state.projects.map(p => {
          if (p.id !== projectId) return p;
          const shotIndex = p.shots.findIndex(s => s.id === shotId);
          if (shotIndex === -1) return p;
          const shotToDuplicate = p.shots[shotIndex];
          const duplicatedShot = {
            ...shotToDuplicate,
            id: uuidv4(),
            title: `${shotToDuplicate.title} (Copy)`
          };
          const newShots = [...p.shots];
          newShots.splice(shotIndex + 1, 0, duplicatedShot);
          return { ...p, shots: newShots, updatedAt: Date.now() };
        })
      }))
    }),
    {
      name: 'shotflow-storage',
      storage: createJSONStorage(() => idbStorage),
    }
  )
);
