/*
# Create support_messages table

1. New Tables
- `support_messages`: contact-form submissions from the "تواصل معنا" drawer link and the
  Pro upgrade button. Columns: id (uuid pk), sender_name (text), contact_info (text,
  phone or email), request_type (text: 'استفسار عام' | 'طلب تفعيل باقة Pro'), message (text),
  created_at.

2. Security
- RLS enabled. Anyone (anon customers filling the form, no login required) may INSERT;
  only the platform admin (raqmistore.ly@gmail.com, via is_raqmi_admin()) may SELECT.
- Grants: INSERT to anon + authenticated; SELECT to authenticated only.
*/
CREATE TABLE IF NOT EXISTS support_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name text NOT NULL,
  contact_info text NOT NULL,
  request_type text NOT NULL DEFAULT 'استفسار عام',
  message text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE support_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can submit a support message" ON support_messages;
CREATE POLICY "Anyone can submit a support message"
ON support_messages FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can view support messages" ON support_messages;
CREATE POLICY "Admin can view support messages"
ON support_messages FOR SELECT
TO authenticated
USING (is_raqmi_admin());

GRANT INSERT ON support_messages TO anon, authenticated;
GRANT SELECT ON support_messages TO authenticated;
