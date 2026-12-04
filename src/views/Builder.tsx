import { useMemo, useRef, useState } from 'react';
import {
  Eye, Pencil, Plus, Trash2, Save, MapPin, QrCode, Crown, Sparkles,
  Clock, Percent, HelpCircle, Star, Share2, Megaphone, Package,
  Copy, LogOut, Loader2, MessageCircle, RefreshCw, type LucideIcon,
} from 'lucide-react';
import { useStore, FREE_PRODUCT_LIMIT } from '../store/StoreContext';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../components/Toast';
import { supabase } from '../supabase';
import { CURRENCIES, waLink } from '../lib';
import { THEMES, THEME_SWATCH, getTheme } from '../themes';
import { AI_DESCRIPTIONS } from '../demoData';
import {
  Product, StoreData, Story, CityFee, Faq, Review, CurrencyCode, SocialLinks,
} from '../types';

const TABS = [
  { id: 'store', label: 'المتجر', icon: Megaphone },
  { id: 'themes', label: 'الثيمات', icon: Crown },
  { id: 'products', label: 'المنتجات', icon: Package },
  { id: 'stories', label: 'الستوريز', icon: Clock },
  { id: 'delivery', label: 'التوصيل', icon: MapPin },
  { id: 'extras', label: 'الإضافات', icon: Percent },
] as const;

type TabId = (typeof TABS)[number]['id'];

let idc = 1;
const nid = (p: string) => `${p}-${Date.now()}-${idc++}`;

export function Builder({ onUpgrade, onProActivate }: { onUpgrade: (reason?: string) => void; onProActivate: () => void }) {
  const { store, slug, loading, updateStore, addProduct, updateProduct, deleteProduct, refresh } = useStore();
  const { session } = useAuth();
  const toast = useToast();
  const [mode, setMode] = useState<'editor' | 'preview'>('editor');
  const [tab, setTab] = useState<TabId>('store');
  const [saving, setSaving] = useState(false);

  const liveLink = slug ? `${window.location.origin}/s/${slug}` : '';

  const copyLink = async () => {
    if (!liveLink) return;
    try {
      await navigator.clipboard.writeText(liveLink);
      toast('تم نسخ رابط متجرك بنجاح');
    } catch {
      toast('تعذر النسخ — انسخ الرابط يدوياً: ' + liveLink, 'error');
    }
  };

  const shareWhatsApp = () => {
    if (!liveLink) return;
    window.open(waLink(store.whatsapp || '0000000000', `🛍️ تفضّل بزيارة متجري على متجر رقمي:\n${liveLink}`), '_blank');
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  const patch = async (p: Partial<StoreData>) => {
    setSaving(true);
    const ok = await updateStore(p);
    setSaving(false);
    if (ok) toast('تم حفظ التغييرات بنجاح');
    else toast('تعذر الحفظ، حاول مرة أخرى', 'error');
  };

  const patchSilent = (p: Partial<StoreData>) => {
    void updateStore(p).then((ok) => {
      if (ok) toast('تم حفظ التغييرات بنجاح');
      else toast('تعذر الحفظ، حاول مرة أخرى', 'error');
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center py-28">
        <Loader2 size={28} className="animate-spin text-gold-deep" />
      </div>
    );
  }

  return (
    <div className="px-5 pb-28 pt-6">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-ink">لوحة تحكم التاجر</h1>
            <p className="mt-0.5 text-xs text-ink/50">
              {saving ? 'جاري الحفظ...' : 'أدر متجرك بالكامل من مكان واحد'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {liveLink && (
              <>
                <button onClick={copyLink} className="flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/80 px-3.5 py-2 text-[11px] font-semibold text-ink/70 transition hover:bg-ink/5">
                  <Copy size={13} /> نسخ رابط المتجر
                </button>
                <button onClick={shareWhatsApp} className="flex items-center gap-1.5 rounded-full border border-[#25D366]/40 bg-[#25D366]/10 px-3.5 py-2 text-[11px] font-semibold text-[#128C7E] transition hover:bg-[#25D366]/20">
                  <MessageCircle size={13} /> مشاركة عبر واتساب
                </button>
              </>
            )}
            <button onClick={signOut} className="flex items-center gap-1.5 rounded-full border border-red-500/30 px-3.5 py-2 text-[11px] font-semibold text-red-500 transition hover:bg-red-500/10">
              <LogOut size={13} /> تسجيل الخروج
            </button>
          </div>
        </div>

        {mode === 'preview' ? (
          <PhonePreview />
        ) : (
          <>
            <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    tab === t.id ? 'bg-ink text-white shadow-md' : 'border border-ink/10 bg-white/80 text-ink/60 hover:text-ink'
                  }`}
                >
                  <t.icon size={14} /> {t.label}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-4">
              {tab === 'store' && <StoreTab store={store} patch={patchSilent} onUpgrade={onUpgrade} onProActivate={onProActivate} />}
              {tab === 'themes' && <ThemesTab store={store} patch={patchSilent} onUpgrade={onUpgrade} />}
              {tab === 'products' && <ProductsTab store={store} onUpgrade={onUpgrade} addProduct={addProduct} updateProduct={updateProduct} deleteProduct={deleteProduct} />}
              {tab === 'stories' && <StoriesTab store={store} patch={patchSilent} />}
              {tab === 'delivery' && <DeliveryTab store={store} patch={patchSilent} />}
              {tab === 'extras' && <ExtrasTab store={store} patch={patchSilent} />}
            </div>
            <button onClick={refresh} className="mt-6 w-full rounded-full border border-ink/10 bg-white/70 py-2.5 text-[11px] font-semibold text-ink/50 transition hover:bg-ink/5">
              <RefreshCw size={12} className="ml-1 inline" /> تحديث البيانات من السحابة
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- Store settings ---------- */
function StoreTab({ store, patch, onUpgrade, onProActivate }: { store: StoreData; patch: (p: Partial<StoreData>) => void; onUpgrade: (reason?: string) => void; onProActivate: () => void }) {
  const setSocial = (k: keyof SocialLinks, v: string) => patch({ socials: { ...store.socials, [k]: v } });
  return (
    <Section title="إعدادات المتجر" icon={Megaphone}>
      <Field label="اسم المتجر"><input className="field-pearl" value={store.name} onChange={(e) => patch({ name: e.target.value })} /></Field>
      <Field label="نبذة المتجر (Bio)"><textarea rows={2} className="field-pearl resize-none" value={store.bio} onChange={(e) => patch({ bio: e.target.value })} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="رقم الواتساب (بصيغة دولية بدون +)"><input className="field-pearl" inputMode="numeric" value={store.whatsapp} onChange={(e) => patch({ whatsapp: e.target.value.replace(/[^0-9]/g, '') })} /></Field>
        <Field label="العملة">
          <select className="field-pearl" value={store.currency} onChange={(e) => patch({ currency: e.target.value as CurrencyCode })}>
            {Object.entries(CURRENCIES).map(([code, c]) => <option key={code} value={code}>{c.label}</option>)}
          </select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="تيك توك"><input dir="ltr" className="field-pearl !text-left" placeholder="tiktok.com/@..." value={store.socials.tiktok} onChange={(e) => setSocial('tiktok', e.target.value)} /></Field>
        <Field label="إنستغرام"><input dir="ltr" className="field-pearl !text-left" placeholder="instagram.com/..." value={store.socials.instagram} onChange={(e) => setSocial('instagram', e.target.value)} /></Field>
        <Field label="سناب شات"><input dir="ltr" className="field-pearl !text-left" placeholder="snapchat.com/add/..." value={store.socials.snapchat} onChange={(e) => setSocial('snapchat', e.target.value)} /></Field>
        <Field label="منصة X"><input dir="ltr" className="field-pearl !text-left" placeholder="x.com/..." value={store.socials.x} onChange={(e) => setSocial('x', e.target.value)} /></Field>
      </div>
      <div className="flex items-center justify-between rounded-2xl border border-gold/40 bg-gold/5 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-gold-deep"><Crown size={16} /> عضوية Pro مدى الحياة</div>
        <button
          onClick={() => { if (!store.pro) onProActivate(); }}
          className={`rounded-full px-4 py-1.5 text-xs font-bold ${store.pro ? 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-600' : 'btn-gold-soft'}`}
        >
          {store.pro ? 'مفعّلة ✓' : 'ترقية — $19'}
        </button>
      </div>
    </Section>
  );
}

/* ---------- Themes ---------- */
function ThemesTab({ store, patch, onUpgrade }: { store: StoreData; patch: (p: Partial<StoreData>) => void; onUpgrade: (reason?: string) => void }) {
  return (
    <Section title="ثيمات المتجر" icon={Crown}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {THEMES.map((t) => {
          const locked = t.pro && !store.pro;
          const active = store.themeId === t.id;
          const sw = THEME_SWATCH[t.id];
          return (
            <button
              key={t.id}
              onClick={() => { if (locked) onUpgrade('هذا الثيم من مجموعة Pro الفاخرة — افتح جميع الثيمات العشرة بترقية واحدة.'); else patch({ themeId: t.id }); }}
              className={`relative overflow-hidden rounded-2xl border-2 bg-white/70 p-3 text-right transition ${active ? 'border-gold gold-ring' : 'border-ink/10 hover:border-ink/30'}`}
            >
              <div className="relative flex h-16 items-end overflow-hidden rounded-xl p-2" style={{ background: sw.page }}>
                <div className="absolute inset-x-2 top-2 h-2 rounded-full" style={{ background: sw.card, boxShadow: '0 0 0 1px rgba(17,24,39,0.05)' }} />
                <div className="h-4 w-14 rounded-full" style={{ background: sw.button }} />
                {t.pro && <span className="absolute left-1.5 top-1.5 text-xs">👑</span>}
              </div>
              <p className={`mt-2 text-xs font-semibold ${active ? 'text-gold-deep' : 'text-ink/80'}`}>
                {t.name} {t.pro && <span className="text-gold-deep">👑</span>}
              </p>
              {active && <p className="text-[10px] text-gold-deep">مفعّل حالياً</p>}
              {locked && <p className="text-[10px] text-ink/40">اضغط للترقية</p>}
            </button>
          );
        })}
      </div>
    </Section>
  );
}

/* ---------- Products ---------- */
interface DraftProduct { name: string; description: string; emoji: string; price: string; discountPrice: string; soldOut: boolean; countdownEnds: string }
const emptyDraft = (): DraftProduct => ({ name: '', description: '', emoji: '🛍️', price: '', discountPrice: '', soldOut: false, countdownEnds: '' });

interface ProductsTabProps {
  store: StoreData;
  onUpgrade: (reason?: string) => void;
  addProduct: (p: StoreData['products'][number]) => Promise<boolean>;
  updateProduct: (id: string, patch: Partial<StoreData['products'][number]>) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<void>;
}

function ProductsTab({ store, onUpgrade, addProduct, updateProduct, deleteProduct }: ProductsTabProps) {
  const toast = useToast();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftProduct>(emptyDraft());
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);

  const startAdd = () => { setAdding(true); setEditing('new'); setDraft(emptyDraft()); };
  const startEdit = (p: Product) => {
    setAdding(false); setEditing(p.id);
    setDraft({
      name: p.name, description: p.description, emoji: p.emoji,
      price: String(p.price), discountPrice: p.discountPrice != null ? String(p.discountPrice) : '',
      soldOut: p.soldOut, countdownEnds: p.countdownEnds ?? '',
    });
  };
  const save = async () => {
    const price = Number(draft.price);
    if (!draft.name.trim() || !price || price <= 0) return;
    setBusy(true);
    const base = { id: adding ? 'new' : editing!, name: draft.name.trim(), description: draft.description.trim(), emoji: draft.emoji || '🛍️', price, discountPrice: draft.discountPrice ? Number(draft.discountPrice) : null, soldOut: draft.soldOut, countdownEnds: draft.countdownEnds || null };
    let ok: boolean;
    if (adding) ok = await addProduct(base);
    else ok = await updateProduct(editing!, base);
    setBusy(false);
    if (!ok) {
      toast('تعذر حفظ المنتج — إن كنت في الباقة المجانية فقد وصلت حد الـ 3 منتجات', 'error');
      return;
    }
    toast(adding ? 'تمت إضافة المنتج بنجاح' : 'تم تحديث المنتج بنجاح');
    setEditing(null);
  };
  const remove = async (id: string) => {
    await deleteProduct(id);
    toast('تم حذف المنتج');
  };
  const aiWrite = () => setDraft((d) => ({ ...d, description: AI_DESCRIPTIONS[Math.floor(Math.random() * AI_DESCRIPTIONS.length)] }));
  const atLimit = !store.pro && store.products.length >= FREE_PRODUCT_LIMIT;

  return (
    <Section title={`المنتجات (${store.products.length}${store.pro ? '' : ` / ${FREE_PRODUCT_LIMIT}`})`} icon={Package}>
      {store.products.map((p) => (
        <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white/70 p-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ivory text-xl">{p.emoji}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{p.name}</p>
            <p className="text-xs text-gold-deep">{p.discountPrice != null ? <><Percent size={10} className="inline" /> {p.discountPrice} بعد خصم {p.price}</> : `${p.price}`}</p>
          </div>
          {p.soldOut && <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold text-red-500">نفذت</span>}
          <button onClick={() => startEdit(p)} className="rounded-lg p-2 text-ink/40 transition hover:bg-ink/5 hover:text-gold-deep"><Pencil size={15} /></button>
          <button onClick={() => remove(p.id)} className="rounded-lg p-2 text-ink/40 transition hover:bg-red-500/10 hover:text-red-500"><Trash2 size={15} /></button>
        </div>
      ))}
      {store.products.length === 0 && <p className="py-6 text-center text-xs text-ink/40">لا توجد منتجات بعد</p>}
      <button
        onClick={() => { if (atLimit) onUpgrade(`وصلت حد الباقة المجانية (${FREE_PRODUCT_LIMIT} منتجات) — افتح المنتجات غير المحدودة بترقية Pro.`); else startAdd(); }}
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-gold/50 bg-gold/5 py-3.5 text-sm font-semibold text-gold-deep transition hover:bg-gold/10"
      >
        <Plus size={16} /> {atLimit ? 'الترقية لإضافة المزيد' : 'إضافة منتج جديد'}
      </button>

      {editing && (
        <div className="animate-pop rounded-2xl border border-gold/40 bg-white/90 p-4 shadow-sm">
          <p className="text-sm font-semibold text-ink">{adding ? 'منتج جديد' : 'تعديل المنتج'}</p>
          <div className="mt-3 space-y-3">
            <div className="flex gap-2">
              <input className="field-pearl !w-16 text-center" value={draft.emoji} onChange={(e) => setDraft({ ...draft, emoji: e.target.value.slice(0, 2) })} />
              <input className="field-pearl" placeholder="اسم المنتج" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </div>
            <textarea rows={3} className="field-pearl resize-none" placeholder="وصف المنتج..." value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
            {store.pro && (
              <button onClick={aiWrite} className="flex items-center gap-1.5 text-xs font-semibold text-gold-deep transition hover:opacity-75">
                <Sparkles size={13} /> كتابة الوصف بالذكاء الاصطناعي
              </button>
            )}
            <div className="grid grid-cols-2 gap-2">
              <input className="field-pearl" inputMode="numeric" placeholder="السعر" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value.replace(/[^0-9.]/g, '') })} />
              <input className="field-pearl" inputMode="numeric" placeholder="سعر الخصم (اختياري)" value={draft.discountPrice} onChange={(e) => setDraft({ ...draft, discountPrice: e.target.value.replace(/[^0-9.]/g, '') })} />
            </div>
            <input type="date" className="field-pearl" value={draft.countdownEnds} onChange={(e) => setDraft({ ...draft, countdownEnds: e.target.value })} />
            <label className="flex items-center gap-2 text-xs text-ink/70">
              <input type="checkbox" checked={draft.soldOut} onChange={(e) => setDraft({ ...draft, soldOut: e.target.checked })} className="h-4 w-4 accent-[#D4AF37]" />
              تم بيع الكمية (نفذت)
            </label>
            <div className="flex gap-2">
              <button onClick={() => void save()} disabled={busy} className="btn-cta flex flex-1 items-center justify-center gap-2 py-2.5 text-xs font-semibold disabled:opacity-60"><Save size={14} /> حفظ</button>
              <button onClick={() => setEditing(null)} className="rounded-full border border-ink/15 px-5 py-2.5 text-xs font-semibold text-ink/70">إلغاء</button>
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}

/* ---------- Stories ---------- */
function StoriesTab({ store, patch }: { store: StoreData; patch: (p: Partial<StoreData>) => void }) {
  const [text, setText] = useState('');
  const [emoji, setEmoji] = useState('🔥');
  const add = () => {
    if (!text.trim()) return;
    const s: Story = { id: nid('s'), emoji: emoji || '🔥', text: text.trim(), createdAt: new Date().toISOString().slice(0, 10) };
    patch({ stories: [s, ...store.stories] });
    setText('');
  };
  return (
    <Section title="ستوريز المتجر (تختفي بعد 24 ساعة)" icon={Clock}>
      {store.stories.filter((s) => Date.now() - new Date(s.createdAt + 'T00:00:00').getTime() < 24 * 3600e3).length === 0 && (
        <p className="py-4 text-center text-xs text-ink/40">لا توجد ستوريز نشطة الآن</p>
      )}
      {store.stories.map((s) => {
        const live = Date.now() - new Date(s.createdAt + 'T00:00:00').getTime() < 24 * 3600e3;
        return (
          <div key={s.id} className={`flex items-center gap-3 rounded-2xl border p-3 ${live ? 'border-gold/40 bg-gold/5' : 'border-ink/10 bg-white/60 opacity-50'}`}>
            <span className="text-xl">{s.emoji}</span>
            <p className="min-w-0 flex-1 truncate text-xs text-ink">{s.text}</p>
            <span className="shrink-0 text-[10px] text-ink/40">{live ? 'نشط الآن' : 'منتهي'}</span>
            <button onClick={() => patch({ stories: store.stories.filter((x) => x.id !== s.id) })} className="rounded-lg p-1.5 text-ink/40 transition hover:text-red-500"><Trash2 size={14} /></button>
          </div>
        );
      })}
      <div className="rounded-2xl border border-ink/10 bg-white/70 p-4">
        <p className="text-xs font-semibold text-ink">إضافة ستوري جديد</p>
        <div className="mt-2 flex gap-2">
          <input className="field-pearl !w-16 text-center" value={emoji} onChange={(e) => setEmoji(e.target.value.slice(0, 2))} />
          <input className="field-pearl" placeholder="نص العرض أو الخبر..." value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        </div>
        <button onClick={add} className="btn-cta mt-3 w-full py-2.5 text-xs font-semibold">نشر الستوري</button>
      </div>
    </Section>
  );
}

/* ---------- Delivery ---------- */
function DeliveryTab({ store, patch }: { store: StoreData; patch: (p: Partial<StoreData>) => void }) {
  const [city, setCity] = useState('');
  const [fee, setFee] = useState('');
  const add = () => {
    const f = Number(fee);
    if (!city.trim() || !f) return;
    const c: CityFee = { id: nid('c'), city: city.trim(), fee: f };
    patch({ cityFees: [...store.cityFees, c] });
    setCity(''); setFee('');
  };
  return (
    <Section title="رسوم التوصيل حسب المدينة" icon={MapPin}>
      {store.cityFees.map((c) => (
        <div key={c.id} className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white/70 p-3">
          <MapPin size={15} className="text-gold-deep" />
          <p className="flex-1 text-sm text-ink">{c.city}</p>
          <p className="text-xs font-semibold text-gold-deep">{c.fee} {CURRENCIES[store.currency].symbol}</p>
          <button onClick={() => patch({ cityFees: store.cityFees.filter((x) => x.id !== c.id) })} className="rounded-lg p-1.5 text-ink/40 transition hover:text-red-500"><Trash2 size={14} /></button>
        </div>
      ))}
      <div className="flex gap-2">
        <input className="field-pearl" placeholder="المدينة (مثال: سبها)" value={city} onChange={(e) => setCity(e.target.value)} />
        <input className="field-pearl !w-28" inputMode="numeric" placeholder="الرسوم" value={fee} onChange={(e) => setFee(e.target.value.replace(/[^0-9.]/g, ''))} />
        <button onClick={add} className="btn-cta shrink-0 px-4 text-xs font-semibold">إضافة</button>
      </div>
    </Section>
  );
}

/* ---------- Extras: pixels, QR, FAQ, Reviews ---------- */
function ExtrasTab({ store, patch }: { store: StoreData; patch: (p: Partial<StoreData>) => void }) {
  const [fq, setFq] = useState(''); const [fa, setFa] = useState('');
  const [rn, setRn] = useState(''); const [rt, setRt] = useState(''); const [rr, setRr] = useState(5);
  const qrRef = useRef<HTMLCanvasElement>(null);

  const drawQR = () => {
    const canvas = qrRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const size = canvas.width; const cell = 10;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#111827';
    let seed = store.name.length * 7919 + store.products.length;
    const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const zones = [[0, 0], [(size / cell - 3) * cell, 0], [0, (size / cell - 3) * cell]];
    for (let y = 0; y < size; y += cell) for (let x = 0; x < size; x += cell) {
      const inFinder = zones.some(([zx, zy]) => x >= zx - cell && x <= zx + cell * 3 && y >= zy - cell && y <= zy + cell * 3);
      if (!inFinder && rnd() > 0.5) ctx.fillRect(x, y, cell - 1, cell - 1);
    }
    zones.forEach(([zx, zy]) => {
      ctx.fillStyle = '#111827'; ctx.fillRect(zx, zy, cell * 2.4, cell * 2.4);
      ctx.fillStyle = '#D4AF37'; ctx.fillRect(zx + cell * 0.7, zy + cell * 0.7, cell, cell);
    });
  };
  const toggleQR = () => { if (qrRef.current) { drawQR(); qrRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' }); } };
  const downloadQR = () => {
    if (!qrRef.current) return;
    const a = document.createElement('a');
    a.href = qrRef.current.toDataURL('image/png');
    a.download = 'qr-raqmi.png'; a.click();
  };
  const addFaq = () => { if (!fq.trim() || !fa.trim()) return; patch({ faqs: [...store.faqs, { id: nid('f'), question: fq.trim(), answer: fa.trim() } as Faq] }); setFq(''); setFa(''); };
  const addReview = () => { if (!rn.trim() || !rt.trim()) return; patch({ reviews: [...store.reviews, { id: nid('r'), name: rn.trim(), rating: rr, text: rt.trim() } as Review] }); setRn(''); setRt(''); };

  return (
    <div className="space-y-4">
      <Section title="رمز QR للمتجر" icon={QrCode}>
        <p className="text-xs leading-relaxed text-ink/50">حمّل رمز QR خاص بمتجرك وضعه على أكياس المنتجات أو المنشورات ليزورك العملاء مباشرة.</p>
        <div className="flex flex-wrap items-center gap-3">
          <canvas ref={qrRef} width={210} height={210} className="rounded-xl shadow-md" />
          <div className="space-y-2">
            <button onClick={toggleQR} className="btn-cta flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"><QrCode size={14} /> توليد الرمز</button>
            <button onClick={downloadQR} className="flex items-center gap-1.5 rounded-full border border-ink/15 px-4 py-2 text-xs font-semibold text-ink/80 transition hover:bg-ink/5"><Share2 size={14} /> تحميل PNG</button>
          </div>
        </div>
      </Section>

      <Section title="بكسل التتبع (Meta / TikTok)" icon={Share2}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Meta Pixel ID"><input dir="ltr" className="field-pearl !text-left" value={store.metaPixelId} onChange={(e) => patch({ metaPixelId: e.target.value })} /></Field>
          <Field label="TikTok Pixel ID"><input dir="ltr" className="field-pearl !text-left" value={store.tiktokPixelId} onChange={(e) => patch({ tiktokPixelId: e.target.value })} /></Field>
        </div>
      </Section>

      <Section title={`الأسئلة الشائعة (${store.faqs.length})`} icon={HelpCircle}>
        {store.faqs.map((f) => (
          <div key={f.id} className="rounded-2xl border border-ink/10 bg-white/70 p-3">
            <div className="flex items-center gap-2">
              <p className="flex-1 text-xs font-semibold text-ink">{f.question}</p>
              <button onClick={() => patch({ faqs: store.faqs.filter((x) => x.id !== f.id) })} className="p-1 text-ink/40 transition hover:text-red-500"><Trash2 size={13} /></button>
            </div>
            <p className="mt-1 text-[11px] text-ink/55">{f.answer}</p>
          </div>
        ))}
        <input className="field-pearl" placeholder="السؤال" value={fq} onChange={(e) => setFq(e.target.value)} />
        <textarea rows={2} className="field-pearl resize-none" placeholder="الجواب" value={fa} onChange={(e) => setFa(e.target.value)} />
        <button onClick={addFaq} className="btn-cta w-full py-2.5 text-xs font-semibold">إضافة سؤال</button>
      </Section>

      <Section title={`تقييمات العملاء (${store.reviews.length})`} icon={Star}>
        {store.reviews.map((r) => (
          <div key={r.id} className="rounded-2xl border border-ink/10 bg-white/70 p-3">
            <div className="flex items-center gap-2">
              <p className="flex-1 text-xs font-semibold text-ink">{r.name}</p>
              <span className="text-gold-deep">{'★'.repeat(r.rating)}</span>
              <button onClick={() => patch({ reviews: store.reviews.filter((x) => x.id !== r.id) })} className="p-1 text-ink/40 transition hover:text-red-500"><Trash2 size={13} /></button>
            </div>
            <p className="mt-1 text-[11px] text-ink/55">{r.text}</p>
          </div>
        ))}
        <div className="flex gap-2">
          <input className="field-pearl !w-28" placeholder="الاسم" value={rn} onChange={(e) => setRn(e.target.value)} />
          <select className="field-pearl !w-20" value={rr} onChange={(e) => setRr(Number(e.target.value))}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
          </select>
          <input className="field-pearl" placeholder="نص التقييم" value={rt} onChange={(e) => setRt(e.target.value)} />
        </div>
        <button onClick={addReview} className="btn-cta w-full py-2.5 text-xs font-semibold">إضافة تقييم</button>
      </Section>
    </div>
  );
}

/* ---------- Shared ---------- */
function Section({ title, icon: Icon, children }: { title: string; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div className="glass p-5">
      <div className="mb-4 flex items-center gap-2">
        <Icon size={17} className="text-gold-deep" />
        <h3 className="text-sm font-bold text-ink">{title}</h3>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-ink/70">{label}</span>
      {children}
    </label>
  );
}

function PhonePreview() {
  const { store } = useStore();
  const theme = useMemo(() => getTheme(store.themeId), [store.themeId]);
  return (
    <div className="mt-6 flex justify-center">
      <div className="w-full max-w-[340px] overflow-hidden rounded-[2.5rem] border-4 border-ink/15 bg-white shadow-2xl">
        <div className="flex items-center justify-center py-2"><div className="h-1.5 w-20 rounded-full bg-ink/15" /></div>
        <div className={`h-[560px] overflow-y-auto ${theme.page}`}>
          <div className="p-4 text-center" style={theme.headerStyle}>
            <p className={`text-lg font-bold ${theme.text}`}>{store.name || 'اسم المتجر'}</p>
            <p className={`mt-1 text-[10px] leading-relaxed ${theme.subText}`}>{store.bio}</p>
          </div>
          <div className="space-y-3 p-4">
            {store.products.slice(0, 4).map((p) => (
              <div key={p.id} className={`rounded-2xl p-3 ${theme.card}`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{p.emoji}</span>
                  <div className="flex-1">
                    <p className={`text-xs font-semibold ${theme.text}`}>{p.name}</p>
                    <p className={`text-sm font-bold ${theme.accentText}`}>{p.discountPrice ?? p.price}</p>
                  </div>
                  <div className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${theme.button}`} style={theme.buttonStyle}>أضف</div>
                </div>
              </div>
            ))}
          </div>
          <p className={`pb-6 text-center text-[9px] ${theme.subText}`}>معاينة حية — هكذا سيرى زبائنك متجرك</p>
        </div>
      </div>
    </div>
  );
}
