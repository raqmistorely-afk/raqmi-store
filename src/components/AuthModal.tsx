import { useState } from 'react';
import { X, Mail, Lock, Loader2, Store } from 'lucide-react';
import { supabase } from '../supabase';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSignedIn: () => void;
}

export function AuthModal({ open, onClose, onSignedIn }: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const submit = async () => {
    if (!email.trim() || password.length < 6) {
      setError('أدخل بريداً صحيحاً وكلمة مرور من 6 أحرف على الأقل');
      return;
    }
    setBusy(true);
    setError('');
    const { error: authError } =
      mode === 'signup'
        ? await supabase.auth.signUp({ email: email.trim(), password })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (authError) {
      setError(
        authError.message.includes('already registered') || authError.message.includes('exists')
          ? 'هذا البريد مسجل مسبقاً — جرّب تسجيل الدخول'
          : authError.message.includes('Invalid login')
            ? 'البريد أو كلمة المرور غير صحيحة'
            : 'تعذر إكمال العملية، حاول مرة أخرى'
      );
      return;
    }
    onSignedIn();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-md" onClick={onClose} />
      <div className="animate-pop glass relative w-full max-w-sm rounded-3xl p-7">
        <button onClick={onClose} className="absolute left-4 top-4 rounded-full p-2 text-ink/40 transition hover:bg-ink/5 hover:text-ink" aria-label="إغلاق">
          <X size={18} />
        </button>
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-brand gold-ring">
          <Store size={24} />
        </div>
        <h3 className="text-center text-lg font-bold text-ink">{mode === 'signup' ? 'أنشئ متجرك مجاناً' : 'مرحباً بعودتك'}</h3>
        <p className="mt-1 text-center text-xs text-ink/50">
          {mode === 'signup' ? 'سجّل الآن وسنجهّز متجرك الجاهز خلال ثوانٍ' : 'سجّل الدخول لإدارة متجرك'}
        </p>

        <div className="mt-5 space-y-3">
          <label className="flex items-center gap-2 rounded-2xl border border-ink/10 bg-white/80 px-4">
            <Mail size={16} className="shrink-0 text-ink/40" />
            <input
              dir="ltr"
              type="email"
              className="field-pearl !border-0 !bg-transparent !px-0 text-left"
              placeholder="البريد الإلكتروني"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="flex items-center gap-2 rounded-2xl border border-ink/10 bg-white/80 px-4">
            <Lock size={16} className="shrink-0 text-ink/40" />
            <input
              dir="ltr"
              type="password"
              className="field-pearl !border-0 !bg-transparent !px-0 text-left"
              placeholder="كلمة المرور (6 أحرف على الأقل)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
            />
          </label>
          {error && <p className="rounded-xl bg-red-500/10 px-3 py-2 text-center text-[11px] font-semibold text-red-500">{error}</p>}
          <button onClick={submit} disabled={busy} className="btn-cta flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold disabled:opacity-60">
            {busy ? <Loader2 size={17} className="animate-spin" /> : mode === 'signup' ? 'إنشاء متجري الآن' : 'تسجيل الدخول'}
          </button>
        </div>

        <button
          onClick={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setError(''); }}
          className="mt-4 w-full text-center text-[11px] font-semibold text-gold-deep transition hover:opacity-75"
        >
          {mode === 'signup' ? 'لدي حساب بالفعل — تسجيل الدخول' : 'ليس لدي حساب — أنشئ متجرك مجاناً'}
        </button>
      </div>
    </div>
  );
}
