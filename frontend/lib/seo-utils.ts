/**
 * SEO & Internal Linking Utilities
 *
 * The AI product generator writes `schema_data.internal_linking_suggestions`
 * as *proposed* URLs. It does not read the routing table, so it invents
 * plausible-looking slugs — `/industries/cement` instead of
 * `/industries/cement-industry`, `/faq` instead of `/faqs`. Rendering those
 * unchecked produced 110 dead internal links across 34 product pages: soft
 * 404s on the most commercially valuable template on the site.
 *
 * Nothing here trusts a suggestion. Every candidate is resolved against the
 * live route sets and dropped if it cannot be matched, so a link is only ever
 * rendered when its target is known to exist.
 */

export interface LinkSuggestion {
  text: string
  href: string
}

/** Live route sets, supplied by the server component that fetches them. */
export interface KnownRoutes {
  products: ReadonlySet<string>
  categories: ReadonlySet<string>
  industries: ReadonlySet<string>
  services: ReadonlySet<string>
}

/** Static routes that always exist. */
const STATIC_ROUTES = new Set([
  '/', '/about', '/services', '/industries', '/products',
  '/contact', '/blog', '/faqs', '/privacy', '/terms',
])

/**
 * Confident 1:1 corrections for slugs the generator invented.
 *
 * Only mappings with an unambiguous target belong here. Anything vague — a
 * bare `/industries/manufacturing` or `/industries/construction`, which match
 * no sector this business actually serves — is intentionally absent so it gets
 * dropped. Redirecting vague suggestions to index pages would just spray
 * repetitive low-value anchors across every product page.
 */
const ALIASES: Record<string, string> = {
  // Industry sectors — real slugs differ from the obvious guess
  '/industries/cement': '/industries/cement-industry',
  '/industries/steel': '/industries/steel-industry',
  '/industries/steel-manufacturing': '/industries/steel-industry',
  '/industries/metal-manufacturing': '/industries/steel-industry',
  '/industries/glass': '/industries/glass-industry',
  '/industries/ceramics': '/industries/ceramics-industry',
  '/industries/textile': '/industries/textile-industry',
  '/industries/sugar': '/industries/sugar-industry',
  '/industries/power-generation': '/industries/power-plants',
  '/industries/energy-production': '/industries/power-plants',
  '/industries/power': '/industries/power-plants',
  '/industries/petrochemical': '/industries/petrochemical-industry',
  '/industries/chemical-manufacturing': '/industries/petrochemical-industry',
  '/industries/oil-and-gas': '/industries/oil-gas',
  '/industries/mining-industry': '/industries/mining',

  // Product categories — generator invents descriptive names for real categories
  '/products/category/industrial-insulation': '/products/category/thermal-insulation',
  '/products/category/insulation-materials': '/products/category/thermal-insulation',
  '/products/category/high-temperature-insulation': '/products/category/thermal-insulation',
  '/products/category/furnace-insulation-materials': '/products/category/thermal-insulation',
  '/products/category/thermal-insulation-materials': '/products/category/thermal-insulation',
  '/products/category/refractory-products': '/products/category/refractory-bricks',
  '/products/category/refractory-materials': '/products/category/refractory-bricks',
  '/products/category/bricks': '/products/category/refractory-bricks',
  '/products/category/high-alumina-refractory': '/products/category/refractory-accessories',
  '/products/category/castables': '/products/category/refractory-accessories',
  '/products/category/mortars': '/products/category/refractory-accessories',
  '/products/category/gaskets': '/products/category/gaskets-packings',
  '/products/category/gaskets-and-packings': '/products/category/gaskets-packings',
  '/products/category/packings': '/products/category/gaskets-packings',
  '/products/category/sealing-solutions': '/products/category/gaskets-packings',
  '/products/category/textiles': '/products/category/high-temperature-textiles',
  '/products/category/ceramic-fibre': '/products/category/ceramic-fibre-products',
  '/products/category/ceramic-fiber': '/products/category/ceramic-fibre-products',
  '/products/category/mineral-wool': '/products/category/mineral-wool-products',
  '/products/category/rockwool': '/products/category/mineral-wool-products',
  '/products/category/calcium-silicate': '/products/category/calcium-silicate-products',
  '/products/category/sealants': '/products/category/accessories',
  '/products/category/adhesives': '/products/category/accessories',
  '/products/category/adhesive-tapes': '/products/category/accessories',
  '/products/category/sealing-tapes': '/products/category/accessories',
  '/products/category/fire-resistant-materials': '/products/category/accessories',
  '/products/category/fire-retardant-products': '/products/category/accessories',

  // Services
  '/services/installation': '/services/refractory-installation',
  '/services/maintenance': '/services/maintenance-repair',
  '/services/repairs': '/services/maintenance-repair',
  '/services/consultation': '/services/engineering-consultation',
  '/services/technical-support': '/services/engineering-consultation',
  '/services/audits': '/services/thermal-audits',
  '/services/inspection': '/services/equipment-inspection',
  '/services/supply': '/services/spare-parts-supply',

  // Static
  '/faq': '/faqs',
  '/questions': '/faqs',
  '/contacts': '/contact',
  '/contacts/request-quote': '/contact',
  '/contact/request-quote': '/contact',
  '/request-quote': '/contact',
  '/quote': '/contact',
  '/company': '/about',
  '/industrial-solutions': '/services',
  '/solutions': '/services',
}

function titleise(slug: string): string {
  return slug
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase())
}

/** Human label for a resolved path, derived from its last meaningful segment. */
function labelFor(href: string): string {
  const segments = href.split('/').filter(Boolean)
  if (segments.length === 0) return 'Home'
  return titleise(segments[segments.length - 1])
}

/**
 * Resolve one suggestion to a route that exists, or null.
 *
 * Returning null is the normal, expected outcome for an invented target — the
 * caller drops it. Never fall back to a generic search URL: that manufactures
 * a thin parameterised page and hides the underlying data problem.
 */
export function resolveSuggestion(suggestion: string, known: KnownRoutes): LinkSuggestion | null {
  const raw = String(suggestion || '').trim()
  if (!raw || !raw.startsWith('/')) return null

  // Normalise: strip query, hash, and trailing slash; lowercase.
  let href = raw.split(/[?#]/)[0].toLowerCase().replace(/\/+$/, '') || '/'
  if (ALIASES[href]) href = ALIASES[href]

  if (STATIC_ROUTES.has(href)) {
    return { text: href === '/' ? 'Home' : labelFor(href), href }
  }

  const segments = href.split('/').filter(Boolean)

  if (segments[0] === 'products' && segments[1] === 'category' && segments.length === 3) {
    return known.categories.has(segments[2]) ? { text: labelFor(href), href } : null
  }
  if (segments[0] === 'products' && segments.length === 2) {
    return known.products.has(segments[1]) ? { text: labelFor(href), href } : null
  }
  if (segments[0] === 'industries' && segments.length === 2) {
    return known.industries.has(segments[1]) ? { text: labelFor(href), href } : null
  }
  if (segments[0] === 'services' && segments.length === 2) {
    return known.services.has(segments[1]) ? { text: labelFor(href), href } : null
  }

  // Blog posts are not validated here — the slug set is not fetched on product
  // pages, and the generator's invented article slugs are the single largest
  // source of dead links. Drop them rather than guess.
  return null
}

/**
 * Resolve a list of suggestions, dropping unresolvable ones, de-duplicating by
 * target (aliases collapse several suggestions onto the same page), and
 * excluding a self-link back to the page doing the rendering.
 */
export function resolveSuggestions(
  suggestions: unknown,
  known: KnownRoutes,
  currentPath?: string,
): LinkSuggestion[] {
  if (!Array.isArray(suggestions)) return []
  const seen = new Set<string>()
  const resolved: LinkSuggestion[] = []
  for (const suggestion of suggestions) {
    const link = resolveSuggestion(String(suggestion), known)
    if (!link) continue
    if (currentPath && link.href === currentPath) continue
    if (seen.has(link.href)) continue
    seen.add(link.href)
    resolved.push(link)
  }
  return resolved
}
