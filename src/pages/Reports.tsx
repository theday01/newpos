import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Sale, SaleItem } from '@/lib/types';
import { money, todayISO, dateTime } from '@/lib/utils';
import { PageHeader, Card, Button, Input, EmptyState, StatCard } from '@/components/ui';

interface DaySales {
  cash: number;
  credit: number;
  count: number;
  cost: number;
}

function rangeFor(dateStr: string, days = 0) {
  if (days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return { start: null, end: null, since: new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString() };
  }
  return { start: `${dateStr}T00:00:00`, end: `${dateStr}T23:59:59.999`, since: null };
}

export default function Reports() {
  const [date, setDate] = useState(todayISO());
  const [range, setRange] = useState<'day' | '7d' | '30d'>('day');
  const [sales, setSales] = useState<Sale[]>([]);
  const [items, setItems] = useState<SaleItem[]>([]);
  const [expensesTotal, setExpensesTotal] = useState(0);

  const window = range === 'day' ? 0 : range === '7d' ? 7 : 30;

  useEffect(() => {
    const run = async () => {
      const { start, end, since } = rangeFor(date, window);
      let q = supabase.from('sales').select('*').order('created_at', { ascending: false }).limit(500);
      if (start && end) q = q.gte('created_at', start).lte('created_at', end);
      if (since) q = q.gte('created_at', since);
      const { data: salesData } = await q;
      const list = salesData ?? [];
      setSales(list);

      if (list.length > 0) {
        const ids = list.map((s) => s.id);
        const { data: itemsData } = await supabase.from('sale_items').select('*').in('sale_id', ids);
        setItems(itemsData ?? []);
      } else {
        setItems([]);
      }

      const expStart = since ?? start;
      const expQ = supabase.from('expenses').select('amount').gte('created_at', expStart);
      if (start && end) expQ.lte('created_at', end);
      const { data: expData } = await expQ;
      setExpensesTotal((expData ?? []).reduce((s, e) => s + e.amount, 0));
    };
    run();
  }, [date, range]);

  const stats: DaySales = useMemo(() => {
    const s: DaySales = { cash: 0, credit: 0, count: sales.length, cost: 0 };
    for (const sale of sales) {
      s[sale.payment_method] += sale.total;
      s.cost += sale.cost_total;
    }
    return s;
  }, [sales]);

  const revenue = stats.cash + stats.credit;
  const profit = revenue - stats.cost - expensesTotal;

  const bestSellers = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const it of items) {
      const key = it.product_name;
      const cur = map.get(key) ?? { name: key, qty: 0, revenue: 0 };
      cur.qty += it.qty;
      cur.revenue += it.qty * it.unit_price;
      map.set(key, cur);
    }
    return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  }, [items]);

  const lowStockHint = sales.length === 0;

  return (
    <div>
      <PageHeader title="التقارير" subtitle="ملخص المبيعات والأرباح" />

      <div className="flex flex-wrap items-center gap-2 mb-4">
        {(
          [
            { id: 'day', label: 'يومي' },
            { id: '7d', label: 'آخر 7 أيام' },
            { id: '30d', label: 'آخر 30 يومًا' },
          ] as const
        ).map((r) => (
          <Button key={r.id} variant={range === r.id ? 'primary' : 'secondary'} onClick={() => setRange(r.id)}>
            {r.label}
          </Button>
        ))}
        {range === 'day' && <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-auto" />}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        <StatCard label="عدد الفواتير" value={String(stats.count)} icon={undefined} />
        <StatCard label="إجمالي المبيعات" value={money(revenue)} tone="blue" />
        <StatCard label="المصروفات" value={money(expensesTotal)} tone="red" />
        <StatCard label="صافي الربح" value={money(profit)} tone={profit >= 0 ? 'green' : 'red'} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="p-4">
          <h3 className="font-bold text-slate-900 mb-3">المبيعات حسب طريقة الدفع</h3>
          <div className="space-y-2">
            {[
              { label: 'نقدًا', value: stats.cash },
              { label: 'أجل (دين)', value: stats.credit },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2 text-sm">
                <span className="text-slate-600">{row.label}</span>
                <span className="font-bold text-slate-900">{money(row.value)}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="font-bold text-slate-900 mb-3">الأصناف الأكثر مبيعًا</h3>
          {bestSellers.length === 0 ? (
            <EmptyState text={lowStockHint ? 'لا مبيعات في هذه الفترة.' : 'لا بيانات.'} />
          ) : (
            <div className="space-y-1.5">
              {bestSellers.map((b, i) => (
                <div key={b.name} className="flex items-center gap-3 text-sm">
                  <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center shrink-0">{i + 1}</span>
                  <span className="flex-1 truncate">{b.name}</span>
                  <span className="text-slate-500 shrink-0">{b.qty}</span>
                  <span className="font-medium shrink-0">{money(b.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <Card className="mt-4">
        <h3 className="font-bold text-slate-900 px-4 pt-4 mb-2">آخر الفواتير</h3>
        {sales.length === 0 ? (
          <EmptyState text="لا فواتير في هذه الفترة." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-slate-500 border-b border-slate-200">
                  <th className="text-right font-medium px-4 py-2.5">رقم</th>
                  <th className="text-right font-medium px-4 py-2.5">التاريخ</th>
                  <th className="text-right font-medium px-4 py-2.5">الدفع</th>
                  <th className="text-right font-medium px-4 py-2.5">خصم</th>
                  <th className="text-right font-medium px-4 py-2.5">الإجمالي</th>
                </tr>
              </thead>
              <tbody>
                {sales.slice(0, 15).map((s) => (
                  <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-medium">#{s.receipt_no}</td>
                    <td className="px-4 py-2.5 text-slate-500">{dateTime(s.created_at)}</td>
                    <td className="px-4 py-2.5">
                      {s.payment_method === 'cash' ? 'نقدًا' : 'أجل'}
                    </td>
                    <td className="px-4 py-2.5 text-slate-500">{s.discount > 0 ? money(s.discount) : '—'}</td>
                    <td className="px-4 py-2.5 font-bold">{money(s.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
