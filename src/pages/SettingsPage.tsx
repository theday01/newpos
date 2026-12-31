import { useEffect, useState } from 'react';
import { Save, LogOut, CheckCircle2, Eye, Printer } from 'lucide-react';
import { useSettings, type Settings } from '@/lib/settings';
import { useAuth } from '@/lib/auth';
import { currencyLabel } from '@/lib/currencies';
import { ReceiptView, type ReceiptData } from '@/components/Receipt';
import { CurrencySelect } from '@/components/CurrencySelect';
import { PageHeader, Card, Button, Input, Select, Textarea, Field, ErrorBanner } from '@/components/ui';

const SAMPLE_RECEIPT: ReceiptData = {
  no: 1042,
  date: new Date().toLocaleString('ar-MA'),
  items: [
    { product_id: 'sample-1', name: 'حليب نصف دسم 1 لتر', qty: 2, unit_price: 12, unit: 'قطعة', stock: 50 },
    { product_id: 'sample-2', name: 'خبز طازج', qty: 3, unit_price: 2.5, unit: 'قطعة', stock: 80 },
  ],
  subtotal: 31.5,
  discount: 1.5,
  total: 30,
  method: 'نقدًا',
  customerName: 'عميل نقدي',
  cashier: 'الكاشير',
};

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 py-1.5 cursor-pointer select-none">
      <span className="text-sm text-slate-700">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 accent-slate-900 shrink-0"
      />
    </label>
  );
}

export default function SettingsPage() {
  const { settings, save } = useSettings();
  const { signOut } = useAuth();
  const [form, setForm] = useState(settings);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async () => {
    setError('');
    setSaved(false);
    if (!form.shop_name.trim()) {
      setError('اسم المتجر مطلوب');
      return;
    }
    const err = await save({
      shop_name: form.shop_name.trim(),
      phone: form.phone?.trim() || null,
      address: form.address?.trim() || null,
      tax_number: form.tax_number?.trim() || null,
      logo_url: form.logo_url?.trim() || null,
      receipt_title: form.receipt_title.trim() || 'وصل بيع',
      receipt_footer: form.receipt_footer?.trim() || null,
      currency: form.currency,
      paper_size: form.paper_size,
      show_phone: form.show_phone,
      show_address: form.show_address,
      show_tax_number: form.show_tax_number,
      show_customer: form.show_customer,
      show_cashier: form.show_cashier,
      show_date: form.show_date,
      show_payment_method: form.show_payment_method,
      show_footer: form.show_footer,
      show_barcode: form.show_barcode,
    });
    if (err) {
      setError(err);
      return;
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div>
      <PageHeader title="الإعدادات" subtitle="خصّص بيانات المتجر ومحتوى وصل الطباعة" />

      <div className="grid lg:grid-cols-[1fr_360px] gap-4 items-start">
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="font-bold text-slate-900 mb-4">بيانات المتجر</h3>
            <div className="space-y-4">
              <Field label="اسم المتجر *">
                <Input value={form.shop_name} onChange={(e) => set('shop_name', e.target.value)} placeholder="اسم متجرك" />
              </Field>
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="رقم الهاتف">
                  <Input value={form.phone ?? ''} onChange={(e) => set('phone', e.target.value)} dir="ltr" placeholder="06…" />
                </Field>
                <Field label="الرقم الضريبي / السجل التجاري">
                  <Input value={form.tax_number ?? ''} onChange={(e) => set('tax_number', e.target.value)} placeholder="ICE / RC" />
                </Field>
              </div>
              <Field label="العنوان">
                <Input value={form.address ?? ''} onChange={(e) => set('address', e.target.value)} placeholder="الشارع، المدينة…" />
              </Field>
              <Field label="رابط شعار المتجر (اختياري)">
                <Input value={form.logo_url ?? ''} onChange={(e) => set('logo_url', e.target.value)} dir="ltr" placeholder="https://…" />
              </Field>
              <Field label={`العملة — الحالي: ${currencyLabel(form.currency)}`}>
                <CurrencySelect value={form.currency} onChange={(code) => set('currency', code)} showHint />
              </Field>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-bold text-slate-900 mb-4">محتوى وصل الطباعة</h3>
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="عنوان الوصل">
                  <Input
                    value={form.receipt_title}
                    onChange={(e) => set('receipt_title', e.target.value)}
                    list="receipt-titles"
                    placeholder="وصل بيع"
                  />
                  <datalist id="receipt-titles">
                    <option value="وصل بيع" />
                    <option value="فاتورة بيع" />
                    <option value="إيصال بيع" />
                    <option value="فاتورة ضريبية" />
                  </datalist>
                </Field>
                <Field label="عرض ورقة الطباعة">
                  <Select value={form.paper_size} onChange={(e) => set('paper_size', e.target.value as Settings['paper_size'])}>
                    <option value="58mm">58 مم (طابعة صغيرة)</option>
                    <option value="80mm">80 مم (قياسي)</option>
                    <option value="A4">100 مم (عريض)</option>
                  </Select>
                </Field>
              </div>
              <Field label="عبارة أسفل الوصل">
                <Textarea
                  value={form.receipt_footer ?? ''}
                  onChange={(e) => set('receipt_footer', e.target.value)}
                  rows={2}
                  placeholder="مثال: شكرًا لزيارتكم — البضاعة المبيعة لا تُرجع"
                />
              </Field>

              <div className="border-t border-slate-200 pt-3">
                <p className="text-xs font-semibold text-slate-500 mb-2">الحقول الظاهرة في الوصل</p>
                <div className="grid sm:grid-cols-2 gap-x-6">
                  <Toggle label="رقم الهاتف" checked={form.show_phone} onChange={(v) => set('show_phone', v)} />
                  <Toggle label="العنوان" checked={form.show_address} onChange={(v) => set('show_address', v)} />
                  <Toggle label="الرقم الضريبي" checked={form.show_tax_number} onChange={(v) => set('show_tax_number', v)} />
                  <Toggle label="اسم العميل" checked={form.show_customer} onChange={(v) => set('show_customer', v)} />
                  <Toggle label="اسم الكاشير" checked={form.show_cashier} onChange={(v) => set('show_cashier', v)} />
                  <Toggle label="التاريخ والوقت" checked={form.show_date} onChange={(v) => set('show_date', v)} />
                  <Toggle label="طريقة الدفع" checked={form.show_payment_method} onChange={(v) => set('show_payment_method', v)} />
                  <Toggle label="العبارة السفلية" checked={form.show_footer} onChange={(v) => set('show_footer', v)} />
                  <Toggle label="باركود رقم الوصل" checked={form.show_barcode} onChange={(v) => set('show_barcode', v)} />
                </div>
              </div>
            </div>
          </Card>

          {error && <ErrorBanner message={error} />}

          <div className="flex items-center gap-3">
            <Button onClick={submit}>
              <Save size={16} /> حفظ الإعدادات
            </Button>
            {saved && (
              <span className="text-sm text-emerald-600 flex items-center gap-1">
                <CheckCircle2 size={16} /> تم الحفظ وتحديث الوصل
              </span>
            )}
          </div>

          <Card className="p-5">
            <h3 className="font-bold text-slate-900 mb-1">الحساب</h3>
            <p className="text-sm text-slate-500 mb-3">تسجيل الخروج من النظام على هذا الجهاز</p>
            <Button variant="danger" onClick={() => signOut()}>
              <LogOut size={16} /> تسجيل الخروج
            </Button>
          </Card>
        </div>

        {/* Live receipt preview */}
        <div className="lg:sticky lg:top-6">
          <Card className="p-4 bg-slate-100/70">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
              <Eye size={16} /> معاينة مباشرة للوصل
              <Printer size={14} className="mr-auto text-slate-400" />
            </div>
            <div className="flex justify-center overflow-x-auto py-2">
              <ReceiptView receipt={SAMPLE_RECEIPT} settings={form} />
            </div>
            <p className="text-[11px] text-slate-500 text-center mt-3">
              عند الطباعة يظهر الوصل وحده دون أي أزرار أو شريط علوي
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
