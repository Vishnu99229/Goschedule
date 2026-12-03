/**
 * Edge middleware.
 *
 * - /api/* → 404 (legacy voice APIs removed)
 * - Old marketing / alias URLs → 410 Gone (Vercel vercel.json cannot emit 410;
 *   redirects only support 301/302/303/307/308)
 */

const GONE_EXACT = new Set([
  // Former live pages
  '/work',
  '/blog',
  '/docs',
  '/about',
  '/engagements',
  // Former product / portfolio trees
  '/products',
  '/case-studies',
  '/customers',
  '/html',
  // Former aliases from vercel.json redirects
  '/replykaro.html',
  '/orlena.html',
  '/orlena',
  '/waitlist',
  '/waitlist.html',
  '/index.html',
  // Common SEO landmines
  '/pricing',
  '/features',
  '/sitemap-old.xml',
])

const GONE_PREFIXES = [
  '/work/',
  '/blog/',
  '/docs/',
  '/products/',
  '/case-studies/',
  '/customers/',
  '/html/',
] as const

const GONE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex, nofollow" />
    <title>Page removed | GoSchedule</title>
    <style>
      :root { color-scheme: dark; }
      body {
        margin: 0; min-height: 100vh; display: grid; place-items: center;
        font-family: Georgia, "Times New Roman", serif;
        background: #0a0d14; color: #e8eef7;
      }
      main { max-width: 36rem; padding: 2rem; text-align: center; }
      h1 { margin: 0 0 0.75rem; font-size: 1.75rem; font-weight: 600; }
      p { margin: 0 0 1.5rem; line-height: 1.5; color: #94a3b8; }
      a { color: #a78bfa; text-decoration: none; }
      a:hover { text-decoration: underline; }
    </style>
  </head>
  <body>
    <main>
      <h1>This page has been removed</h1>
      <p>Visit <a href="/">goschedule.ai</a> for Aadi, the autonomous AI agent harness.</p>
    </main>
  </body>
</html>`

function isGonePath(pathname: string): boolean {
  if (GONE_EXACT.has(pathname)) return true
  return GONE_PREFIXES.some((prefix) => pathname.startsWith(prefix))
}

export default function middleware(request: Request) {
  const { pathname } = new URL(request.url)

  if (pathname === '/api' || pathname.startsWith('/api/')) {
    return new Response('Not Found', { status: 404 })
  }

  if (isGonePath(pathname)) {
    return new Response(GONE_HTML, {
      status: 410,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'x-robots-tag': 'noindex, nofollow',
        'cache-control': 'public, max-age=0, must-revalidate',
      },
    })
  }
}

export const config = {
  matcher: [
    '/api/:path*',
    '/work',
    '/work/:path*',
    '/blog',
    '/blog/:path*',
    '/docs',
    '/docs/:path*',
    '/about',
    '/engagements',
    '/products',
    '/products/:path*',
    '/case-studies',
    '/case-studies/:path*',
    '/customers',
    '/customers/:path*',
    '/html',
    '/html/:path*',
    '/pricing',
    '/features',
    '/waitlist',
    '/waitlist.html',
    '/replykaro.html',
    '/orlena.html',
    '/orlena',
    '/index.html',
    '/sitemap-old.xml',
  ],
}
