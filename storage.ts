import type { HistoryEntry, HouseMoodId, MetadataMemory, NoteColors } from '../types/note';
import { MAX_HISTORY_ENTRIES } from './constants';

const DB_NAME = 'pensieve-note-studio-db';
const DB_VERSION = 1;
const STORE_KV = 'kv';
const STORE_HISTORY = 'history';

export const LS_KEYS = {
  apiKey: 'pensieve_api_key',
  modelId: 'pensieve_model_id',
  customModelId: 'pensieve_custom_model_id',
  houseMood: 'pensieve_house_mood',
  metadataMemory: 'pensieve_metadata_memory',
  noteColors: 'pensieve_note_colors',
  paletteId: 'pensieve_palette_id',
  bodySizePt: 'pensieve_body_size_pt',
  pageMarginMm: 'pensieve_page_margin_mm',
  snakeBest: 'pensieve_basilisk_best',
  snakeWallMode: 'pensieve_basilisk_wall',
  snakeSpeedMode: 'pensieve_basilisk_speed',
  promptMode: 'pensieve_prompt_mode',
  customPrompt: 'pensieve_custom_prompt',
  additionalPromptInstructions: 'pensieve_additional_prompt_instructions',
  visualElements: 'pensieve_visual_elements',
  wordleStats: 'pensieve_medical_wordle_stats',
};

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_KV)) {
          db.createObjectStore(STORE_KV);
        }
        if (!db.objectStoreNames.contains(STORE_HISTORY)) {
          const hist = db.createObjectStore(STORE_HISTORY, { keyPath: 'id' });
          hist.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet<T>(key: string): Promise<T | undefined> {
  const db = await openDb();
  if (!db) return undefined;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readonly');
      const req = tx.objectStore(STORE_KV).get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
}

async function idbSet<T>(key: string, value: T): Promise<void> {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KV, 'readwrite');
      tx.objectStore(STORE_KV).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function readLocalString(key: string, fallback = ''): string {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeLocalString(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // ignore storage quota errors
  }
}

export function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeLocalJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export async function saveDualSetting<T>(key: string, value: T): Promise<void> {
  if (typeof value === 'string') {
    writeLocalString(key, value);
  } else {
    writeLocalJson(key, value);
  }
  await idbSet(key, value);
}

export async function loadDualString(key: string, fallback = ''): Promise<string> {
  const localVal = readLocalString(key, '');
  if (localVal) return localVal;
  const dbVal = await idbGet<string>(key);
  if (typeof dbVal === 'string' && dbVal.length > 0) {
    writeLocalString(key, dbVal);
    return dbVal;
  }
  return fallback;
}

export async function loadDualJson<T>(key: string, fallback: T): Promise<T> {
  const fromLocal = readLocalJson<T | null>(key, null);
  if (fromLocal !== null) return fromLocal;
  const fromDb = await idbGet<T>(key);
  if (fromDb !== undefined) {
    writeLocalJson(key, fromDb);
    return fromDb;
  }
  return fallback;
}

export function getInitialMetadataMemory(): MetadataMemory {
  return readLocalJson<MetadataMemory>(LS_KEYS.metadataMemory, {
    subjects: [],
    teachers: [],
    group: '',
    recordedBy: '',
    arrangedBy: '',
  });
}

export async function persistMetadataMemory(memory: MetadataMemory): Promise<void> {
  await saveDualSetting(LS_KEYS.metadataMemory, memory);
}

export function getInitialHouseMood(): HouseMoodId {
  const val = readLocalString(LS_KEYS.houseMood, 'gryffindor') as HouseMoodId;
  if (val === 'gryffindor' || val === 'slytherin' || val === 'ravenclaw' || val === 'hufflepuff') {
    return val;
  }
  return 'gryffindor';
}

export async function persistHouseMood(mood: HouseMoodId): Promise<void> {
  await saveDualSetting(LS_KEYS.houseMood, mood);
}

export async function persistNoteColors(paletteId: string, colors: NoteColors): Promise<void> {
  await Promise.all([
    saveDualSetting(LS_KEYS.paletteId, paletteId),
    saveDualSetting(LS_KEYS.noteColors, colors),
  ]);
}

export async function loadHistoryEntries(): Promise<HistoryEntry[]> {
  const db = await openDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_HISTORY, 'readonly');
      const req = tx.objectStore(STORE_HISTORY).getAll();
      req.onsuccess = () => {
        const rows = (req.result as HistoryEntry[]) || [];
        rows.sort((a, b) => b.createdAt - a.createdAt);
        resolve(rows.slice(0, MAX_HISTORY_ENTRIES));
      };
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
}

export async function saveHistoryEntry(entry: HistoryEntry): Promise<HistoryEntry[]> {
  const db = await openDb();
  if (!db) return [entry];
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_HISTORY, 'readwrite');
      tx.objectStore(STORE_HISTORY).put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });

  const all = await loadHistoryEntries();
  if (all.length > MAX_HISTORY_ENTRIES) {
    const toDrop = all.slice(MAX_HISTORY_ENTRIES);
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_HISTORY, 'readwrite');
        const store = tx.objectStore(STORE_HISTORY);
        for (const item of toDrop) {
          store.delete(item.id);
        }
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
  return all.slice(0, MAX_HISTORY_ENTRIES);
}

export async function deleteHistoryEntry(id: string): Promise<HistoryEntry[]> {
  const db = await openDb();
  if (!db) return [];
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_HISTORY, 'readwrite');
      tx.objectStore(STORE_HISTORY).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
  return loadHistoryEntries();
}
