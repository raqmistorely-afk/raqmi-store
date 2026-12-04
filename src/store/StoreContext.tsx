import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { StoreData } from '../types';
import { DEFAULT_STORE, pickTemplate } from '../demoData';
import { supabase } from '../supabase';
import { OrderInsert, ProductRow, StoreRow, productToRow, rowToStoreData, storeDataToRowPatch } from '../supabase-data';
import { useAuth } from '../auth/AuthContext';

export const FREE_PRODUCT_LIMIT = 3;
export const FREE_PLAN_ERROR = 'FREE_PLAN_PRODUCT_LIMIT';

interface StoreContextValue {
  store: StoreData;
  slug: string | null;
  loading: boolean;
  updateStore: (patch: Partial<StoreData>) => Promise<boolean>;
  addProduct: (product: StoreData['products'][number]) => Promise<boolean>;
  updateProduct: (id: string, patch: Partial<StoreData['products'][number]>) => Promise<boolean>;
  deleteProduct: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function makeSlug(): string {
  return `store-${Math.floor(1000 + Math.random() * 9000)}${Math.floor(Math.random() * 90 + 10)}`;
}

async function createUniqueSlug(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const slug = makeSlug();
    const { data } = await supabase.from('stores').select('id').eq('slug', slug).maybeSingle();
    if (!data) return slug;
  }
  return `store-${Date.now()}`;
}

async function ensureStore(
  userId: string,
  seedIdea: string | null,
): Promise<{ row: StoreRow; created: boolean } | null> {
  const { data: existing, error } = await supabase
    .from('stores')
    .select('*')
    .eq('owner_id', userId)
    .maybeSingle();
  if (error) return null;
  if (existing) return { row: existing as StoreRow, created: false };

  const template = seedIdea ? pickTemplate(seedIdea) : null;
  const slug = await createUniqueSlug();
  const insert = {
    slug,
    name: template?.name ?? DEFAULT_STORE.name,
    bio: template?.bio ?? DEFAULT_STORE.bio,
    whatsapp_number: '',
    currency: DEFAULT_STORE.currency,
    theme_id: template?.themeId ?? DEFAULT_STORE.themeId,
    social_links: { tiktok: '', instagram: '', snapchat: '', x: '' },
    stories: [],
    delivery_zones: DEFAULT_STORE.cityFees,
    faqs: DEFAULT_STORE.faqs,
    reviews: [],
  };
  const { data: created, error: insertError } = await supabase
    .from('stores')
    .insert(insert)
    .select('*')
    .maybeSingle();
  if (insertError || !created) return null;

  const starters = template?.products ?? DEFAULT_STORE.products.slice(0, 3);
  await supabase.from('products').insert(
    starters.slice(0, 3).map((p) =>
      productToRow((created as StoreRow).id, {
        ...p,
        id: 'seed',
        soldOut: false,
        countdownEnds: null,
      }),
    ),
  );
  return { row: created as StoreRow, created: true };
}

export function StoreProvider({ children, seedIdea }: { children: React.ReactNode; seedIdea: string | null }) {
  const { session } = useAuth();
  const [store, setStore] = useState<StoreData>(DEFAULT_STORE);
  const [slug, setSlug] = useState<string | null>(null);
  const [storeId, setStoreId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadFor = useCallback(async (userId: string, idea: string | null) => {
    setLoading(true);
    const ensured = await ensureStore(userId, idea);
    if (!ensured) {
      setLoading(false);
      return;
    }
    const { data: products } = await supabase
      .from('products')
      .select('*')
      .eq('store_id', ensured.row.id)
      .order('created_at', { ascending: true });
    setStore(rowToStoreData(ensured.row, (products ?? []) as ProductRow[]));
    setSlug(ensured.row.slug);
    setStoreId(ensured.row.id);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (session?.user?.id) {
      loadFor(session.user.id, seedIdea);
    } else {
      setStore(DEFAULT_STORE);
      setSlug(null);
      setStoreId(null);
    }
  }, [session?.user?.id, seedIdea, loadFor]);

  const updateStore = useCallback(
    async (patch: Partial<StoreData>) => {
      if (!storeId) return false;
      setStore((prev) => ({ ...prev, ...patch }));
      const { error } = await supabase
        .from('stores')
        .update(storeDataToRowPatch(patch))
        .eq('id', storeId);
      return !error;
    },
    [storeId],
  );

  const addProduct = useCallback(
    async (product: StoreData['products'][number]) => {
      if (!storeId) return false;
      const { data, error } = await supabase
        .from('products')
        .insert(productToRow(storeId, product))
        .select('*')
        .maybeSingle();
      if (error) return false;
      const row = data as ProductRow;
      setStore((prev) => ({
        ...prev,
        products: [
          {
            id: row.id,
            name: row.title,
            description: row.description,
            emoji: row.emoji,
            price: Number(row.price),
            discountPrice: row.discount_price != null ? Number(row.discount_price) : null,
            soldOut: row.is_sold_out,
            countdownEnds: row.countdown_ends,
          },
          ...prev.products,
        ],
      }));
      return true;
    },
    [storeId],
  );

  const updateProduct = useCallback(
    async (id: string, patch: Partial<StoreData['products'][number]>) => {
      const row: Record<string, unknown> = {};
      if (patch.name !== undefined) row.title = patch.name;
      if (patch.description !== undefined) row.description = patch.description;
      if (patch.emoji !== undefined) row.emoji = patch.emoji;
      if (patch.price !== undefined) row.price = patch.price;
      if (patch.discountPrice !== undefined) row.discount_price = patch.discountPrice;
      if (patch.soldOut !== undefined) row.is_sold_out = patch.soldOut;
      if (patch.countdownEnds !== undefined) row.countdown_ends = patch.countdownEnds;
      const { error } = await supabase.from('products').update(row).eq('id', id);
      if (error) return false;
      setStore((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }));
      return true;
    },
    [],
  );

  const deleteProduct = useCallback(async (id: string) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) return;
    setStore((prev) => ({ ...prev, products: prev.products.filter((p) => p.id !== id) }));
  }, []);

  const value = useMemo(
    () => ({ store, slug, loading, updateStore, addProduct, updateProduct, deleteProduct, refresh: () => (session?.user?.id ? loadFor(session.user.id, null) : Promise.resolve()) }),
    [store, slug, loading, updateStore, addProduct, updateProduct, deleteProduct, session?.user?.id, loadFor],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

export async function fetchStoreBySlug(target: string): Promise<{ store: StoreData; id: string } | null> {
  const { data: row } = await supabase
    .from('stores')
    .select('*')
    .eq('slug', target)
    .eq('is_suspended', false)
    .maybeSingle();
  if (!row) return null;
  const storeRow = row as StoreRow;
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('store_id', storeRow.id)
    .order('created_at', { ascending: true });
  return { store: rowToStoreData(storeRow, (products ?? []) as ProductRow[]), id: storeRow.id };
}

export async function insertOrder(payload: OrderInsert): Promise<boolean> {
  const { error } = await supabase.from('orders').insert(payload);
  return !error;
}
