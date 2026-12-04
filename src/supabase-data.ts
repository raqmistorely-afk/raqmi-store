import { StoreData } from './types';

export interface StoreRow {
  id: string;
  owner_id: string;
  slug: string;
  name: string;
  bio: string;
  whatsapp_number: string;
  currency: string;
  theme_id: string;
  is_pro: boolean;
  is_suspended: boolean;
  social_links: { tiktok: string; instagram: string; snapchat: string; x: string };
  stories: { id: string; emoji: string; text: string; createdAt: string }[];
  delivery_zones: { id: string; city: string; fee: number }[];
  faqs: { id: string; question: string; answer: string }[];
  reviews: { id: string; name: string; rating: number; text: string }[];
  meta_pixel_id: string;
  tiktok_pixel_id: string;
  created_at: string;
}

export interface ProductRow {
  id: string;
  store_id: string;
  title: string;
  description: string;
  emoji: string;
  price: number;
  discount_price: number | null;
  image_url: string;
  is_sold_out: boolean;
  countdown_ends: string | null;
}

export interface OrderInsert {
  store_id: string;
  customer_name: string;
  customer_city: string | null;
  gps_link: string | null;
  items: { product_id: string; name: string; qty: number }[];
}

export function rowToStoreData(row: StoreRow, products: ProductRow[]): StoreData {
  return {
    name: row.name,
    bio: row.bio,
    whatsapp: row.whatsapp_number,
    currency: (['LYD', 'SAR', 'AED', 'EGP', 'USD'].includes(row.currency) ? row.currency : 'LYD') as StoreData['currency'],
    themeId: row.theme_id,
    pro: row.is_pro,
    suspended: row.is_suspended,
    socials: row.social_links ?? { tiktok: '', instagram: '', snapchat: '', x: '' },
    products: products.map((p) => ({
      id: p.id,
      name: p.title,
      description: p.description,
      emoji: p.emoji,
      price: Number(p.price),
      discountPrice: p.discount_price != null ? Number(p.discount_price) : null,
      soldOut: p.is_sold_out,
      countdownEnds: p.countdown_ends,
    })),
    stories: row.stories ?? [],
    cityFees: row.delivery_zones ?? [],
    faqs: row.faqs ?? [],
    reviews: row.reviews ?? [],
    metaPixelId: row.meta_pixel_id,
    tiktokPixelId: row.tiktok_pixel_id,
  };
}

export function storeDataToRowPatch(data: Partial<StoreData>): Partial<StoreRow> {
  const patch: Record<string, unknown> = {};
  if (data.name !== undefined) patch.name = data.name;
  if (data.bio !== undefined) patch.bio = data.bio;
  if (data.whatsapp !== undefined) patch.whatsapp_number = data.whatsapp;
  if (data.currency !== undefined) patch.currency = data.currency;
  if (data.themeId !== undefined) patch.theme_id = data.themeId;
  if (data.socials !== undefined) patch.social_links = data.socials;
  if (data.stories !== undefined) patch.stories = data.stories;
  if (data.cityFees !== undefined) patch.delivery_zones = data.cityFees;
  if (data.faqs !== undefined) patch.faqs = data.faqs;
  if (data.reviews !== undefined) patch.reviews = data.reviews;
  if (data.metaPixelId !== undefined) patch.meta_pixel_id = data.metaPixelId;
  if (data.tiktokPixelId !== undefined) patch.tiktok_pixel_id = data.tiktokPixelId;
  return patch as Partial<StoreRow>;
}

export function productToRow(storeId: string, p: StoreData['products'][number]): Omit<ProductRow, 'id'> {
  return {
    store_id: storeId,
    title: p.name,
    description: p.description,
    emoji: p.emoji,
    price: p.price,
    discount_price: p.discountPrice,
    image_url: '',
    is_sold_out: p.soldOut,
    countdown_ends: p.countdownEnds,
  };
}
