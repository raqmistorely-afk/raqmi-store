import { useState } from 'react';
import { X, Loader2, CheckCircle2, Send } from 'lucide-react';
import { supabase } from '../supabase';
import { useToast } from './Toast';

interface SupportModalProps {
  open: boolean;
  onClose: () => void;
  initialType?: string;
}

const REQUEST_TYPES = ['استفسار عام', 'طلب تفعيل باقة Pro'];

export function SupportModal({ open, onClose, initialType = 'استفسار عام' }: SupportModalProps) {
  const toast = useToast();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [type, setType] = useState(initialType);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (!open) return null;

  const submit = async () => {
    if (!name.trim() || !contact.trim() || !message.trim()) {
      toast('يرجى تعبئة الاسم ووسيلة التواصل والرسالة', 'error');
      return;
    }
    setBusy(true);
    const { error } = await supabase.from('support_messages').insert({
      sender_name: name.trim(),
      contact_info: contact.trim(),
      request_type: type,
      message: message.trim(),
    });
    setBusy(false);
    if (error) {
      toast('تعذر إرسال الرسالة، حاول مرة أخرى', 'error');
      return;
    }
    setDone(true);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-5">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-md" onClick={onClose} />
      <div className="animate-pop glass relative w-full max-w-md rounded-3xl p-7">
        <button onClick={onClose} className="absolute left-4 top-4 rounded-full p-2 text-ink/40 transition hover:bg-ink/5 hover:text-ink" aria-label="إغلاق">
          <X size={18} />
        </button>

        {done ? (
          <div className="py-6 text-center">
            <CheckCircle2 size={44} className="mx-auto text-emerald-500" />
            <h3 className="mt-4 text-lg font-bold text-ink">تم إرسال رسالتك بنجاح</h3>
            <p className="mt-2 text-xs leading-relaxed text-ink/55">
              {type === 'طلب تفعيل باقة Pro'
                ? 'سيتواصل معك فريقنا خلال ساعات لتأكيد الدفع وتفعيل عضويتك فوراً.'
                : 'شكراً لتواصلك مع متجر رقمي — سنرد عليك في أقرب وقت.'}
            </p>
            <button onClick={onClose} className="btn-cta mt-6 w-full py-3 text-sm font-semibold">إغلاق</button>
          </div>
        ) : (
          <>
            <h3 className="text-lg font-bold text-ink">{type === 'طلب تفعيل باقة Pro' ? 'طلب تفعيل باقة Pro' : 'تواصل معنا'}</h3>
            <p className="mt-1 text-xs text-ink/50">اكتب لنا وسنعود إليك بأسرع وقت</p>

            <div className="mt-5 space-y-3">
              <input className="field-pearl" placeholder="الاسم الكامل" value={name} onChange={(e) => setName(e.target.value)} />
              <input dir="ltr" className="field-pearl !text-left" placeholder="رقم الهاتف أو البريد الإلكتروني" value={contact} onChange={(e) => setContact(e.target.value)} />
              <div className="grid grid-cols-2 gap-2">
                {REQUEST_TYPES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setType(t)}
                    className={`rounded-2xl border px-3 py-2.5 text-[11px] font-semibold transition ${
                      type === t ? 'border-gold bg-gold/10 text-gold-deep' : 'border-ink/10 bg-white/70 text-ink/60'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <textarea rows={4} className="field-pearl resize-none" placeholder="رسالتك..." value={message} onChange={(e) => setMessage(e.target.value)} />
              <button onClick={submit} disabled={busy} className="btn-cta flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold disabled:opacity-60">
                {busy ? <Loader2 size={17} className="animate-spin" /> : <><Send size={15} /> إرسال الطلب</>}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
