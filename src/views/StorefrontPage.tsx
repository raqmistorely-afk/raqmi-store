import { useEffect, useState } from 'react';
import { Store as StoreIcon } from 'lucide-react';
import { fetchStoreBySlug } from '../store/StoreContext';
import { Storefront } from './Storefront';
import { StoreData } from '../types';
import { DelayedFallback } from '../components/DelayedFallback';

export function StorefrontPage({ slug }: { slug: string }) {
  const [state, setState] = useState<{ store: StoreData; id: string } | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing'>('loading');

  useEffect(() => {
    let alive = true;
    fetchStoreBySlug(slug).then((res) => {
      if (!alive) return;
      if (res) {
        setState(res);
        setStatus('ready');
      } else {
        setStatus('missing');
      }
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  if (status === 'loading') {
    return (
      <DelayedFallback label="جاري فتح المتجر..." variant="page" />
    );
  }

  if (status === 'missing' || !state) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ivory px-6 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-3xl border border-gold/40 bg-gold/10 text-ink/40 gold-ring">
          <StoreIcon size={34} />
        </span>
        <h1 className="text-xl font-bold text-ink">المتجر غير متاح</h1>
        <p className="max-w-xs text-xs leading-relaxed text-ink/50">
          لم نعثر على هذا المتجر أو أنه غير متاح حالياً. تأكد من صحة الرابط وحاول مرة أخرى.
        </p>
        <a href="/" className="btn-cta px-6 py-2.5 text-xs font-semibold">العودة للصفحة الرئيسية</a>
      </div>
    );
  }

  return <Storefront store={state.store} storeId={state.id} />;
}
