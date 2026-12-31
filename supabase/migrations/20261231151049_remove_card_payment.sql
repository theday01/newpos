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
