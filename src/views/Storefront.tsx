import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ShoppingBag, Plus, Minus, X, Navigation, Gift,
  Handshake, Clock, MessageCircle, Check, MapPin,
} from 'lucide-react';
import { insertOrder } from '../store/StoreContext';
import { getTheme } from '../themes';
import { formatPrice, isStoryLive, loadJSON, saveJSON, waLink } from '../lib';
import { CartItem, CurrencyCode, Product, StoreData } from '../types';
import { Confetti } from '../components/Confetti';

const LOYALTY_KEY = 'matjari-loyalty-v1';
const CART_KEY = 'matjari-cart-v1';

export function Storefront({ store, storeId }: { store: StoreData; storeId: string | null }) {
  const theme = getTheme(store.themeId);

  const [cart, setCart] = useState<CartItem[]>(() => loadJSON<CartItem[]>(CART_KEY, []));
  const [loyalty, setLoyalty] = useState(() => loadJSON(LOYALTY_KEY, { stamps: 0, orders: 0 }));
  const [cartOpen, setCartOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState<string | null>(null);
  const [negotiatorOpen, setNegotiatorOpen] = useState(false);
  const [bundleDiscount, setBundleDiscount] = useState(0);
  const [celebrate, setCelebrate] = useState(0);
  const [orderError, setOrderError] = useState('');
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  useEffect(() => saveJSON(CART_KEY, cart), [cart]);
  const liveStories = store.stories.filter((s) => isStoryLive(s.createdAt));
  const activeStory = store.stories.find((s) => s.id === storyOpen);

  const addToCart = (p: Product) => {
    setCart((prev) => {
      const found = prev.find((i) => i.product.id === p.id);
      if (found) return prev.map((i) => (i.product.id === p.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { product: p, qty: 1 }];
    });
  };
  const setQty = (id: string, qty: number) =>
    setCart((prev) => (qty <= 0 ? prev.filter((i) => i.product.id !== id) : prev.map((i) => (i.product.id === id ? { ...i, qty } : i))));

  const applyBundle = (pct: number) => {
    setBundleDiscount(pct);
    setNegotiatorOpen(false);
    setCartOpen(true);
  };

  const finalizeOrder = async (payment: string, locationUrl: string | null, city: string | null, fee: number) => {
    const lines = cart.map(
      (i, n) => `${n + 1}. ${i.product.name} × ${i.qty} = ${formatPrice((i.product.discountPrice ?? i.product.price) * i.qty, store.currency)}`
    );
    const msg =
      `🛍️ طلب جديد من ${store.name}\n\n` +
      `${lines.join('\n')}\n` +
      (bundleDiscount ? `🎁 خصم حزمة: -${bundleDiscount}%\n` : '') +
      (city ? `📍 المدينة: ${city} (توصيل ${formatPrice(fee, store.currency)})\n` : '') +
      (locationUrl ? `🗺️ الموقع: ${locationUrl}\n` : '') +
      `💳 الدفع: ${payment}\n\n` +
      `⭐ هذا هو الطلب رقم ${loyalty.orders + 1} في بطولة الولاء`;
    if (storeId) {
      const saved = await insertOrder({
        store_id: storeId,
        customer_name: 'عميل واتساب',
        customer_city: city,
        gps_link: locationUrl,
        items: cart.map((i) => ({ product_id: i.product.id, name: i.product.name, qty: i.qty })),
      });
      if (!saved) {
        setOrderError('تعذر تسجيل الطلب — حاول مرة أخرى');
        return;
      }
    }
    window.open(waLink(store.whatsapp, msg), '_blank');
    setOrderError('');
    setCart([]);
    setBundleDiscount(0);
    setCartOpen(false);
    setCelebrate((c) => c + 1);
    setLoyalty((prev) => {
      const next = { stamps: prev.stamps + 1, orders: prev.orders + 1 };
      if (next.stamps >= 5) next.stamps = 0;
      saveJSON(LOYALTY_KEY, next);
      return next;
    });
  };

  return (
    <div className="relative pb-28">
      <Confetti trigger={celebrate} />

      {/* Pearl spatial-glass device frame around the merchant's themed store */}
      <div className="mx-auto max-w-md px-5 pt-6">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/80 bg-white/60 shadow-[0_20px_60px_rgb(17,24,39,0.10)] backdrop-blur-2xl">
          <div className="aurora-blob -top-10 right-0 h-40 w-40 bg-champagne/70" />
          <div className="aurora-blob top-1/2 -left-10 h-40 w-40 bg-lavender/50" />
          <div className={`relative overflow-hidden ${theme.page}`}>
            <div className="relative px-5 pt-8 pb-6 text-center" style={theme.headerStyle}>
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-white/20 bg-white/10 text-4xl shadow-xl backdrop-blur">
                {store.products[0]?.emoji ?? '🛍️'}
              </div>
              <h1 className={`mt-3 text-2xl font-bold ${theme.text}`}>{store.name}</h1>
              <p className={`mx-auto mt-1 max-w-sm text-xs leading-relaxed ${theme.subText}`}>{store.bio}</p>
              <div className="mt-3 flex justify-center gap-2">
                {(['tiktok', 'instagram', 'snapchat', 'x'] as const).map((k) =>
                  store.socials[k] ? (
                    <a key={k} href={store.socials[k]} target="_blank" rel="noreferrer" className={`rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold backdrop-blur ${theme.text}`}>
                      {k === 'x' ? 'X' : k.charAt(0).toUpperCase() + k.slice(1)}
                    </a>
                  ) : null
                )}
              </div>
            </div>

            <div className="space-y-5 px-4 pb-8">
              {/* Stories */}
              {liveStories.length > 0 && (
                <div className="no-scrollbar flex gap-4 overflow-x-auto py-1">
                  {liveStories.map((s) => (
                    <button key={s.id} onClick={() => setStoryOpen(s.id)} className="shrink-0 text-center">
                      <span className="gold-ring flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 bg-black/20 text-2xl backdrop-blur">{s.emoji}</span>
                      <span className={`mt-1 block w-16 truncate text-[10px] ${theme.text}`}>عرض اليوم</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Loyalty card */}
              <LoyaltyCard stamps={loyalty.stamps} textClass={theme.text} subClass={theme.subText} cardClass={theme.card} />

              {/* Negotiator floating pill */}
              <button onClick={() => setNegotiatorOpen(true)} className={`mx-auto flex w-full items-center justify-center gap-2 rounded-full border border-gold/40 bg-white/10 py-3 text-sm font-semibold shadow-lg backdrop-blur ${theme.accentText}`}>
                <Handshake size={17} /> المفاوض الذكي — خصم فوري 🤝
              </button>

              {/* Products — bento grid */}
              <div>
                <h2 className={`mb-3 text-sm font-bold ${theme.text}`}>منتجاتنا</h2>
                <div className="grid grid-cols-2 gap-3">
                  {store.products.map((p, idx) => (
                    <div key={p.id} className={`overflow-hidden rounded-3xl ${theme.card} ${idx === 0 ? 'col-span-2' : ''}`}>
                      <div className={`relative flex items-center justify-center text-5xl ${idx === 0 ? 'h-36' : 'h-24'}`} style={{ background: 'rgba(255,255,255,0.06)' }}>
                        {p.emoji}
                        {p.soldOut && <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-xs font-semibold text-red-400">نفذت الكمية</span>}
                        {p.discountPrice != null && !p.soldOut && (
                          <span className="absolute right-2 top-2 rounded-full border border-gold/40 bg-gold px-2 py-0.5 text-[9px] font-bold text-ink">
                            -{Math.round((1 - p.discountPrice / p.price) * 100)}%
                          </span>
                        )}
                      </div>
                      <div className="p-3">
                        <p className={`truncate text-xs font-semibold ${theme.text}`}>{p.name}</p>
                        {idx === 0 && <p className={`mt-1 line-clamp-2 text-[10px] leading-relaxed ${theme.subText}`}>{p.description}</p>}
                        <div className="mt-2 flex items-center justify-between">
                          <div>
                            <p className={`text-sm font-bold ${theme.accentText}`}>{formatPrice(p.discountPrice ?? p.price, store.currency)}</p>
                            {p.discountPrice != null && <p className={`text-[10px] line-through ${theme.subText}`}>{formatPrice(p.price, store.currency)}</p>}
                          </div>
                          <button
                            disabled={p.soldOut}
                            onClick={() => addToCart(p)}
                            className={`rounded-full p-2.5 ${theme.button} disabled:opacity-30`}
                            style={theme.buttonStyle}
                            aria-label="أضف إلى السلة"
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews */}
              {store.reviews.length > 0 && (
                <div>
                  <h2 className={`mb-3 text-sm font-bold ${theme.text}`}>آراء العملاء</h2>
                  <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
                    {store.reviews.map((r) => (
                      <div key={r.id} className={`w-56 shrink-0 rounded-3xl p-3 ${theme.card}`}>
                        <p className={`text-xs font-semibold ${theme.text}`}>{r.name}</p>
                        <p className="text-gold">{'★'.repeat(r.rating)}</p>
                        <p className={`mt-1 text-[10px] leading-relaxed ${theme.subText}`}>{r.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* FAQs */}
              {store.faqs.length > 0 && (
                <div>
                  <h2 className={`mb-3 text-sm font-bold ${theme.text}`}>أسئلة شائعة</h2>
                  <div className="space-y-2">
                    {store.faqs.map((f) => (
                      <details key={f.id} className={`rounded-3xl p-3 ${theme.card}`}>
                        <summary className={`cursor-pointer text-xs font-semibold ${theme.text}`}>{f.question}</summary>
                        <p className={`mt-2 text-[11px] leading-relaxed ${theme.subText}`}>{f.answer}</p>
                      </details>
                    ))}
                  </div>
                </div>
              )}

              {!store.pro && <p className={`pt-2 text-center text-[10px] ${theme.subText}`}>تم الإنشاء بواسطة متجر رقمي</p>}
            </div>
          </div>
        </div>
      </div>

      {orderError && (
        <p className="fixed bottom-40 left-1/2 z-50 -translate-x-1/2 rounded-full bg-red-500 px-5 py-2.5 text-xs font-semibold text-white shadow-lg">{orderError}</p>
      )}

      {/* Floating cart pill */}
      {cartCount > 0 && !cartOpen && (
        <button
          onClick={() => setCartOpen(true)}
          className="btn-cta animate-slide-up fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 px-8 py-3.5 text-sm font-semibold"
        >
          <ShoppingBag size={18} /> السلة ({cartCount}) — إتمام الطلب
        </button>
      )}

      {activeStory && (
        <StoryModal storyEmoji={activeStory.emoji} storyText={activeStory.text} textClass={theme.text} onClose={() => setStoryOpen(null)} />
      )}

      {negotiatorOpen && (
        <NegotiatorModal cart={cart} currency={store.currency} onClose={() => setNegotiatorOpen(false)} onDeal={applyBundle} />
      )}

      {cartOpen && (
        <CartModal
          cart={cart} setQty={setQty} currency={store.currency} discount={bundleDiscount}
          cityFees={store.cityFees} onClose={() => setCartOpen(false)} onCheckout={finalizeOrder}
        />
      )}
    </div>
  );
}

/* ---------- Story modal ---------- */
function StoryModal({ storyEmoji, storyText, textClass, onClose }: { storyEmoji: string; storyText: string; textClass: string; onClose: () => void }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setProgress((p) => (p >= 100 ? (clearInterval(t), onClose(), 100) : p + 1.5)), 80);
    return () => clearInterval(t);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-5 backdrop-blur-md" onClick={onClose}>
      <div className="animate-pop relative w-full max-w-sm overflow-hidden rounded-3xl border border-gold/30 bg-white p-8 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="absolute inset-x-0 top-0 h-1 bg-ink/10">
          <div className="h-full bg-gold transition-all" style={{ width: `${progress}%` }} />
        </div>
        <button onClick={onClose} className="absolute left-4 top-4 text-ink/50"><X size={20} /></button>
        <span className="animate-float-slow mx-auto block text-7xl">{storyEmoji}</span>
        <p className={`mt-6 text-lg font-semibold leading-relaxed ${textClass || 'text-ink'}`}>{storyText}</p>
        <p className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-gold-deep"><Clock size={12} /> العرض ينتهي خلال 24 ساعة</p>
      </div>
    </div>
  );
}

/* ---------- Loyalty ---------- */
function LoyaltyCard({ stamps, textClass, subClass, cardClass }: { stamps: number; textClass: string; subClass: string; cardClass: string }) {
  return (
    <div className={`rounded-3xl border border-gold/30 bg-white/15 p-4 backdrop-blur ${cardClass.includes('backdrop') ? '' : cardClass}`}>
      <div className="flex items-center justify-between">
        <p className={`flex items-center gap-1.5 text-sm font-bold ${textClass}`}><Gift size={16} className="text-gold" /> بطولة الولاء</p>
        <p className={`text-[10px] ${subClass}`}>{stamps} / 5</p>
      </div>
      <div className="mt-3 flex justify-between gap-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`flex h-11 flex-1 items-center justify-center rounded-xl border text-lg transition-all ${
              i < stamps ? 'border-gold/60 bg-gold/20 shadow-[0_0_12px_rgba(212,175,55,0.35)]' : 'border-white/20 opacity-40'
            }`}
          >
            {i < stamps ? '⭐' : i === 4 ? '🎁' : '☆'}
          </div>
        ))}
      </div>
      <p className={`mt-2.5 text-center text-[10px] ${subClass}`}>
        {stamps >= 5 ? 'مبروك! هديتك المجانية بانتظارك في طلبك القادم 🎉' : 'نجمة بعد كل طلب — الهدية المجانية عند النجمة الخامسة'}
      </p>
    </div>
  );
}

/* ---------- AI Negotiator ---------- */
function NegotiatorModal({ cart, currency, onClose, onDeal }: {
  cart: CartItem[]; currency: CurrencyCode; onClose: () => void; onDeal: (pct: number) => void;
}) {
  const items = cart.reduce((s, i) => s + i.qty, 0);
  const [msgs, setMsgs] = useState<{ from: 'ai' | 'me'; text: string }[]>([
    { from: 'ai', text: 'مرحباً! 👋 أنا مفاوض الصفقات الذكي. شفت المنتجات اللي في سلتك وعندي عرض خاص لك.' },
  ]);
  const [typed, setTyped] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const send = (text: string, offer?: number) => {
    setMsgs((m) => [...m, { from: 'me', text }]);
    setTyped('');
    timer.current = setTimeout(() => {
      if (offer) {
        setMsgs((m) => [...m, { from: 'ai', text: `تم! 🔥 فعّلت لك خصم ${offer}% على كامل السلة. أكمل طلبك على واتساب الآن.` }]);
        setTimeout(() => onDeal(offer), 700);
      } else {
        setMsgs((m) => [...m, { from: 'ai', text: 'أوكي اسمع: أضف قطعة ثانية للسلة وأخلّصك بخصم 15%، ولو طلبت 3 قطع أو أكثر أرفعها لـ 20%. عروض ما تتعاد!' }]);
      }
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-md sm:items-center" onClick={onClose}>
      <div className="animate-slide-up glass w-full max-w-md rounded-b-none p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-sm font-bold text-ink"><Handshake size={17} className="text-gold-deep" /> المفاوض الذكي — خصم فوري</p>
          <button onClick={onClose} className="rounded-full p-1.5 text-ink/50 hover:bg-ink/5"><X size={18} /></button>
        </div>
        <div className="mt-4 max-h-64 space-y-2.5 overflow-y-auto pl-1">
          {msgs.map((m, i) => (
            <div key={i} className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${m.from === 'ai' ? 'bg-ink/5 text-ink' : 'mr-auto bg-ink text-white'}`}>
              {m.text}
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {items >= 2
            ? [15, 20].map((pct) => (
                <button key={pct} onClick={() => send(`أبغى خصم ${pct}% 🤝`, pct)} className="btn-gold-soft px-4 py-2 text-[11px] font-bold">
                  {pct === 15 ? 'أضف قطعة وخصم 15%' : '3 قطع أو أكثر — خصم 20%'}
                </button>
              ))
            : (
              <button onClick={() => send('شنو العرض المتاح؟')} className="btn-gold-soft px-4 py-2 text-[11px] font-bold">وش العرض؟</button>
            )}
        </div>
        <div className="mt-3 flex gap-2">
          <input className="field-pearl" placeholder="اكتب رسالتك..." value={typed} onChange={(e) => setTyped(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && typed.trim() && send(typed.trim())} />
          <button onClick={() => typed.trim() && send(typed.trim())} className="btn-cta px-4"><MessageCircle size={16} /></button>
        </div>
        <p className="mt-2 text-center text-[10px] text-ink/45">
          {items >= 3 ? '🎉 مؤهّل للخصم الأعلى 20%' : `أضف ${3 - items} قطعة لفتح خصم 20%`}
        </p>
      </div>
    </div>
  );
}

/* ---------- Cart & checkout ---------- */
function CartModal({ cart, setQty, currency, discount, cityFees, onClose, onCheckout }: {
  cart: CartItem[]; setQty: (id: string, q: number) => void; currency: CurrencyCode; discount: number;
  cityFees: { city: string; fee: number }[];
  onClose: () => void; onCheckout: (payment: string, locationUrl: string | null, city: string | null, fee: number) => Promise<void>;
}) {
  const [city, setCity] = useState(cityFees[0]?.city ?? '');
  const [payment, setPayment] = useState<'cod' | 'bank'>('cod');
  const [locationUrl, setLocationUrl] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState('');

  const subtotal = cart.reduce((s, i) => s + (i.product.discountPrice ?? i.product.price) * i.qty, 0);
  const afterDiscount = Math.round(subtotal * (1 - discount / 100) * 100) / 100;
  const fee = cityFees.find((c) => c.city === city)?.fee ?? 0;
  const total = afterDiscount + fee;

  const grabLocation = () => {
    if (!('geolocation' in navigator)) { setLocError('المتصفح لا يدعم تحديد الموقع'); return; }
    setLocating(true); setLocError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setLocationUrl(`https://maps.google.com/?q=${latitude},${longitude}`);
        setLocating(false);
      },
      () => { setLocError('لم نتمكن من تحديد موقعك — تأكد من تفعيل صلاحية الموقع'); setLocating(false); },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-md sm:items-center" onClick={onClose}>
      <div className="animate-slide-up glass max-h-[92vh] w-full max-w-md overflow-y-auto rounded-b-none p-5 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 -mx-5 mb-4 flex items-center justify-between bg-white/85 px-5 pb-3 backdrop-blur">
          <p className="flex items-center gap-2 text-base font-bold text-ink"><ShoppingBag size={18} className="text-gold-deep" /> سلة المشتريات</p>
          <button onClick={onClose} className="rounded-full p-1.5 text-ink/50 hover:bg-ink/5"><X size={18} /></button>
        </div>

        {discount > 0 && (
          <div className="mb-3 flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-600">
            <Check size={14} /> تم تطبيق خصم المفاوض: -{discount}%
          </div>
        )}

        <div className="space-y-2.5">
          {cart.map((i) => (
            <div key={i.product.id} className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white/80 p-3">
              <span className="text-xl">{i.product.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-ink">{i.product.name}</p>
                <p className="text-[11px] text-gold-deep">{formatPrice((i.product.discountPrice ?? i.product.price) * i.qty, currency)}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => setQty(i.product.id, i.qty - 1)} className="rounded-full bg-ink/5 p-1.5 text-ink"><Minus size={13} /></button>
                <span className="w-5 text-center text-xs font-semibold text-ink">{i.qty}</span>
                <button onClick={() => setQty(i.product.id, i.qty + 1)} className="rounded-full bg-ink/5 p-1.5 text-ink"><Plus size={13} /></button>
              </div>
            </div>
          ))}
        </div>

        {/* City */}
        <p className="mb-1.5 mt-4 text-xs font-semibold text-ink/70">🏙️ مدينة التوصيل</p>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {cityFees.map((c) => (
            <button
              key={c.city}
              onClick={() => setCity(c.city)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition ${
                city === c.city ? 'border-gold bg-gold/15 text-gold-deep' : 'border-ink/10 text-ink/60'
              }`}
            >
              <MapPin size={11} className="ml-1 inline" /> {c.city} · {formatPrice(c.fee, currency)}
            </button>
          ))}
        </div>

        {/* GPS */}
        <button
          onClick={grabLocation}
          disabled={locating || !!locationUrl}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-ink/15 bg-white/80 py-3 text-xs font-semibold text-ink transition disabled:opacity-70"
        >
          {locating ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-gold/40 border-t-gold-deep" />
            : locationUrl ? <Check size={15} className="text-emerald-500" /> : <Navigation size={15} className="text-gold-deep" />}
          {locating ? 'جاري تحديد موقعك...' : locationUrl ? 'تم تحديد الموقع بنجاح ✓' : 'تحديد موقعي الحالي (GPS)'}
        </button>
        {locationUrl && (
          <a href={locationUrl} target="_blank" rel="noreferrer" className="mt-1.5 block text-center text-[10px] text-gold-deep">
            معاينة الموقع على خرائط جوجل ↗
          </a>
        )}
        {locError && <p className="mt-1.5 text-center text-[10px] text-red-500">{locError}</p>}

        {/* Payment */}
        <p className="mb-1.5 mt-4 text-xs font-semibold text-ink/70">💳 طريقة الدفع</p>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => setPayment('cod')} className={`rounded-2xl border p-3 text-xs font-semibold transition ${payment === 'cod' ? 'border-gold bg-gold/10 text-gold-deep' : 'border-ink/10 text-ink/60'}`}>
            💵 الدفع عند الاستلام
          </button>
          <button onClick={() => setPayment('bank')} className={`rounded-2xl border p-3 text-xs font-semibold transition ${payment === 'bank' ? 'border-gold bg-gold/10 text-gold-deep' : 'border-ink/10 text-ink/60'}`}>
            🏦 تحويل بنكي
          </button>
        </div>

        {/* Totals */}
        <div className="mt-4 space-y-1.5 rounded-2xl border border-ink/10 bg-white/80 p-4 text-xs">
          <div className="flex justify-between text-ink/70"><span>المجموع</span><span>{formatPrice(subtotal, currency)}</span></div>
          {discount > 0 && <div className="flex justify-between text-emerald-600"><span>خصم المفاوض</span><span>-{discount}%</span></div>}
          <div className="flex justify-between text-ink/70"><span>التوصيل {city && `(${city})`}</span><span>{formatPrice(fee, currency)}</span></div>
          <div className="flex justify-between border-t border-ink/10 pt-2 text-sm font-bold text-ink">
            <span>الإجمالي</span><span>{formatPrice(total, currency)}</span>
          </div>
        </div>

        <button
          onClick={() => onCheckout(payment === 'cod' ? 'الدفع عند الاستلام' : 'تحويل بنكي', locationUrl, city || null, fee)}
          disabled={!cart.length}
          className="btn-cta mt-4 flex w-full items-center justify-center gap-2 py-4 text-sm font-semibold"
        >
          <MessageCircle size={18} /> اطلب عبر واتساب
        </button>
      </div>
    </div>
  );
}
