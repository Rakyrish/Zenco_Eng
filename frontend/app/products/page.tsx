import type { Metadata } from 'next'
import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import ProductsPageContent from './ProductsPageContent'
import { whatsappHref } from '@/components/products/product-helpers'
import { getCategories, getProducts } from '@/lib/api'
import { SITE_CONFIG } from '@/lib/constants'
import { breadcrumbSchema, collectionPageSchema, generatePageMetadata } from '@/lib/metadata'

export const metadata: Metadata = generatePageMetadata({
  title: `Refractory & Insulation Products Catalog`,
  description: `Browse ${SITE_CONFIG.fullName}'s complete catalog of refractory bricks, castables, ceramic fibre, calcium silicate, mineral wool, gaskets, and thermal insulation products. Available for supply across ${SITE_CONFIG.serviceArea}. Request quotes instantly.`,
  path: '/products',
  keywords: [
    'refractory products catalog',
    'buy refractory bricks Kenya',
    'thermal insulation supplier East Africa',
    'ceramic fibre distributor',
    'calcium silicate board supplier',
    'mineral wool insulation Kenya',
    'refractory castables supplier',
    'high temperature gaskets Kenya',
    `refractory supplier ${SITE_CONFIG.address.city}`,
  ],
})

// Revalidate so new products appear without a redeploy, matching the sitemap.
export const revalidate = 300

/**
 * Catalogue root.
 *
 * The heading, intro copy, first page of products, and category links are all
 * rendered here on the server. This page previously delegated everything to a
 * 'use client' component, so its server HTML contained no <h1> and ~35 words of
 * unique content — on the highest-priority commercial URL on the site. Only
 * filtering, search, and pagination remain client-side.
 */
export default async function ProductsPage() {
  const [categories, firstPage] = await Promise.all([
    getCategories().catch(() => []),
    getProducts({ page: 1, ordering: 'sort_order,name' }).catch(
      () => ({ count: 0, next: null, previous: null, results: [] }),
    ),
  ])

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Products', href: '/products' },
  ]

  return (
    <div className="min-h-screen bg-zinc-50 pb-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbs)) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(collectionPageSchema(
            'Refractory & Insulation Products',
            `Complete catalogue of refractory and insulation materials supplied by ${SITE_CONFIG.name} across ${SITE_CONFIG.serviceArea}.`,
            '/products',
            firstPage.results.map(product => ({
              name: product.display_name || product.name,
              url: `${SITE_CONFIG.url}/products/${product.slug}`,
            })),
          )),
        }}
      />

      <section className="border-b border-zinc-200 bg-white">
        <div className="container-xl px-4 py-10">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-500">
            <Link href="/" className="hover:text-accent">Home</Link>
            <span>/</span>
            <span className="text-primary">Products</span>
          </div>
          <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-end">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.28em] text-accent">Refractory &amp; insulation catalog</p>
              <h1 className="mt-3 max-w-4xl text-4xl font-black leading-tight text-primary md:text-6xl">
                Refractory &amp; Insulation Product Catalogue
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-600 md:text-base">
                {SITE_CONFIG.name} supplies {firstPage.count || 'a full range of'} refractory and thermal
                insulation products across {SITE_CONFIG.serviceArea} — refractory bricks and castables for
                furnace and kiln hot faces, ceramic fibre to 1260°C, calcium silicate board where insulation
                must carry load, mineral wool for large-area duct and pipework, and high-temperature gaskets,
                ropes, and tapes for sealing joints that move.
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-600">
                Filter by category, availability, or application below, or browse the category guides further
                down — each explains how to choose within that material family and what the common failure
                modes are.
              </p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-5">
              <p className="text-sm font-black text-primary">Need bulk supply guidance?</p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                Send the product name, destination, quantity, and packaging preference.
              </p>
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-green-600 text-sm font-black text-white hover:bg-green-700"
              >
                <MessageCircle size={17} />
                WhatsApp Sales
              </a>
            </div>
          </div>
        </div>
      </section>

      <ProductsPageContent
        initialProducts={firstPage.results}
        initialCategories={categories}
        initialHasMore={Boolean(firstPage.next)}
      />

      {/* Server-rendered so the category link graph exists without JS. */}
      {!!categories.length && (
        <section className="container-xl px-4 pb-4">
          <h2 className="text-2xl font-black text-primary">Category Guides</h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-zinc-600">
            Each category page covers the material family in depth — product forms, selection guidance,
            comparisons against adjacent materials, and installation notes.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map(item => (
              <Link
                key={item.slug}
                href={`/products/category/${item.slug}`}
                className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-accent hover:shadow-lg"
              >
                <span className="text-xs font-black uppercase tracking-widest text-accent">
                  {item.product_count} products
                </span>
                <h3 className="mt-2 text-lg font-black text-primary">{item.name}</h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-zinc-500">
                  {item.description || `Browse ${item.name} supplied by ${SITE_CONFIG.name}.`}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
