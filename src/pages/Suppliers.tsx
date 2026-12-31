import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Phone, HandCoins, Package } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Supplier } from '@/lib/types';
import { money } from '@/lib/utils';
import { PageHeader, Card, Button, Input, Modal, Field, EmptyState, ErrorBanner } from '@/components/ui';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [payTarget, setPayTarget] = useState<Supplier | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payError, setPayError] = useState('');

  const load = async () => {
    const { data } = await supabase.from('suppliers').select('*').order('name');
    if (data) setSuppliers(data);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return suppliers;
    return suppliers.filter((s) => s.name.toLowerCase().includes(q) || (s.phone ?? '').includes(q));
  }, [suppliers, search]);

  const totalDebt = suppliers.reduce((s, x) => s + Math.max(x.balance, 0), 0);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setPhone('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (s: Supplier) => {
    setEditing(s);
    setName(s.name);
    setPhone(s.phone ?? '');
    setError('');
    setModalOpen(true);
  };

  const save = async () => {
    setError('');
    if (!name.trim()) {
      setError('الاسم مطلوب');
      return;
    }
    const payload = { name: name.trim(), phone: phone.trim() || null };
    const { error: err } = editing
      ? await supabase.from('suppliers').update(payload).eq('id', editing.id)
      : await supabase.from('suppliers').insert(payload);
    if (err) {
      setError(err.message);
      return;
    }
    setModalOpen(false);
    load();
  };

  const remove = async (s: Supplier) => {
    if (!confirm(`حذف "${s.name}"؟`)) return;
    await supabase.from('suppliers').delete().eq('id', s.id);
    load();
  };

  const openPay = (s: Supplier) => {
    setPayTarget(s);
    setPayAmount('');
    setPayError('');
  };

  const pay = async () => {
    if (!payTarget) return;
    setPayError('');
    const amount = parseFloat(payAmount);
    if (!amount || amount <= 0) {
      setPayError('أدخل مبلغًا صحيحًا');
      return;
    }
    const { error: err } = await supabase.rpc('pay_supplier_debt', {
      p_supplier_id: payTarget.id,
      p_amount: amount,
    });
    if (err) {
      setPayError(err.message);
      return;
    }
    setPayTarget(null);
    load();
  };

  return (
    <div>
      <PageHeader
        title="الموردون"
        subtitle={`${suppliers.length} مورد`}
        actions={
          <Button onClick={openAdd}>
            <Plus size={16} /> مورد جديد
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 mb-4">
        <Card className="p-4">
          <p className="text-xs text-slate-500">عدد الموردين</p>
          <p className="text-lg font-bold text-slate-900">{suppliers.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-slate-500">إجمالي ما عليك للموردين</p>
          <p className="text-lg font-bold text-rose-600">{money(totalDebt)}</p>
        </Card>
      </div>

      <div className="relative mb-4">
        <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث…" className="pr-9" />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState text="لا يوجد موردون بعد." />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((s) => (
            <Card key={s.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 truncate">{s.name}</p>
                  {s.phone && (
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5" dir="ltr">
                      <Phone size={12} /> {s.phone}
                    </p>
                  )}
                </div>
                <div className="flex gap-0.5 shrink-0">
                  <button onClick={() => openEdit(s)} className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => remove(s)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className={`text-lg font-bold ${s.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {s.balance > 0 ? `لنا عليه ${money(s.balance)}` : 'لا دين'}
                </span>
                {s.balance > 0 && (
                  <Button variant="success" onClick={() => openPay(s)} className="px-3 py-1.5 text-xs">
                    <HandCoins size={14} /> دفع
                  </Button>
                )}
              </div>
              <div className="mt-2 pt-2 border-t border-slate-100 text-xs text-slate-400 flex items-center gap-1">
                <Package size={12} /> جرى التوريد عبر صفحة المشتريات
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل مورد' : 'مورد جديد'}>
        <div className="space-y-3">
          <Field label="الاسم *">
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="الهاتف">
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" />
          </Field>
          {error && <ErrorBanner message={error} />}
          <Button onClick={save} className="w-full justify-center">
            حفظ
          </Button>
        </div>
      </Modal>

      <Modal open={!!payTarget} onClose={() => setPayTarget(null)} title={`دفع لمورد: ${payTarget?.name ?? ''}`}>
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            المتبقي: <span className="font-bold text-rose-600">{money(payTarget?.balance ?? 0)}</span>
          </p>
          <Field label="المبلغ المدفوع">
            <Input type="number" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} autoFocus />
          </Field>
          {payError && <ErrorBanner message={payError} />}
          <Button variant="success" onClick={pay} className="w-full justify-center">
            دفع
          </Button>
        </div>
      </Modal>
    </div>
  );
}
