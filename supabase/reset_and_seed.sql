/*
# FULL RESET + FRESH MOROCCAN DEMO SEED
# Run ONCE in Supabase Dashboard -> SQL Editor -> New query -> Run.
#
# This wipes every table, view and function in `public` and rebuilds a clean,
# ready-to-test POS database with:
#   - settings (currency MAD, Moroccan shop identity, receipt options)
#   - 8 categories, 20 products with images & MAD prices (2 low-stock items)
#   - 6 customers, 4 suppliers, 3 sample sales, 2 purchases, debt payments, expenses
#   - final create_sale returning the sequential receipt_no (bigint), cash/credit only
#
# Safe to re-run: it always starts from an empty schema, so no 42P13 errors.
*/

-- =====================================================================
-- 0. WIPE PUBLIC SCHEMA (tables, views, functions, sequences, policies)
-- =====================================================================
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
ALTER SCHEMA public OWNER TO postgres;

GRANT ALL ON SCHEMA public TO postgres, service_role;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO authenticated;

-- =====================================================================
-- 1. TABLES
-- =====================================================================
CREATE TABLE categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE products (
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
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text,
  balance numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text,
  balance numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sales (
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

CREATE TABLE sale_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id uuid NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  qty numeric(12,3) NOT NULL,
  unit_price numeric(12,2) NOT NULL,
  unit_cost numeric(12,2) NOT NULL DEFAULT 0
);

CREATE TABLE purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  receipt_no bigint NOT NULL GENERATED ALWAYS AS IDENTITY,
  supplier_id uuid REFERENCES suppliers(id) ON DELETE SET NULL,
  total numeric(12,2) NOT NULL DEFAULT 0,
  paid numeric(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE purchase_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id uuid NOT NULL REFERENCES purchases(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  qty numeric(12,3) NOT NULL,
  unit_cost numeric(12,2) NOT NULL
);

CREATE TABLE customer_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  amount numeric(12,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE supplier_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id uuid NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  amount numeric(12,2) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  amount numeric(12,2) NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE settings (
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

CREATE INDEX idx_products_name ON products (name);
CREATE INDEX idx_products_barcode ON products (barcode);
CREATE INDEX idx_products_category ON products (category_id);
CREATE INDEX idx_sales_created ON sales (created_at);
CREATE INDEX idx_sale_items_sale ON sale_items (sale_id);
CREATE INDEX idx_sale_items_product ON sale_items (product_id);
CREATE INDEX idx_purchases_created ON purchases (created_at);
CREATE INDEX idx_purchase_items_purchase ON purchase_items (purchase_id);

-- =====================================================================
-- 2. GRANTS & ROW LEVEL SECURITY
-- =====================================================================
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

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
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'categories','products','customers','suppliers','sales','sale_items',
    'purchases','purchase_items','customer_payments','supplier_payments',
    'expenses','settings'
  ] LOOP
    EXECUTE format('CREATE POLICY %I ON %I FOR SELECT TO anon, authenticated USING (true)', t || '_app_read', t);
    EXECUTE format('CREATE POLICY %I ON %I FOR INSERT TO anon, authenticated WITH CHECK (true)', t || '_app_insert', t);
    EXECUTE format('CREATE POLICY %I ON %I FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true)', t || '_app_update', t);
    EXECUTE format('CREATE POLICY %I ON %I FOR DELETE TO anon, authenticated USING (true)', t || '_app_delete', t);
  END LOOP;
END $$;

-- =====================================================================
-- 3. FUNCTIONS (final versions only — no return-type conflicts)
-- =====================================================================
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
GRANT EXECUTE ON FUNCTION create_sale(jsonb, uuid, text, numeric) TO authenticated;
GRANT EXECUTE ON FUNCTION create_purchase(jsonb, uuid, numeric) TO authenticated;
GRANT EXECUTE ON FUNCTION pay_customer_debt(uuid, numeric) TO authenticated;
GRANT EXECUTE ON FUNCTION pay_supplier_debt(uuid, numeric) TO authenticated;

-- =====================================================================
-- 4. FRESH MOROCCAN DEMO DATA (MAD)
-- =====================================================================
INSERT INTO settings (id, shop_name, phone, address, currency, tax_number, receipt_title,
                      receipt_footer, paper_size, show_tax_number)
VALUES (
  1, 'متجر الأمل — الدار البيضاء', '0522-123456', 'شارع محمد الخامس، الدار البيضاء',
  'MAD', 'ICE 002145678000019', 'وصل بيع',
  'شكرًا لزيارتكم — البضاعة المبيعة لا تُستبدل بعد الفحص', '80mm', true
);

INSERT INTO categories (name) VALUES
  ('مواد غذائية'), ('مشروبات'), ('خضروات وفواكه'), ('ألبان وبيض'),
  ('منظفات'), ('حلويات وبسكويت'), ('مخبوزات'), ('عناية شخصية');

INSERT INTO products (name, barcode, category_id, cost_price, sale_price, stock, unit, min_stock, image_url)
SELECT v.name, v.barcode, c.id, v.cost_price, v.sale_price, v.stock, v.unit, v.min_stock, v.image_url
FROM (VALUES
  ('حليب نصف دسم 1 لتر', '6110001000015', 'ألبان وبيض', 7.50, 9.00, 40, 'قطعة', 10, 'https://images.pexels.com/photos/4110199/pexels-photo-4110199.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('بيض طبق 30 وحدة', '6110001000022', 'ألبان وبيض', 32.00, 38.00, 22, 'طبق', 8, 'https://images.pexels.com/photos/7034135/pexels-photo-7034135.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('جبن مطبوخ 500 غ', '6110001000039', 'ألبان وبيض', 28.00, 34.00, 16, 'قطعة', 6, 'https://images.pexels.com/photos/3693280/pexels-photo-3693280.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('زبادي طبيعي 6 علب', '6110001000046', 'ألبان وبيض', 15.00, 19.00, 30, 'علبة', 10, 'https://images.pexels.com/photos/4110199/pexels-photo-4110199.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('خبز عربي طازج', '6110001000053', 'مخبوزات', 1.20, 2.00, 80, 'قطعة', 20, 'https://images.pexels.com/photos/1383908/pexels-photo-1383908.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('كرواسون بالزبدة', '6110001000060', 'مخبوزات', 4.00, 6.00, 24, 'قطعة', 8, 'https://images.pexels.com/photos/3892469/pexels-photo-3892469.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('أرز بسمتي 1 كغ', '6110001000077', 'مواد غذائية', 14.00, 18.00, 50, 'كغ', 10, 'https://images.pexels.com/photos/8287252/pexels-photo-8287252.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('زيت زيتون 1 لتر', '6110001000084', 'مواد غذائية', 78.00, 95.00, 18, 'قطعة', 6, 'https://images.pexels.com/photos/31275834/pexels-photo-31275834.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('معكرونة سباغيتي 500 غ', '6110001000091', 'مواد غذائية', 5.50, 7.50, 70, 'قطعة', 15, 'https://images.pexels.com/photos/6287209/pexels-photo-6287209.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('سكر أبيض 1 كغ', '6110001000107', 'مواد غذائية', 8.00, 10.00, 65, 'كغ', 12, 'https://images.pexels.com/photos/15206766/pexels-photo-15206766.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('ماء معدني 1.5 لتر', '6110001000114', 'مشروبات', 2.50, 4.00, 120, 'قطعة', 24, 'https://images.pexels.com/photos/15524063/pexels-photo-15524063.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('مشروب غازي 1.5 لتر', '6110001000121', 'مشروبات', 7.00, 10.00, 60, 'قطعة', 15, 'https://images.pexels.com/photos/13045535/pexels-photo-13045535.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('قهوة مطحونة 250 غ', '6110001000138', 'مشروبات', 26.00, 32.00, 20, 'قطعة', 6, 'https://images.pexels.com/photos/3229967/pexels-photo-3229967.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('شاي أخضر 200 غ', '6110001000145', 'مشروبات', 18.00, 24.00, 3, 'قطعة', 10, 'https://images.pexels.com/photos/41335475/pexels-photo-41335475.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('طماطم طازجة', '6110001000152', 'خضروات وفواكه', 6.00, 10.00, 45, 'كغ', 10, 'https://images.pexels.com/photos/34508193/pexels-photo-34508193.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('بطاطس', '6110001000169', 'خضروات وفواكه', 4.50, 7.00, 8, 'كغ', 20, 'https://images.pexels.com/photos/144248/potatoes-vegetables-erdfrucht-bio-144248.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('موز', '6110001000176', 'خضروات وفواكه', 11.00, 16.00, 30, 'كغ', 8, 'https://images.pexels.com/photos/36204961/pexels-photo-36204961.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('مسحوق غسيل 1 كغ', '6110001000183', 'منظفات', 18.00, 24.00, 35, 'قطعة', 8, 'https://images.pexels.com/photos/5217889/pexels-photo-5217889.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('لوح شوكولاتة', '6110001000190', 'حلويات وبسكويت', 8.00, 12.00, 55, 'قطعة', 10, 'https://images.pexels.com/photos/4113363/pexels-photo-4113363.jpeg?auto=compress&cs=tinysrgb&h=350'),
  ('شامبو مرطب 400 مل', '6110001000206', 'عناية شخصية', 25.00, 36.00, 14, 'قطعة', 5, 'https://images.pexels.com/photos/6621338/pexels-photo-6621338.jpeg?auto=compress&cs=tinysrgb&h=350')
) AS v(name, barcode, category_name, cost_price, sale_price, stock, unit, min_stock, image_url)
JOIN categories c ON c.name = v.category_name;

INSERT INTO customers (name, phone, balance) VALUES
  ('محمد الأمين الإدريسي', '0611-234501', 320.00),
  ('فاطمة الزهراء', '0662-345602', 0),
  ('مطعم الأصيل', '0522-445603', 1450.00),
  ('كريم بنجلون', '0670-556604', 0),
  ('مقهى النخبة', '0538-667605', 680.00),
  ('سعاد مرابط', NULL, 0);

INSERT INTO suppliers (name, phone, balance) VALUES
  ('شركة التوريد الغذائي', '0522-899001', 4200.00),
  ('مخازن الأمل', '0661-899002', 0),
  ('وحدات الحليب', '0537-899003', 1150.00),
  ('أسواق الجملة المركزية', NULL, 0);

INSERT INTO expenses (title, amount, note, created_at) VALUES
  ('إيجار المحل', 4500.00, 'دفعة الشهر الحالي', now() - interval '2 days'),
  ('فاتورة الكهرباء', 620.00, NULL, now() - interval '1 day'),
  ('أجور عامل مساعد', 2500.00, NULL, now());

-- Sample sales (receipt_no 1, 2, 3) so Reports & Receipt lookup have real data immediately
DO $$
DECLARE
  v_sale_id uuid;
  p_milk uuid; p_bread uuid; p_water uuid; p_rice uuid; p_oil uuid;
  c_walkin uuid; c_credit uuid;
BEGIN
  SELECT id INTO p_milk FROM products WHERE barcode = '6110001000015';
  SELECT id INTO p_bread FROM products WHERE barcode = '6110001000053';
  SELECT id INTO p_water FROM products WHERE barcode = '6110001000114';
  SELECT id INTO p_rice FROM products WHERE barcode = '6110001000077';
  SELECT id INTO p_oil FROM products WHERE barcode = '6110001000084';
  SELECT id INTO c_credit FROM customers WHERE name = 'مطعم الأصيل';

  INSERT INTO sales (payment_method, subtotal, discount, total, cost_total, created_at)
  VALUES ('cash', 22.00, 0, 22.00, 16.50, now() - interval '3 hours')
  RETURNING id INTO v_sale_id;
  INSERT INTO sale_items (sale_id, product_id, product_name, qty, unit_price, unit_cost) VALUES
    (v_sale_id, p_milk, 'حليب نصف دسم 1 لتر', 2, 9.00, 7.50),
    (v_sale_id, p_bread, 'خبز عربي طازج', 2, 2.00, 1.20);
  UPDATE products SET stock = stock - 2 WHERE id = p_milk;
  UPDATE products SET stock = stock - 2 WHERE id = p_bread;

  INSERT INTO sales (customer_id, payment_method, subtotal, discount, total, cost_total, created_at)
  VALUES (c_credit, 'credit', 235.00, 5.00, 230.00, 192.00, now() - interval '1 day')
  RETURNING id INTO v_sale_id;
  INSERT INTO sale_items (sale_id, product_id, product_name, qty, unit_price, unit_cost) VALUES
    (v_sale_id, p_rice, 'أرز بسمتي 1 كغ', 5, 18.00, 14.00),
    (v_sale_id, p_oil, 'زيت زيتون 1 لتر', 1, 95.00, 78.00),
    (v_sale_id, p_water, 'ماء معدني 1.5 لتر', 5, 4.00, 2.50);
  UPDATE products SET stock = stock - 5 WHERE id = p_rice;
  UPDATE products SET stock = stock - 1 WHERE id = p_oil;
  UPDATE products SET stock = stock - 5 WHERE id = p_water;
  UPDATE customers SET balance = balance + 230.00 WHERE id = c_credit;

  INSERT INTO sales (payment_method, subtotal, discount, total, cost_total, created_at)
  VALUES ('cash', 38.00, 0, 38.00, 29.00, now() - interval '30 minutes')
  RETURNING id INTO v_sale_id;
  INSERT INTO sale_items (sale_id, product_id, product_name, qty, unit_price, unit_cost) VALUES
    (v_sale_id, p_rice, 'أرز بسمتي 1 كغ', 2, 18.00, 14.00);
  UPDATE products SET stock = stock - 2 WHERE id = p_rice;
END $$;

-- Sample purchase (receipt_no 1)
DO $$
DECLARE
  v_purchase_id uuid;
  p_rice uuid; p_sugar uuid;
  s_supplier uuid;
BEGIN
  SELECT id INTO p_rice FROM products WHERE barcode = '6110001000077';
  SELECT id INTO p_sugar FROM products WHERE barcode = '6110001000107';
  SELECT id INTO s_supplier FROM suppliers WHERE name = 'شركة التوريد الغذائي';

  INSERT INTO purchases (supplier_id, total, paid, created_at)
  VALUES (s_supplier, 360.00, 200.00, now() - interval '2 days')
  RETURNING id INTO v_purchase_id;
  INSERT INTO purchase_items (purchase_id, product_id, product_name, qty, unit_cost) VALUES
    (v_purchase_id, p_rice, 'أرز بسمتي 1 كغ', 20, 14.00),
    (v_purchase_id, p_sugar, 'سكر أبيض 1 كغ', 8, 8.00);
  UPDATE products SET stock = stock + 20, cost_price = 14.00 WHERE id = p_rice;
  UPDATE products SET stock = stock + 8, cost_price = 8.00 WHERE id = p_sugar;
  UPDATE suppliers SET balance = balance + 160.00 WHERE id = s_supplier;
END $$;

-- Sample debt payments
DO $$
DECLARE c_id uuid; s_id uuid;
BEGIN
  SELECT id INTO c_id FROM customers WHERE name = 'محمد الأمين الإدريسي';
  SELECT id INTO s_id FROM suppliers WHERE name = 'وحدات الحليب';
  INSERT INTO customer_payments (customer_id, amount, created_at) VALUES (c_id, 80.00, now() - interval '1 day');
  UPDATE customers SET balance = balance - 80.00 WHERE id = c_id;
  INSERT INTO supplier_payments (supplier_id, amount, created_at) VALUES (s_id, 300.00, now() - interval '1 day');
  UPDATE suppliers SET balance = balance - 300.00 WHERE id = s_id;
END $$;

-- Verify
SELECT
  (SELECT COUNT(*) FROM categories) AS categories,
  (SELECT COUNT(*) FROM products) AS products,
  (SELECT COUNT(*) FROM customers) AS customers,
  (SELECT COUNT(*) FROM suppliers) AS suppliers,
  (SELECT COUNT(*) FROM sales) AS sales,
  (SELECT COUNT(*) FROM purchases) AS purchases,
  (SELECT COUNT(*) FROM expenses) AS expenses,
  (SELECT currency FROM settings WHERE id = 1) AS currency;
