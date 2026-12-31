import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, AlertTriangle, ImageOff, Check } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Product, Category } from '@/lib/types';
import { filterPresetCategories } from '@/lib/categories';
import { money } from '@/lib/utils';
import { PageHeader, Card, Button, Input, Select, Modal, Field, EmptyState, ErrorBanner } from '@/components/ui';

const emptyForm = {
  name: '',
  barcode: '',
  category_id: '',
  cost_price: '',
  sale_price: '',
  stock: '0',
  unit: 'قطعة',
  min_stock: '5',
  image_url: '',
};

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [showLowOnly, setShowLowOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCat, setNewCat] = useState('');
  const [catSearch, setCatSearch] = useState('');
  const [catError, setCatError] = useState('');
  const [addingCat, setAddingCat] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const existingCatNames = useMemo(() => new Set(categories.map((c) => c.name)), [categories]);
  const presetCats = useMemo(() => filterPresetCategories(catSearch), [catSearch]);

  const load = async () => {
    const [p, c] = await Promise.all([
      supabase.from('products').select('*').order('name'),
      supabase.from('categories').select('*').order('name'),
    ]);
    if (p.data) setProducts(p.data);
    if (c.data) setCategories(c.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !(p.barcode ?? '').includes(q)) return false;
      if (catFilter && p.category_id !== catFilter) return false;
      if (showLowOnly && p.stock > p.min_stock) return false;
      return true;
    });
  }, [products, search, catFilter, showLowOnly]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      barcode: p.barcode ?? '',
      category_id: p.category_id ?? '',
      cost_price: String(p.cost_price),
      sale_price: String(p.sale_price),
      stock: String(p.stock),
      unit: p.unit,
      min_stock: String(p.min_stock),
      image_url: p.image_url ?? '',
    });
    setError('');
    setModalOpen(true);
  };

  const save = async () => {
    setError('');
    if (!form.name.trim()) {
      setError('اسم المنتج مطلوب');
      return;
    }
    const payload = {
      name: form.name.trim(),
      barcode: form.barcode.trim() || null,
      category_id: form.category_id || null,
      cost_price: parseFloat(form.cost_price) || 0,
      sale_price: parseFloat(form.sale_price) || 0,
      stock: parseFloat(form.stock) || 0,
      unit: form.unit.trim() || 'قطعة',
      min_stock: parseFloat(form.min_stock) || 0,
      image_url: form.image_url.trim() || null,
    };
    const { error: err } = editing
      ? await supabase.from('products').update(payload).eq('id', editing.id)
      : await supabase.from('products').insert(payload);
    if (err) {
      setError(err.code === '23505' ? 'الباركود مستعمل من قبل' : err.message);
      return;
    }
    setModalOpen(false);
    load();
  };

  const remove = async (p: Product) => {
    if (!confirm(`حذف "${p.name}" نهائيًا؟`)) return;
    await supabase.from('products').delete().eq('id', p.id);
    load();
  };

  const addCategory = async (rawName: string) => {
    const name = rawName.trim();
    if (!name) return;
    setCatError('');
    setAddingCat(name);
    const { data, error: err } = await supabase.from('categories').insert({ name }).select().single();
    setAddingCat('');
    if (err) {
      if (err.code === '23505') {
        setCatError('هذا التصنيف موجود بالفعل');
        return;
      }
      setCatError(err.message);
      return;
    }
    setCategories((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name, 'ar')));
    setNewCat('');
  };

  return (
    <div>
      <PageHeader
        title="المنتجات والمخزون"
        subtitle={`${products.length} منتج`}
        actions={
          <>
            <Button variant="secondary" onClick={() => setCatModalOpen(true)}>
              <Plus size={16} /> تصنيف
            </Button>
            <Button onClick={openAdd}>
              <Plus size={16} /> منتج جديد
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap gap-2 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث بالاسم أو الباركود…" className="pr-9" />
        </div>
        <Select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className="w-auto min-w-[140px]">
          <option value="">كل التصنيفات</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <Button
          variant={showLowOnly ? 'primary' : 'secondary'}
          onClick={() => setShowLowOnly(!showLowOnly)}
        >
          <AlertTriangle size={16} /> نواقص المخزون
        </Button>
      </div>

      <Card>
        {loading ? (
          <EmptyState text="جارٍ التحميل…" />
        ) : filtered.length === 0 ? (
          <EmptyState text="لا توجد منتجات. أضف أول منتج للبدء." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-slate-500 border-b border-slate-200">
                  <th className="text-right font-medium px-4 py-3">المنتج</th>
                  <th className="text-right font-medium px-4 py-3 w-16"></th>
                  <th className="text-right font-medium px-4 py-3 hidden md:table-cell">التصنيف</th>
                  <th className="text-right font-medium px-4 py-3">سعر الشراء</th>
                  <th className="text-right font-medium px-4 py-3">سعر البيع</th>
                  <th className="text-right font-medium px-4 py-3">المخزون</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const low = p.stock <= p.min_stock;
                  return (
                    <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{p.name}</p>
                        {p.barcode && <p className="text-xs text-slate-400">{p.barcode}</p>}
                      </td>
                      <td className="px-4 py-2">
                        {p.image_url ? (
                          <img src={p.image_url} alt={p.name} className="w-12 h-12 rounded-lg object-cover" loading="lazy" />
                        ) : (
                          <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center text-slate-300">
                            <ImageOff size={18} />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-slate-600">
                        {categories.find((c) => c.id === p.category_id)?.name ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{money(p.cost_price)}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{money(p.sale_price)}</td>
                      <td className={`px-4 py-3 font-medium ${low ? 'text-rose-600' : 'text-slate-900'}`}>
                        {p.stock} {p.unit}
                        {low && <AlertTriangle size={14} className="inline mr-1 text-rose-500" />}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => openEdit(p)} className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
                            <Pencil size={16} />
                          </button>
                          <button onClick={() => remove(p)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل منتج' : 'منتج جديد'}>
        <div className="space-y-3">
          <Field label="اسم المنتج *">
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="الباركود">
            <Input value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} placeholder="اختياري" />
          </Field>
          <Field label="التصنيف">
            <Select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
              <option value="">بدون تصنيف</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="سعر الشراء">
              <Input type="number" value={form.cost_price} onChange={(e) => setForm({ ...form, cost_price: e.target.value })} />
            </Field>
            <Field label="سعر البيع">
              <Input type="number" value={form.sale_price} onChange={(e) => setForm({ ...form, sale_price: e.target.value })} />
            </Field>
            <Field label="الكمية في المخزون">
              <Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </Field>
            <Field label="حد التنبيه">
              <Input type="number" value={form.min_stock} onChange={(e) => setForm({ ...form, min_stock: e.target.value })} />
            </Field>
          </div>
          <Field label="الوحدة">
            <Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="قطعة / كغ / لتر…" />
          </Field>
          <Field label="رابط صورة المنتج">
            <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://…" dir="ltr" />
          </Field>
          {error && <ErrorBanner message={error} />}
          <Button onClick={save} className="w-full justify-center">
            {editing ? 'حفظ التعديلات' : 'إضافة المنتج'}
          </Button>
        </div>
      </Modal>

      <Modal open={catModalOpen} onClose={() => setCatModalOpen(false)} title="تصنيف جديد" wide>
        <div className="space-y-4">
          <Field label="بحث في التصنيفات">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  value={catSearch}
                  onChange={(e) => setCatSearch(e.target.value)}
                  placeholder="ابحث عن أي تصنيف بالاسم أو الإنجليزية…"
                  className="pr-9"
                />
              </div>
              <Button variant="secondary" onClick={() => setCatSearch(catSearch.trim())}>
                <Search size={15} /> بحث
              </Button>
            </div>
          </Field>

          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">
              اختر من قائمة تصنيفات المنتجات العالمية ({presetCats.length}) — اضغط لإضافته مباشرة
            </p>
            <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-lg p-2.5 bg-slate-50">
              {presetCats.length === 0 ? (
                <p className="text-center text-sm text-slate-400 py-6">لا توجد نتائج مطابقة، أضف تصنيفًا مخصصًا أدناه</p>
              ) : (
                <div className="space-y-3">
                  {[...new Set(presetCats.map((c) => c.group))].map((group) => (
                    <div key={group}>
                      <p className="text-[11px] font-bold text-slate-500 mb-1.5">{group}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {presetCats.filter((c) => c.group === group).map((c) => {
                          const exists = existingCatNames.has(c.name);
                          return (
                            <button
                              key={c.name}
                              type="button"
                              disabled={exists || addingCat === c.name}
                              onClick={() => addCategory(c.name)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
                                exists
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 cursor-default'
                                  : 'bg-white border-slate-200 text-slate-700 hover:border-slate-900 hover:bg-slate-900 hover:text-white'
                              }`}
                            >
                              {exists ? <Check size={12} /> : <Plus size={12} />}
                              {c.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3 space-y-2">
            <Field label="أو أضف تصنيفًا مخصصًا">
              <div className="flex gap-2">
                <Input
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addCategory(newCat)}
                  placeholder="اكتب اسم التصنيف…"
                />
                <Button onClick={() => addCategory(newCat)} disabled={!newCat.trim()}>
                  <Plus size={15} /> إضافة
                </Button>
              </div>
            </Field>
          </div>

          {catError && <ErrorBanner message={catError} />}
        </div>
      </Modal>
    </div>
  );
}
