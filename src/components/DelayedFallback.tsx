import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface DelayedFallbackProps {
  label: string;
  variant?: 'inline' | 'page';
  delayMs?: number;
}

/**
 * Shows nothing for the first `delayMs` (default 300ms) so fast loads never
 * flash a spinner, then renders a branded skeleton if the chunk or data is
 * still loading.
 */
export function DelayedFallback({ label, variant = 'inline', delayMs = 300 }: DelayedFallbackProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delayMs);
    return () => clearTimeout(t);
  }, [delayMs]);

  if (!visible) return null;

  if (variant === 'page') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ivory">
        <span className="relative flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full bg-gold/20" />
          <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/40 bg-gold/10 gold-ring">
            <Loader2 size={22} className="animate-spin text-gold-deep" />
          </span>
        </span>
        <p className="text-xs font-semibold text-ink/50">{label}</p>
      </div>
    );
  }

  return (
    <div className="px-5 pb-28 pt-6">
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-5 w-44 animate-pulse rounded-full bg-ink/10" />
            <div className="h-3 w-32 animate-pulse rounded-full bg-ink/5" />
          </div>
          <div className="h-9 w-28 animate-pulse rounded-full bg-ink/10" />
        </div>
        <div className="flex gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-8 w-20 animate-pulse rounded-full bg-ink/10" style={{ animationDelay: `${i * 120}ms` }} />
          ))}
        </div>
        <div className="glass space-y-3 p-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded-2xl bg-ink/5" style={{ animationDelay: `${i * 150}ms` }} />
          ))}
        </div>
        <p className="text-center text-[11px] font-semibold text-ink/40">{label}</p>
      </div>
    </div>
  );
}
