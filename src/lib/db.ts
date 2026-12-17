import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { StockRecord, StockRecordInput } from "@/types/stock";

interface DbRow {
  id: string;
  company_name: string;
  product_name: string;
  size_name: string;
  kilograms: number;
  quantity: number;
  person_name: string;
  record_date: string;
  created_at: string;
  updated_at: string;
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = unknown>(): Promise<{ results: T[] }>;
  first<T = unknown>(): Promise<T | null>;
  run(): Promise<{ meta?: { changes?: number } }>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

function mapRow(row: DbRow): StockRecord {
  return {
    id: row.id,
    companyName: row.company_name,
    productName: row.product_name ?? "",
    sizeName: row.size_name ?? "",
    kilograms: Number(row.kilograms),
    quantity: Number(row.quantity),
    personName: row.person_name,
    recordDate: row.record_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

let sqliteInstance: import("node:sqlite").DatabaseSync | null = null;

async function getSqliteDb() {
  if (sqliteInstance) return sqliteInstance;

  const { DatabaseSync } = await import("node:sqlite");
  const dataDir = path.join(process.cwd(), ".data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, "stockora.db");
  const db = new DatabaseSync(dbPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS stock_records (
      id TEXT PRIMARY KEY,
      company_name TEXT NOT NULL,
      product_name TEXT NOT NULL DEFAULT '',
      size_name TEXT NOT NULL DEFAULT '',
      kilograms REAL NOT NULL,
      quantity INTEGER NOT NULL,
      person_name TEXT NOT NULL,
      record_date TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Idempotent migration for existing databases created before product_name & size_name
  const columns = db
    .prepare("PRAGMA table_info(stock_records)")
    .all() as Array<{ name: string }>;
  const colNames = new Set(columns.map((c) => c.name));

  if (!colNames.has("product_name")) {
    db.exec(
      "ALTER TABLE stock_records ADD COLUMN product_name TEXT NOT NULL DEFAULT '';"
    );
  }
  if (!colNames.has("size_name")) {
    db.exec(
      "ALTER TABLE stock_records ADD COLUMN size_name TEXT NOT NULL DEFAULT '';"
    );
  }

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_stock_records_created_at ON stock_records (created_at);
    CREATE INDEX IF NOT EXISTS idx_stock_records_company ON stock_records (company_name);
    CREATE INDEX IF NOT EXISTS idx_stock_records_product ON stock_records (product_name);
    CREATE INDEX IF NOT EXISTS idx_stock_records_size ON stock_records (size_name);
    CREATE INDEX IF NOT EXISTS idx_stock_records_date ON stock_records (record_date);
  `);

  sqliteInstance = db;
  return db;
}

function getD1Binding(): D1Database | null {
  const g = globalThis as unknown as {
    DB?: D1Database;
    process?: { env?: Record<string, unknown> };
  };
  if (g.DB && typeof g.DB.prepare === "function") {
    return g.DB;
  }
  return null;
}

export async function listStockRecords(): Promise<StockRecord[]> {
  const d1 = getD1Binding();
  if (d1) {
    const res = await d1
      .prepare(
        `SELECT id, company_name, product_name, size_name, kilograms, quantity, person_name, record_date, created_at, updated_at
         FROM stock_records
         ORDER BY created_at ASC, id ASC`
      )
      .all<DbRow>();
    return (res.results ?? []).map(mapRow);
  }

  const db = await getSqliteDb();
  const rows = db
    .prepare(
      `SELECT id, company_name, product_name, size_name, kilograms, quantity, person_name, record_date, created_at, updated_at
       FROM stock_records
       ORDER BY created_at ASC, id ASC`
    )
    .all() as unknown as DbRow[];
  return rows.map(mapRow);
}

export async function getStockRecordById(
  id: string
): Promise<StockRecord | null> {
  const d1 = getD1Binding();
  if (d1) {
    const row = await d1
      .prepare(
        `SELECT id, company_name, product_name, size_name, kilograms, quantity, person_name, record_date, created_at, updated_at
         FROM stock_records
         WHERE id = ?`
      )
      .bind(id)
      .first<DbRow>();
    return row ? mapRow(row) : null;
  }

  const db = await getSqliteDb();
  const row = db
    .prepare(
      `SELECT id, company_name, product_name, size_name, kilograms, quantity, person_name, record_date, created_at, updated_at
       FROM stock_records
       WHERE id = ?`
    )
    .get(id) as DbRow | undefined;
  return row ? mapRow(row) : null;
}

export async function createStockRecord(
  input: StockRecordInput
): Promise<StockRecord> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const d1 = getD1Binding();
  if (d1) {
    await d1
      .prepare(
        `INSERT INTO stock_records (id, company_name, product_name, size_name, kilograms, quantity, person_name, record_date, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        input.companyName,
        input.productName,
        input.sizeName,
        input.kilograms,
        input.quantity,
        input.personName,
        input.recordDate,
        now,
        now
      )
      .run();
  } else {
    const db = await getSqliteDb();
    db.prepare(
      `INSERT INTO stock_records (id, company_name, product_name, size_name, kilograms, quantity, person_name, record_date, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      input.companyName,
      input.productName,
      input.sizeName,
      input.kilograms,
      input.quantity,
      input.personName,
      input.recordDate,
      now,
      now
    );
  }

  return {
    id,
    ...input,
    createdAt: now,
    updatedAt: now,
  };
}

export async function updateStockRecord(
  id: string,
  input: StockRecordInput
): Promise<StockRecord | null> {
  const existing = await getStockRecordById(id);
  if (!existing) return null;

  const now = new Date().toISOString();

  const d1 = getD1Binding();
  if (d1) {
    await d1
      .prepare(
        `UPDATE stock_records
         SET company_name = ?, product_name = ?, size_name = ?, kilograms = ?, quantity = ?, person_name = ?, record_date = ?, updated_at = ?
         WHERE id = ?`
      )
      .bind(
        input.companyName,
        input.productName,
        input.sizeName,
        input.kilograms,
        input.quantity,
        input.personName,
        input.recordDate,
        now,
        id
      )
      .run();
  } else {
    const db = await getSqliteDb();
    db.prepare(
      `UPDATE stock_records
       SET company_name = ?, product_name = ?, size_name = ?, kilograms = ?, quantity = ?, person_name = ?, record_date = ?, updated_at = ?
       WHERE id = ?`
    ).run(
      input.companyName,
      input.productName,
      input.sizeName,
      input.kilograms,
      input.quantity,
      input.personName,
      input.recordDate,
      now,
      id
    );
  }

  return {
    ...existing,
    ...input,
    updatedAt: now,
  };
}

export async function deleteStockRecord(id: string): Promise<boolean> {
  const d1 = getD1Binding();
  if (d1) {
    const res = await d1
      .prepare(`DELETE FROM stock_records WHERE id = ?`)
      .bind(id)
      .run();
    return (res.meta?.changes ?? 0) > 0;
  }

  const db = await getSqliteDb();
  const res = db.prepare(`DELETE FROM stock_records WHERE id = ?`).run(id);
  return Number(res.changes) > 0;
}
