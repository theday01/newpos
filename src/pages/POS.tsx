import { useEffect, useMemo, useState } from 'react';
import { Search, Trash2, Plus, Minus, Check, Printer } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Product, Customer, CartItem } from '@/lib/types';
import { useSettings } from '@/lib/settings';
import { money } from '@/lib/utils';
import { Card, Button, Input, Select, Field, EmptyState, ErrorBanner } from '@/components/ui';
import { ReceiptView, ReceiptPrintPortal, type ReceiptData } from '@/components/Receipt';
import { currencySymbol } from '@/lib/currencies';

export default function POS() {
  const { settings } = useSettings();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'credit'>('cash');
  const [customerId, setCustomerId] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [newCustomerOpen, setNewCustomerOpen] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerPhone, setNewCustomerPhone] = useState('');

  const load = async () => {
    const [p, c] = await Promise.all([
      supabase.from('products').select('*').eq('is_active', true).order('name'),
      supabase.from('customers').select('*').order('name'),
    ]);
    if (p.data) setProducts(p.data);
    if (c.data) setCustomers(c.data);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products.slice(0, 24);
    return products
      .filter((p) => p.name.toLowerCase().includes(q) || (p.barcode ?? '').includes(q))
      .slice(0, 24);
  }, [products, search]);

  const addToCart = (p: Product) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product_id === p.id);
      if (existing) {
        if (existing.qty + 1 > p.stock) return prev;
        return prev.map((c) => (c.product_id === p.id ? { ...c, qty: c.qty + 1 } : c));
      }
      if (p.stock < 1) return prev;
      return [
        ...prev,
        { product_id: p.id, name: p.name, qty: 1, unit_price: p.sale_price, unit: p.unit, stock: p.stock },
      ];
    });
  };

  const changeQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.product_id === productId ? { ...c, qty: Math.min(c.qty + delta, c.stock) } : c
        )
        .filter((c) => c.qty > 0)
    );
  };

  const removeItem = (productId: string) => {
    setCart((prev) => prev.filter((c) => c.product_id !== productId));
  };

  const subtotal = cart.reduce((s, c) => s + c.qty * c.unit_price, 0);
  const discountNum = Math.min(Math.max(parseFloat(discount) || 0, 0), subtotal);
  const total = subtotal - discountNum;

  const handleSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && filtered.length === 1) {
      addToCart(filtered[0]);
      setSearch('');
    }
  };

  const checkout = async () => {
    if (cart.length === 0) return;
    setError('');
    if (paymentMethod === 'credit' && !customerId) {
      setError('البيع بالأجل يتطلب اختيار عميل');
      return;
    }
    setSaving(true);
    const items = cart.map((c) => ({ product_id: c.product_id, qty: c.qty, unit_price: c.unit_price }));
    const { data, error: err } = await supabase.rpc('create_sale', {
      p_items: items,
      p_customer_id: paymentMethod === 'credit' && customerId ? customerId : null,
      p_payment_method: paymentMethod,
      p_discount: discountNum,
    });
    setSaving(false);
    if (err) {
      setError(err.message);
      return;
    }
    // The RPC returns the sequential receipt_no (bigint). Fallback for older DB
    // versions that returned the sale UUID: look up receipt_no by sale id.
    let receiptNo = 0;
    if (typeof data === 'number' || (typeof data === 'string' && /^\d+$/.test(data))) {
      receiptNo = Number(data);
    } else if (data) {
      const { data: sale } = await supabase
        .from('sales')
        .select('receipt_no')
        .eq('id', String(data))
        .maybeSingle();
      receiptNo = Number(sale?.receipt_no ?? 0);
    }
    if (!Number.isFinite(receiptNo) || receiptNo <= 0) {
      const { data: latest } = await supabase
        .from('sales')
        .select('receipt_no')
        .order('receipt_no', { ascending: false })
        .limit(1)
        .maybeSingle();
      receiptNo = Number(latest?.receipt_no ?? 1);
    }

    const customerName = customers.find((c) => c.id === customerId)?.name ?? 'عميل نقدي';
    setReceipt({
      no: receiptNo,
      date: new Date().toLocaleString('ar-MA'),
      items: cart,
      subtotal,
      discount: discountNum,
      total,
      method: paymentMethod === 'cash' ? 'نقدًا' : 'أجل',
      customerName,
      cashier: settings.shop_name,
    });
    setCart([]);
    setDiscount('');
    setCustomerId('');
    setPaymentMethod('cash');
    load();
  };

  const addQuickCustomer = async () => {
    if (!newCustomerName.trim()) return;
    const { data, error: err } = await supabase
      .from('customers')
      .insert({ name: newCustomerName.trim(), phone: newCustomerPhone.trim() || null })
      .select()
      .single();
    if (err) return;
    setCustomers((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name, 'ar')));
    setCustomerId(data.id);
    setNewCustomerOpen(false);
    setNewCustomerName('');
    setNewCustomerPhone('');
  };

  return (
    <div className="grid lg:grid-cols-[1fr_400px] gap-4">
      {/* Products side */}
      <div>
        <div className="relative mb-4">
          <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearchKey}
            placeholder="ابحث بالاسم أو امسح الباركود ثم اضغط Enter…"
            className="pr-10 py-3 text-base"
            autoFocus
          />
        </div>
        {filtered.length === 0 ? (
          <EmptyState text="لا توجد منتجات مطابقة. أضف منتجاتك من صفحة المنتجات." />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                disabled={p.stock < 1}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden text-right hover:border-slate-900 hover:shadow transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {p.image_url ? (
                  <img src={p.image_url} alt={p.name} className="w-full h-24 object-cover" loading="lazy" />
                ) : (
                  <div className="w-full h-24 bg-slate-100 flex items-center justify-center text-slate-300">
                    <Search size={24} />
                  </div>
                )}
                <div className="p-2.5">
                  <p className="font-medium text-sm text-slate-900 line-clamp-1">{p.name}</p>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="font-bold text-emerald-700 text-sm">
                      {money(p.sale_price)} {currencySymbol(settings.currency)}
                    </span>
                    <span className={`text-xs ${p.stock <= p.min_stock ? 'text-rose-600 font-medium' : 'text-slate-400'}`}>
                      {p.stock} {p.unit}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Cart side */}
      <Card className="p-4 flex flex-col h-fit lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)]">
        <h2 className="font-bold text-slate-900 mb-3">الفاتورة الحالية</h2>
        {cart.length === 0 ? (
          <EmptyState text="اختر منتجًا لإضافته" />
        ) : (
          <div className="flex-1 overflow-y-auto -mx-1 px-1 space-y-2 min-h-0">
            {cart.map((c) => (
              <div key={c.product_id} className="flex items-center gap-2 bg-slate-50 rounded-lg p-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{c.name}</p>
                  <p className="text-xs text-slate-500">
                    {money(c.unit_price)} × {c.qty} = {money(c.qty * c.unit_price)} {currencySymbol(settings.currency)}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => changeQty(c.product_id, 1)} className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100">
                    <Plus size={14} />
                  </button>
                  <button onClick={() => changeQty(c.product_id, -1)} className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100">
                    <Minus size={14} />
                  </button>
                </div>
                <button onClick={() => removeItem(c.product_id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="border-t border-slate-200 mt-3 pt-3 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">المجموع</span>
            <span className="font-medium">{money(subtotal)} {currencySymbol(settings.currency)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500 shrink-0">خصم</span>
            <Input
              type="number"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              placeholder="0"
              className="h-8 py-1 text-sm"
            />
          </div>
          <div className="flex items-center justify-between text-base font-bold">
            <span>الإجمالي</span>
            <span className="text-emerald-700">{money(total)} {currencySymbol(settings.currency)}</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'cash', label: 'نقدًا' },
                { id: 'credit', label: 'أجل' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                onClick={() => setPaymentMethod(m.id)}
                className={`py-2 rounded-lg text-sm font-medium border transition-colors ${
                  paymentMethod === m.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {paymentMethod === 'credit' && (
            <div className="flex gap-1.5">
              <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="flex-1">
                <option value="">اختر عميلًا…</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.balance > 0 ? `(عليه ${money(c.balance)})` : ''}
                  </option>
                ))}
              </Select>
              <Button variant="secondary" onClick={() => setNewCustomerOpen(true)} className="px-3">
                <Plus size={16} />
              </Button>
            </div>
          )}

          {error && <ErrorBanner message={error} />}

          <Button onClick={checkout} disabled={cart.length === 0 || saving} variant="success" className="w-full justify-center py-3 text-base">
            <Check size={18} />
            {saving ? 'جارٍ الحفظ…' : 'إتمام البيع'}
          </Button>
        </div>
      </Card>

      {/* Print-only receipt (isolated from the app UI) */}
      <ReceiptPrintPortal receipt={receipt} settings={settings} />

      {/* Receipt preview modal */}
      {receipt && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 overflow-y-auto">
          <div className="min-h-full flex flex-col items-center py-6 px-4">
            <div className="w-full max-w-[360px] flex gap-2 mb-3">
              <Button onClick={() => window.print()} variant="primary" className="flex-1 justify-center">
                <Printer size={16} /> طباعة الوصل
              </Button>
              <Button onClick={() => setReceipt(null)} variant="secondary">
                إغلاق
              </Button>
            </div>
            <p className="text-[11px] text-slate-300 mb-3">تُطبع الورقة فقط دون الأزرار أو القائمة العلوية</p>
            <ReceiptView receipt={receipt} settings={settings} />
          </div>
        </div>
      )}

      {/* Quick add customer */}
      {newCustomerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50" onClick={() => setNewCustomerOpen(false)}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-5" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-bold text-slate-900 mb-3">عميل جديد</h2>
            <div className="space-y-3">
              <Field label="الاسم">
                <Input value={newCustomerName} onChange={(e) => setNewCustomerName(e.target.value)} placeholder="اسم العميل" />
              </Field>
              <Field label="الهاتف (اختياري)">
                <Input value={newCustomerPhone} onChange={(e) => setNewCustomerPhone(e.target.value)} placeholder="05…" />
              </Field>
              <Button onClick={addQuickCustomer} className="w-full justify-center">
                إضافة
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
