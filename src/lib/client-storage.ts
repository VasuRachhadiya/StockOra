import type { StockRecord, StockRecordInput } from "@/types/stock";

const DB_NAME = "stockora_db";
const DB_VERSION = 1;
const STORE_NAME = "stock_records";
const LS_FALLBACK_KEY = "stockora_records_v1";

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Failed to open IndexedDB"));
  });
}

function readLocalFallback(): StockRecord[] {
  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StockRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalFallback(records: StockRecord[]) {
  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors in fallback
  }
}

function sortInsertionOrder(records: StockRecord[]): StockRecord[] {
  return [...records].sort((a, b) => {
    const cmp = a.createdAt.localeCompare(b.createdAt);
    return cmp !== 0 ? cmp : a.id.localeCompare(b.id);
  });
}

export async function clientListRecords(): Promise<StockRecord[]> {
  try {
    const db = await openDb();
    return await new Promise<StockRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () =>
        resolve(sortInsertionOrder((req.result as StockRecord[]) ?? []));
      req.onerror = () => reject(req.error);
    });
  } catch {
    return sortInsertionOrder(readLocalFallback());
  }
}

export async function clientCreateRecord(
  input: StockRecordInput
): Promise<StockRecord> {
  const now = new Date().toISOString();
  const record: StockRecord = {
    id: generateId(),
    ...input,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = readLocalFallback();
    writeLocalFallback([...existing, record]);
  }

  return record;
}

export async function clientUpdateRecord(
  id: string,
  input: StockRecordInput
): Promise<StockRecord | null> {
  const now = new Date().toISOString();
  try {
    const db = await openDb();
    return await new Promise<StockRecord | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(id);
      getReq.onsuccess = () => {
        const existing = getReq.result as StockRecord | undefined;
        if (!existing) {
          resolve(null);
          return;
        }
        const updated: StockRecord = {
          ...existing,
          ...input,
          updatedAt: now,
        };
        store.put(updated);
        tx.oncomplete = () => resolve(updated);
      };
      getReq.onerror = () => reject(getReq.error);
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    const existing = readLocalFallback();
    const idx = existing.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    const updated: StockRecord = {
      ...existing[idx],
      ...input,
      updatedAt: now,
    };
    existing[idx] = updated;
    writeLocalFallback(existing);
    return updated;
  }
}

export async function clientDeleteRecord(id: string): Promise<boolean> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    const existing = readLocalFallback();
    const filtered = existing.filter((r) => r.id !== id);
    writeLocalFallback(filtered);
    return filtered.length < existing.length;
  }
}
