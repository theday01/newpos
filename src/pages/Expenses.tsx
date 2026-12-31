import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Expense as ExpenseType } from '@/lib/types';
import { money, todayISO, dateTime } from '@/lib/utils';
import { PageHeader, Card, Button, Input, Textarea, Modal, Field, EmptyState, ErrorBanner, StatCard } from '@/components/ui';

export default function Expenses() {
  const [expenses, setExpenses] = useState<ExpenseType[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [dateFilter, setDateFilter] = useState(todayISO());

  const load = async () => {
    const start = `${dateFilter}T00:00:00`;
    const end = `${dateFilter}T23:59:59.999`;
    const { data } = await supabase
      .from('expenses')
      .select('*')
      .gte('created_at', start)
      .lte('created_at', end)
      .order('created_at', { ascending: false });
    if (data) setExpenses(data);
  };

  useEffect(() => {
    load();
  }, [dateFilter]);

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  const save = async () => {
    setError('');
    const amountNum = parseFloat(amount);
    if (!title.trim()) {
      setError('اسم المصروف مطلوب');
      return;
    }
    if (!amountNum || amountNum <= 0) {
      setError('أدخل مبلغًا صحيحًا');
      return;
    }
    const { error: err } = await supabase.from('expenses').insert({
      title: title.trim(),
      amount: amountNum,
      note: note.trim() || null,
    });
    if (err) {
      setError(err.message);
      return;
    }
    setModalOpen(false);
    setTitle('');
    setAmount('');
    setNote('');
    load();
  };

  const remove = async (e: ExpenseType) => {
    if (!confirm(`حذف مصروف "${e.title}"؟`)) return;
    await supabase.from('expenses').delete().eq('id', e.id);
    load();
  };

  return (
    <div>
      <PageHeader
        title="المصروفات"
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus size={16} /> مصروف جديد
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 mb-4">
        <StatCard label="عدد المصروفات" value={String(expenses.length)} />
        <StatCard label="إجمالي مصروفات اليوم" value={money(total)} tone="red" />
      </div>

      <div className="mb-4">
        <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="w-auto" />
      </div>

      <Card>
        {expenses.length === 0 ? (
          <EmptyState text="لا توجد مصروفات في هذا اليوم." />
        ) : (
          <div className="divide-y divide-slate-100">
            {expenses.map((e) => (
              <div key={e.id} className="flex items-center justify-between px-4 py-3">
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 text-sm">{e.title}</p>
                  <p className="text-xs text-slate-500">
                    {dateTime(e.created_at)}
                    {e.note ? ` — ${e.note}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-bold text-rose-600">{money(e.amount)}</span>
                  <button onClick={() => remove(e)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="مصروف جديد">
        <div className="space-y-3">
          <Field label="اسم المصروف *">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: إيجار المحل، كهرباء…" />
          </Field>
          <Field label="المبلغ *">
            <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </Field>
          <Field label="ملاحظة">
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} />
          </Field>
          {error && <ErrorBanner message={error} />}
          <Button onClick={save} className="w-full justify-center">
            حفظ
          </Button>
        </div>
      </Modal>
    </div>
  );
}
