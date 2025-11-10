-- Add price column to stock table
ALTER TABLE stock ADD COLUMN price INTEGER NOT NULL DEFAULT 0;

-- Add comment to explain the column
COMMENT ON COLUMN stock.price IS 'Price in Hungarian Forint (Ft) for each puff in this stock batch';
