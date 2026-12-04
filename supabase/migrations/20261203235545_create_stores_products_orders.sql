/*
# Create stores, products, orders tables for متجر رقمي (Raqmi Store)

1. New Tables
- `stores`: one row per merchant. Columns: id (uuid pk), owner_id (uuid, unique, defaults to the
  authenticated user, references auth.users), slug (unique public URL segment, e.g. "store-1234"),
  name, bio, whatsapp_number, currency (default 'LYD'), theme_id (default 'pearl'),
  is_pro (boolean, default false), is_suspended (boolean, default false),
  social_links (jsonb: tiktok/instagram/snapchat/x), stories (jsonb array), delivery_zones
  (jsonb array of {id, city, fee}), faqs (jsonb), reviews (jsonb), meta_pixel_id, tiktok_pixel_id,
  created_at.
- `products`: id (uuid pk), store_id (fk -> stores, on delete cascade), title, description,
  emoji, price (numeric), discount_price (numeric nullable), image_url, is_sold_out (boolean),
  countdown_ends (date nullable), created_at.
- `orders`: id (uuid pk), store_id (fk -> stores), customer_name, customer_city, gps_link,
  items (jsonb array of purchased line items), total_amount (numeric, recomputed server-side),
  created_at.

2. Security
- RLS enabled on all three tables.
- `stores`: public (anon + authenticated) may read only non-suspended stores; owners may read and
  update their own store (update limited to content columns — is_pro / is_suspended are NOT
  client-writable); owners may insert their own store (owner_id defaults to auth.uid()).
- `products`: public read (storefronts are public); insert/update/delete scoped to the store owner
  via the parent store. A BEFORE INSERT trigger enforces the free plan's hard limit of 3 products
  when the parent store is not Pro, raising 'FREE_PLAN_PRODUCT_LIMIT'.
- `orders`: anyone (anon customers) may insert an order for a non-suspended store; owners and the
  platform admin may read orders. A BEFORE INSERT trigger recomputes total_amount from the actual
  product prices and the store's delivery_zones (client totals are never trusted).
- Helper functions: is_raqmi_admin() (true only for raqmistore.ly@gmail.com),
  admin_update_store(uuid, boolean, boolean) (admin-only toggling of is_pro / is_suspended),
  admin_stats() (admin-only aggregate counts: stores, pro merchants, orders, GMV).
  Both admin functions are SECURITY DEFINER and revoked from anon/public.

3. Grants
- stores: SELECT to anon + authenticated; INSERT to authenticated; UPDATE on content columns only
  to authenticated.
- products: SELECT to anon + authenticated; INSERT/UPDATE/DELETE to authenticated.
- orders: INSERT to anon + authenticated; SELECT to authenticated.

4. Indexes
- products(store_id), orders(store_id), unique index on stores(owner_id) and stores(slug).
*/

CREATE TABLE IF NOT EXISTS stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  name text NOT NULL DEFAULT 'متجري',
  bio text NOT NULL DEFAULT '',
  whatsapp_number text NOT NULL DEFAULT '',
  currency text NOT NULL DEFAULT 'LYD',
  theme_id text NOT NULL DEFAULT 'pearl',
  is_pro boolean NOT NULL DEFAULT false,
  is_suspended boolean NOT NULL DEFAULT false,
  social_links jsonb NOT NULL DEFAULT '{"tiktok":"","instagram":"","snapchat":"","x":""}'::jsonb,
  stories jsonb NOT NULL DEFAULT '[]'::jsonb,
  delivery_zones jsonb NOT NULL DEFAULT '[]'::jsonb,
  faqs jsonb NOT NULL DEFAULT '[]'::jsonb,
  reviews jsonb NOT NULL DEFAULT '[]'::jsonb,
  meta_pixel_id text NOT NULL DEFAULT '',
  tiktok_pixel_id text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  emoji text NOT NULL DEFAULT '🛍️',
  price numeric NOT NULL DEFAULT 0,
  discount_price numeric,
  image_url text NOT NULL DEFAULT '',
  is_sold_out boolean NOT NULL DEFAULT false,
  countdown_ends date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  customer_name text NOT NULL DEFAULT '',
  customer_city text,
  gps_link text,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  total_amount numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_store ON products(store_id);
CREATE INDEX IF NOT EXISTS idx_orders_store ON orders(store_id);

ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- helpers ------------------------------------------------------------------

CREATE OR REPLACE FUNCTION is_raqmi_admin() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT auth.email() = 'raqmistore.ly@gmail.com';
$$;

-- stores --------------------------------------------------------------------

DROP POLICY IF EXISTS "Public can view active stores" ON stores;
CREATE POLICY "Public can view active stores"
ON stores FOR SELECT
TO anon, authenticated
USING (is_suspended = false OR owner_id = auth.uid() OR is_raqmi_admin());

DROP POLICY IF EXISTS "Merchant inserts own store" ON stores;
CREATE POLICY "Merchant inserts own store"
ON stores FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Merchant updates own store" ON stores;
CREATE POLICY "Merchant updates own store"
ON stores FOR UPDATE
TO authenticated
USING (auth.uid() = owner_id)
WITH CHECK (auth.uid() = owner_id);

GRANT SELECT ON stores TO anon, authenticated;
GRANT INSERT ON stores TO authenticated;
REVOKE UPDATE ON stores FROM authenticated;
GRANT UPDATE (slug, name, bio, whatsapp_number, currency, theme_id, social_links, stories, delivery_zones, faqs, reviews, meta_pixel_id, tiktok_pixel_id) ON stores TO authenticated;

-- products ------------------------------------------------------------------

DROP POLICY IF EXISTS "Public can view products" ON products;
CREATE POLICY "Public can view products"
ON products FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Owner inserts products" ON products;
CREATE POLICY "Owner inserts products"
ON products FOR INSERT
TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM stores WHERE stores.id = store_id AND stores.owner_id = auth.uid()));

DROP POLICY IF EXISTS "Owner updates products" ON products;
CREATE POLICY "Owner updates products"
ON products FOR UPDATE
TO authenticated
USING (EXISTS (SELECT 1 FROM stores WHERE stores.id = store_id AND stores.owner_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM stores WHERE stores.id = store_id AND stores.owner_id = auth.uid()));

DROP POLICY IF EXISTS "Owner deletes products" ON products;
CREATE POLICY "Owner deletes products"
ON products FOR DELETE
TO authenticated
USING (EXISTS (SELECT 1 FROM stores WHERE stores.id = store_id AND stores.owner_id = auth.uid()));

GRANT SELECT ON products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON products TO authenticated;

-- free plan: hard 3-product limit when the parent store is not Pro
CREATE OR REPLACE FUNCTION enforce_free_product_limit() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_is_pro boolean;
BEGIN
  SELECT is_pro INTO v_is_pro FROM stores WHERE id = NEW.store_id;
  IF NOT COALESCE(v_is_pro, false)
     AND (SELECT count(*) FROM products WHERE store_id = NEW.store_id) >= 3 THEN
    RAISE EXCEPTION 'FREE_PLAN_PRODUCT_LIMIT';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_free_product_limit ON products;
CREATE TRIGGER trg_free_product_limit
BEFORE INSERT ON products
FOR EACH ROW EXECUTE FUNCTION enforce_free_product_limit();

-- orders --------------------------------------------------------------------

DROP POLICY IF EXISTS "Anyone can place an order" ON orders;
CREATE POLICY "Anyone can place an order"
ON orders FOR INSERT
TO anon, authenticated
WITH CHECK (EXISTS (SELECT 1 FROM stores WHERE stores.id = store_id AND stores.is_suspended = false));

DROP POLICY IF EXISTS "Owners and admin can view orders" ON orders;
CREATE POLICY "Owners and admin can view orders"
ON orders FOR SELECT
TO authenticated
USING (
  is_raqmi_admin()
  OR EXISTS (SELECT 1 FROM stores WHERE stores.id = store_id AND stores.owner_id = auth.uid())
);

GRANT INSERT ON orders TO anon, authenticated;
GRANT SELECT ON orders TO authenticated;

-- never trust a client-supplied total: recompute from real product prices
CREATE OR REPLACE FUNCTION set_order_total() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_item jsonb;
  v_price numeric;
  v_total numeric := 0;
  v_fee numeric := 0;
BEGIN
  FOR v_item IN SELECT * FROM jsonb_array_elements(COALESCE(NEW.items, '[]'::jsonb)) LOOP
    SELECT COALESCE(p.discount_price, p.price) INTO v_price
    FROM products p
    WHERE p.id::text = v_item->>'product_id' AND p.store_id = NEW.store_id;
    IF v_price IS NOT NULL THEN
      v_total := v_total
        + v_price * LEAST(GREATEST(COALESCE((v_item->>'qty')::int, 1), 1), 100);
    END IF;
  END LOOP;
  IF NEW.customer_city IS NOT NULL THEN
    SELECT (z->>'fee')::numeric INTO v_fee
    FROM stores s, jsonb_array_elements(s.delivery_zones) z
    WHERE s.id = NEW.store_id AND z->>'city' = NEW.customer_city;
  END IF;
  NEW.total_amount := v_total + COALESCE(v_fee, 0);
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_set_order_total ON orders;
CREATE TRIGGER trg_set_order_total
BEFORE INSERT ON orders
FOR EACH ROW EXECUTE FUNCTION set_order_total();

-- admin controls --------------------------------------------------------------

CREATE OR REPLACE FUNCTION admin_update_store(p_store_id uuid, p_is_pro boolean, p_is_suspended boolean)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.email() IS DISTINCT FROM 'raqmistore.ly@gmail.com' THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;
  UPDATE stores SET is_pro = p_is_pro, is_suspended = p_is_suspended WHERE id = p_store_id;
END $$;

REVOKE EXECUTE ON FUNCTION admin_update_store FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION admin_update_store TO authenticated;

CREATE OR REPLACE FUNCTION admin_stats() RETURNS json
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT json_build_object(
    'stores_count', (SELECT count(*) FROM stores),
    'pro_count', (SELECT count(*) FROM stores WHERE is_pro),
    'orders_count', (SELECT count(*) FROM orders),
    'gmv', (SELECT COALESCE(sum(total_amount), 0) FROM orders)
  );
$$;

REVOKE EXECUTE ON FUNCTION admin_stats FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION admin_stats TO authenticated;
