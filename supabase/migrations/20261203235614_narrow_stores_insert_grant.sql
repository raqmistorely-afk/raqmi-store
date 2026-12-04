/*
# Narrow stores INSERT grant to content columns

1. Changes
- Replaces the table-level INSERT grant on `stores` with a column-restricted grant so a merchant
  can never write `is_pro`, `is_suspended`, or `owner_id` directly (owner_id fills from auth.uid()
  default; plan/ suspension flags are admin-only via admin_update_store).

2. Security
- No policy changes; privilege tightening only.
*/
REVOKE INSERT ON stores FROM authenticated;
GRANT INSERT (slug, name, bio, whatsapp_number, currency, theme_id, social_links, stories, delivery_zones, faqs, reviews, meta_pixel_id, tiktok_pixel_id) ON stores TO authenticated;
