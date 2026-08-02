import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle, Layers, MessageCircle, Phone, Scale, Wrench } from 'lucide-react'
import ProductCard from '@/components/products/ProductCard'
import { categoryDepthBySlug } from '@/lib/category-content'
import { industryBySlug } from '@/lib/navigation-content'
import { getCategories, getCategoryBySlug, getProducts } from '@/lib/api'
import { breadcrumbSchema, faqSchema, generatePageMetadata, collectionPageSchema } from '@/lib/metadata'
import { SITE_CONFIG } from '@/lib/constants'
import { whatsappHref } from '@/components/products/product-helpers'
import type { Category, PaginatedResponse, ProductListItem } from '@/types'

type CategoryPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params
  try {
    const category = await getCategoryBySlug(slug)
    const depth = categoryDepthBySlug(slug)
    return generatePageMetadata({
      title: category.seo_title || `${category.name} Equipment`,
      // The seeded description is the same templated sentence on every category
      // with only the name swapped, so prefer the hub intro where one exists —
      // otherwise nine indexable pages ship near-identical meta descriptions.
      description: depth
        ? `${depth.intro.slice(0, 157).trimEnd()}…`
        : category.seo_description || category.description || `${category.name} equipment supplied by ${SITE_CONFIG.name} across ${SITE_CONFIG.serviceArea}.`,
      path: `/products/category/${category.slug}`,
      image: category.image || undefined,
      keywords: [
        category.name,
        `${category.name} ${SITE_CONFIG.address.country}`,
        `${category.name} supplier ${SITE_CONFIG.serviceArea}`,
        ...(depth?.semanticTerms ?? []),
      ],
    })
  } catch {
    return generatePageMetadata({ title: 'Equipment Categories', description: SITE_CONFIG.description, path: '/products' })
  }
}

export async function generateStaticParams() {
  try {
    const categories = await getCategories()
    return categories.map(category => ({ slug: category.slug }))
  } catch {
    return []
  }
}

export default async function CategoryCatalogPage({ params }: CategoryPageProps) {
  const { slug } = await params

  let category: Category | null = null
  let products: PaginatedResponse<ProductListItem> = { count: 0, next: null, previous: null, results: [] }
  let categories: Category[] = []

  try {
    ;[category, products, categories] = await Promise.all([
      getCategoryBySlug(slug),
      getProducts({ category: slug, page: 1 }),
      getCategories(),
    ])
  } catch (error) {
    console.error(`Failed to load category page data for slug: ${slug}`, error)
  }

  const categoryName = category?.name || 'Equipment Category'
  const categorySlug = category?.slug || slug
  const depth = categoryDepthBySlug(categorySlug)
  const description = depth?.intro || category?.description || `${categoryName} equipment supplied by ${SITE_CONFIG.name} for procurement teams, distributors, laboratories, and industrial buyers.`
  // The hero takes the opening sentence only; the full intro gets its own
  // section below so the hero does not carry a 200-word paragraph.
  const heroDescription = depth ? `${depth.intro.split('. ')[0]}.` : description

  // Prefer the hub's own cluster ordering so the pillar/cluster hierarchy is
  // expressed in the links; fall back to arbitrary siblings without depth content.
  const depthRelated = (depth?.relatedCategories ?? [])
    .map(relatedSlug => categories.find(item => item.slug === relatedSlug))
    .filter((item): item is Category => Boolean(item))
  const relatedCategories = depthRelated.length
    ? depthRelated
    : categories.filter(item => item.slug !== categorySlug).slice(0, 6)

  const relatedIndustries = (depth?.relatedIndustries ?? [])
    .map(industrySlug => industryBySlug(industrySlug))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))

  const faqs = depth?.faqs ?? [
    {
      question: `Does ${SITE_CONFIG.name} supply ${categoryName} in ${SITE_CONFIG.serviceArea}?`,
      answer: `Yes. ${SITE_CONFIG.name} supplies ${categoryName} products for buyers in ${SITE_CONFIG.address.country} and wider ${SITE_CONFIG.serviceArea}, subject to stock, packaging, and delivery confirmation.`,
    },
    {
      question: `Can I request a quotation for ${categoryName}?`,
      answer: 'Yes. Use the quote or WhatsApp inquiry buttons on any product page and include quantity, location, and packaging preference.',
    },
  ]

  return (
    <div className="min-h-screen bg-zinc-50 pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([
        { name: 'Home', href: '/' },
        { name: 'Products', href: '/products' },
        { name: categoryName, href: `/products/category/${categorySlug}` },
      ])) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionPageSchema(
        categoryName,
        description,
        `/products/category/${categorySlug}`,
        products.results.map(prod => ({
          name: prod.name,
          url: `${SITE_CONFIG.url}/products/${prod.slug}`,
        }))
      )) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(faqs)) }} />

      <section className="border-b border-zinc-200 bg-white">
        <div className="container-xl px-4 py-10">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-500">
            <Link href="/" className="hover:text-accent">Home</Link>
            <span>/</span>
            <Link href="/products" className="hover:text-accent">Products</Link>
            <span>/</span>
            <span className="text-primary">{categoryName}</span>
          </div>
          <div className="max-w-4xl">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-accent">Category catalog</p>
            <h1 className="mt-3 text-4xl font-black leading-tight text-primary md:text-6xl">{categoryName}</h1>
            <p className="mt-4 text-sm leading-7 text-zinc-600 md:text-base">
              {heroDescription}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsappHref(`${categoryName} products`, 'category page inquiry')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-green-600 px-5 text-sm font-black text-white hover:bg-green-700"
              >
                <MessageCircle size={18} />
                WhatsApp Category Inquiry
              </a>
              {SITE_CONFIG.phone && (
                <a href={`tel:${SITE_CONFIG.phone}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-primary/20 bg-white px-5 text-sm font-black text-primary hover:bg-primary hover:text-white">
                  <Phone size={18} />
                  Call Sales
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <main className="container-xl px-4 py-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-black text-primary">Products in {categoryName}</h2>
            <p className="mt-1 text-sm text-zinc-500">{products.count} catalog items available for review</p>
          </div>
          <Link href={`/products?category=${categorySlug}`} className="rounded-md border border-zinc-200 bg-white px-4 py-2 text-sm font-bold text-primary hover:border-accent">
            Filter full catalog
          </Link>
        </div>

        {products.results.length ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
            {products.results.map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="rounded-lg border border-zinc-200 bg-white p-10 text-center">
            <p className="text-lg font-black text-primary">No published products in this category yet.</p>
            <Link href="/contact?type=product" className="mt-5 inline-flex rounded-md bg-accent px-5 py-3 text-sm font-black text-white">Contact Sales</Link>
          </div>
        )}

        <section className="mt-12 grid gap-6 lg:grid-cols-[1fr_0.75fr]">
          <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-primary">
              {depth ? `Understanding ${categoryName}` : `${categoryName} Supply Information`}
            </h2>
            <p className="mt-4 text-sm leading-7 text-zinc-600">
              {depth
                ? depth.intro
                : `${SITE_CONFIG.name} supplies ${categoryName} products for industrial buyers across ${SITE_CONFIG.serviceArea}. Product availability, packaging, transport, and documentation are confirmed by the sales team before dispatch.`}
            </p>
          </div>
          <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-primary">Supply &amp; Delivery</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-600">
              {SITE_CONFIG.name} supplies {categoryName} to industrial buyers across {SITE_CONFIG.serviceArea}. Availability,
              packaging, transport, and documentation are confirmed by the sales team before dispatch.
            </p>
            <div className="mt-5 space-y-3">
              <Link href="/contact?type=quote" className="flex items-center justify-between rounded-md border border-zinc-200 px-4 py-3 text-sm font-black text-primary hover:border-accent hover:text-accent">
                Request a Quotation
                <ArrowRight size={15} />
              </Link>
              <Link href="/contact?type=technical" className="flex items-center justify-between rounded-md border border-zinc-200 px-4 py-3 text-sm font-black text-primary hover:border-accent hover:text-accent">
                Ask Technical Team
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </section>

        {depth && depth.variants.length > 0 && (
          <section className="mt-12 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-2xl font-black text-primary">
              <Layers size={22} className="text-accent" />
              {depth.variantsHeading}
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {depth.variants.map(variant => (
                <div key={variant.name} className="rounded-md border border-zinc-100 bg-zinc-50 p-5">
                  <h3 className="text-base font-black leading-snug text-primary">{variant.name}</h3>
                  <p className="mt-2 text-sm leading-7 text-zinc-600">{variant.detail}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {depth && (
          <section className="mt-12 grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-accent/20 bg-accent/5 p-6">
              <h2 className="text-xl font-black text-primary">How to Choose the Right {categoryName}</h2>
              <p className="mt-4 text-sm leading-7 text-zinc-700">{depth.selectionGuide}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-black text-primary">
                <Wrench size={19} className="text-accent" />
                Installation &amp; Handling Notes
              </h2>
              <ul className="mt-4 space-y-3">
                {depth.installation.map(note => (
                  <li key={note} className="flex items-start gap-3">
                    <CheckCircle size={16} className="mt-1 shrink-0 text-accent" />
                    <span className="text-sm leading-7 text-zinc-600">{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {depth && depth.comparison.length > 0 && (
          <section className="mt-12 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-2xl font-black text-primary">
              <Scale size={22} className="text-accent" />
              {depth.comparisonHeading}
            </h2>
            <div className="mt-6 divide-y divide-zinc-100">
              {depth.comparison.map(row => (
                <div key={row.against} className="py-5 first:pt-0 last:pb-0">
                  <h3 className="text-base font-black leading-snug text-primary">{row.against}</h3>
                  <p className="mt-2 text-sm leading-7 text-zinc-600">{row.verdict}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-12 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-black text-primary">{categoryName} FAQs</h2>
          <div className="mt-6 space-y-3">
            {faqs.map(faq => (
              <details key={faq.question} className="rounded-md border border-zinc-200 p-4">
                <summary className="cursor-pointer text-sm font-bold text-primary">{faq.question}</summary>
                <p className="mt-3 text-sm leading-7 text-zinc-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {!!relatedIndustries.length && (
          <section className="mt-12 rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-black text-primary">Industries Using {categoryName}</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {relatedIndustries.map(entry => (
                <Link
                  key={entry.slug}
                  href={`/industries/${entry.slug}`}
                  className="flex items-center justify-between rounded-md border border-zinc-200 px-4 py-3 text-sm font-black text-primary hover:border-accent hover:text-accent"
                >
                  {entry.title}
                  <ArrowRight size={15} />
                </Link>
              ))}
            </div>
          </section>
        )}

        {!!relatedCategories.length && (
          <section className="mt-12">
            <h2 className="text-2xl font-black text-primary">Related Categories</h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {relatedCategories.map(item => (
                <Link key={item.slug} href={`/products/category/${item.slug}`} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm hover:border-accent">
                  <h3 className="text-lg font-black text-primary">{item.name}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-500">{item.description || `View ${item.name} equipment.`}</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
