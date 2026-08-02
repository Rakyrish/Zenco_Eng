import type { Metadata } from 'next'
import { SITE_CONFIG } from '@/lib/constants'

interface MetadataOptions {
  title: string
  description: string
  path?: string
  image?: string
  type?: 'website' | 'article' | 'product'
  publishedTime?: string
  modifiedTime?: string
  keywords?: string[]
  noIndex?: boolean
}

// SERP display limits. Google truncates around 580-600px rather than a fixed
// character count, but ~60 chars for titles and ~160 for descriptions are the
// usual working proxies.
const TITLE_MAX = 60
const DESCRIPTION_MAX = 160

/**
 * Compose a title that survives SERP truncation.
 *
 * The brand suffix was previously the full `${fullName}` — 43 characters —
 * which pushed 81 of 82 titles past the truncation point, handing Google
 * control of the single most influential snippet element. The brand is now
 * appended only when it fits, shortened where possible, and dropped entirely
 * rather than truncating the part that actually describes the page.
 */
export function composeTitle(title: string): string {
  const clean = title.trim()
  for (const brand of [SITE_CONFIG.fullName, SITE_CONFIG.name, 'Zenco']) {
    if (!brand) continue
    const suffix = ` | ${brand}`
    if (clean.length + suffix.length <= TITLE_MAX) return clean + suffix
  }
  if (clean.length <= TITLE_MAX) return clean
  // Trim on a word boundary rather than mid-word.
  const cut = clean.slice(0, TITLE_MAX - 1)
  const boundary = cut.lastIndexOf(' ')
  return `${(boundary > 40 ? cut.slice(0, boundary) : cut).trimEnd()}…`
}

/** Trim a description to the SERP limit on a word boundary. */
export function composeDescription(description: string): string {
  const clean = (description || '').replace(/\s+/g, ' ').trim()
  if (clean.length <= DESCRIPTION_MAX) return clean
  const cut = clean.slice(0, DESCRIPTION_MAX - 1)
  const boundary = cut.lastIndexOf(' ')
  return `${(boundary > 100 ? cut.slice(0, boundary) : cut).trimEnd()}…`
}

export function generatePageMetadata({
  title,
  description,
  path = '',
  image,
  type = 'website',
  publishedTime,
  modifiedTime,
  keywords = [],
  noIndex = false,
}: MetadataOptions): Metadata {
  const url = `${SITE_CONFIG.url}${path}`
  const ogImage = image || `${SITE_CONFIG.url}/og-image.png`
  const composedTitle = composeTitle(title)
  const composedDescription = composeDescription(description)

  // AI-generated per-page keywords can run to 15-20+ entries once merged with the
  // sitewide defaults — a keywords tag that long reads as keyword-stuffing to
  // Google rather than a genuine topical signal, so dedupe and cap it at 10.
  const seenKeywords = new Set<string>()
  const mergedKeywords = [...SITE_CONFIG.defaultKeywords, ...keywords]
    .filter(keyword => {
      const key = keyword.trim().toLowerCase()
      if (!key || seenKeywords.has(key)) return false
      seenKeywords.add(key)
      return true
    })
    .slice(0, 10)

  return {
    // `absolute` bypasses the root layout's title template — without it, Next.js appends
    // "%s | {fullName}" from RootLayout on top of the brand suffix already added here,
    // producing "X | Zenco Systems | Zenco Systems" in every <title> tag site-wide.
    title: { absolute: composedTitle },
    description: composedDescription,
    keywords: mergedKeywords.join(', '),
    authors: [{ name: SITE_CONFIG.name, url: SITE_CONFIG.url }],
    creator: SITE_CONFIG.name,
    publisher: SITE_CONFIG.name,
    metadataBase: new URL(SITE_CONFIG.url),
    alternates: {
      canonical: url,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
    openGraph: {
      title: composedTitle,
      description: composedDescription,
      url,
      siteName: SITE_CONFIG.fullName,
      type: type === 'product' ? 'website' : type,
      locale: SITE_CONFIG.locale,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${title} - ${SITE_CONFIG.name}`,
        },
      ],
      ...(publishedTime && { publishedTime }),
      ...(modifiedTime && { modifiedTime }),
    },
    twitter: {
      card: 'summary_large_image',
      title: composedTitle,
      description: composedDescription,
      images: [ogImage],
      site: SITE_CONFIG.twitterHandle,
      creator: SITE_CONFIG.twitterHandle,
    },
  }
}

// ─── Structured Data / Schema.org ─────────────────────────────────────────

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.fullName,
    url: SITE_CONFIG.url,
    logo: `${SITE_CONFIG.url}/logo.png`,
    description: SITE_CONFIG.description,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: SITE_CONFIG.phone,
      contactType: 'customer service',
      areaServed: [SITE_CONFIG.address.country, SITE_CONFIG.serviceArea],
      availableLanguage: 'English',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE_CONFIG.address.street,
      addressLocality: SITE_CONFIG.address.city,
      addressCountry: SITE_CONFIG.address.country,
      postalCode: SITE_CONFIG.address.postalCode,
    },
    sameAs: [
      SITE_CONFIG.social.linkedin,
      SITE_CONFIG.social.facebook,
      SITE_CONFIG.social.twitter,
      SITE_CONFIG.social.instagram,
      SITE_CONFIG.social.tiktok,
    ].filter(Boolean),
  }
}

export function localBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: SITE_CONFIG.fullName,
    url: SITE_CONFIG.url,
    telephone: SITE_CONFIG.phone,
    email: SITE_CONFIG.email,
    description: SITE_CONFIG.description,
    areaServed: [SITE_CONFIG.address.country, SITE_CONFIG.serviceArea],
    priceRange: 'KSh 150 - KSh 500,000+',
    currenciesAccepted: SITE_CONFIG.acceptedCurrencies,
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '17:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Saturday'],
        opens: '09:00',
        closes: '13:00',
      },
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE_CONFIG.address.street,
      addressLocality: SITE_CONFIG.address.city,
      addressCountry: SITE_CONFIG.address.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: SITE_CONFIG.coordinates.latitude,
      longitude: SITE_CONFIG.coordinates.longitude,
    },
  }
}

export function productSchema(product: {
  name: string
  description: string
  image?: string
  slug: string
  availability?: string
  sku?: string
  mpn?: string
  category_name?: string
  specifications?: Record<string, string>
}) {
  const specProperties = product.specifications
    ? Object.entries(product.specifications).map(([key, value]) => ({
        '@type': 'PropertyValue',
        name: key,
        value: value,
      }))
    : []

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    url: `${SITE_CONFIG.url}/products/${product.slug}`,
    image: product.image || `${SITE_CONFIG.url}/og-image.png`,
    brand: {
      '@type': 'Brand',
      name: SITE_CONFIG.name,
    },
    sku: product.sku || `ZNC-${product.slug.toUpperCase().slice(0, 8)}`,
    mpn: product.mpn || `MPN-${product.slug.toUpperCase().slice(0, 8)}`,
    category: product.category_name || 'Refractory & Insulation',
    ...(specProperties.length > 0 && { additionalProperty: specProperties }),
    offers: {
      '@type': 'Offer',
      // No price is ever displayed on product pages (quotation-based sales model) —
      // deliberately omit `price`/`priceCurrency` so this never contradicts the
      // visible page content for Rich Results validation.
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        description: 'Contact for quotation',
      },
      availability: `https://schema.org/${
        {
          in_stock: 'InStock',
          limited: 'LimitedAvailability',
          out_of_stock: 'OutOfStock',
          on_order: 'BackOrder',
        }[product.availability || 'in_stock'] || 'InStock'
      }`,
      url: `${SITE_CONFIG.url}/products/${product.slug}`,
      seller: {
        '@type': 'Organization',
        name: SITE_CONFIG.fullName,
      },
    },
  }
}

export function breadcrumbSchema(items: { name: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_CONFIG.url}${item.href}`,
    })),
  }
}

export function faqSchema(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export function articleSchema(post: {
  title: string
  excerpt: string
  slug: string
  image?: string
  publishedAt: string
  updatedAt: string
  authorName: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    url: `${SITE_CONFIG.url}/blog/${post.slug}`,
    image: post.image || `${SITE_CONFIG.url}/og-image.png`,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    author: {
      '@type': 'Person',
      name: post.authorName,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.fullName,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_CONFIG.url}/logo.png`,
      },
    },
  }
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_CONFIG.url}/products?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

export function collectionPageSchema(name: string, description: string, path: string, items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: `${SITE_CONFIG.url}${path}`,
    mainEntity: {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: item.url,
      })),
    },
  }
}
