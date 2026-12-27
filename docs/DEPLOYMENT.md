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

## 2. Supabase Auth URLs (needed once accounts land in Phase 2)

Supabase Dashboard → Authentication → URL Configuration:

- **Site URL:** your Netlify production URL (e.g. `https://lessonleaf-book-studio.netlify.app`)
- **Redirect URLs:** `http://localhost:5173/**` (local dev) and `https://**.<your-netlify-subdomain>/**` or the exact production URL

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
