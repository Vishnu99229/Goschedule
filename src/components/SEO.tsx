import { useEffect } from 'react'

interface SEOProps {
  title: string
  description: string
  canonical: string
  keywords?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  ogType?: 'website' | 'article'
  ogSiteName?: string
  /** Retained for call-site compatibility; postbuild owns static JSON-LD. */
  jsonLd?: object | object[]
}

function setMeta(selector: string, content: string) {
  const el = document.head.querySelector(selector)
  if (el) el.setAttribute('content', content)
}

/**
 * Head metadata is owned by the build-time pipeline (scripts/postbuild.mjs),
 * which bakes a correct, de-duplicated <head> into every route's static HTML.
 *
 * This component intentionally emits NO head elements. It only mirrors the
 * per-route values onto the EXISTING postbuild-created tags, in place, after
 * hydration — so client-side SPA navigation keeps the tab title and metadata
 * in sync. JSON-LD stays owned by postbuild (static <head>).
 */
export default function SEO({
  title,
  description,
  canonical,
  keywords,
  ogTitle,
  ogDescription,
  ogImage = 'https://www.goschedule.ai/og-image-v4.png',
  ogType = 'website',
  ogSiteName,
}: SEOProps) {
  useEffect(() => {
    const socialTitle = ogTitle ?? title
    const socialDescription = ogDescription ?? description
    document.title = title
    setMeta('meta[name="description"]', description)
    if (keywords) setMeta('meta[name="keywords"]', keywords)

    const canon = document.head.querySelector('link[rel="canonical"]')
    if (canon) canon.setAttribute('href', canonical)

    setMeta('meta[property="og:title"]', socialTitle)
    setMeta('meta[property="og:description"]', socialDescription)
    setMeta('meta[property="og:url"]', canonical)
    setMeta('meta[property="og:image"]', ogImage)
    setMeta('meta[property="og:type"]', ogType)
    if (ogSiteName) setMeta('meta[property="og:site_name"]', ogSiteName)
    setMeta('meta[name="twitter:title"]', socialTitle)
    setMeta('meta[name="twitter:description"]', socialDescription)
    setMeta('meta[name="twitter:image"]', ogImage)
    setMeta('meta[name="twitter:url"]', canonical)
  }, [
    title,
    description,
    canonical,
    keywords,
    ogTitle,
    ogDescription,
    ogImage,
    ogType,
    ogSiteName,
  ])

  return null
}
