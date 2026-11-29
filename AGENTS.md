# Project rules

- UI text comes from `src/locales/*.json` via `useI18n().t`; add new keys to `en.json` first (other locales fall back to English).
- Keep owner-only authentication behavior.
- Appearance settings live in `public.site_settings` and apply to the signed-in owner.
- Dashboard uploads go to the private `site-images` bucket under `<user_id>/`.
- Contact form uses the public `VITE_FORMSPREE_ID` variable.
- Optional analytics use `VITE_UMAMI_WEBSITE_ID` and `VITE_GA_MEASUREMENT_ID`.
- Keep profile facts in `src/lib/assistant.server.ts` if the assistant remains enabled.
