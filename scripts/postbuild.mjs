/**
 * Post-build script.
 *
 * Generates per-route static HTML for the live Aadi marketing routes
 * (/, /privacy, /terms). Each output HTML has its own <title>, meta
 * description, canonical, OG/Twitter tags, and JSON-LD baked into the
 * <head>, so crawlers and OG scrapers see correct metadata without
 * executing any JS.
 *
 * Homepage SEO strings + JSON-LD are loaded from src/constants/seo-home.json
 * (same source the client SEO path uses via constants/copy.ts).
 *
 * Also regenerates dist/sitemap.xml from MARKETING_ROUTES so the
 * deployed sitemap only lists live URLs.
 */

import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const DIST = join(ROOT, 'dist')

const seoHome = JSON.parse(
  readFileSync(join(ROOT, 'src/constants/seo-home.json'), 'utf-8'),
)

const SITE = seoHome.site
const DEFAULT_OG = seoHome.ogImage

const MARKETING_ROUTES = [
  {
    path: '/',
    title: seoHome.title,
    description: seoHome.description,
    keywords: seoHome.keywords,
    ogTitle: seoHome.ogTitle,
    ogDescription: seoHome.ogDescription,
    ogSiteName: seoHome.ogSiteName,
    ogImage: seoHome.ogImage,
    canonical: seoHome.canonical,
    ogType: seoHome.ogType,
    priority: 1.0,
    changefreq: 'weekly',
    source: 'index.html',
    imageAlt: seoHome.ogImageAlt,
    jsonLd: [seoHome.jsonLd],
  },
  {
    path: '/privacy',
    title: 'Privacy Policy — Aadi | GoSchedule',
    description:
      'How Aadi handles messages, voice notes, calendar events, and multi-model LLM routing.',
    canonical: `${SITE}/privacy`,
    ogType: 'website',
    ogSiteName: 'GoSchedule',
    priority: 0.3,
    changefreq: 'yearly',
    source: 'src/pages/PrivacyPage.tsx',
    imageAlt: 'Aadi privacy policy',
  },
  {
    path: '/terms',
    title: 'Terms & Conditions — Aadi | GoSchedule',
    description:
      'Terms for using Aadi, including early access, liability, acceptable use, and API costs.',
    canonical: `${SITE}/terms`,
    ogType: 'website',
    ogSiteName: 'GoSchedule',
    priority: 0.3,
    changefreq: 'yearly',
    source: 'src/pages/TermsPage.tsx',
    imageAlt: 'Aadi terms and conditions',
  },
]

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function escapeJsonLd(jsonString) {
  return jsonString.replace(/</g, '\\u003c').replace(/>/g, '\\u003e')
}

function abs(maybeRel) {
  if (!maybeRel) return DEFAULT_OG
  if (/^https?:\/\//.test(maybeRel)) return maybeRel
  return `${SITE}${maybeRel.startsWith('/') ? '' : '/'}${maybeRel}`
}

function upsertMeta(html, attr, key, content) {
  const pattern = new RegExp(
    `<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*\\/?>`,
    'i',
  )
  const tag = `<meta ${attr}="${key}" content="${escapeHtml(content)}">`
  if (pattern.test(html)) return html.replace(pattern, tag)
  return html.replace('</head>', `    ${tag}\n  </head>`)
}

function injectMeta(html, route) {
  let result = html
  const ogImage = abs(route.ogImage)

  result = result.replace(
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(route.title)}</title>`,
  )

  result = upsertMeta(result, 'name', 'description', route.description)

  if (route.keywords) {
    result = upsertMeta(result, 'name', 'keywords', route.keywords)
  }

  const canonicalTag = `<link rel="canonical" href="${escapeHtml(route.canonical)}" />`
  if (/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/.test(result)) {
    result = result.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
      canonicalTag,
    )
  } else {
    result = result.replace('</head>', `    ${canonicalTag}\n  </head>`)
  }

  const ogTitle = route.ogTitle ?? route.title
  const ogDescription = route.ogDescription ?? route.description
  const ogType = route.ogType ?? 'website'
  const ogSiteName = route.ogSiteName ?? 'GoSchedule'
  const imageAlt = route.imageAlt ?? ogTitle

  result = upsertMeta(result, 'property', 'og:type', ogType)
  result = upsertMeta(result, 'property', 'og:site_name', ogSiteName)
  result = upsertMeta(result, 'property', 'og:url', route.canonical)
  result = upsertMeta(result, 'property', 'og:title', ogTitle)
  result = upsertMeta(result, 'property', 'og:description', ogDescription)
  result = upsertMeta(result, 'property', 'og:image', ogImage)
  result = upsertMeta(result, 'property', 'og:image:alt', imageAlt)
  result = upsertMeta(result, 'name', 'twitter:card', 'summary_large_image')
  result = upsertMeta(result, 'name', 'twitter:url', route.canonical)
  result = upsertMeta(result, 'name', 'twitter:title', ogTitle)
  result = upsertMeta(result, 'name', 'twitter:description', ogDescription)
  result = upsertMeta(result, 'name', 'twitter:image', ogImage)

  // Strip any existing JSON-LD, then inject route-specific blocks.
  result = result.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>\s*/g,
    '',
  )

  if (Array.isArray(route.jsonLd) && route.jsonLd.length > 0) {
    const blocks = route.jsonLd
      .map((obj) => {
        const json = escapeJsonLd(JSON.stringify(obj))
        return `    <script type="application/ld+json">${json}</script>`
      })
      .join('\n')
    result = result.replace('</head>', `${blocks}\n  </head>`)
  }

  return result
}

function writeRouteHtml(baseHtml, route) {
  const html = injectMeta(baseHtml, route)
  if (route.path === '/') {
    writeFileSync(join(DIST, 'index.html'), html, 'utf-8')
    console.log(`  ✓ ${route.path} (dist/index.html)`)
  } else {
    const dir = join(DIST, route.path.replace(/^\//, ''))
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, 'index.html'), html, 'utf-8')
    console.log(`  ✓ ${route.path} (dist${route.path}/index.html)`)
  }
}

function generateSitemap(routes) {
  const today = new Date().toISOString().slice(0, 10)
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ]
  for (const r of routes) {
    xml.push('  <url>')
    xml.push(`    <loc>${r.canonical}</loc>`)
    xml.push(`    <lastmod>${r.lastmod ?? today}</lastmod>`)
    xml.push(`    <changefreq>${r.changefreq ?? 'monthly'}</changefreq>`)
    xml.push(`    <priority>${(r.priority ?? 0.5).toFixed(1)}</priority>`)
    xml.push('  </url>')
  }
  xml.push('</urlset>')
  return xml.join('\n') + '\n'
}

// ── Main ──────────────────────────────────────────────────────────────
const baseHtml = readFileSync(join(DIST, 'index.html'), 'utf-8')

const today = new Date().toISOString().slice(0, 10)
for (const r of MARKETING_ROUTES) {
  r.lastmod = today
}

let generated = 0
for (const route of MARKETING_ROUTES) {
  writeRouteHtml(baseHtml, route)
  generated++
}

writeFileSync(join(DIST, 'sitemap.xml'), generateSitemap(MARKETING_ROUTES), 'utf-8')
console.log(`  ✓ sitemap.xml (${MARKETING_ROUTES.length} URLs, lastmod=${today})`)

console.log(`\n✅ Generated ${generated} route-specific HTML files`)
