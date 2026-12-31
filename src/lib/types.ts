export interface Category {
  id: string;
  name: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  barcode: string | null;
  category_id: string | null;
  cost_price: number;
  sale_price: number;
  stock: number;
  unit: string;
  min_stock: number;
  is_active: boolean;
  image_url: string | null;
  created_at: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  balance: number;
  created_at: string;
}

export interface Supplier {
  id: string;
  name: string;
  phone: string | null;
  balance: number;
  created_at: string;
}

export interface Sale {
  id: string;
  receipt_no: number;
  customer_id: string | null;
  payment_method: 'cash' | 'credit';
  subtotal: number;
  discount: number;
  total: number;
  cost_total: number;
  created_at: string;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  product_id: string | null;
  product_name: string;
  qty: number;
  unit_price: number;
  unit_cost: number;
}

export interface Purchase {
  id: string;
  receipt_no: number;
  supplier_id: string | null;
  total: number;
  paid: number;
  created_at: string;
}

export interface PurchaseItem {
  id: string;
  purchase_id: string;
  product_id: string | null;
  product_name: string;
  qty: number;
  unit_cost: number;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  note: string | null;
  created_at: string;
}

export interface CartItem {
  product_id: string;
  name: string;
  qty: number;
  unit_price: number;
  unit: string;
  stock: number;
}

export interface PurchaseCartItem {
  product_id: string;
  name: string;
  qty: number;
  unit_cost: number;
  unit: string;
}
