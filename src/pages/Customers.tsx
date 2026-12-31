import { useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Phone, HandCoins, History } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Customer } from '@/lib/types';
import { money, dateTime } from '@/lib/utils';
import { PageHeader, Card, Button, Input, Modal, Field, EmptyState, ErrorBanner, StatCard } from '@/components/ui';

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [payTarget, setPayTarget] = useState<Customer | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payError, setPayError] = useState('');
  const [historyFor, setHistoryFor] = useState<Customer | null>(null);
  const [history, setHistory] = useState<{ id: string; amount: number; created_at: string }[]>([]);

  const load = async () => {
    const { data } = await supabase.from('customers').select('*').order('name');
    if (data) setCustomers(data);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) => c.name.toLowerCase().includes(q) || (c.phone ?? '').includes(q));
  }, [customers, search]);

  const totalDebt = customers.reduce((s, c) => s + Math.max(c.balance, 0), 0);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setPhone('');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setName(c.name);
    setPhone(c.phone ?? '');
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
      ? await supabase.from('customers').update(payload).eq('id', editing.id)
      : await supabase.from('customers').insert(payload);
    if (err) {
      setError(err.message);
      return;
    }
    setModalOpen(false);
    load();
  };

  const remove = async (c: Customer) => {
    if (!confirm(`حذف "${c.name}" وكل سجل دفعاته؟`)) return;
    await supabase.from('customers').delete().eq('id', c.id);
    load();
  };

  const openPay = (c: Customer) => {
    setPayTarget(c);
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
    const { error: err } = await supabase.rpc('pay_customer_debt', {
      p_customer_id: payTarget.id,
      p_amount: amount,
    });
    if (err) {
      setPayError(err.message);
      return;
    }
    setPayTarget(null);
    load();
  };

  const openHistory = async (c: Customer) => {
    setHistoryFor(c);
    const { data } = await supabase
      .from('customer_payments')
      .select('id, amount, created_at')
      .eq('customer_id', c.id)
      .order('created_at', { ascending: false })
      .limit(20);
    setHistory(data ?? []);
  };

  return (
    <div>
      <PageHeader
        title="العملاء والديون"
        subtitle={`${customers.length} عميل`}
        actions={
          <Button onClick={openAdd}>
            <Plus size={16} /> عميل جديد
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
        <StatCard label="عدد العملاء" value={String(customers.length)} />
        <StatCard label="إجمالي الديون" value={money(totalDebt)} tone="red" />
        <StatCard label="عملاء عليهم دين" value={String(customers.filter((c) => c.balance > 0).length)} tone="amber" />
      </div>

      <div className="relative mb-4">
        <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="بحث بالاسم أو الهاتف…" className="pr-9" />
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState text="لا يوجد عملاء بعد." />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((c) => (
            <Card key={c.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 truncate">{c.name}</p>
                  {c.phone && (
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5" dir="ltr">
                      <Phone size={12} /> {c.phone}
                    </p>
                  )}
                </div>
                <div className="flex gap-0.5 shrink-0">
                  <button onClick={() => openHistory(c)} className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg" title="سجل الدفعات">
                    <History size={15} />
                  </button>
                  <button onClick={() => openEdit(c)} className="p-1.5 text-slate-500 hover:bg-slate-100 rounded-lg">
                    <Pencil size={15} />
                  </button>
                  <button onClick={() => remove(c)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className={`text-lg font-bold ${c.balance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {c.balance > 0 ? `عليه ${money(c.balance)}` : 'لا دين'}
                </span>
                {c.balance > 0 && (
                  <Button variant="success" onClick={() => openPay(c)} className="px-3 py-1.5 text-xs">
                    <HandCoins size={14} /> تسديد
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'تعديل عميل' : 'عميل جديد'}>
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

      <Modal open={!!payTarget} onClose={() => setPayTarget(null)} title={`تسديد دين: ${payTarget?.name ?? ''}`}>
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            الدين الحالي: <span className="font-bold text-rose-600">{money(payTarget?.balance ?? 0)}</span>
          </p>
          <Field label="المبلغ المسدد">
            <Input type="number" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} autoFocus />
          </Field>
          {payError && <ErrorBanner message={payError} />}
          <Button variant="success" onClick={pay} className="w-full justify-center">
            تسديد
          </Button>
        </div>
      </Modal>

      <Modal open={!!historyFor} onClose={() => setHistoryFor(null)} title={`سجل دفعات: ${historyFor?.name ?? ''}`}>
        {history.length === 0 ? (
          <EmptyState text="لا توجد دفعات مسجلة." />
        ) : (
          <div className="space-y-2">
            {history.map((h) => (
              <div key={h.id} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2 text-sm">
                <span className="text-slate-500">{dateTime(h.created_at)}</span>
                <span className="font-bold text-emerald-700">+{money(h.amount)}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
