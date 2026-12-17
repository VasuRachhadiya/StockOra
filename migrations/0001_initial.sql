-- Initial StockOra schema
CREATE TABLE IF NOT EXISTS stock_records (
  id TEXT PRIMARY KEY,
  company_name TEXT NOT NULL,
  kilograms REAL NOT NULL,
  quantity INTEGER NOT NULL,
  person_name TEXT NOT NULL,
  record_date TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_stock_records_created_at ON stock_records (created_at);
CREATE INDEX IF NOT EXISTS idx_stock_records_company ON stock_records (company_name);
CREATE INDEX IF NOT EXISTS idx_stock_records_date ON stock_records (record_date);
