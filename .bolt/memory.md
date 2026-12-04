# Project memory

## Product intent & audience

- **Matjari Bio (متجري بايو)**: All-in-one Bio-Link & One-Page WhatsApp Store Builder for Arab merchants, creators, and businesses.
- Strict RTL Arabic-first SaaS platform targeting mobile-first users across MENA (Libya, Saudi, UAE, Egypt).
- Freemium model: Free plan (up to 3 products, footer badge) vs. $19 one-time Lifetime Pro deal (full themes, no badge, unlimited products).

## Brand personality & voice

- Luxury, premium, world-class — positioned as Apple/Rolex-tier SaaS aesthetic in the Arab market.
- Arabic copy throughout; tone is aspirational yet practical for merchants.
- Revolutionary AI-powered messaging ("أنشئ متجرك في 3 ثوانٍ").

## Visual design & UX direction

- **Palette**: Deep Obsidian Black `#09090B` bg, Elevated Charcoal `#121215` surfaces, Champagne Gold gradient `#D4AF37→#F3E5AB` for primary accents/buttons with dark text `#090B`, frosted glassmorphism cards (`bg-white/5 backdrop-blur-xl border border-white/10`), golden ambient glow effects.
- **Typography**: Google Font 'Alexandria' (weights 300/400/600/700/800) across all Arabic text.
- **Layout**: Strict `dir="rtl"` globally; mobile-first with `px-5` horizontal padding, wide inputs (no clipped Arabic placeholders), horizontally scrollable sub-tabs on mobile.
- **Navigation**: Fixed bottom nav bar switching 4 views: الرئيسية / لوحة التاجر / واجهة المتجر / الإدارة.
- **Components**: Lucide icons only, `@/` path alias for imports, glassmorphism + gold gradients as signature motifs, crown `👑` for Pro-locked items.

## Decisions, constraints & rationale

- **Persistence**: All state stored in `localStorage` (store config, products, loyalty stamps, cart, admin data) — user explicitly chose localStorage over Supabase/database. Migration to backend remains a future option if cross-device sync is needed.
- **Pre-populated demo data**: Realistic luxury perfume/coffee Arabic demo store loaded out-of-box so every feature works immediately.
- **10 storefront themes**: 3 free (أسود فاخر، أبيض نظيف، بيج بسيط) + 7 Pro-locked (تدرّج عصري، زجاجي نيون، أخضر زمردي ملكي، وردي ناعم، أزرق ليلي، جريء عصري، طبيعي دافئ) behind Pro upgrade modal.
- **Currencies supported**: LYD, SAR, AED, EGP, USD.
- **AI Magic Store Generator**: Maps typed business idea to pre-configured store name/bio/theme/sample products instantly (rule/template-based, no external AI API).
- **WhatsApp checkout**: Opens `wa.me` with formatted Arabic invoice including items, delivery fee, GPS Google Maps link, payment method.
- **No external packages**: Only React, TypeScript, Tailwind, Lucide as per framework constraints.

## Open questions & assumptions

- localStorage-only: data does not sync across devices; acceptable for current scope but may need backend for multi-device merchants.
- AI features (store generator, deal negotiator, description writer) are template/rule-based, not LLM-powered — potential upgrade to real AI API later.
- No auth system yet; single-device assumption with no user accounts.
- CSV export from admin reads localStorage data — not real analytics.