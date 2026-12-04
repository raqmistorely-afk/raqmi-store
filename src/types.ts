export type CurrencyCode = 'LYD' | 'SAR' | 'AED' | 'EGP' | 'USD';

export type ViewId = 'home' | 'builder' | 'store' | 'admin';

export interface Product {
  id: string;
  name: string;
  description: string;
  emoji: string;
  price: number;
  discountPrice: number | null;
  soldOut: boolean;
  countdownEnds: string | null; // ISO date
}

export interface Story {
  id: string;
  emoji: string;
  text: string;
  createdAt: string; // ISO date
}

export interface CityFee {
  id: string;
  city: string;
  fee: number;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  text: string;
}

export interface SocialLinks {
  tiktok: string;
  instagram: string;
  snapchat: string;
  x: string;
}

export interface StoreData {
  name: string;
  bio: string;
  whatsapp: string;
  currency: CurrencyCode;
  themeId: string;
  pro: boolean;
  suspended: boolean;
  socials: SocialLinks;
  products: Product[];
  stories: Story[];
  cityFees: CityFee[];
  faqs: Faq[];
  reviews: Review[];
  metaPixelId: string;
  tiktokPixelId: string;
}

export type MerchantPlan = 'free' | 'pro';
export type MerchantStatus = 'active' | 'suspended';

export interface Merchant {
  id: string;
  name: string;
  city: string;
  plan: MerchantPlan;
  status: MerchantStatus;
  gmv: number;
  orders: number;
  joinedAt: string;
}

export interface LoyaltyState {
  stamps: number;
  orders: number;
}

export interface CartItem {
  product: Product;
  qty: number;
}
