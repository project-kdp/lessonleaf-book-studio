# Deployment — Netlify + Supabase

Hosting target is **Netlify via GitHub** (`netlify.toml` is committed; there are no Vercel-specific features).

## 1. Netlify setup (one-time, ~3 minutes)

1. In Netlify: **Add new site → Import an existing project → GitHub → `project-kdp/lessonleaf-book-studio`**.
2. Build settings are read from `netlify.toml` automatically:
   - Build command: `npm run build` · Publish directory: `dist` · Node 20
   - SPA fallback `/* → /index.html (200)` is configured (also mirrored in `public/_redirects`).
3. **Environment variables** (Site settings → Environment variables):
   - `VITE_SUPABASE_URL` = `https://cckotccawfejquchwdbj.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = your **publishable** key (Supabase → Settings → API → Publishable key). Safe in the browser because RLS is enabled. **Never** add the service-role key to Netlify client vars.
4. Deploy. Every push to `main` auto-deploys; branch deploys/previews work too.

## 2. Supabase Auth URLs (accounts are live — finish this before sharing the site)

Customer accounts (sign-up with email confirmation, sign-in, password recovery) are implemented. Before inviting real users, complete the Supabase Dashboard → Authentication → URL Configuration:

- **Site URL:** your Netlify production URL (e.g. `https://lessonleaf-book-studio.netlify.app`) — currently still set to the localhost dev URL.
- **Redirect URLs:** keep `http://localhost:5173/**` and `http://localhost:4173/**` for local testing, and add your Netlify production URL (`https://<site>.netlify.app/**`) plus any branch-preview pattern you use. Confirmation and password-reset emails redirect through `/login` and `/update-password`, so those paths must be allowed.
- **Email sending:** the built-in mailer is rate-limited (about 2 emails/hour). Configure custom SMTP (Authentication → Emails → SMTP settings) before opening registration to the public.
- Applied migrations: initial schema (profiles/books/pages + owner-only RLS + private storage bucket), language-learning category, and the profile-on-signup trigger (`20261227020000`). A `profiles` row is created automatically for every new account.

## 3. PWA notes

- The production build registers a Workbox service worker (`/sw.js`) precaching the app shell — repeat visits work offline, and the app is installable (manifest + 192/512/maskable icons in `public/icons/`).
- `sw.js` is served `no-cache` via `netlify.toml` headers so updates land promptly; hashed assets are immutable-cached.

## 4. Local development

```bash
npm install
cp .env.example .env.local   # add VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY
npm run dev                  # http://localhost:5173
npm run build && npm run preview
```
