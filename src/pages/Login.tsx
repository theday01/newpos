import { useState } from 'react';
import { LogIn, UserPlus, Mail, Lock, FlaskConical } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { Button, Input, Field, ErrorBanner } from '@/components/ui';

export default function Login({ onGoRegister }: { onGoRegister: () => void }) {
  const { signIn, signInDemo } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError('');
    if (!email.trim() || !password) {
      setError('يرجى إدخال البريد الإلكتروني وكلمة المرور');
      return;
    }
    setBusy(true);
    const err = await signIn(email.trim(), password);
    setBusy(false);
    if (err) {
      setError('تعذّر تسجيل الدخول: تحقّق من البريد الإلكتروني وكلمة المرور، أو أنشئ حسابًا جديدًا');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900">تسجيل الدخول</h1>
          <p className="text-sm text-slate-500 mt-1">أدخل بيانات حسابك لإدارة متجرك</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="space-y-4">
            <Field label="البريد الإلكتروني">
              <div className="relative">
                <Mail size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submit()}
                  className="pr-9"
                  placeholder="you@example.com"
                  dir="ltr"
                />
              </div>
            </Field>
            <Field label="كلمة المرور">
              <div className="relative">
                <Lock size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && submit()}
                  className="pr-9"
                  placeholder="••••••••"
                  dir="ltr"
                />
              </div>
            </Field>

            {error && <ErrorBanner message={error} />}

            <Button onClick={submit} disabled={busy} className="w-full justify-center py-2.5">
              <LogIn size={16} />
              {busy ? 'جارٍ المعالجة…' : 'دخول'}
            </Button>

            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setError('');
                setBusy(true);
                const err = await signInDemo();
                setBusy(false);
                if (err) {
                  setError(
                    err.toLowerCase().includes('anonymous')
                      ? 'الدخول التجريبي غير مفعّل: افتح Supabase ← Authentication ← Providers ← Anonymous وفعّله، أو سجّل بحساب بريد إلكتروني'
                      : err,
                  );
                }
              }}
              className="w-full py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <FlaskConical size={15} /> دخول تجريبي فوري (بدون بريد)
            </button>

            <div className="border-t border-slate-100 pt-4 text-center">
              <p className="text-xs text-slate-500 mb-2">ليس لديك حساب بعد؟</p>
              <button
                type="button"
                onClick={onGoRegister}
                className="text-sm font-semibold text-slate-900 hover:underline inline-flex items-center gap-1"
              >
                <UserPlus size={15} /> إنشاء حساب جديد
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
