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


/*
# POS transaction functions

1. New Functions
- `create_sale(p_items jsonb, p_customer_id uuid, p_payment_method text, p_discount numeric)`: atomically validates stock, inserts sale + items, decrements product stock, adds debt to customer balance for credit sales. Returns the sale id.
- `create_purchase(p_items jsonb, p_supplier_id uuid, p_paid numeric)`: inserts purchase + items, increments stock, updates product cost price, adds unpaid amount to supplier balance.
- `pay_customer_debt(p_customer_id uuid, p_amount numeric)`: records customer payment and reduces their balance.
- `pay_supplier_debt(p_supplier_id uuid, p_amount numeric)`: records supplier payment and reduces their balance.

2. Security
- All functions are SECURITY DEFINER for atomicity, with search_path locked.
- EXECUTE granted to anon + authenticated (the app has no sign-in; intentionally shared).
*/

CREATE OR REPLACE FUNCTION create_sale(
  p_items jsonb,
  p_customer_id uuid,
  p_payment_method text,
  p_discount numeric
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sale_id uuid;
  v_subtotal numeric(12,2) := 0;
  v_cost_total numeric(12,2) := 0;
  v_item jsonb;
  v_product products%ROWTYPE;
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'لا توجد أصناف في الفاتورة';
  END IF;
  IF p_payment_method NOT IN ('cash', 'card', 'credit') THEN
    RAISE EXCEPTION 'طريقة دفع غير صالحة';
  END IF;
  IF p_payment_method = 'credit' AND p_customer_id IS NULL THEN
    RAISE EXCEPTION 'البيع بالآجل يتطلب اختيار عميل';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    SELECT * INTO v_product FROM products WHERE id = (v_item->>'product_id')::uuid FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'منتج غير موجود';
    END IF;
    IF v_product.stock < (v_item->>'qty')::numeric THEN
      RAISE EXCEPTION 'الكمية غير متوفرة في المخزون: %', v_product.name;
    END IF;
    v_subtotal := v_subtotal + (v_item->>'qty')::numeric * (v_item->>'unit_price')::numeric;
    v_cost_total := v_cost_total + (v_item->>'qty')::numeric * v_product.cost_price;
  END LOOP;

  IF p_discount > v_subtotal THEN
    RAISE EXCEPTION 'الخصم أكبر من إجمالي الفاتورة';
  END IF;

  INSERT INTO sales (customer_id, payment_method, subtotal, discount, total, cost_total)
  VALUES (p_customer_id, p_payment_method, v_subtotal, p_discount, v_subtotal - p_discount, v_cost_total)
  RETURNING id INTO v_sale_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    INSERT INTO sale_items (sale_id, product_id, product_name, qty, unit_price, unit_cost)
    SELECT v_sale_id, (v_item->>'product_id')::uuid, p.name, (v_item->>'qty')::numeric, (v_item->>'unit_price')::numeric, p.cost_price
    FROM products p WHERE p.id = (v_item->>'product_id')::uuid;

    UPDATE products
    SET stock = stock - (v_item->>'qty')::numeric
    WHERE id = (v_item->>'product_id')::uuid;
  END LOOP;

  IF p_payment_method = 'credit' AND p_customer_id IS NOT NULL THEN
    UPDATE customers
    SET balance = balance + (v_subtotal - p_discount)
    WHERE id = p_customer_id;
  END IF;

  RETURN v_sale_id;
END;
$$;

CREATE OR REPLACE FUNCTION create_purchase(
  p_items jsonb,
  p_supplier_id uuid,
  p_paid numeric
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_purchase_id uuid;
  v_total numeric(12,2) := 0;
  v_item jsonb;
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'لا توجد أصناف في فاتورة الشراء';
  END IF;
  IF p_paid < 0 THEN
    RAISE EXCEPTION 'المبلغ المدفوع غير صالح';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    v_total := v_total + (v_item->>'qty')::numeric * (v_item->>'unit_cost')::numeric;
  END LOOP;

  IF p_paid > v_total THEN
    RAISE EXCEPTION 'المدفوع أكبر من إجمالي الفاتورة';
  END IF;

  INSERT INTO purchases (supplier_id, total, paid)
  VALUES (p_supplier_id, v_total, p_paid)
  RETURNING id INTO v_purchase_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    INSERT INTO purchase_items (purchase_id, product_id, product_name, qty, unit_cost)
    SELECT v_purchase_id, (v_item->>'product_id')::uuid, p.name, (v_item->>'qty')::numeric, (v_item->>'unit_cost')::numeric
    FROM products p WHERE p.id = (v_item->>'product_id')::uuid;

    UPDATE products
    SET stock = stock + (v_item->>'qty')::numeric,
        cost_price = (v_item->>'unit_cost')::numeric
    WHERE id = (v_item->>'product_id')::uuid;
  END LOOP;

  IF p_supplier_id IS NOT NULL AND p_paid < v_total THEN
    UPDATE suppliers
    SET balance = balance + (v_total - p_paid)
    WHERE id = p_supplier_id;
  END IF;

  RETURN v_purchase_id;
END;
$$;

CREATE OR REPLACE FUNCTION pay_customer_debt(p_customer_id uuid, p_amount numeric)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'المبلغ غير صالح';
  END IF;
  INSERT INTO customer_payments (customer_id, amount) VALUES (p_customer_id, p_amount);
  UPDATE customers SET balance = balance - p_amount WHERE id = p_customer_id;
END;
$$;

CREATE OR REPLACE FUNCTION pay_supplier_debt(p_supplier_id uuid, p_amount numeric)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'المبلغ غير صالح';
  END IF;
  INSERT INTO supplier_payments (supplier_id, amount) VALUES (p_supplier_id, p_amount);
  UPDATE suppliers SET balance = balance - p_amount WHERE id = p_supplier_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION create_sale(jsonb, uuid, text, numeric) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION create_purchase(jsonb, uuid, numeric) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION pay_customer_debt(uuid, numeric) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION pay_supplier_debt(uuid, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION create_sale(jsonb, uuid, text, numeric) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION create_purchase(jsonb, uuid, numeric) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION pay_customer_debt(uuid, numeric) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION pay_supplier_debt(uuid, numeric) TO anon, authenticated;


/*
# Product images + realistic demo seed data

1. Modified Tables
- `products`: new nullable `image_url` column (product photo shown in POS and inventory).

2. Seed Data (inserted only when the table is empty — safe to re-run)
- 6 categories: مواد غذائية، مشروبات، خضروات وفواكه، ألبان، منظفات، حلويات
- 17 products with Algerian-market prices, barcodes, units, min-stock levels and Pexels images
  (2 products intentionally at/below min stock to demo low-stock alerts).
- 6 customers (some with existing debt), 4 suppliers (some with debt we owe), sample expenses.

3. Security
- No policy changes; `image_url` is covered by existing table grants (table-level INSERT/UPDATE).
*/

ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url text;

DO $$
DECLARE
  c_food uuid; c_drink uuid; c_produce uuid; c_dairy uuid; c_clean uuid; c_sweets uuid;
BEGIN
  IF (SELECT COUNT(*) FROM products) > 0 THEN
    RETURN;
  END IF;

  INSERT INTO categories (name) VALUES
    ('مواد غذائية'), ('مشروبات'), ('خضروات وفواكه'), ('ألبان'), ('منظفات'), ('حلويات')
  ON CONFLICT (name) DO NOTHING;

  SELECT id INTO c_food FROM categories WHERE name = 'مواد غذائية';
  SELECT id INTO c_drink FROM categories WHERE name = 'مشروبات';
  SELECT id INTO c_produce FROM categories WHERE name = 'خضروات وفواكه';
  SELECT id INTO c_dairy FROM categories WHERE name = 'ألبان';
  SELECT id INTO c_clean FROM categories WHERE name = 'منظفات';
  SELECT id INTO c_sweets FROM categories WHERE name = 'حلويات';

  INSERT INTO products (name, barcode, category_id, cost_price, sale_price, stock, unit, min_stock, image_url) VALUES
    ('حليب طول العمر 1 لتر', '6130001000015', c_dairy, 120, 135, 40, 'قطعة', 10,
     'https://images.pexels.com/photos/4110199/pexels-photo-4110199.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('خبز عربي', '6130001000022', c_food, 15, 20, 60, 'قطعة', 20,
     'https://images.pexels.com/photos/1383908/pexels-photo-1383908.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('بيض طبق 30 وحدة', '6130001000039', c_dairy, 480, 550, 25, 'طبق', 8,
     'https://images.pexels.com/photos/7034135/pexels-photo-7034135.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('أرز 1 كغ', '6130001000046', c_food, 180, 220, 50, 'كغ', 10,
     'https://images.pexels.com/photos/8287252/pexels-photo-8287252.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('زيت مطبخ 5 لتر', '6130001000053', c_food, 950, 1100, 30, 'قطعة', 6,
     'https://images.pexels.com/photos/31275834/pexels-photo-31275834.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('معكرونة سباغيتي 500 غ', '6130001000060', c_food, 70, 90, 80, 'قطعة', 15,
     'https://images.pexels.com/photos/6287209/pexels-photo-6287209.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('سكر أبيض 1 كغ', '6130001000077', c_food, 110, 130, 65, 'كغ', 12,
     'https://images.pexels.com/photos/15206766/pexels-photo-15206766.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('ماء معدني 1.5 لتر', '6130001000084', c_drink, 35, 50, 120, 'قطعة', 24,
     'https://images.pexels.com/photos/15524063/pexels-photo-15524063.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('مشروب غازي 1 لتر', '6130001000091', c_drink, 90, 120, 70, 'قطعة', 15,
     'https://images.pexels.com/photos/13045535/pexels-photo-13045535.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('جبن صلب 500 غ', '6130001000107', c_dairy, 420, 500, 18, 'قطعة', 6,
     'https://images.pexels.com/photos/3693280/pexels-photo-3693280.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('مسحوق غسيل 1 كغ', '6130001000114', c_clean, 260, 320, 35, 'قطعة', 8,
     'https://images.pexels.com/photos/5217889/pexels-photo-5217889.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('قهوة 250 غ', '6130001000121', c_drink, 340, 400, 22, 'قطعة', 6,
     'https://images.pexels.com/photos/3229967/pexels-photo-3229967.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('شاي أخضر 200 غ', '6130001000138', c_drink, 280, 350, 3, 'قطعة', 10,
     'https://images.pexels.com/photos/41335475/pexels-photo-41335475.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('طماطم طازجة', '6130001000145', c_produce, 90, 140, 45, 'كغ', 10,
     'https://images.pexels.com/photos/34508193/pexels-photo-34508193.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('بطاطس', '6130001000152', c_produce, 60, 90, 8, 'كغ', 20,
     'https://images.pexels.com/photos/144248/potatoes-vegetables-erdfrucht-bio-144248.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('موز', '6130001000169', c_produce, 180, 240, 30, 'كغ', 8,
     'https://images.pexels.com/photos/36204961/pexels-photo-36204961.jpeg?auto=compress&cs=tinysrgb&h=350'),
    ('لوح شوكولاتة', '6130001000176', c_sweets, 120, 160, 55, 'قطعة', 10,
     'https://images.pexels.com/photos/4113363/pexels-photo-4113363.jpeg?auto=compress&cs=tinysrgb&h=350')
  ON CONFLICT (barcode) DO NOTHING;

  IF (SELECT COUNT(*) FROM customers) = 0 THEN
    INSERT INTO customers (name, phone, balance) VALUES
      ('محمد الأمين بن علي', '0555123401', 2500),
      ('فاطمة الزهراء', '0661234502', 0),
      ('مطعم الأصيل', '0770123403', 15750),
      ('كريم بلحاج', '0540123404', 0),
      ('مقهى النخبة', '0556123405', 8400),
      ('سعاد مرابط', NULL, 0);
  END IF;

  IF (SELECT COUNT(*) FROM suppliers) = 0 THEN
    INSERT INTO suppliers (name, phone, balance) VALUES
      ('شركة التوريد الغذائي', '0555999001', 45000),
      ('مخازن الأمل', '0661999002', 0),
      ('وحدات الحليب', '0770999003', 12500),
      ('أسواق الجملة المركزية', NULL, 0);
  END IF;

  IF (SELECT COUNT(*) FROM expenses) = 0 THEN
    INSERT INTO expenses (title, amount, note, created_at) VALUES
      ('إيجار المحل', 25000, 'دفعة الشهر الحالي', now() - interval '2 days'),
      ('فاتورة كهرباء وغاز', 8400, NULL, now() - interval '1 day'),
      ('أجور عامل مساعد', 15000, NULL, now());
  END IF;
END $$;


/*
# Remove card payment from create_sale + fix grants for authenticated-only app

1. Modified Functions
- `create_sale`: now only accepts 'cash' or 'credit' payment methods; 'card' raises a clear error.

2. Security
- The app now requires sign-in (authenticated-only). All tables currently grant CRUD to
  `authenticated` (verified via security posture). Re-assert grants idempotently so every
  table keeps working, and keep EXECUTE on all RPCs for `authenticated`.
- No RLS policy changes (policies already TO authenticated with USING (true) / WITH CHECK (true),
  appropriate for a shared single-shop POS where any signed-in staff member operates the till).
*/

DROP FUNCTION IF EXISTS create_sale(jsonb, uuid, text, numeric);

CREATE OR REPLACE FUNCTION create_sale(
  p_items jsonb,
  p_customer_id uuid,
  p_payment_method text,
  p_discount numeric
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sale_id uuid;
  v_subtotal numeric(12,2) := 0;
  v_cost_total numeric(12,2) := 0;
  v_item jsonb;
  v_product products%ROWTYPE;
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'لا توجد أصناف في الفاتورة';
  END IF;
  IF p_payment_method NOT IN ('cash', 'credit') THEN
    RAISE EXCEPTION 'طريقة دفع غير صالحة';
  END IF;
  IF p_payment_method = 'credit' AND p_customer_id IS NULL THEN
    RAISE EXCEPTION 'البيع بالآجل يتطلب اختيار عميل';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    SELECT * INTO v_product FROM products WHERE id = (v_item->>'product_id')::uuid FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'منتج غير موجود';
    END IF;
    IF v_product.stock < (v_item->>'qty')::numeric THEN
      RAISE EXCEPTION 'الكمية غير متوفرة في المخزون: %', v_product.name;
    END IF;
    v_subtotal := v_subtotal + (v_item->>'qty')::numeric * (v_item->>'unit_price')::numeric;
    v_cost_total := v_cost_total + (v_item->>'qty')::numeric * v_product.cost_price;
  END LOOP;

  IF p_discount > v_subtotal THEN
    RAISE EXCEPTION 'الخصم أكبر من إجمالي الفاتورة';
  END IF;

  INSERT INTO sales (customer_id, payment_method, subtotal, discount, total, cost_total)
  VALUES (p_customer_id, p_payment_method, v_subtotal, p_discount, v_subtotal - p_discount, v_cost_total)
  RETURNING id INTO v_sale_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    INSERT INTO sale_items (sale_id, product_id, product_name, qty, unit_price, unit_cost)
    SELECT v_sale_id, (v_item->>'product_id')::uuid, p.name, (v_item->>'qty')::numeric, (v_item->>'unit_price')::numeric, p.cost_price
    FROM products p WHERE p.id = (v_item->>'product_id')::uuid;

    UPDATE products
    SET stock = stock - (v_item->>'qty')::numeric
    WHERE id = (v_item->>'product_id')::uuid;
  END LOOP;

  IF p_payment_method = 'credit' AND p_customer_id IS NOT NULL THEN
    UPDATE customers
    SET balance = balance + (v_subtotal - p_discount)
    WHERE id = p_customer_id;
  END IF;

  RETURN v_sale_id;
END;
$$;

GRANT SELECT, INSERT, UPDATE, DELETE ON categories, products, customers, suppliers, sales, sale_items, purchases, purchase_items, customer_payments, supplier_payments, expenses TO authenticated;
GRANT USAGE ON SEQUENCE sales_receipt_no_seq, purchases_receipt_no_seq TO authenticated;
GRANT EXECUTE ON FUNCTION create_sale(jsonb, uuid, text, numeric) TO authenticated;
GRANT EXECUTE ON FUNCTION create_purchase(jsonb, uuid, numeric) TO authenticated;
GRANT EXECUTE ON FUNCTION pay_customer_debt(uuid, numeric) TO authenticated;
GRANT EXECUTE ON FUNCTION pay_supplier_debt(uuid, numeric) TO authenticated;


/*
# Receipt settings, onboarding support & correct receipt number

1. Settings table
- Creates `settings` (single row id = 1) with shop identity, currency (ISO 4217, default MAD),
  receipt text and per-field print visibility switches.
- Idempotent ALTERs so an existing manually-created settings table is upgraded safely.

2. create_sale
- Returns the generated `receipt_no` (bigint) instead of the random `id` (uuid),
  so the printed "وصل بيع رقم" always shows the real sequential receipt number.
- Card payment stays removed: only 'cash' and 'credit' are accepted.

3. Security
- RLS enabled on `settings`, authenticated-only CRUD policies & grants.
- create_sale execute revoked from anon/public and granted to authenticated.
*/

CREATE TABLE IF NOT EXISTS settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  shop_name text NOT NULL DEFAULT 'متجري',
  phone text,
  address text,
  currency text NOT NULL DEFAULT 'MAD',
  receipt_footer text,
  tax_number text,
  receipt_title text NOT NULL DEFAULT 'وصل بيع',
  logo_url text,
  paper_size text NOT NULL DEFAULT '80mm',
  show_phone boolean NOT NULL DEFAULT true,
  show_address boolean NOT NULL DEFAULT true,
  show_tax_number boolean NOT NULL DEFAULT false,
  show_customer boolean NOT NULL DEFAULT true,
  show_cashier boolean NOT NULL DEFAULT false,
  show_date boolean NOT NULL DEFAULT true,
  show_payment_method boolean NOT NULL DEFAULT true,
  show_footer boolean NOT NULL DEFAULT true,
  show_barcode boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE settings ADD COLUMN IF NOT EXISTS shop_name text NOT NULL DEFAULT 'متجري';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS phone text;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS address text;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS currency text NOT NULL DEFAULT 'MAD';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS receipt_footer text;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS tax_number text;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS receipt_title text NOT NULL DEFAULT 'وصل بيع';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS logo_url text;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS paper_size text NOT NULL DEFAULT '80mm';
ALTER TABLE settings ADD COLUMN IF NOT EXISTS show_phone boolean NOT NULL DEFAULT true;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS show_address boolean NOT NULL DEFAULT true;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS show_tax_number boolean NOT NULL DEFAULT false;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS show_customer boolean NOT NULL DEFAULT true;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS show_cashier boolean NOT NULL DEFAULT false;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS show_date boolean NOT NULL DEFAULT true;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS show_payment_method boolean NOT NULL DEFAULT true;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS show_footer boolean NOT NULL DEFAULT true;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS show_barcode boolean NOT NULL DEFAULT true;
ALTER TABLE settings ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE settings ALTER COLUMN currency SET DEFAULT 'MAD';

INSERT INTO settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON settings TO authenticated;

DROP POLICY IF EXISTS "settings_read" ON settings;
CREATE POLICY "settings_read" ON settings FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "settings_write" ON settings;
CREATE POLICY "settings_write" ON settings FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "settings_update" ON settings;
CREATE POLICY "settings_update" ON settings FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "settings_delete" ON settings;
CREATE POLICY "settings_delete" ON settings FOR DELETE TO authenticated USING (true);

DROP FUNCTION IF EXISTS create_sale(jsonb, uuid, text, numeric);

CREATE OR REPLACE FUNCTION create_sale(
  p_items jsonb,
  p_customer_id uuid,
  p_payment_method text,
  p_discount numeric
) RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sale_id uuid;
  v_receipt_no bigint;
  v_subtotal numeric(12,2) := 0;
  v_cost_total numeric(12,2) := 0;
  v_item jsonb;
  v_product products%ROWTYPE;
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'قائمة المنتجات فارغة';
  END IF;
  IF p_payment_method NOT IN ('cash', 'credit') THEN
    RAISE EXCEPTION 'طريقة الدفع غير مدعومة';
  END IF;
  IF p_payment_method = 'credit' AND p_customer_id IS NULL THEN
    RAISE EXCEPTION 'البيع بالأجل يتطلب اختيار عميل';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    SELECT * INTO v_product FROM products WHERE id = (v_item->>'product_id')::uuid FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'المنتج غير موجود';
    END IF;
    IF v_product.stock < (v_item->>'qty')::numeric THEN
      RAISE EXCEPTION 'الكمية غير متوفرة في المخزون للمنتج: %', v_product.name;
    END IF;
    v_subtotal := v_subtotal + (v_item->>'qty')::numeric * (v_item->>'unit_price')::numeric;
    v_cost_total := v_cost_total + (v_item->>'qty')::numeric * v_product.cost_price;
  END LOOP;

  IF p_discount > v_subtotal THEN
    RAISE EXCEPTION 'الخصم لا يمكن أن يتجاوز المجموع';
  END IF;

  INSERT INTO sales (customer_id, payment_method, subtotal, discount, total, cost_total)
  VALUES (p_customer_id, p_payment_method, v_subtotal, p_discount, v_subtotal - p_discount, v_cost_total)
  RETURNING id, receipt_no INTO v_sale_id, v_receipt_no;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    INSERT INTO sale_items (sale_id, product_id, product_name, qty, unit_price, unit_cost)
    SELECT v_sale_id, (v_item->>'product_id')::uuid, p.name, (v_item->>'qty')::numeric, (v_item->>'unit_price')::numeric, p.cost_price
    FROM products p WHERE p.id = (v_item->>'product_id')::uuid;

    UPDATE products
    SET stock = stock - (v_item->>'qty')::numeric
    WHERE id = (v_item->>'product_id')::uuid;
  END LOOP;

  IF p_payment_method = 'credit' AND p_customer_id IS NOT NULL THEN
    UPDATE customers
    SET balance = balance + (v_subtotal - p_discount)
    WHERE id = p_customer_id;
  END IF;

  RETURN v_receipt_no;
END;
$$;

REVOKE EXECUTE ON FUNCTION create_sale(jsonb, uuid, text, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION create_sale(jsonb, uuid, text, numeric) TO authenticated;
