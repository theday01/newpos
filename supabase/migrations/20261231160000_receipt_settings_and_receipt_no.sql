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
