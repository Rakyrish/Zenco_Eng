import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ProductDetailExperience from '@/components/products/ProductDetailExperience'
import { getProductBySlug, getProducts, getAllProducts, getCategories, getProductSlugs } from '@/lib/api'
import { breadcrumbSchema, faqSchema, generatePageMetadata, productSchema } from '@/lib/metadata'
import { resolveSuggestions } from '@/lib/seo-utils'
import { INDUSTRY_PAGES, SERVICE_PAGES } from '@/lib/navigation-content'
import { SITE_CONFIG } from '@/lib/constants'

type ProductPageProps = {
  params: Promise<{ slug: string }>
}

function faqsFromSchema(value: unknown) {
  if (!Array.isArray(value)) return []
  return value
    .map(item => {
      if (typeof item === 'string') return { question: item, answer: `Contact ${SITE_CONFIG.name} for product supply details.` }
      if (item && typeof item === 'object') {
        const data = item as Record<string, unknown>
        return { question: String(data.question || ''), answer: String(data.answer || '') }
      }
      return null
    })
    .filter((item): item is { question: string; answer: string } => Boolean(item?.question && item.answer))
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  try {
    const product = await getProductBySlug(slug)
    const keywords = [
      product.name,
      product.category.name,
      `${product.name} supplier ${SITE_CONFIG.address.country}`,
      `${product.name} ${SITE_CONFIG.serviceArea}`,
      ...((product.schema_data?.seo_keywords as string[] | undefined) || []),
    ]
    return generatePageMetadata({
      title: product.seo_title || `${product.name} Supplier`,
      description: product.seo_description || product.short_description,
      path: `/products/${product.slug}`,
      image: product.image || undefined,
      type: 'product',
      modifiedTime: product.updated_at,
      keywords,
    })
  } catch {
    return generatePageMetadata({
      title: 'Product Catalog',
      description: SITE_CONFIG.description,
      path: '/products',
    })
  }
}

export async function generateStaticParams() {
  try {
    const products = await getAllProducts()
    return products.map(product => ({ slug: product.slug }))
  } catch {
    return []
  }
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params

  let product: Awaited<ReturnType<typeof getProductBySlug>>
  try {
    product = await getProductBySlug(slug)
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('API error 404')) {
      notFound()
    }
    throw error
  }

  // Resolve the generator's internal-link suggestions against routes that
  // actually exist. Done here rather than in the client component so the
  // validated list is in the server-rendered HTML — an unvalidated suggestion
  // would otherwise ship a dead link to the crawler.
  const [categorySlugs, productSlugs] = await Promise.all([
    getCategories().then(items => items.map(item => item.slug)).catch(() => []),
    getProductSlugs().catch(() => []),
  ])
  const resourceLinks = resolveSuggestions(
    product.schema_data?.internal_linking_suggestions,
    {
      products: new Set(productSlugs),
      categories: new Set(categorySlugs),
      industries: new Set(INDUSTRY_PAGES.map(entry => entry.slug)),
      services: new Set(SERVICE_PAGES.map(entry => entry.slug)),
    },
    `/products/${product.slug}`,
  )

  const faqs = faqsFromSchema(product.schema_data?.faq_section)
  const displayName = product.display_name || product.name
  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Products', href: '/products' },
    { name: product.category.name, href: `/products/category/${product.category.slug}` },
    { name: displayName, href: `/products/${product.slug}` },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema({
            name: displayName,
            description: product.short_description,
            image: product.image || undefined,
            slug: product.slug,
            availability: product.availability,
            category_name: product.category.name,
            specifications: product.specifications || undefined,
            sku: product.sku || undefined,
            price: product.price_per_unit,
            priceCurrency: product.price_currency,
          })),
        }}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbs)) }} />
      {!!faqs.length && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(faqs)) }} />}
      <ProductDetailExperience product={product} resourceLinks={resourceLinks} />
    </>
  )
}
