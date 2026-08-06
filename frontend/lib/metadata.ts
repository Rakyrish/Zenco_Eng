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

/** Stable node identifiers so every page refers to one set of entities. */
export const ORGANIZATION_ID = `${SITE_CONFIG.url}/#organization`
export const WEBSITE_ID = `${SITE_CONFIG.url}/#website`

/**
 * The single business entity for the whole site.
 *
 * Previously the layout emitted a separate `Organization` node *and* a separate
 * `LocalBusiness` node with the same name, URL and address but no `@id` on
 * either. To a consumer of the graph those are two different companies that
 * happen to share a name, which splits the entity's signals and is the
 * "duplicate/conflicting schema" case. `LocalBusiness` is a subtype of
 * `Organization`, so both roles are expressed as one node carrying both types
 * under one `@id` that other nodes (offers, breadcrumbs, articles) point at.
 */
export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'LocalBusiness'],
    '@id': ORGANIZATION_ID,
    name: SITE_CONFIG.fullName,
    url: SITE_CONFIG.url,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_CONFIG.url}/logo.png`,
      caption: SITE_CONFIG.fullName,
    },
    image: `${SITE_CONFIG.url}/logo.png`,
    description: SITE_CONFIG.description,
    telephone: SITE_CONFIG.phone,
    email: SITE_CONFIG.email,
    areaServed: [SITE_CONFIG.address.country, SITE_CONFIG.serviceArea],
    // `priceRange` deliberately omitted. It was hardcoded to
    // "KSh 150 - KSh 500,000+", a figure tied to no source and matched by
    // nothing on the site. Supply is quotation-based and rates move with the
    // market, so any published range is stale the day it ships. Currency is
    // still declared because which currencies are accepted is a stable fact.
    currenciesAccepted: SITE_CONFIG.acceptedCurrencies,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: SITE_CONFIG.phone,
      email: SITE_CONFIG.email,
      contactType: 'customer service',
      areaServed: [SITE_CONFIG.address.country, SITE_CONFIG.serviceArea],
      availableLanguage: 'English',
    },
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
      // Google documents addressCountry as the ISO 3166-1 alpha-2 code.
      addressCountry: SITE_CONFIG.address.countryCode,
      postalCode: SITE_CONFIG.address.postalCode,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: SITE_CONFIG.coordinates.latitude,
      longitude: SITE_CONFIG.coordinates.longitude,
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

const AVAILABILITY_URLS: Record<string, string> = {
  in_stock: 'https://schema.org/InStock',
  limited: 'https://schema.org/LimitedAvailability',
  out_of_stock: 'https://schema.org/OutOfStock',
  on_order: 'https://schema.org/BackOrder',
}

/**
 * Organization-level return policy, reused by every Offer.
 *
 * Google's merchant-listing enhancement reports a `hasMerchantReturnPolicy`
 * warning when this is absent. The values describe the actual B2B supply terms
 * (inspect-on-delivery, returns handled by arrangement with the supplier)
 * rather than a consumer-style no-questions-asked window.
 */
export function merchantReturnPolicy() {
  return {
    '@type': 'MerchantReturnPolicy',
    // ISO 3166-1 alpha-2, not the display name — Google rejects "Kenya" here.
    applicableCountry: SITE_CONFIG.address.countryCode,
    returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
    merchantReturnDays: 14,
    returnMethod: 'https://schema.org/ReturnByMail',
    returnFees: 'https://schema.org/ReturnShippingFees',
  }
}

/** Organization-level delivery terms, reused by every Offer. */
export function offerShippingDetails() {
  return {
    '@type': 'OfferShippingDetails',
    shippingDestination: {
      '@type': 'DefinedRegion',
      addressCountry: SITE_CONFIG.address.countryCode,
    },
    deliveryTime: {
      '@type': 'ShippingDeliveryTime',
      handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 3, unitCode: 'DAY' },
      transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 7, unitCode: 'DAY' },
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
  price?: string | number | null
  priceCurrency?: string | null
}) {
  const specProperties = product.specifications
    ? Object.entries(product.specifications).map(([key, value]) => ({
        '@type': 'PropertyValue',
        name: key,
        value: value,
      }))
    : []

  const url = `${SITE_CONFIG.url}/products/${product.slug}`
  const availability = AVAILABILITY_URLS[product.availability || 'in_stock'] || AVAILABILITY_URLS.in_stock

  // Sales here are quotation-based and rates move with the market, so no price
  // is published: SITE_CONFIG.publishPrices is off and `offers` is omitted
  // entirely. That is Google's documented handling for products that cannot be
  // bought at a stated price, and it keeps the markup consistent with the page,
  // which shows no price either. A price-less `Offer` is not the alternative —
  // Google requires `price` (or `priceSpecification.price`) inside every Offer,
  // and emitting one without it is what produced the "Missing field price"
  // error across the whole catalogue.
  //
  // If the business ever moves to published pricing, set PUBLISH_PRICES=true
  // and populate `price_per_unit`; the branch below then emits a complete
  // merchant listing — price, currency, availability, return policy, shipping —
  // with no further code change. Both paths are covered by
  // `npm run verify-schema`.
  const priceValue = Number(product.price)
  const hasPrice = SITE_CONFIG.publishPrices &&
    product.price !== null && product.price !== undefined && product.price !== '' &&
    Number.isFinite(priceValue) && priceValue > 0

  const offers = hasPrice
    ? {
        offers: {
          '@type': 'Offer',
          price: priceValue.toFixed(2),
          priceCurrency: product.priceCurrency || SITE_CONFIG.currency,
          availability,
          itemCondition: 'https://schema.org/NewCondition',
          url,
          // Quotes are honoured for 30 days; Google warns when this is missing.
          priceValidUntil: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
          seller: { '@id': `${SITE_CONFIG.url}/#organization` },
          hasMerchantReturnPolicy: merchantReturnPolicy(),
          shippingDetails: offerShippingDetails(),
        },
      }
    : {}

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    url,
    image: product.image || `${SITE_CONFIG.url}/og-image.png`,
    brand: {
      '@type': 'Brand',
      name: SITE_CONFIG.name,
    },
    // Only emit identifiers that are real. The previous `MPN-{slug}` value was
    // fabricated from the URL slug — a manufacturer part number that matches no
    // manufacturer misleads product matching, so it is dropped unless supplied.
    ...(product.sku ? { sku: product.sku } : {}),
    ...(product.mpn ? { mpn: product.mpn } : {}),
    category: product.category_name || 'Refractory & Insulation',
    manufacturer: { '@id': `${SITE_CONFIG.url}/#organization` },
    ...(specProperties.length > 0 && { additionalProperty: specProperties }),
    ...offers,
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
    '@type': 'BlogPosting',
    '@id': `${SITE_CONFIG.url}/blog/${post.slug}#article`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE_CONFIG.url}/blog/${post.slug}` },
    headline: post.title.slice(0, 110),
    description: post.excerpt,
    url: `${SITE_CONFIG.url}/blog/${post.slug}`,
    image: post.image || `${SITE_CONFIG.url}/og-image.png`,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    inLanguage: SITE_CONFIG.locale,
    author: {
      '@type': 'Person',
      name: post.authorName,
    },
    publisher: { '@id': ORGANIZATION_ID },
  }
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
    inLanguage: SITE_CONFIG.locale,
    publisher: { '@id': ORGANIZATION_ID },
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

/**
 * Service pages previously carried only BreadcrumbList and FAQPage, leaving the
 * actual offering — the thing the page is about — unmarked. This gives each one
 * a Service node tied to the single business entity.
 */
export function serviceSchema(service: {
  name: string
  description: string
  slug: string
  image?: string
  serviceType?: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.description,
    url: `${SITE_CONFIG.url}/services/${service.slug}`,
    ...(service.image ? { image: service.image } : {}),
    serviceType: service.serviceType || service.name,
    provider: { '@id': ORGANIZATION_ID },
    areaServed: [
      { '@type': 'Country', name: SITE_CONFIG.address.country },
      { '@type': 'Place', name: SITE_CONFIG.serviceArea },
    ],
    availableChannel: {
      '@type': 'ServiceChannel',
      serviceUrl: `${SITE_CONFIG.url}/services/${service.slug}`,
      servicePhone: SITE_CONFIG.phone,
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
