import { useEffect } from 'react'

/**
 * Reusable SEO + GEO + AEO component.
 * Manages document head tags, Open Graph, Twitter cards, canonical links,
 * and JSON-LD structured data (WebSite, Organization, SoftwareApplication, FAQPage, BreadcrumbList).
 */
export default function Seo({
  title = 'Encore — Global Event & Exhibition Platform',
  description = 'Discover flagship global summits, interactive 3D exhibition halls, digital delegate passes, and seamless conference registrations on Encore.',
  canonical = 'http://localhost:5173/',
  image = 'http://localhost:5173/og-banner.png',
  type = 'website',
  robots = 'index, follow',
  schema = null,
  breadcrumbs = null, // Array of { name, path }
  faq = null, // Array of { question, answer }
}) {
  useEffect(() => {
    // 1. Title
    const formattedTitle = title.includes('Encore') ? title : `${title} | Encore`
    document.title = formattedTitle

    // 2. Helper to set or create meta tag
    const setMeta = (name, content, isProperty = false) => {
      const attr = isProperty ? 'property' : 'name'
      let el = document.querySelector(`meta[${attr}="${name}"]`)
      if (!el) {
        el = document.createElement('meta')
        el.setAttribute(attr, name)
        document.head.appendChild(el)
      }
      el.setAttribute('content', content)
    }

    // 3. Primary Meta Tags
    setMeta('description', description)
    setMeta('robots', robots)

    // 4. Open Graph Tags
    setMeta('og:title', formattedTitle, true)
    setMeta('og:description', description, true)
    setMeta('og:url', canonical, true)
    setMeta('og:image', image, true)
    setMeta('og:type', type, true)
    setMeta('og:site_name', 'Encore', true)

    // 5. Twitter Card Tags
    setMeta('twitter:card', 'summary_large_image')
    setMeta('twitter:title', formattedTitle)
    setMeta('twitter:description', description)
    setMeta('twitter:image', image)

    // 6. Canonical Link
    let linkEl = document.querySelector('link[rel="canonical"]')
    if (!linkEl) {
      linkEl = document.createElement('link')
      linkEl.setAttribute('rel', 'canonical')
      document.head.appendChild(linkEl)
    }
    linkEl.setAttribute('href', canonical)

    // 7. Structured Data (JSON-LD)
    let scriptEl = document.getElementById('encore-json-ld')
    if (!scriptEl) {
      scriptEl = document.createElement('script')
      scriptEl.id = 'encore-json-ld'
      scriptEl.type = 'application/ld+json'
      document.head.appendChild(scriptEl)
    }

    const graph = [
      {
        '@type': 'WebSite',
        '@id': 'http://localhost:5173/#website',
        url: 'http://localhost:5173/',
        name: 'Encore',
        description,
        potentialAction: {
          '@type': 'SearchAction',
          target: 'http://localhost:5173/events?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'Organization',
        '@id': 'http://localhost:5173/#organization',
        name: 'Encore Inc.',
        url: 'http://localhost:5173/',
        logo: {
          '@type': 'ImageObject',
          url: 'http://localhost:5173/logo.png',
        },
        sameAs: [
          'https://twitter.com/encore_events',
          'https://linkedin.com/company/encore-events',
        ],
      },
      {
        '@type': 'SoftwareApplication',
        name: 'Encore Event OS',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web, iOS, Android',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
    ]

    // BreadcrumbList schema if provided
    if (breadcrumbs && breadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((crumb, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: crumb.name,
          item: crumb.path.startsWith('http') ? crumb.path : `http://localhost:5173${crumb.path}`,
        })),
      })
    }

    // FAQPage schema if provided (Crucial for AEO & Featured Snippets)
    if (faq && faq.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      })
    }

    if (schema) {
      if (Array.isArray(schema)) {
        graph.push(...schema)
      } else {
        graph.push(schema)
      }
    }

    scriptEl.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2)
  }, [title, description, canonical, image, type, robots, schema, breadcrumbs, faq])

  return null
}
