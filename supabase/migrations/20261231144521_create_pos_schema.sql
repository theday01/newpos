/*
# POS Platform Schema (single-tenant, no auth)

1. New Tables
- `categories`: product categories (name)
- `products`: inventory items (name, barcode, cost_price, sale_price, stock, unit, min_stock, category_id, is_active)
- `customers`: customers with debt balance (name, phone, balance)
- `suppliers`: suppliers with debt balance (name, phone, balance)
- `sales`: sales receipts (receipt_no, customer_id, payment_method, subtotal, discount, total, cost_total)
- `sale_items`: line items per sale (sale_id, product_id, product_name, qty, unit_price, unit_cost)
- `purchases`: supplier purchase receipts (supplier_id, total, paid)
- `purchase_items`: line items per purchase (purchase_id, product_id, qty, unit_cost)
- `customer_payments` / `supplier_payments`: debt repayments
- `expenses`: operating expenses (title, amount, note)

2. Security
- Enable RLS on all tables.
- Grant CRUD to `anon` + `authenticated` (single-tenant shop app, no sign-in; data intentionally shared).
*/

CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  barcode text UNIQUE,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  cost_price numeric(12,2) NOT NULL DEFAULT 0,
  sale_price numeric(12,2) NOT NULL DEFAULT 0,
  stock numeric(12,3) NOT NULL DEFAULT 0,
  unit text NOT NULL DEFAULT 'قطعة',
  min_stock numeric(12,3) NOT NULL DEFAULT 5,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text,
  balance numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text,
  balance numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_no bigint NOT NULL GENERATED ALWAYS AS IDENTITY,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  payment_method text NOT NULL DEFAULT 'cash',
  subtotal numeric(12,2) NOT NULL DEFAULT 0,
  discount numeric(12,2) NOT NULL DEFAULT 0,
  total numeric(12,2) NOT NULL DEFAULT 0,
  cost_total numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sale_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id uuid NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  qty numeric(12,3) NOT NULL,
  unit_price numeric(12,2) NOT NULL,
  unit_cost numeric(12,2) NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_no bigint NOT NULL GENERATED ALWAYS AS IDENTITY,
  supplier_id uuid REFERENCES suppliers(id) ON DELETE SET NULL,
  total numeric(12,2) NOT NULL DEFAULT 0,
  paid numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS purchase_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id uuid NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  qty numeric(12,3) NOT NULL,
  unit_cost numeric(12,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS customer_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  amount numeric(12,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS supplier_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id uuid NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  amount numeric(12,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  amount numeric(12,2) NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_name ON products (name);
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products (barcode);
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category_id);
CREATE INDEX IF NOT EXISTS idx_sales_created ON sales (created_at);
CREATE INDEX IF NOT EXISTS idx_sale_items_sale ON sale_items (sale_id);
CREATE INDEX IF NOT EXISTS idx_sale_items_product ON sale_items (product_id);
CREATE INDEX IF NOT EXISTS idx_purchases_created ON purchases (created_at);
CREATE INDEX IF NOT EXISTS idx_purchase_items_purchase ON purchase_items (purchase_id);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON categories, products, customers, suppliers, sales, sale_items, purchases, purchase_items, customer_payments, supplier_payments, expenses TO anon, authenticated;
GRANT USAGE ON SEQUENCE sales_receipt_no_seq, purchases_receipt_no_seq TO anon, authenticated;

DROP POLICY IF EXISTS "public_read_categories" ON categories;
CREATE POLICY "public_read_categories" ON categories FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_categories" ON categories;
CREATE POLICY "public_write_categories" ON categories FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_categories" ON categories;
CREATE POLICY "public_update_categories" ON categories FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_categories" ON categories;
CREATE POLICY "public_delete_categories" ON categories FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_products" ON products;
CREATE POLICY "public_read_products" ON products FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_products" ON products;
CREATE POLICY "public_write_products" ON products FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_products" ON products;
CREATE POLICY "public_update_products" ON products FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_products" ON products;
CREATE POLICY "public_delete_products" ON products FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_customers" ON customers;
CREATE POLICY "public_read_customers" ON customers FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_customers" ON customers;
CREATE POLICY "public_write_customers" ON customers FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_customers" ON customers;
CREATE POLICY "public_update_customers" ON customers FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_customers" ON customers;
CREATE POLICY "public_delete_customers" ON customers FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_suppliers" ON suppliers;
CREATE POLICY "public_read_suppliers" ON suppliers FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_suppliers" ON suppliers;
CREATE POLICY "public_write_suppliers" ON suppliers FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_suppliers" ON suppliers;
CREATE POLICY "public_update_suppliers" ON suppliers FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_suppliers" ON suppliers;
CREATE POLICY "public_delete_suppliers" ON suppliers FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_sales" ON sales;
CREATE POLICY "public_read_sales" ON sales FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_sales" ON sales;
CREATE POLICY "public_write_sales" ON sales FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_sales" ON sales;
CREATE POLICY "public_delete_sales" ON sales FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_sale_items" ON sale_items;
CREATE POLICY "public_read_sale_items" ON sale_items FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_purchases" ON purchases;
CREATE POLICY "public_read_purchases" ON purchases FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_purchases" ON purchases;
CREATE POLICY "public_write_purchases" ON purchases FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_purchases" ON purchases;
CREATE POLICY "public_delete_purchases" ON purchases FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_purchase_items" ON purchase_items;
CREATE POLICY "public_read_purchase_items" ON purchase_items FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_read_customer_payments" ON customer_payments;
CREATE POLICY "public_read_customer_payments" ON customer_payments FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_customer_payments" ON customer_payments;
CREATE POLICY "public_write_customer_payments" ON customer_payments FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_read_supplier_payments" ON supplier_payments;
CREATE POLICY "public_read_supplier_payments" ON supplier_payments FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_supplier_payments" ON supplier_payments;
CREATE POLICY "public_write_supplier_payments" ON supplier_payments FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_read_expenses" ON expenses;
CREATE POLICY "public_read_expenses" ON expenses FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public_write_expenses" ON expenses;
CREATE POLICY "public_write_expenses" ON expenses FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_update_expenses" ON expenses;
CREATE POLICY "public_update_expenses" ON expenses FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public_delete_expenses" ON expenses;
CREATE POLICY "public_delete_expenses" ON expenses FOR DELETE TO anon, authenticated USING (true);
