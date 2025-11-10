-- Add paid column to orders table with default value of false
ALTER TABLE orders ADD COLUMN paid BOOLEAN DEFAULT false;
