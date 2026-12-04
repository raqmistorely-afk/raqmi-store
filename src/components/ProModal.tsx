import { X, Check, Crown } from 'lucide-react';

interface ProModalProps {
  open: boolean;
  onClose: () => void;
  onUpgrade: () => void;
  reason: string;
}

export function ProModal({ open, onClose, onUpgrade, reason }: ProModalProps) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-5">
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-md" onClick={onClose} />
      <div className="animate-pop glass relative w-full max-w-md rounded-3xl p-8 text-center">
        <button
          onClick={onClose}
          className="absolute left-4 top-4 rounded-full p-2 text-ink/40 transition hover:bg-ink/5 hover:text-ink"
          aria-label="إغلاق"
        >
          <X size={18} />
        </button>
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 text-3xl gold-ring">
          👑
        </div>
        <h3 className="text-xl font-bold text-ink">هذه الميزة حصريّة لعضوية Pro</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink/60">{reason}</p>
        <div className="mt-4 rounded-2xl border border-gold/30 bg-gold/5 p-4">
          <p className="text-3xl font-bold gold-text">$19</p>
          <p className="mt-1 text-xs text-ink/50">دفعة واحدة فقط • ملكية مدى الحياة • بدون اشتراك شهري</p>
        </div>
        <ul className="mt-5 space-y-2 text-right text-xs text-ink/70">
          {['جميع الثيمات العشرة الفاخرة', 'منتجات غير محدودة', 'كاتب الوصف بالذكاء الاصطناعي', 'إزالة شارة "تم الإنشاء بواسطة"'].map((i) => (
            <li key={i} className="flex items-center gap-2">
              <Check size={14} className="text-gold-deep" /> {i}
            </li>
          ))}
        </ul>
        <button onClick={onUpgrade} className="btn-cta mt-6 w-full py-3.5 text-sm font-bold">
          <span className="flex items-center justify-center gap-2"><Crown size={16} /> ترقية حسابي إلى Pro الآن</span>
        </button>
        <p className="mt-3 rounded-xl bg-gold/10 px-3 py-2 text-[11px] leading-relaxed text-ink/60">
          الدفع متاح عبر <span className="font-bold text-gold-deep">موبي كاش</span> أو <span className="font-bold text-gold-deep">سداد</span> أو التحويل البنكي — اضغط الزر وسنعالج تفعيلك عبر واتساب خلال دقائق.
        </p>
        <p className="mt-2 text-[11px] text-ink/40">أكثر من 4,800 تاجر عربي اختاروا Pro بالفعل</p>
      </div>
    </div>
  );
}
