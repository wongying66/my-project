import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '..', 'data');

interface Database {
  languages: any[];
  users: any[];
  courses: any[];
  units: any[];
  exercises: any[];
  user_progress: any[];
  topics: any[];
  checkins: any[];
  badges: any[];
  user_badges: any[];
}

let db: Database;

function getDbPath(): string {
  return path.join(DATA_DIR, 'database.json');
}

export function loadDb(): Database {
  if (db) return db;

  const dbPath = getDbPath();
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(dbPath)) {
    const data = fs.readFileSync(dbPath, 'utf-8');
    db = JSON.parse(data);
  } else {
    db = {
      languages: [],
      users: [],
      courses: [],
      units: [],
      exercises: [],
      user_progress: [],
      topics: [],
      checkins: [],
      badges: [],
      user_badges: [],
    };
    saveDb();
  }
  return db;
}

export function saveDb(): void {
  const dbPath = getDbPath();
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');
}

export function getCollection<K extends keyof Database>(name: K): Database[K] {
  loadDb();
  return db[name];
}

export function getNextId(collection: keyof Database): number {
  loadDb();
  const items = db[collection];
  if (items.length === 0) return 1;
  return Math.max(...items.map((item: any) => item.id)) + 1;
}