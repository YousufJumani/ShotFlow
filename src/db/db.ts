import Dexie, { type EntityTable } from 'dexie';
import type { Project, Shot, Version, Asset } from '../types';

// ─── ShotFlow Database ──────────────────────────────────────────────────────

const db = new Dexie('ShotFlowPro') as Dexie & {
  projects: EntityTable<Project, 'id'>;
  shots: EntityTable<Shot, 'id'>;
  versions: EntityTable<Version, 'id'>;
  assets: EntityTable<Asset, 'id'>;
};

db.version(1).stores({
  projects: 'id, title, client, updatedAt',
  shots: 'id, projectId, order, scene, status, priority',
  versions: 'id, projectId, timestamp',
  assets: 'id, projectId, type, name',
});

export { db };
