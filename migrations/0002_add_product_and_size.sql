-- Add Product Name and Size No. / Size Name columns without affecting existing records
ALTER TABLE stock_records ADD COLUMN product_name TEXT NOT NULL DEFAULT '';
ALTER TABLE stock_records ADD COLUMN size_name TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_stock_records_product ON stock_records (product_name);
CREATE INDEX IF NOT EXISTS idx_stock_records_size ON stock_records (size_name);
