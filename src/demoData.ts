import { StoreData } from './types';

export const DEFAULT_STORE: StoreData = {
  name: 'عطور وفنجان',
  bio: 'متجر عطور فاخرة وقهوة مختارة ✦ توصيل سريع لجميع المدن • الدفع عند الاستلام',
  whatsapp: '0912345678',
  currency: 'LYD',
  themeId: 'pearl',
  pro: false,
  suspended: false,
  socials: { tiktok: 'https://tiktok.com/@matjar.attar', instagram: 'https://instagram.com/matjar.attar', snapchat: '', x: '' },
  products: [
    {
      id: 'p1',
      name: 'عطر دهن العود الملكي',
      description: 'دهن عود كمبودي أصلي بتركيز عالٍ، ثبات يتجاوز 12 ساعة وفوحان يلفت الأنظار. يأتي في علبة مخملية فاخرة مع بطاقة إهداء.',
      emoji: '🌹',
      price: 320,
      discountPrice: 259,
      soldOut: false,
      countdownEnds: null,
    },
    {
      id: 'p2',
      name: 'قهوة عربية فاخرة بالزعفران',
      description: 'حبوب أرابيكا مختارة من مزارع مرتفعة، محمصة بدرجة متوسطة وممزوجة بالزعفران والهيل. طعم غني يذكّرك بضيافة الجدود.',
      emoji: '☕',
      price: 85,
      discountPrice: null,
      soldOut: false,
      countdownEnds: null,
    },
    {
      id: 'p3',
      name: 'مسك الطهارة الأبيض',
      description: 'مسك أبيض ناعم برائحة نقية تدوم طوال اليوم، مثالي للاستخدام اليومي وللإهداء. عبوة 20 مل بتغليف عصري أنيق.',
      emoji: '🤍',
      price: 65,
      discountPrice: 49,
      soldOut: false,
      countdownEnds: null,
    },
    {
      id: 'p4',
      name: 'بخور العود المعتق',
      description: 'قطع عود معتقة برائحة دخانية دافئة تملأ المكان براحة وسرور. قطعة واحدة تكفي جلسة كاملة.',
      emoji: '🕯️',
      price: 140,
      discountPrice: null,
      soldOut: true,
      countdownEnds: null,
    },
  ],
  stories: [
    { id: 's1', emoji: '🔥', text: 'عرض اليوم: خصم 20% على دهن العود حتى منتصف الليل!', createdAt: new Date().toISOString().slice(0, 10) },
    { id: 's2', emoji: '🚚', text: 'توصيل مجاني للطلبات فوق 300 د.ل داخل طرابلس', createdAt: new Date().toISOString().slice(0, 10) },
  ],
  cityFees: [
    { id: 'c1', city: 'طرابلس', fee: 15 },
    { id: 'c2', city: 'مصراتة', fee: 20 },
    { id: 'c3', city: 'بنغازي', fee: 30 },
    { id: 'c4', city: 'الزاوية', fee: 25 },
  ],
  faqs: [
    { id: 'f1', question: 'كم تستغرق مدة التوصيل؟', answer: 'داخل طرابلس خلال 24 ساعة، وبقية المدن من 2 إلى 3 أيام عمل.' },
    { id: 'f2', question: 'ما هي طرق الدفع المتاحة؟', answer: 'الدفع نقداً عند الاستلام، أو تحويل بنكي عبر حساباتنا المعتمدة.' },
  ],
  reviews: [
    { id: 'r1', name: 'أحمد م.', rating: 5, text: 'العطر أصلي وثباته ممتاز، والتغليف فخم جداً. أنصح به بشدة!' },
    { id: 'r2', name: 'سارة ع.', rating: 5, text: 'أسرع من تعامل معه، وصل الطلب في نفس اليوم. تجربة راقية.' },
  ],
  metaPixelId: '',
  tiktokPixelId: '',
};

export interface MagicTemplate {
  keywords: string[];
  name: string;
  bio: string;
  themeId: string;
  products: { name: string; description: string; emoji: string; price: number; discountPrice: number | null }[];
}

export const MAGIC_TEMPLATES: MagicTemplate[] = [
  {
    keywords: ['عطر', 'عطور', 'عود', 'مسك', 'بخور'],
    name: 'دار العطور الفاخرة',
    bio: 'عطور نيش أصلية ودهن عود مختار بعناية ✦ توصيل سريع لكل المدن • الدفع عند الاستلام',
    themeId: 'royal-black',
    products: [
      { name: 'دهن عود كمبودي فاخر', description: 'دهن عود أصلي بثبات يفوق 12 ساعة، في علبة مخملية فاخرة مع بطاقة إهداء أنيقة.', emoji: '🌹', price: 320, discountPrice: 259 },
      { name: 'عطر مسك الورد', description: 'مزيج ناعم من الورد الطائفي والمسك الأبيض، مناسب للمناسبات والاستخدام اليومي.', emoji: '🌸', price: 180, discountPrice: null },
      { name: 'بخور معمول باليد', description: 'ألواح بخور معمولة باليد بروائح دافئة تمنح منزلك جواً من الفخامة.', emoji: '🕯️', price: 95, discountPrice: 75 },
    ],
  },
  {
    keywords: ['قهوة', 'مقهى', 'كوفي', 'شاي', 'مشروبات'],
    name: 'محمصة الفنجان الذهبي',
    bio: 'قهوة مختصة محمصة طازجة يومياً ✦ أوصّلها لباب بيتك • جودة المقاهي في منزلك',
    themeId: 'sand-gold',
    products: [
      { name: 'إسبريسو بلند خاص', description: 'خلطة برازيلية وإثيوبية بتحميص متوسط، حلاوة كراميل ونوتات فاكهية خفيفة.', emoji: '☕', price: 70, discountPrice: 55 },
      { name: 'قهوة عربية بالزعفران', description: 'قهوة عربية أصيلة بالزعفران والهيل، معبأة بعناية لتحافظ على نكهتها.', emoji: '🫖', price: 85, discountPrice: null },
      { name: 'أدوات تحضير القهوة', description: 'طقم كامل يشمل الكيمكس والمطحنة والفلاتر، لبداية احترافية منزلك.', emoji: '🛠️', price: 240, discountPrice: 199 },
    ],
  },
  {
    keywords: ['ملابس', 'أزياء', 'عبايات', 'فستان', 'موضة'],
    name: 'بيت الأناقة',
    bio: 'أحدث صيحات الأزياء العربية والأناقة المحتشمة ✦ توصيل سريع • استبدال مجاني',
    themeId: 'silky-rose',
    products: [
      { name: 'عباية كلاسيك مطرزة', description: 'عباية بقماش كريب فاخر وتطريز يدوي أنيق على الأكمام، قصّة واسعة مريحة.', emoji: '🧵', price: 260, discountPrice: 219 },
      { name: 'فستان سهرة منجد', description: 'فستان سهرة بقماش منجد لامع وقصّة مدروسة تبرز الأناقة في كل مناسبة.', emoji: '✨', price: 340, discountPrice: null },
      { name: 'طرحة حرير فاخرة', description: 'طرحة حرير طبيعية بألوان هادئة تناسب جميع الإطلالات اليومية والرسمية.', emoji: '🧣', price: 60, discountPrice: 45 },
    ],
  },
  {
    keywords: ['إلكترونيات', 'جوالات', 'أجهزة', 'سماعات', 'تصوير'],
    name: 'تك ستور',
    bio: 'أحدث الأجهزة والإلكترونيات بضمان رسمي ✦ توصيل سريع • أسعار لا تُنافس',
    themeId: 'apple-white',
    products: [
      { name: 'سماعة لاسلكية برو', description: 'عزل ضوضاء نشط وبطارية تدوم 30 ساعة، بجودة صوت نقية وعميقة.', emoji: '🎧', price: 450, discountPrice: 379 },
      { name: 'شاحن سريع 65 واط', description: 'شاحن جداري بتقنية الشحن السريع المزدوج، بحجم صغير وأداء قوي.', emoji: '🔌', price: 95, discountPrice: null },
      { name: 'حامل جوال للتصوير', description: 'حامل قابل للطي مع إضاءة مدمجة، مثالي لصنّاع المحتوى والتصوير الاحترافي.', emoji: '📱', price: 130, discountPrice: 105 },
    ],
  },
  {
    keywords: ['حلويات', 'كيك', 'شوكولاتة', 'معجنات', 'ضيافة'],
    name: 'بيت الحلوى الفاخر',
    bio: 'حلويات فاخرة تُصنع يومياً بمكونات أصلية ✦ توزيع لجميع المدن • ذوق لا يُنسى',
    themeId: 'warm-peach',
    products: [
      { name: 'شوكولاتة بالفستق الحلبي', description: 'شوكولاتة بلجيكية محشوة بالفستق الحلبي الفاخر، علبة 24 قطعة بتغليف هدايا.', emoji: '🍫', price: 120, discountPrice: 99 },
      { name: 'كيك التمر بالكراميل', description: 'كيك تمر غني بطبقة كراميل مملحة، مخبوز طازج يومياً بأجود المكونات.', emoji: '🍰', price: 75, discountPrice: null },
      { name: 'بوكس ضيافة عيد', description: 'بوكس متكامل من الحلويات الفاخرة مناسب للضيافة والإهداء في المناسبات.', emoji: '🎁', price: 210, discountPrice: 175 },
    ],
  },
];

export const GENERIC_TEMPLATE: MagicTemplate = {
  keywords: [],
  name: 'متجر التميز',
  bio: 'منتجات مختارة بعناية لعملائنا الكرام ✦ توصيل سريع لجميع المدن • الدفع عند الاستلام',
  themeId: 'sky-cloud',
  products: [
    { name: 'المنتج الأكثر مبيعاً', description: 'منتج حصل على تقييمات ممتازة من عملائنا، جودة عالية بسعر تنافسي.', emoji: '⭐', price: 99, discountPrice: 79 },
    { name: 'وصل حديثاً', description: 'أحدث إضافات مجموعتنا، بتصميم عصري وجودة تدوم طويلاً.', emoji: '🆕', price: 149, discountPrice: null },
    { name: 'عرض الحزمة الموفرة', description: 'اشترِ قطعتين واحصل على خصم خاص، فرصة رائعة للتجربة والإهداء.', emoji: '🎁', price: 180, discountPrice: 140 },
  ],
};

export const AI_DESCRIPTIONS = [
  'قطعة فاخرة بجودة استثنائية، مصنوعة بعناية من أجود المكونات لتمنحك تجربة لا تُنسى. اطلبها الآن قبل نفاد الكمية.',
  'تصميم أنيق وأداء يفوق التوقعات؛ الخيار الأمثل لمن يبحث عن الجودة والتميز في كل تفصيلة صغيرة.',
  'الأكثر طلباً هذا الشهر! جودة ممتازة بسعر لا يُقاوم، مع تغليف فاخر يليق بك وبمن تحب.',
  'تجربة فخامة حقيقية بين يديك؛ تفاصيل مدروسة وأصالة تليق بذوقك الرفيع. الكميات محدودة.',
];

export function pickTemplate(idea: string): MagicTemplate {
  const lower = idea.toLowerCase();
  let best: MagicTemplate | null = null;
  let bestScore = 0;
  for (const t of MAGIC_TEMPLATES) {
    const score = t.keywords.filter((k) => lower.includes(k)).length;
    if (score > bestScore) {
      best = t;
      bestScore = score;
    }
  }
  return best ?? GENERIC_TEMPLATE;
}
