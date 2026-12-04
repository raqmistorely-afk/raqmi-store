import { useCallback, useEffect, useState } from 'react';
import {
  Users, Crown, TrendingUp, ShoppingBag, Download, ShieldBan, ShieldCheck, Search,
  MessageSquare, Loader2, RefreshCw, LogOut, type LucideIcon,
} from 'lucide-react';
import { supabase, ADMIN_EMAIL } from '../supabase';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../components/Toast';

interface MerchantRow {
  id: string;
  slug: string;
  name: string;
  is_pro: boolean;
  is_suspended: boolean;
  created_at: string;
}

interface SupportRow {
  id: string;
  sender_name: string;
  contact_info: string;
  request_type: string;
  message: string;
  created_at: string;
}

interface Stats { stores_count: number; pro_count: number; orders_count: number; gmv: number }

export function Admin() {
  const { session } = useAuth();
  const toast = useToast();
  const [merchants, setMerchants] = useState<MerchantRow[]>([]);
  const [messages, setMessages] = useState<SupportRow[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'merchants' | 'messages'>('merchants');

  const load = useCallback(async () => {
    setLoading(true);
    const [statsRes, merchantsRes, messagesRes] = await Promise.all([
      supabase.rpc('admin_stats'),
      supabase.from('stores').select('id, slug, name, is_pro, is_suspended, created_at').order('created_at', { ascending: false }),
      supabase.from('support_messages').select('*').order('created_at', { ascending: false }).limit(100),
    ]);
    if (statsRes.data) setStats(statsRes.data as Stats);
    if (merchantsRes.data) setMerchants(merchantsRes.data as MerchantRow[]);
    if (messagesRes.data) setMessages(messagesRes.data as SupportRow[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggleField = async (m: MerchantRow, field: 'is_pro' | 'is_suspended') => {
    const next = { is_pro: m.is_pro, is_suspended: m.is_suspended, [field]: !m[field] };
    const { error } = await supabase.rpc('admin_update_store', {
      p_store_id: m.id,
      p_is_pro: next.is_pro,
      p_is_suspended: next.is_suspended,
    });
    if (error) {
      toast('تعذر تحديث بيانات التاجر', 'error');
      return;
    }
    setMerchants((ms) => ms.map((x) => (x.id === m.id ? { ...x, ...next } : x)));
    toast(field === 'is_pro' ? (next.is_pro ? 'تم تفعيل عضوية Pro' : 'تم إلغاء عضوية Pro') : next.is_suspended ? 'تم إيقاف المتجر' : 'تم تنشيط المتجر');
  };

  const filtered = merchants.filter((m) => m.name.includes(query.trim()) || m.slug.includes(query.trim()));

  const exportCSV = () => {
    const header = 'اسم التاجر,الرابط,الباقة,الحالة,تاريخ الانضمام\n';
    const rows = merchants
      .map((m) => [m.name, m.slug, m.is_pro ? 'Pro' : 'مجاني', m.is_suspended ? 'موقوف' : 'نشط', m.created_at.slice(0, 10)].join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'raqmi-merchants.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  return (
    <div className="px-5 pb-28 pt-6">
      <div className="mx-auto max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-ink">لوحة الإدارة العامة</h1>
            <p className="mt-0.5 text-xs text-ink/50">مؤشرات المنصة الحقيقية وإدارة التجار — {ADMIN_EMAIL}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={load} className="flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/80 px-4 py-2.5 text-xs font-semibold text-ink/80 transition hover:bg-ink/5">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> تحديث
            </button>
            <button onClick={exportCSV} className="btn-cta flex items-center gap-2 px-4 py-2.5 text-xs font-semibold">
              <Download size={15} /> تصدير CSV
            </button>
            <button onClick={signOut} className="flex items-center gap-1.5 rounded-full border border-red-500/30 px-4 py-2.5 text-xs font-semibold text-red-500 transition hover:bg-red-500/10">
              <LogOut size={14} /> خروج
            </button>
          </div>
        </div>

        {loading ? (
          <div className="mt-16 flex justify-center"><Loader2 size={28} className="animate-spin text-gold-deep" /></div>
        ) : (
          <>
            {/* KPI cards */}
            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Kpi icon={Users} label="المتاجر المسجلة" value={String(stats?.stores_count ?? 0)} sub="من قاعدة البيانات" />
              <Kpi icon={Crown} label="تجار Pro" value={String(stats?.pro_count ?? 0)} sub="عضويات مفعّلة" gold />
              <Kpi icon={ShoppingBag} label="إجمالي الطلبات" value={String(stats?.orders_count ?? 0)} sub="طلبات مسجلة" />
              <Kpi icon={TrendingUp} label="إجمالي المبيعات GMV" value={String(Math.round(stats?.gmv ?? 0))} sub="مجموع الطلبات" />
            </div>

            {/* Tabs */}
            <div className="mt-5 flex gap-2">
              {([['merchants', 'إدارة التجار', Users], ['messages', `رسائل التواصل (${messages.length})`, MessageSquare]] as const).map(([id, label, Icon]) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${tab === id ? 'bg-ink text-white shadow-md' : 'border border-ink/10 bg-white/80 text-ink/60'}`}
                >
                  <Icon size={13} /> {label}
                </button>
              ))}
            </div>

            {tab === 'merchants' ? (
              <div className="glass mt-4 overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 p-5 pb-3">
                  <p className="text-sm font-bold text-ink">التاجر المسجل ({merchants.length})</p>
                  <div className="relative">
                    <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40" />
                    <input className="field-pearl !w-56 !py-2 !pr-9 text-xs" placeholder="ابحث باسم التاجر أو الرابط..." value={query} onChange={(e) => setQuery(e.target.value)} />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[640px] text-right text-xs">
                    <thead>
                      <tr className="border-y border-ink/10 text-ink/50">
                        <th className="px-5 py-2.5 font-semibold">التاجر</th>
                        <th className="px-3 py-2.5 font-semibold">رابط المتجر</th>
                        <th className="px-3 py-2.5 font-semibold">الباقة</th>
                        <th className="px-3 py-2.5 font-semibold">الحالة</th>
                        <th className="px-5 py-2.5 font-semibold">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((m) => (
                        <tr key={m.id} className="border-b border-ink/5 transition hover:bg-gold/5">
                          <td className="px-5 py-3">
                            <p className="font-semibold text-ink">{m.name}</p>
                            <p className="text-[10px] text-ink/40">انضم {m.created_at.slice(0, 10)}</p>
                          </td>
                          <td className="px-3 py-3 text-ink/60" dir="ltr">/s/{m.slug}</td>
                          <td className="px-3 py-3">
                            <button
                              onClick={() => toggleField(m, 'is_pro')}
                              className={`rounded-full px-3 py-1 text-[10px] font-bold transition ${m.is_pro ? 'border border-gold/50 bg-gold/15 text-gold-deep' : 'border border-ink/15 text-ink/60 hover:bg-ink/5'}`}
                            >
                              {m.is_pro ? '👑 Pro' : 'مجاني'}
                            </button>
                          </td>
                          <td className="px-3 py-3">
                            <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${m.is_suspended ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-600'}`}>
                              {m.is_suspended ? 'موقوف' : 'نشط'}
                            </span>
                          </td>
                          <td className="px-5 py-3">
                            <button
                              onClick={() => toggleField(m, 'is_suspended')}
                              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${
                                m.is_suspended ? 'border-emerald-500/30 text-emerald-600 hover:bg-emerald-500/10' : 'border-red-500/30 text-red-500 hover:bg-red-500/10'
                              }`}
                            >
                              {m.is_suspended ? <><ShieldCheck size={12} /> تنشيط</> : <><ShieldBan size={12} /> إيقاف</>}
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filtered.length === 0 && (
                        <tr><td colSpan={5} className="px-5 py-8 text-center text-ink/40">لا توجد نتائج مطابقة</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {messages.length === 0 && <div className="glass py-10 text-center text-xs text-ink/40">لا توجد رسائل تواصل بعد</div>}
                {messages.map((msg) => (
                  <div key={msg.id} className="glass p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-ink">{msg.sender_name}</p>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${msg.request_type.includes('Pro') ? 'border border-gold/50 bg-gold/15 text-gold-deep' : 'bg-ink/5 text-ink/60'}`}>
                        {msg.request_type}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-ink/50" dir="auto">{msg.contact_info}</p>
                    <p className="mt-2 text-xs leading-relaxed text-ink/75">{msg.message}</p>
                    <p className="mt-2 text-[10px] text-ink/35">{new Date(msg.created_at).toLocaleString('ar')}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
        {!session && <p className="mt-4 text-center text-[11px] text-red-500">هذه اللوحة محمية — سجّل الدخول بحساب الإدارة</p>}
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, sub, gold }: {
  icon: LucideIcon; label: string; value: string; sub: string; gold?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden rounded-3xl p-4 ${gold ? 'border border-gold/50 bg-gradient-to-b from-gold/15 to-white/70' : 'glass'}`}>
      <Icon size={16} className={gold ? 'text-gold-deep' : 'text-ink/45'} />
      <p className={`mt-2 text-lg font-bold sm:text-xl ${gold ? 'gold-text' : 'text-ink'}`}>{value}</p>
      <p className="mt-0.5 text-[10px] font-semibold text-ink/60">{label}</p>
      <p className="text-[9px] text-ink/40">{sub}</p>
    </div>
  );
}
