export interface ThemeDef {
  id: string;
  name: string;
  pro: boolean;
  page: string; // storefront page background
  card: string; // product card classes
  text: string;
  subText: string;
  accentText: string; // price accent
  button: string; // add-to-cart button text color
  buttonStyle?: React.CSSProperties;
  headerStyle?: React.CSSProperties;
}

export const THEMES: ThemeDef[] = [
  {
    id: 'pearl',
    name: 'اللؤلؤي الزجاجي',
    pro: false,
    page: 'bg-[#FAF8F5]',
    card: 'bg-white/70 border border-white/90 shadow-[0_4px_18px_rgba(17,24,39,0.05)] backdrop-blur',
    text: 'text-[#111827]',
    subText: 'text-[#111827]/55',
    accentText: 'text-[#9C7C1E]',
    button: 'text-white bg-[#111827]',
    headerStyle: {
      background:
        'radial-gradient(ellipse at 20% 0%, rgba(240,226,200,0.55), transparent 55%), radial-gradient(ellipse at 80% 0%, rgba(199,184,234,0.30), transparent 55%), radial-gradient(ellipse at 50% 20%, rgba(191,215,234,0.25), transparent 60%)',
    },
  },
  {
    id: 'apple-white',
    name: 'أبيض أبل النقي',
    pro: false,
    page: 'bg-white',
    card: 'bg-white border border-slate-200 shadow-[0_2px_14px_rgba(15,23,42,0.06)]',
    text: 'text-[#0F172A]',
    subText: 'text-[#0F172A]/55',
    accentText: 'text-[#1D4ED8]',
    button: 'text-white bg-[#1D4ED8]',
    headerStyle: { background: 'linear-gradient(180deg,#F8FAFC,transparent)' },
  },
  {
    id: 'warm-peach',
    name: 'مشمشي دافئ',
    pro: false,
    page: 'bg-[#FDFBF7]',
    card: 'bg-white/85 border border-[#FDBA74]/40 shadow-[0_4px_16px_rgba(253,186,116,0.15)]',
    text: 'text-[#291D18]',
    subText: 'text-[#291D18]/55',
    accentText: 'text-[#B45309]',
    button: 'text-[#FDFBF7] bg-[#291D18]',
    headerStyle: { background: 'linear-gradient(180deg,#FEEBD7,transparent)' },
  },
  {
    id: 'titanium-emerald',
    name: 'تيتانيوم وزمرد',
    pro: true,
    page: 'bg-[#F4F5F6]',
    card: 'bg-white border border-slate-200/80 shadow-[0_4px_18px_rgba(27,67,50,0.08)]',
    text: 'text-[#1A2420]',
    subText: 'text-[#1A2420]/55',
    accentText: 'text-[#1B4332]',
    button: 'text-white bg-[#1B4332]',
    headerStyle: { background: 'linear-gradient(180deg,#E5EBE7,transparent)' },
  },
  {
    id: 'silky-rose',
    name: 'وردي حريري',
    pro: true,
    page: 'bg-[#FFF5F7]',
    card: 'bg-white/80 border border-rose-100 shadow-[0_4px_18px_rgba(190,24,93,0.08)] backdrop-blur',
    text: 'text-[#4A1428]',
    subText: 'text-[#4A1428]/55',
    accentText: 'text-[#BE185D]',
    button: 'text-white bg-[#BE185D]',
    headerStyle: { background: 'linear-gradient(180deg,#FCE1EA,transparent)' },
  },
  {
    id: 'sky-cloud',
    name: 'سحابة سماوية',
    pro: true,
    page: 'bg-gradient-to-b from-[#EFF6FF] to-white',
    card: 'bg-white/75 border border-white/95 shadow-[0_4px_18px_rgba(3,105,161,0.10)] backdrop-blur',
    text: 'text-[#0C1D33]',
    subText: 'text-[#0C1D33]/55',
    accentText: 'text-[#0369A1]',
    button: 'text-white bg-[#0369A1]',
    headerStyle: { background: 'linear-gradient(180deg,#DBEAFE,transparent)' },
  },
  {
    id: 'sand-gold',
    name: 'رملي وذهبي',
    pro: true,
    page: 'bg-[#F5EFE6]',
    card: 'bg-[#FFFBF3] border border-[#E7D9BF] shadow-[0_4px_18px_rgba(146,64,14,0.10)]',
    text: 'text-[#3B2A15]',
    subText: 'text-[#3B2A15]/55',
    accentText: 'text-[#92400E]',
    button: 'text-[#FFF8EC] bg-[#92400E]',
    headerStyle: { background: 'linear-gradient(180deg,#EFE0C8,transparent)' },
  },
  {
    id: 'lavender',
    name: 'لافندر عصري',
    pro: true,
    page: 'bg-[#F5F3FF]',
    card: 'bg-white/80 border border-violet-100 shadow-[0_4px_18px_rgba(91,33,182,0.08)] backdrop-blur',
    text: 'text-[#2A1245]',
    subText: 'text-[#2A1245]/55',
    accentText: 'text-[#5B21B6]',
    button: 'text-white bg-[#5B21B6]',
    headerStyle: { background: 'linear-gradient(180deg,#EDE9FE,transparent)' },
  },
  {
    id: 'royal-black',
    name: 'أسود ملكي',
    pro: true,
    page: 'bg-[#09090B]',
    card: 'bg-white/[0.06] border border-white/10 backdrop-blur',
    text: 'text-white',
    subText: 'text-white/60',
    accentText: 'text-[#D4AF37]',
    button: 'text-[#09090B]',
    buttonStyle: { background: 'linear-gradient(135deg,#D4AF37,#F3E5AB)' },
    headerStyle: { background: 'radial-gradient(ellipse at top, rgba(212,175,55,0.18), transparent 65%)' },
  },
  {
    id: 'midnight-navy',
    name: 'أزرق ليلي',
    pro: true,
    page: 'bg-[#0F172A]',
    card: 'bg-white/[0.06] border border-slate-400/20 backdrop-blur',
    text: 'text-white',
    subText: 'text-white/60',
    accentText: 'text-[#38BDF8]',
    button: 'text-[#04101F] bg-[#38BDF8]',
    headerStyle: { background: 'linear-gradient(170deg,#1E3A5F,#0F172A)' },
  },
];

export function getTheme(id: string): ThemeDef {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

/* Solid representative colors for selector swatches and mini previews */
export const THEME_SWATCH: Record<string, { page: string; button: string; card: string }> = {
  pearl: { page: '#FAF8F5', button: '#111827', card: '#FFFFFF' },
  'apple-white': { page: '#FFFFFF', button: '#1D4ED8', card: '#FFFFFF' },
  'warm-peach': { page: '#FDFBF7', button: '#291D18', card: '#FDBA74' },
  'titanium-emerald': { page: '#F4F5F6', button: '#1B4332', card: '#FFFFFF' },
  'silky-rose': { page: '#FFF5F7', button: '#BE185D', card: '#FFFFFF' },
  'sky-cloud': { page: '#EFF6FF', button: '#0369A1', card: '#FFFFFF' },
  'sand-gold': { page: '#F5EFE6', button: '#92400E', card: '#FFFBF3' },
  lavender: { page: '#F5F3FF', button: '#5B21B6', card: '#FFFFFF' },
  'royal-black': { page: '#09090B', button: '#D4AF37', card: '#1C1C1F' },
  'midnight-navy': { page: '#0F172A', button: '#38BDF8', card: '#1E293B' },
};
