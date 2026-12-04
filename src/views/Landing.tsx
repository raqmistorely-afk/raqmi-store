import { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Coffee,
  Crown,
  Flame,
  MapPin,
  MessageCircle,
  Navigation,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Smartphone,
  Store,
  TrendingUp,
  Wand2,
  Zap,
} from 'lucide-react';
import { THEMES, THEME_SWATCH } from '../themes';
import { ViewId } from '../types';

interface LandingProps {
  onNavigate: (v: ViewId) => void;
  onUpgrade: () => void;
  onGenerate: (idea: string) => void;
  onProActivate: () => void;
  pendingIdea: string | null;
  onIdeaConsumed: () => void;
}

const FEATURES = [
  { icon: Wand2, title: 'إنشاء بالذكاء الاصطناعي', desc: 'اكتب فكرة مشروعك وشاهد متجرك يُبنى أمامك في 3 ثوانٍ' },
  { icon: MessageCircle, title: 'طلبات واتساب فورية', desc: 'فواتير عربية منسّقة تصل مباشرة إلى واتساب متجرك' },
  { icon: Smartphone, title: 'ستوريز 24 ساعة', desc: 'عروض يومية متلاشية تزيد التفاعل والمبيعات' },
  { icon: BadgeCheck, title: 'بطولة ولاء ذكية', desc: 'كارت نجوم ذهبي يكافئ عملاءك بعد كل طلب بدون تطبيق' },
  { icon: Zap, title: 'مفاوض خصومات AI', desc: 'عروض حزم ذكية تُطبّق مباشرة على السلة' },
  { icon: Navigation, title: 'GPS ودفع مرن', desc: 'رسوم توصيل حسب المدينة وموقع العميل بضغطة واحدة' },
];

const FAQS = [
  ['هل أحتاج إلى تطبيق أو خبرة تقنية؟', 'لا. متجر رقمي مصمم ليعمل من المتصفح، وتقدر تبني متجرك وتدير طلباتك بدون أي خبرة تقنية.'],
  ['هل توجد عمولة على الطلبات؟', 'لا توجد عمولة على طلباتك. العميل يرسل الفاتورة مباشرة إلى واتساب متجرك.'],
  ['هل أستطيع تغيير تصميم متجري لاحقاً؟', 'نعم، تقدر تبدّل بين 10 ثيمات عالمية من لوحة التاجر في أي وقت.'],
];

export function Landing({ onNavigate, onUpgrade, onGenerate, onProActivate, pendingIdea, onIdeaConsumed }: LandingProps) {
  const [idea, setIdea] = useState('');
  const [building, setBuilding] = useState(false);

  const generate = () => {
    setBuilding(true);
    setTimeout(() => {
      setBuilding(false);
      onGenerate(idea.trim() || 'متجر عطور فاخرة في طرابلس');
    }, 900);
  };

  return (
    <div className="pb-32">
      <section id="hero" className="relative overflow-hidden px-5 pb-12 pt-12 sm:pb-16 sm:pt-20">
        <div className="editorial-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="aurora-blob -top-24 left-1/2 h-96 w-[36rem] -translate-x-1/2 bg-champagne/80" />
        <div className="relative mx-auto max-w-6xl text-center">
          <div className="mx-auto flex w-fit items-center gap-2 rounded-full border border-gold/35 bg-white/70 px-4 py-2 text-xs font-semibold text-brand shadow-sm backdrop-blur">
            <Sparkles size={14} className="text-gold-deep" /> أدوات رقمية ذكية لأصحاب المشاريع
          </div>
          <h1 className="mx-auto mt-7 max-w-3xl text-4xl font-bold leading-[1.25] tracking-tight text-brand sm:text-6xl">
            متجرك الذكي..<br />
            <span className="text-gold-deep">يبيع عنك آليًا</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-[2] text-slate sm:text-lg">
            أنشئ متجرك الاحترافي بالذكاء الاصطناعي في 3 ثوانٍ واستقبل طلباتك مرتبة على واتساب بدون عمولات.
          </p>

          <FloatingShowcase />

          <div className="relative z-10 mx-auto mt-7 max-w-2xl">
            <div className="flex items-center rounded-full border border-white bg-white/95 p-2 shadow-[0_14px_36px_rgba(11,59,43,0.12)] backdrop-blur-xl">
              <input
                value={idea}
                onChange={(event) => setIdea(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && generate()}
                placeholder="اكتب اسم متجرك أو فكرته..."
                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-brand outline-none placeholder:text-slate/45 sm:text-base"
              />
              <button onClick={generate} disabled={building} className="btn-gold-soft flex h-12 w-12 shrink-0 items-center justify-center text-brand" aria-label="أنشئ متجرك">
                {building ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand/30 border-t-brand" /> : <Sparkles size={20} />}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2 text-[11px] text-slate/60">
              {['عطور فاخرة', 'قهوة مختصة', 'متجر عبايات'].map((prompt) => (
                <button key={prompt} onClick={() => setIdea(prompt)} className="rounded-full border border-brand/10 bg-white/55 px-3 py-1 transition hover:border-gold/50 hover:text-brand">
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-5">
        <div className="mx-auto grid max-w-5xl grid-cols-3 gap-3 rounded-3xl border border-white bg-white/70 p-5 text-center shadow-[0_8px_30px_rgba(11,59,43,0.05)] backdrop-blur-xl sm:p-7">
          {[
            [TrendingUp, '+4,800', 'تاجر عربي'],
            [ShoppingBag, '+120K', 'طلب عبر واتساب'],
            [Zap, '3 ثوانٍ', 'لإنشاء المتجر'],
          ].map(([Icon, value, label]) => (
            <div key={label as string}>
              <Icon size={17} className="mx-auto mb-2 text-gold-deep" />
              <p className="text-xl font-bold text-brand sm:text-2xl">{value as string}</p>
              <p className="mt-1 text-[11px] text-slate/60">{label as string}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-5 pt-20">
        <div className="max-w-xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-deep">من الفكرة إلى الطلب</p>
          <h2 className="mt-3 text-3xl font-bold leading-tight text-brand sm:text-4xl">كل أدوات مشروعك،<br />مرتبة في تجربة واحدة.</h2>
          <p className="mt-4 text-sm leading-relaxed text-slate">واجهة هادئة تساعدك على التركيز في نمو مشروعك، وميزات ذكية تختصر عليك التفاصيل اليومية.</p>
        </div>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="glass group p-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_44px_rgba(11,59,43,0.1)]">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-gold/35 bg-gold/10 text-brand transition group-hover:bg-brand group-hover:text-white">
                <feature.icon size={19} />
              </div>
              <h3 className="mt-5 text-base font-bold text-brand">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate/75">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-5xl scroll-mt-24 px-5 pt-20">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-deep">ببساطة وشفافية</p>
          <h2 className="mt-3 text-3xl font-bold leading-snug text-brand sm:text-4xl">
            أطلق متجرك مجانًا.<br />وضاعف مبيعاتك.
          </h2>
        </div>
        <div className="mt-9 grid gap-5 sm:grid-cols-2">
          <div className="glass p-7">
            <p className="text-sm font-bold text-brand">الباقة المجانية</p>
            <p className="mt-2 text-4xl font-bold text-brand">0 <span className="text-sm font-normal text-slate/60">دائماً</span></p>
            <ul className="mt-6 space-y-3 text-sm text-slate">
              {['حتى 3 منتجات', 'ثيم لؤلؤي زجاجي', 'الطلبات عبر واتساب', 'ستوريز 24 ساعة', 'بطاقة ولاء للعملاء'].map((item) => <li key={item} className="flex items-center gap-2"><Check size={15} className="text-gold-deep" /> {item}</li>)}
            </ul>
            <button onClick={() => onNavigate('builder')} className="mt-7 w-full rounded-full border border-brand/15 py-3 text-sm font-semibold text-brand transition hover:bg-brand/5">ابدأ مجاناً</button>
          </div>
          <div className="relative rounded-3xl border-2 border-gold/55 bg-white/85 p-7 shadow-[0_18px_44px_rgba(11,59,43,0.08)] backdrop-blur-xl">
            <span className="absolute -top-3 right-6 flex items-center gap-1 rounded-full bg-gold px-3 py-1 text-[11px] font-bold text-brand"><Crown size={12} /> الأكثر طلباً</span>
            <p className="flex items-center gap-2 text-sm font-bold text-brand"><Crown size={16} className="text-gold-deep" /> عضوية Pro مدى الحياة</p>
            <p className="mt-2 text-4xl font-bold text-brand">$19 <span className="text-sm font-normal text-slate/60">دفعة واحدة</span></p>
            <ul className="mt-6 space-y-3 text-sm text-slate">
              {['منتجات غير محدودة', '10 ثيمات عالمية فاخرة', 'كاتب الوصف بالذكاء الاصطناعي', 'رمز QR وبكسل التتبع', 'مفاوض الخصومات الذكي'].map((item) => <li key={item} className="flex items-center gap-2"><Check size={15} className="text-gold-deep" /> {item}</li>)}
            </ul>
            <button onClick={onProActivate} className="btn-cta mt-7 flex w-full items-center justify-center gap-2 py-3 text-sm font-semibold"><Crown size={16} /> احصل على Pro — $19 للأبد</button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-20">
        <div className="flex items-end justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-deep">مزاج علامتك</p><h2 className="mt-3 text-3xl font-bold text-brand">10 تصاميم عالمية</h2></div>
          <button onClick={() => onNavigate('builder')} className="hidden items-center gap-2 text-sm font-semibold text-brand sm:flex">خصص متجرك <ArrowLeft size={16} /></button>
        </div>
        <div className="no-scrollbar mt-7 flex gap-3 overflow-x-auto pb-2">
          {THEMES.map((theme) => {
            const swatch = THEME_SWATCH[theme.id];
            return <div key={theme.id} className="w-32 shrink-0"><div className={`relative h-32 w-32 overflow-hidden rounded-3xl border ${theme.pro ? 'border-gold/50' : 'border-brand/10'} shadow-sm`} style={{ background: swatch.page }}><div className="absolute inset-x-3 top-3 space-y-2"><div className="h-2 w-3/4 rounded-full" style={{ background: swatch.card }} /><div className="h-2 w-1/2 rounded-full opacity-60" style={{ background: swatch.card }} /></div><div className="absolute inset-x-3 bottom-3 h-5 rounded-full" style={{ background: swatch.button }} />{theme.pro && <span className="absolute left-2 top-2 text-xs">👑</span>}</div><p className="mt-2 truncate text-center text-xs font-semibold text-slate/70">{theme.name}</p></div>;
          })}
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-5 pt-20">
        <div className="text-center"><p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-deep">أسئلة شائعة</p><h2 className="mt-3 text-3xl font-bold text-brand">كل شيء واضح من البداية.</h2></div>
        <div className="mt-7 space-y-3">{FAQS.map(([question, answer]) => <details key={question} className="glass group p-5"><summary className="cursor-pointer list-none text-sm font-bold text-brand">{question}<span className="float-left text-gold-deep transition group-open:rotate-45">+</span></summary><p className="mt-3 text-sm leading-relaxed text-slate/75">{answer}</p></details>)}</div>
      </section>

      <section id="contact" className="mx-auto max-w-5xl scroll-mt-24 px-5 pb-10 pt-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-brand p-8 text-center text-white shadow-[0_20px_50px_rgba(11,59,43,0.2)] sm:p-14">
          <div className="aurora-blob -top-28 left-1/2 h-72 w-72 -translate-x-1/2 bg-gold/20" />
          <ShieldCheck className="relative mx-auto text-gold-light" size={34} />
          <h2 className="relative mt-5 text-3xl font-bold">جاهز تخلي مشروعك يبيع عنك؟</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/70">ابدأ مجاناً، وابنِ تجربة رقمية تليق بعلامتك التجارية من أول يوم.</p>
          <button onClick={generate} className="btn-gold-soft relative mx-auto mt-7 flex items-center gap-2 px-8 py-3.5 text-sm font-bold"><Sparkles size={18} /> أنشئ متجرك الآن</button>
        </div>
        <p className="py-10 text-center text-xs text-slate/45">متجر رقمي © 2026 — أدوات رقمية ذكية لإدارة وتنظيم مشروعك</p>
      </section>
    </div>
  );
}

function FloatingShowcase() {
  return (
    <div className="relative mx-auto mt-12 min-h-[380px] max-w-5xl sm:min-h-[440px]">
      <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-champagne/70 blur-3xl" />
      <div className="animate-float-slow relative z-10 mx-auto w-[230px] rounded-[2.4rem] border-[6px] border-brand/15 bg-brand p-2 shadow-[0_28px_60px_rgba(11,59,43,0.22)] sm:w-[260px]">
        <div className="overflow-hidden rounded-[1.9rem] bg-[#FBF9F5]">
          <div className="bg-brand px-4 pb-5 pt-6 text-center text-white">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-xl">✦</div>
            <p className="mt-2 text-sm font-bold">عطور وفنجان</p>
            <p className="mt-1 text-[9px] text-white/65">فخامة تصل إلى بابك</p>
          </div>
          <div className="space-y-2.5 p-3 text-right">
            <ShowcaseProduct icon={Flame} title="دهن العود الملكي" price="259 د.ل" />
            <ShowcaseProduct icon={Coffee} title="قهوة بالزعفران" price="85 د.ل" />
            <div className="rounded-2xl border border-gold/30 bg-white p-3"><div className="flex items-center justify-between"><span className="text-[10px] font-bold text-brand">بطولة الولاء</span><span className="text-[9px] text-gold-deep">3 / 5</span></div><div className="mt-2 flex gap-1"><span className="h-2 flex-1 rounded-full bg-gold" /><span className="h-2 flex-1 rounded-full bg-gold" /><span className="h-2 flex-1 rounded-full bg-gold" /><span className="h-2 flex-1 rounded-full bg-brand/10" /><span className="h-2 flex-1 rounded-full bg-brand/10" /></div></div>
            <button className="w-full rounded-full bg-brand py-2 text-[10px] font-bold text-white">اطلب عبر واتساب</button>
          </div>
        </div>
      </div>

      <div className="showcase-float absolute left-0 top-4 hidden w-56 rounded-2xl border border-white bg-white/90 p-4 text-right shadow-[0_12px_32px_rgba(11,59,43,0.08)] backdrop-blur-xl md:block">
        <div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F8E7E1] text-lg">✦</span><div><p className="text-[10px] text-slate/55">الأكثر مبيعاً</p><p className="text-xs font-bold text-brand">دهن العود الملكي</p></div></div><p className="mt-3 text-sm font-bold text-gold-deep">259 د.ل <span className="text-[10px] font-normal text-slate/45 line-through">320 د.ل</span></p>
      </div>
      <div className="showcase-float absolute right-0 top-12 hidden w-56 rounded-2xl border border-white bg-white/90 p-4 text-right shadow-[0_12px_32px_rgba(11,59,43,0.08)] backdrop-blur-xl md:block">
        <div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F2E8D5] text-lg"><Coffee size={17} className="text-[#8A5A2B" /></span><div><p className="text-[10px] text-slate/55">وصل حديثاً</p><p className="text-xs font-bold text-brand">قهوة مختصة</p></div></div><p className="mt-3 text-sm font-bold text-gold-deep">85 د.ل</p>
      </div>
      <div className="showcase-float absolute bottom-8 left-4 hidden items-center gap-2 rounded-full border border-white bg-white/90 px-4 py-3 text-right shadow-[0_12px_32px_rgba(11,59,43,0.08)] backdrop-blur-xl md:flex"><MessageCircle size={18} className="text-[#25D366" /><div><p className="text-[10px] text-slate/55">طلب جديد عبر واتساب</p><p className="text-xs font-bold text-brand">+245 د.ل</p></div></div>
      <div className="showcase-float absolute bottom-5 right-4 hidden items-center gap-2 rounded-full border border-gold/35 bg-white/90 px-4 py-3 text-right shadow-[0_12px_32px_rgba(11,59,43,0.08)] backdrop-blur-xl md:flex"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold/15"><MapPin size={16} className="text-gold-deep" /></span><div><p className="text-[10px] text-slate/55">موقع العميل</p><p className="text-xs font-bold text-brand">GPS محدد</p></div></div>
      <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 gap-2 text-[10px] text-slate/55 md:hidden"><span className="rounded-full border border-brand/10 bg-white/80 px-3 py-1.5"><MessageCircle size={12} className="mr-1 inline text-[#25D366" /> طلب واتساب +245 د.ل</span><span className="rounded-full border border-gold/30 bg-white/80 px-3 py-1.5"><Navigation size={12} className="mr-1 inline text-gold-deep" /> GPS العميل</span></div>
    </div>
  );
}

function ShowcaseProduct({ icon: Icon, title, price }: { icon: typeof Flame; title: string; price: string }) {
  return <div className="flex items-center gap-2 rounded-2xl border border-brand/10 bg-white p-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand/5"><Icon size={15} className="text-gold-deep" /></span><div className="min-w-0 flex-1"><p className="truncate text-[10px] font-bold text-brand">{title}</p><p className="text-[10px] font-bold text-gold-deep">{price}</p></div><span className="rounded-full bg-brand px-2 py-1 text-[8px] font-bold text-white">أضف</span></div>;
}
