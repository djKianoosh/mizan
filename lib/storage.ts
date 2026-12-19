import {
  AmbiguityTier,
  DialogueEntry,
  Scenario,
  StudyRecord,
} from './types';

export const STUDIO_SCHEMA_VERSION = 2;
export const LEGACY_LOCAL_STORAGE_KEY = 'mizan.studio.v1';
export const FALLBACK_LOCAL_STORAGE_KEY = 'mizan.studio.v2';

const IDB_NAME = 'mizan-studio';
const IDB_STORE = 'studio';
const IDB_KEY = 'state';
const IDB_VERSION = 1;

export interface PersistedStudioState {
  schemaVersion: number;
  updatedAt: string;
  currentScenario: Scenario;
  currentDialogue: DialogueEntry[];
  completedStudies: StudyRecord[];
  currentTier: AmbiguityTier;
  draft?: string;
  welcomeDismissed?: boolean;
}

export interface StudioBackupEnvelope {
  app: 'mizan';
  schemaVersion: number;
  exportedAt: string;
  state: PersistedStudioState;
}

export interface StudioStorageAdapter {
  load(): Promise<PersistedStudioState | null>;
  save(state: PersistedStudioState): Promise<void>;
  clear(): Promise<void>;
}

function isValidTier(value: unknown): value is AmbiguityTier {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
  );
}

function isValidScenario(value: unknown): value is Scenario {
  if (!value || typeof value !== 'object') return false;
  const s = value as Record<string, unknown>;
  return (
    typeof s.id === 'string' &&
    s.id.length > 0 &&
    typeof s.title === 'string' &&
    s.title.length > 0 &&
    typeof s.narrative === 'string' &&
    s.narrative.length > 0 &&
    typeof s.scale === 'string' &&
    isValidTier(s.ambiguityTier)
  );
}

function normalizePersistedState(raw: unknown): PersistedStudioState | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;

  if (!isValidScenario(candidate.currentScenario)) {
    return null;
  }

  const currentDialogue = Array.isArray(candidate.currentDialogue)
    ? (candidate.currentDialogue as DialogueEntry[])
    : [];
  const completedStudies = Array.isArray(candidate.completedStudies)
    ? (candidate.completedStudies as StudyRecord[])
    : [];
  const currentTier: AmbiguityTier = isValidTier(candidate.currentTier)
    ? candidate.currentTier
    : 1;

  return {
    schemaVersion: STUDIO_SCHEMA_VERSION,
    updatedAt:
      typeof candidate.updatedAt === 'string'
        ? candidate.updatedAt
        : new Date().toISOString(),
    currentScenario: candidate.currentScenario,
    currentDialogue,
    completedStudies,
    currentTier,
    draft: typeof candidate.draft === 'string' ? candidate.draft : undefined,
    welcomeDismissed:
      typeof candidate.welcomeDismissed === 'boolean'
        ? candidate.welcomeDismissed
        : completedStudies.length > 0,
  };
}

export function serializeStudioBackup(state: PersistedStudioState): string {
  const envelope: StudioBackupEnvelope = {
    app: 'mizan',
    schemaVersion: STUDIO_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    state: {
      ...state,
      schemaVersion: STUDIO_SCHEMA_VERSION,
    },
  };
  return JSON.stringify(envelope, null, 2);
}

export function parseStudioBackup(
  raw: string
):
  | { ok: true; state: PersistedStudioState }
  | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      error: 'The selected file is not valid JSON.',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return {
      ok: false,
      error: 'Backup file structure could not be recognized.',
    };
  }

  const obj = parsed as Record<string, unknown>;

  // Support both wrapped backup envelopes (v2+) and bare legacy v1 state exports
  const payload =
    obj.app === 'mizan' && obj.state && typeof obj.state === 'object'
      ? obj.state
      : obj;

  if (obj.app !== undefined && obj.app !== 'mizan') {
    return {
      ok: false,
      error: 'This JSON file does not appear to be a Mizan backup.',
    };
  }

  const rawObj = payload as Record<string, unknown>;
  if (!isValidScenario(rawObj.currentScenario)) {
    return {
      ok: false,
      error: 'Backup is missing a valid active scenario.',
    };
  }
  if (!Array.isArray(rawObj.currentDialogue)) {
    return {
      ok: false,
      error: 'Backup is missing dialogue history.',
    };
  }
  if (!Array.isArray(rawObj.completedStudies)) {
    return {
      ok: false,
      error: 'Backup is missing completed study records.',
    };
  }
  if (!isValidTier(rawObj.currentTier)) {
    return {
      ok: false,
      error: 'Backup contains an invalid ambiguity tier.',
    };
  }

  const normalized = normalizePersistedState(payload);
  if (!normalized) {
    return {
      ok: false,
      error: 'Backup data could not be validated.',
    };
  }

  return { ok: true, state: normalized };
}

function openStudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(IDB_NAME, IDB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('IndexedDB open failed'));
  });
}

async function idbGet(): Promise<unknown> {
  const db = await openStudioDb();
  try {
    return await new Promise<unknown>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () =>
        reject(req.error ?? new Error('IndexedDB read failed'));
    });
  } finally {
    db.close();
  }
}

async function idbPut(value: PersistedStudioState): Promise<void> {
  const db = await openStudioDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const req = tx.objectStore(IDB_STORE).put(value, IDB_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () =>
        reject(req.error ?? new Error('IndexedDB write failed'));
    });
  } finally {
    db.close();
  }
}

async function idbDelete(): Promise<void> {
  const db = await openStudioDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const req = tx.objectStore(IDB_STORE).delete(IDB_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () =>
        reject(req.error ?? new Error('IndexedDB delete failed'));
    });
  } finally {
    db.close();
  }
}

function readLocalStorage(key: string): PersistedStudioState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    return normalizePersistedState(JSON.parse(raw));
  } catch {
    return null;
  }
}

function writeLocalStorage(key: string, state: PersistedStudioState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // Ignore quota or privacy-mode storage errors
  }
}

function removeLocalStorage(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export class LocalStudioStorage implements StudioStorageAdapter {
  async load(): Promise<PersistedStudioState | null> {
    if (typeof window === 'undefined') return null;

    // 1. Primary: IndexedDB
    try {
      const record = await idbGet();
      const normalized = normalizePersistedState(record);
      if (normalized) {
        return normalized;
      }
    } catch {
      // Fall through to localStorage fallback
    }

    // 2. Fallback: v2 localStorage mirror
    const v2Fallback = readLocalStorage(FALLBACK_LOCAL_STORAGE_KEY);
    if (v2Fallback) {
      return v2Fallback;
    }

    // 3. One-time migration from legacy localStorage['mizan.studio.v1']
    const legacy = readLocalStorage(LEGACY_LOCAL_STORAGE_KEY);
    if (legacy) {
      await this.save(legacy);
      return legacy;
    }

    return null;
  }

  async save(state: PersistedStudioState): Promise<void> {
    if (typeof window === 'undefined') return;
    const normalized: PersistedStudioState = {
      ...state,
      schemaVersion: STUDIO_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
    };

    try {
      await idbPut(normalized);
      return;
    } catch {
      writeLocalStorage(FALLBACK_LOCAL_STORAGE_KEY, normalized);
    }
  }

  async clear(): Promise<void> {
    if (typeof window === 'undefined') return;
    try {
      await idbDelete();
    } catch {
      // Ignore if IndexedDB is unavailable
    }
    removeLocalStorage(FALLBACK_LOCAL_STORAGE_KEY);
    removeLocalStorage(LEGACY_LOCAL_STORAGE_KEY);
  }
}
