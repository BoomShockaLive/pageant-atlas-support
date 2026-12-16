# Publishing pageantatlas.com on Cloudflare

This repo publishes to two places:
- **Vercel** (pageant-atlas-beta.vercel.app), using `vercel.json`. It keeps working during the move.
- **Cloudflare Workers** (pageantatlas.com), using `wrangler.jsonc`, `.assetsignore` and `cloudflare/worker.js`.

What the Worker does:
- Shows `beta.html` at `/`.
- Serves the other pages at clean addresses: `/privacy`, `/account-data`, `/community-standards`, `/contact`.
- Redirects `www.` to the plain domain.
- Adds the security headers. The CSP allows Supabase, Cloudflare Turnstile and Cloudflare Web Analytics.

## One-time setup (Cloudflare dashboard)
1. Go to **Workers & Pages → Create → Import a repository**. Pick `BoomShockaLive/pageant-atlas-support`, production branch `main`.
2. Build command: *(leave empty)*. Deploy command: `npx wrangler deploy`.
3. After the first deploy, open the Worker **pageant-atlas-site → Settings → Domains & Routes → Add → Custom domain**. Add `pageantatlas.com`, then add `www.pageantatlas.com` the same way.
4. **Turnstile → your widget → Hostnames:** add `pageantatlas.com`.

After that, every merge to `main` publishes both sites.
