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
