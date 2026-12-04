import { lazy, Suspense, useEffect, useState } from 'react';
import {
  Home,
  LayoutDashboard,
  Store as StoreIcon,
  ShieldCheck,
  Menu,
  X,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { StoreProvider, useStore } from './store/StoreContext';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { ToastProvider } from './components/Toast';
import { AuthModal } from './components/AuthModal';
import { SupportModal } from './components/SupportModal';
import { DelayedFallback } from './components/DelayedFallback';
import { Landing } from './views/Landing';
import { ProModal } from './components/ProModal';
import { ViewId } from './types';

const Builder = lazy(() => import('./views/Builder').then((m) => ({ default: m.Builder })));
const Storefront = lazy(() => import('./views/Storefront').then((m) => ({ default: m.Storefront })));
const StorefrontPage = lazy(() => import('./views/StorefrontPage').then((m) => ({ default: m.StorefrontPage })));
const Admin = lazy(() => import('./views/Admin').then((m) => ({ default: m.Admin })));

const NAV: { id: ViewId; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'builder', label: 'لوحة التاجر', icon: LayoutDashboard },
  { id: 'store', label: 'واجهة المتجر', icon: StoreIcon },
  { id: 'admin', label: 'الإدارة', icon: ShieldCheck },
];

function currentSlug(): string | null {
  const match = window.location.pathname.match(/^\/s\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function Shell() {
  const [view, setView] = useState<ViewId>('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [proOpen, setProOpen] = useState(false);
  const [proReason, setProReason] = useState('');
  const [authOpen, setAuthOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportType, setSupportType] = useState('استفسار عام');
  const [pendingIdea, setPendingIdea] = useState<string | null>(null);
  const { session, isAdmin, loading: authLoading } = useAuth();
  const { store, loading: storeLoading } = useStore();

  const openPro = (reason = 'افتح جميع الثيمات والمنتجات غير المحدودة وكاتب الوصف الذكي بمبلغ واحد فقط.') => {
    setProReason(reason);
    setProOpen(true);
  };

  const openSupport = (type = 'استفسار عام') => {
    setSupportType(type);
    setSupportOpen(true);
  };

  const goToBuilder = () => {
    if (!session) {
      setAuthOpen(true);
      return;
    }
    setView('builder');
  };

  // After a visitor submits the AI bar while logged out, they sign up from the
  // modal; the stash lets Landing re-run the template once the store exists.
  useEffect(() => {
    if (session && view === 'builder') setPendingIdea(null);
  }, [session, view]);

  const handleGenerate = (idea: string) => {
    if (!session) {
      setPendingIdea(idea);
      setAuthOpen(true);
      return;
    }
    setView('builder');
  };

  const goToSection = (id: string) => {
    setMenuOpen(false);
    setView('home');
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  };

  const NavItem = ({ item }: { item: (typeof NAV)[number] }) => {
    const active = view === item.id;
    return (
      <button
        onClick={() => (item.id === 'builder' ? goToBuilder() : setView(item.id))}
        className={`flex min-w-0 flex-1 flex-col items-center gap-1 py-2 text-[10px] font-semibold transition ${active ? 'text-brand' : 'text-slate/50 hover:text-slate'}`}
      >
        <span className={`flex h-8 w-11 items-center justify-center rounded-full transition ${active ? 'bg-brand/10' : ''}`}>
          <item.icon size={17} />
        </span>
        <span className="truncate">{item.label}</span>
      </button>
    );
  };

  return (
    <div className="relative min-h-screen bg-ivory">
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="aurora-blob -top-24 right-[-6rem] h-80 w-80 bg-champagne/60" />
        <div className="aurora-blob top-1/3 left-[-8rem] h-96 w-96 bg-pearlblue/35" />
        <div className="aurora-blob bottom-[-6rem] right-1/4 h-80 w-80 bg-lavender/30" />
      </div>

      <header className="sticky top-0 z-40 border-b border-brand/10 bg-ivory/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3 sm:px-8">
          <button onClick={() => setView('home')} className="flex items-center gap-2.5">
            <img src="/FB_IMG_1795819649667.jpg" alt="شعار متجر رقمي" loading="lazy" decoding="async" className="h-10 w-10 rounded-full object-cover shadow-sm ring-1 ring-gold/35" />
            <span className="text-base font-bold text-brand">متجر رقمي</span>
          </button>
          <div className="flex items-center gap-2">
            <button onClick={goToBuilder} className="btn-cta px-5 py-2 text-xs font-semibold sm:px-6 sm:py-2.5 sm:text-sm">
              {session ? 'لوحة التاجر' : 'ابدأ مجانًا'}
            </button>
            <button onClick={() => setMenuOpen((open) => !open)} className="flex h-10 w-10 items-center justify-center rounded-full border border-brand/10 bg-white/70 text-brand transition hover:bg-white" aria-label="فتح القائمة">
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <>
          <button className="fixed inset-0 z-30 bg-brand/10 backdrop-blur-[2px]" onClick={() => setMenuOpen(false)} aria-label="إغلاق القائمة" />
          <div className="animate-pop fixed right-5 top-[4.75rem] z-40 w-64 rounded-3xl border border-white bg-white/95 p-3 shadow-[0_18px_50px_rgba(11,59,43,0.14)] backdrop-blur-xl">
            <p className="px-3 pb-2 text-[11px] font-semibold text-slate/45">تصفح متجر رقمي</p>
            {[
              ['features', 'المميزات'],
              ['pricing', 'الأسعار'],
              ['faq', 'الأسئلة الشائعة'],
            ].map(([id, label]) => (
              <button key={id} onClick={() => goToSection(id)} className="flex w-full items-center rounded-2xl px-3 py-3 text-right text-sm font-semibold text-brand transition hover:bg-brand/5">
                {label}
              </button>
            ))}
            <button
              onClick={() => { setMenuOpen(false); openSupport('استفسار عام'); }}
              className="flex w-full items-center rounded-2xl px-3 py-3 text-right text-sm font-semibold text-brand transition hover:bg-brand/5"
            >
              تواصل معنا
            </button>
          </div>
        </>
      )}

      <main className="relative mx-auto max-w-7xl">
        {view === 'home' && (
          <Landing
            onNavigate={(v) => (v === 'builder' ? goToBuilder() : setView(v))}
            onUpgrade={() => openPro()}
            onGenerate={handleGenerate}
            onProActivate={() => openSupport('طلب تفعيل باقة Pro')}
            pendingIdea={pendingIdea}
            onIdeaConsumed={() => setPendingIdea(null)}
          />
        )}
        {view === 'builder' &&
          (authLoading || storeLoading ? (
            <div className="py-24 text-center text-sm text-ink/50">جاري تحميل متجرك...</div>
          ) : session ? (
            <Suspense fallback={<ViewSkeleton label="جاري فتح لوحة التاجر..." />}>
              <Builder onUpgrade={(reason?: string) => openPro(reason)} onProActivate={() => openSupport('طلب تفعيل باقة Pro')} />
            </Suspense>
          ) : null)}
        {view === 'store' && (
          <Suspense fallback={<ViewSkeleton label="جاري فتح واجهة المتجر..." />}>
            <Storefront store={store} storeId={null} />
          </Suspense>
        )}
        {view === 'admin' && (isAdmin ? (
          <Suspense fallback={<ViewSkeleton label="جاري فتح لوحة الإدارة..." />}>
            <Admin />
          </Suspense>
        ) : null)}
      </main>

      <nav className="fixed inset-x-0 bottom-4 z-40 px-4" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="mx-auto flex max-w-xl items-end rounded-[2rem] border border-white bg-white/85 p-1.5 shadow-[0_14px_42px_rgba(11,59,43,0.16)] backdrop-blur-2xl">
          <NavItem item={NAV[0]} />
          <NavItem item={NAV[1]} />
          <button onClick={goToBuilder} className="relative -mt-7 flex w-20 shrink-0 flex-col items-center gap-1 text-[10px] font-bold text-brand">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-ivory bg-brand text-white shadow-[0_10px_24px_rgba(11,59,43,0.3)] transition hover:-translate-y-0.5">
              <Sparkles size={20} />
            </span>
            ابدأ الآن
          </button>
          <NavItem item={NAV[2]} />
          {isAdmin && <NavItem item={NAV[3]} />}
        </div>
      </nav>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSignedIn={() => {
          setAuthOpen(false);
          setView('builder');
        }}
      />
      <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} initialType={supportType} />
      <ProModal
        open={proOpen}
        onClose={() => setProOpen(false)}
        onUpgrade={() => {
          setProOpen(false);
          openSupport('طلب تفعيل باقة Pro');
        }}
        reason={proReason}
      />
    </div>
  );
}

function Router() {
  const [slug, setSlug] = useState<string | null>(() => currentSlug());

  useEffect(() => {
    const onPop = () => setSlug(currentSlug());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (slug !== null) {
    return (
      <Suspense fallback={<PageSkeleton />}>
        <StorefrontPage slug={slug} />
      </Suspense>
    );
  }
  return (
    <StoreProvider seedIdea={null}>
      <Shell />
    </StoreProvider>
  );
}

function ViewSkeleton({ label }: { label: string }) {
  return <DelayedFallback label={label} variant="inline" />;
}

function PageSkeleton() {
  return <DelayedFallback label="جاري فتح المتجر..." variant="page" />;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router />
      </AuthProvider>
    </ToastProvider>
  );
}
