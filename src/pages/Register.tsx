import { useState } from 'react';
import { UserPlus, Mail, Lock, User, Store, Phone, MapPin, Eye, EyeOff, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { DEFAULT_CURRENCY } from '@/lib/currencies';
import { saveOnboarding, stashOnboarding, clearOnboarding } from '@/lib/settings';
import { Button, Input, Field, ErrorBanner } from '@/components/ui';
import { CurrencySelect } from '@/components/CurrencySelect';

export default function Register({ onGoLogin }: { onGoLogin: () => void }) {
  const [fullName, setFullName] = useState('');
  const [shopName, setShopName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError('');
    setOk('');
    if (!fullName.trim() || !shopName.trim() || !email.trim()) {
      setError('يرجى إدخال الاسم الكامل واسم المتجر والبريد الإلكتروني');
      return;
    }
    if (password.length < 6) {
      setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل');
      return;
    }
    if (password !== confirm) {
      setError('كلمتا المرور غير متطابقتين');
      return;
    }
    const onboarding = {
      shop_name: shopName.trim(),
      phone: phone.trim() || null,
      address: address.trim() || null,
      currency,
    };
    // Stash before signUp so SettingsProvider applies it as soon as the session appears.
    stashOnboarding(onboarding);

    setBusy(true);
    const { data, error: err } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          display_name: fullName.trim(),
          shop_name: shopName.trim(),
          phone: phone.trim() || null,
          address: address.trim() || null,
          currency,
        },
      },
    });
    setBusy(false);
    if (err) {
      clearOnboarding();
      const msg = err.message.toLowerCase();
      if (msg.includes('already registered')) {
        setError('هذا البريد مسجّل مسبقًا، سجّل الدخول أو استخدم بريدًا آخر');
      } else if (msg.includes('email address') && msg.includes('is invalid')) {
        setError(
          'رفض Supabase هذا البريد (قاعدة التحقق الموسّع: Gmail يتطلب 6 أحرف على الأقل قبل @، مثل hamza01@gmail.com). أو عطّل «Extended Email Validation» من إعدادات البريد في Supabase.',
        );
      } else if (msg.includes('rate limit') || msg.includes('too many requests') || msg.includes('429')) {
        setError('تم تجاوز حد إرسال رسائل التأكيد مؤقتًا، انتظر قليلًا ثم أعد المحاولة');
      } else {
        setError(err.message);
      }
      return;
    }

    await saveOnboarding(onboarding);

    if (!data.session) {
      setOk('تم إنشاء الحساب بنجاح! تأكّد من بريدك الإلكتروني ثم سجّل الدخول — بيانات متجرك محفوظة وستُطبّق تلقائيًا.');
      return;
    }
    // Session is active: AuthProvider switches straight into the app.
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900">إنشاء حساب جديد</h1>
          <p className="text-sm text-slate-500 mt-1">أدخل بياناتك وبيانات متجرك لتبدأ الاستخدام مباشرة</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="الاسم الكامل *">
                <div className="relative">
                  <User size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="pr-9" placeholder="الاسم واللقب" />
                </div>
              </Field>
              <Field label="اسم المتجر *">
                <div className="relative">
                  <Store size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input value={shopName} onChange={(e) => setShopName(e.target.value)} className="pr-9" placeholder="يظهر في الوصل" />
                </div>
              </Field>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="رقم الهاتف">
                <div className="relative">
                  <Phone size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="pr-9" dir="ltr" placeholder="06…" />
                </div>
              </Field>
              <Field label="العنوان">
                <div className="relative">
                  <MapPin size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input value={address} onChange={(e) => setAddress(e.target.value)} className="pr-9" placeholder="المدينة، الشارع" />
                </div>
              </Field>
            </div>

            <Field label="العملة (الافتراضي: درهم مغربي)">
              <CurrencySelect value={currency} onChange={setCurrency} />
            </Field>

            <div className="border-t border-slate-200 pt-4" />

            <Field label="البريد الإلكتروني *">
              <div className="relative">
                <Mail size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input value={email} onChange={(e) => setEmail(e.target.value)} className="pr-9" dir="ltr" placeholder="you@example.com" />
              </div>
            </Field>

            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="كلمة المرور *">
                <div className="relative">
                  <Lock size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-9"
                    dir="ltr"
                    placeholder="6 أحرف على الأقل"
                  />
                </div>
              </Field>
              <Field label="تأكيد كلمة المرور *">
                <div className="relative">
                  <Lock size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && submit()}
                    className="pr-9"
                    dir="ltr"
                    placeholder="أعد كتابتها"
                  />
                </div>
              </Field>
            </div>

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-xs text-slate-500 flex items-center gap-1 hover:text-slate-800"
            >
              {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              {showPassword ? 'إخفاء كلمات المرور' : 'إظهار كلمات المرور'}
            </button>

            {error && <ErrorBanner message={error} />}
            {ok && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg px-4 py-3 text-sm flex gap-2">
                <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                <span>{ok}</span>
              </div>
            )}

            <Button onClick={submit} disabled={busy} className="w-full justify-center py-2.5">
              <UserPlus size={16} />
              {busy ? 'جارٍ إنشاء الحساب…' : 'إنشاء الحساب والبدء'}
            </Button>

            <button
              type="button"
              onClick={onGoLogin}
              className="w-full text-sm text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1"
            >
              <ArrowLeft size={15} /> لديك حساب؟ تسجيل الدخول
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
