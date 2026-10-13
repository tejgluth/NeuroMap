import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import {
  DEFAULT_DESCRIPTION,
  DEFAULT_IMAGE,
  SITE_NAME,
  absoluteUrl,
  clipDescription,
  pageTitle,
} from '../../lib/site'

type SeoProps = {
  /** Page title without the site name; omit for the home page default. */
  title?: string
  description?: string
  /** Path for the canonical URL. Defaults to the current path without its query string. */
  path?: string
  /** Keeps the page out of search results (sign-in, account, not-found pages). */
  noindex?: boolean
  image?: string
  type?: 'website' | 'article' | 'place'
  /** Structured data for search engines (schema.org JSON-LD). */
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>
}

// The same tags are written into the HTML by the Pages Functions for pages that
// are rendered on the server, so this updates existing elements instead of
// appending new ones, which would leave duplicates.
function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function upsertJsonLd(data: SeoProps['jsonLd']) {
  const existing = document.getElementById('seo-jsonld')
  if (!data) {
    existing?.remove()
    return
  }
  const el = existing ?? document.createElement('script')
  el.id = 'seo-jsonld'
  el.setAttribute('type', 'application/ld+json')
  el.textContent = JSON.stringify(data)
  if (!existing) document.head.appendChild(el)
}

export default function Seo({ title, description, path, noindex, image, type = 'website', jsonLd }: SeoProps) {
  const location = useLocation()
  const canonicalPath = path ?? location.pathname
  const jsonLdKey = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    const fullTitle = pageTitle(title)
    const desc = clipDescription(description || DEFAULT_DESCRIPTION)
    const url = absoluteUrl(canonicalPath)

    document.title = fullTitle
    upsertMeta('name', 'description', desc)
    upsertMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow')
    upsertCanonical(url)

    upsertMeta('property', 'og:site_name', SITE_NAME)
    upsertMeta('property', 'og:title', fullTitle)
    upsertMeta('property', 'og:description', desc)
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:type', type === 'place' ? 'place' : type)
    upsertMeta('property', 'og:image', absoluteUrl(image ?? DEFAULT_IMAGE))
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', fullTitle)
    upsertMeta('name', 'twitter:description', desc)

    upsertJsonLd(jsonLdKey ? (JSON.parse(jsonLdKey) as SeoProps['jsonLd']) : undefined)
  }, [title, description, canonicalPath, noindex, image, type, jsonLdKey])

  return null
}
