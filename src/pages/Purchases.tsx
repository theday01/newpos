import { useEffect, useMemo, useState } from 'react';
import { Plus, Minus, Trash2, Search } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Product, Supplier, Purchase, PurchaseCartItem } from '@/lib/types';
import { money, dateTime } from '@/lib/utils';
import { PageHeader, Card, Button, Input, Select, Modal, Field, EmptyState, ErrorBanner, StatCard } from '@/components/ui';

export default function Purchases() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [supplierId, setSupplierId] = useState('');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<PurchaseCartItem[]>([]);
  const [paid, setPaid] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const load = async () => {
    const [p, pr, s] = await Promise.all([
      supabase.from('purchases').select('*').order('created_at', { ascending: false }).limit(50),
      supabase.from('products').select('*').eq('is_active', true).order('name'),
      supabase.from('suppliers').select('*').order('name'),
    ]);
    if (p.data) setPurchases(p.data);
    if (pr.data) setProducts(pr.data);
    if (s.data) setSuppliers(s.data);
  };

  useEffect(() => {
    load();
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products.slice(0, 20);
    return products.filter((p) => p.name.toLowerCase().includes(q) || (p.barcode ?? '').includes(q)).slice(0, 20);
  }, [products, search]);

  const total = cart.reduce((s, c) => s + c.qty * c.unit_cost, 0);
  const paidNum = Math.min(Math.max(parseFloat(paid) || 0, 0), total);

  const addToCart = (p: Product) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product_id === p.id);
      if (existing) return prev.map((c) => (c.product_id === p.id ? { ...c, qty: c.qty + 1 } : c));
      return [...prev, { product_id: p.id, name: p.name, qty: 1, unit_cost: p.cost_price, unit: p.unit }];
    });
  };

  const changeQty = (productId: string, delta: number) => {
    setCart((prev) => prev.map((c) => (c.product_id === productId ? { ...c, qty: Math.max(c.qty + delta, 0) } : c)).filter((c) => c.qty > 0));
  };

  const setCost = (productId: string, cost: string) => {
    setCart((prev) => prev.map((c) => (c.product_id === productId ? { ...c, unit_cost: parseFloat(cost) || 0 } : c)));
  };

  const savePurchase = async () => {
    if (cart.length === 0) return;
    setError('');
    setSaving(true);
    const items = cart.map((c) => ({ product_id: c.product_id, qty: c.qty, unit_cost: c.unit_cost }));
    const { error: err } = await supabase.rpc('create_purchase', {
      p_items: items,
      p_supplier_id: supplierId || null,
      p_paid: paidNum,
    });
    setSaving(false);
    if (err) {
      setError(err.message);
      return;
    }
    setCart([]);
    setPaid('');
    setSupplierId('');
    setModalOpen(false);
    load();
  };

  const totalPurchases = purchases.reduce((s, p) => s + p.total, 0);
  const unpaid = purchases.reduce((s, p) => s + (p.total - p.paid), 0);

  return (
    <div>
      <PageHeader
        title="المشتريات"
        subtitle="توريد المخزون من الموردين"
        actions={
          <Button onClick={() => { setModalOpen(true); setError(''); }}>
            <Plus size={16} /> فاتورة شراء
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 mb-4">
        <StatCard label="إجمالي المشتريات (آخر 50 فاتورة)" value={money(totalPurchases)} />
        <StatCard label="غير مدفوع للموردين" value={money(unpaid)} tone="red" />
      </div>

      <Card>
        {purchases.length === 0 ? (
          <EmptyState text="لا توجد فواتير شراء بعد." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-slate-500 border-b border-slate-200">
                  <th className="text-right font-medium px-4 py-3">رقم</th>
                  <th className="text-right font-medium px-4 py-3">المورد</th>
                  <th className="text-right font-medium px-4 py-3">الإجمالي</th>
                  <th className="text-right font-medium px-4 py-3">المدفوع</th>
                  <th className="text-right font-medium px-4 py-3 hidden md:table-cell">التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium">#{p.receipt_no}</td>
                    <td className="px-4 py-3">{suppliers.find((s) => s.id === p.supplier_id)?.name ?? '—'}</td>
                    <td className="px-4 py-3 font-medium">{money(p.total)}</td>
                    <td className={`px-4 py-3 ${p.paid < p.total ? 'text-rose-600' : 'text-emerald-600'}`}>{money(p.paid)}</td>
                    <td className="px-4 py-3 text-slate-500 hidden md:table-cell">{dateTime(p.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="فاتورة شراء جديدة" wide>
        <div className="grid md:grid-cols-2 gap-4">
          {/* Pick products */}
          <div>
            <div className="relative mb-2">
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث عن منتج…" className="pr-9" />
            </div>
            <div className="max-h-72 overflow-y-auto space-y-1.5">
              {filteredProducts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className="w-full text-right bg-slate-50 hover:bg-slate-100 rounded-lg px-3 py-2 flex items-center justify-between"
                >
                  <span className="text-sm font-medium text-slate-900 truncate">{p.name}</span>
                  <span className="text-xs text-slate-500 shrink-0 mr-2">
                    {p.stock} {p.unit}
                  </span>
                </button>
              ))}
              {filteredProducts.length === 0 && <EmptyState text="لا نتائج" />}
            </div>
          </div>

          {/* Cart */}
          <div className="flex flex-col">
            <Field label="المورد">
              <Select value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
                <option value="">بدون مورد</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </Field>

            <div className="flex-1 overflow-y-auto max-h-60 space-y-2 my-3">
              {cart.length === 0 && <EmptyState text="أضف أصنافًا من القائمة" />}
              {cart.map((c) => (
                <div key={c.product_id} className="bg-slate-50 rounded-lg p-2 flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{c.name}</p>
                    <input
                      type="number"
                      value={c.unit_cost}
                      onChange={(e) => setCost(c.product_id, e.target.value)}
                      placeholder="سعر الشراء"
                      className="w-24 mt-1 px-2 py-0.5 text-xs border border-slate-200 rounded"
                    />
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => changeQty(c.product_id, 1)} className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center">
                      <Plus size={14} />
                    </button>
                    <span className="text-sm w-8 text-center">{c.qty}</span>
                    <button onClick={() => changeQty(c.product_id, -1)} className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center">
                      <Minus size={14} />
                    </button>
                  </div>
                  <button onClick={() => setCart((prev) => prev.filter((x) => x.product_id !== c.product_id))} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-3 space-y-2">
              <div className="flex justify-between text-sm font-bold">
                <span>الإجمالي</span>
                <span className="text-emerald-700">{money(total)}</span>
              </div>
              <Field label="المدفوع الآن (الباقي يُسجل دينًا للمورد)">
                <Input type="number" value={paid} onChange={(e) => setPaid(e.target.value)} placeholder="0" />
              </Field>
              {error && <ErrorBanner message={error} />}
              <Button onClick={savePurchase} disabled={cart.length === 0 || saving} variant="success" className="w-full justify-center">
                حفظ فاتورة الشراء
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
