// Pageant Atlas website on Cloudflare Workers (static assets).
// - www.pageantatlas.com redirects to pageantatlas.com
// - "/" shows the beta page (index.html is the old GitHub Pages copy of Account & Data)
// - every response gets the same security headers the Vercel site uses
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=31536000',
  'Content-Security-Policy': [
    "default-src 'self'",
    "connect-src 'self' https://iomlvngtcsjkyjgggoxf.supabase.co https://challenges.cloudflare.com https://cloudflareinsights.com",
    "img-src 'self' data:",
    "style-src 'self' 'unsafe-inline'",
    "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://static.cloudflareinsights.com",
    "frame-src https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join('; '),
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname.startsWith('www.')) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }
    let assetRequest = request;
    if (url.pathname === '/') {
      assetRequest = new Request(new URL('/beta', url), request);
    }
    const res = await env.ASSETS.fetch(assetRequest);
    const out = new Response(res.body, res);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) out.headers.set(k, v);
    if (/\.(woff2|webp)$/.test(url.pathname)) out.headers.set('Cache-Control', 'public, max-age=604800');
    return out;
  },
};
