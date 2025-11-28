import { join } from 'path';
import fs from 'fs';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';

type TaskRecord = {
  id: number;
  type: string;
  params: any;
  result: any;
  execution_time?: number | null;
  created_at: string;
};

type Schema = {
  tasks: TaskRecord[];
};

const dataDir = join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const file = join(dataDir, 'db.json');
const adapter = new JSONFile<Schema>(file);
const db = new Low<Schema>(adapter, { tasks: [] });

async function init() {
  await db.read();
  db.data = db.data ?? { tasks: [] };
}

// initialize synchronously at import time (best-effort)
void init();

let nextId = Date.now();

export async function insertTask(type: string, params: any, result: any, executionTime?: number) {
  await db.read();
  const id = ++nextId;
  const rec: TaskRecord = {
    id,
    type,
    params,
    result,
    execution_time: executionTime ?? null,
    created_at: new Date().toISOString(),
  };
  db.data!.tasks.unshift(rec);
  await db.write();
  return id;
}

export async function getTasksByType(type: string, limit = 50) {
  await db.read();
  return db.data!.tasks.filter((t) => t.type === type).slice(0, limit);
}

export async function getRecentTasks(limit = 50) {
  await db.read();
  return db.data!.tasks.slice(0, limit);
}

export async function getTaskById(id: number) {
  await db.read();
  return db.data!.tasks.find((t) => t.id === id) ?? null;
}

export default db;
