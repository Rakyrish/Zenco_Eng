import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, CheckCircle, MessageCircle, ShieldAlert, Wrench } from 'lucide-react'
import { INDUSTRY_PAGES, industryBySlug } from '@/lib/navigation-content'
import { industryDepthBySlug } from '@/lib/industry-content'
import { getCategories, getProductBySlug } from '@/lib/api'
import { SITE_CONFIG } from '@/lib/constants'
import { breadcrumbSchema, faqSchema, generatePageMetadata } from '@/lib/metadata'
import { whatsappHref } from '@/components/products/product-helpers'

type IndustryDetailProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return INDUSTRY_PAGES.map(industry => ({ slug: industry.slug }))
}

export async function generateMetadata({ params }: IndustryDetailProps): Promise<Metadata> {
  const { slug } = await params
  const industry = industryBySlug(slug)

  if (!industry) {
    return generatePageMetadata({
      title: 'Industry Support',
      description: SITE_CONFIG.description,
      path: '/industries',
    })
  }

  const depth = industryDepthBySlug(slug)
  return generatePageMetadata({
    title: industry.title,
    description: industry.description,
    path: `/industries/${industry.slug}`,
    keywords: [
      industry.title,
      industry.relatedProductSearch,
      SITE_CONFIG.serviceArea,
      ...(depth?.semanticTerms ?? []),
    ],
  })
}

export default async function IndustryDetailPage({ params }: IndustryDetailProps) {
  const { slug } = await params
  const industry = industryBySlug(slug)

  if (!industry) {
    notFound()
  }

  const depth = industryDepthBySlug(slug)

  // Resolve related product/category slugs against the live catalogue so the
  // internal links carry real page titles. Fetched by slug rather than via
  // getAllProducts() — that helper is deliberately no-store for
  // generateStaticParams, and paginating the whole catalogue once per industry
  // page overruns the static export timeout. These hit the force-cache path and
  // dedupe across pages. A failed fetch must not break the page: the long-form
  // content stands on its own without the link blocks.
  const [products, categories] = await Promise.all([
    Promise.all(
      (depth?.relatedProducts ?? []).map(productSlug =>
        getProductBySlug(productSlug).catch(() => null),
      ),
    ),
    getCategories().catch(() => []),
  ])

  const relatedProducts = products.filter(
    (product): product is NonNullable<typeof product> => Boolean(product),
  )

  const relatedCategories = (depth?.relatedCategories ?? [])
    .map(categorySlug => categories.find(category => category.slug === categorySlug))
    .filter((category): category is NonNullable<typeof category> => Boolean(category))

  const relatedIndustries = (depth?.relatedIndustries ?? [])
    .map(industrySlug => industryBySlug(industrySlug))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Industries', href: '/industries' },
    { name: industry.title, href: `/industries/${industry.slug}` },
  ]

  return (
    <main className="min-h-screen bg-zinc-50 pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbs)) }} />
      {depth && depth.faqs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(depth.faqs)) }} />
      )}

      <section className="border-b border-zinc-200 bg-white">
        <div className="container-xl px-4 py-10">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-500">
            <Link href="/" className="hover:text-accent">Home</Link>
            <span>/</span>
            <Link href="/industries" className="hover:text-accent">Industries</Link>
            <span>/</span>
            <span className="text-primary">{industry.title}</span>
          </div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-accent">Industry Detail</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-black leading-tight text-primary md:text-6xl">{industry.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-600">{industry.tagline}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href={`/contact?type=quote&industry=${encodeURIComponent(industry.title)}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-black text-white hover:bg-primary-600">
              Request Industry Quote
              <ArrowRight size={16} />
            </Link>
            <a href={whatsappHref(industry.title, 'industry detail inquiry')} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-green-600 px-5 text-sm font-black text-white hover:bg-green-700">
              <MessageCircle size={17} />
              WhatsApp Sales
            </a>
          </div>
        </div>
      </section>

      <div className="container-xl space-y-6 px-4 py-10">
        <section className="grid gap-6 lg:grid-cols-[1fr_0.72fr]">
          <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-black text-primary">
              Refractory &amp; Insulation for {industry.title}
            </h2>
            <p className="mt-4 text-sm leading-7 text-zinc-600">{depth?.intro ?? industry.description}</p>
          </div>

          <aside className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-primary">Talk to the Technical Team</h2>
            <p className="mt-3 text-sm leading-7 text-zinc-600">
              Send your equipment type, operating temperature, and failure history — we specify against the
              wear mechanism rather than the temperature rating alone.
            </p>
            <div className="mt-5 space-y-3">
              <Link href={`/products?search=${encodeURIComponent(industry.relatedProductSearch)}`} className="flex items-center justify-between rounded-md border border-zinc-200 px-4 py-3 text-sm font-black text-primary hover:border-accent hover:text-accent">
                Search Related Products
                <ArrowRight size={15} />
              </Link>
              <Link href="/services" className="flex items-center justify-between rounded-md border border-zinc-200 px-4 py-3 text-sm font-black text-primary hover:border-accent hover:text-accent">
                View Services
                <ArrowRight size={15} />
              </Link>
              <Link href="/contact?type=technical" className="flex items-center justify-between rounded-md border border-zinc-200 px-4 py-3 text-sm font-black text-primary hover:border-accent hover:text-accent">
                Ask Technical Team
                <ArrowRight size={15} />
              </Link>
            </div>
          </aside>
        </section>

        <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-black text-primary">Solutions We Supply</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {industry.solutions.map(solution => (
              <div key={solution} className="flex items-start gap-3 rounded-md border border-zinc-100 bg-zinc-50 p-4">
                <CheckCircle size={17} className="mt-0.5 shrink-0 text-accent" />
                <span className="text-sm font-semibold leading-relaxed text-primary">{solution}</span>
              </div>
            ))}
          </div>
        </section>

        {depth && depth.zones.length > 0 && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-black text-primary">{depth.zonesHeading}</h2>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-200">
                    <th className="pb-3 pr-4 text-xs font-black uppercase tracking-wide text-zinc-500">Zone / Equipment</th>
                    <th className="pb-3 pr-4 text-xs font-black uppercase tracking-wide text-zinc-500">Service Conditions</th>
                    <th className="pb-3 text-xs font-black uppercase tracking-wide text-zinc-500">Recommended Materials</th>
                  </tr>
                </thead>
                <tbody>
                  {depth.zones.map(zone => (
                    <tr key={zone.zone} className="border-b border-zinc-100 align-top">
                      <td className="py-4 pr-4 font-bold text-primary">{zone.zone}</td>
                      <td className="py-4 pr-4 leading-6 text-zinc-600">{zone.conditions}</td>
                      <td className="py-4 leading-6 text-zinc-600">{zone.materials}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {depth && depth.challenges.length > 0 && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-2xl font-black text-primary">
              <ShieldAlert size={22} className="text-accent" />
              Common Failure Modes in {industry.title}
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {depth.challenges.map(challenge => (
                <div key={challenge.title} className="rounded-md border border-zinc-100 bg-zinc-50 p-5">
                  <h3 className="text-base font-black leading-snug text-primary">{challenge.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-zinc-600">{challenge.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {depth && (
          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-accent/20 bg-accent/5 p-6">
              <h2 className="text-xl font-black text-primary">How to Specify the Right Material</h2>
              <p className="mt-4 text-sm leading-7 text-zinc-700">{depth.selectionGuide}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-black text-primary">
                <Wrench size={19} className="text-accent" />
                Installation &amp; Maintenance Notes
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

        {relatedProducts.length > 0 && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-black text-primary">Materials Used in {industry.title}</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map(product => (
                <Link
                  key={product.slug}
                  href={`/products/${product.slug}`}
                  className="flex flex-col rounded-md border border-zinc-200 p-4 hover:border-accent"
                >
                  <span className="text-sm font-black leading-snug text-primary">{product.display_name || product.name}</span>
                  <span className="mt-2 line-clamp-2 text-xs leading-5 text-zinc-500">{product.short_description}</span>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-black text-accent">
                    View specifications
                    <ArrowRight size={13} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {depth && depth.faqs.length > 0 && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-black text-primary">
              {industry.title} Refractory &amp; Insulation FAQs
            </h2>
            <div className="mt-6 divide-y divide-zinc-100">
              {depth.faqs.map(faq => (
                <div key={faq.question} className="py-5 first:pt-0 last:pb-0">
                  <h3 className="text-base font-black leading-snug text-primary">{faq.question}</h3>
                  <p className="mt-2 text-sm leading-7 text-zinc-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {(relatedCategories.length > 0 || relatedIndustries.length > 0) && (
          <section className="grid gap-6 lg:grid-cols-2">
            {relatedCategories.length > 0 && (
              <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-black text-primary">Related Product Categories</h2>
                <div className="mt-4 space-y-3">
                  {relatedCategories.map(category => (
                    <Link
                      key={category.slug}
                      href={`/products/category/${category.slug}`}
                      className="flex items-center justify-between rounded-md border border-zinc-200 px-4 py-3 text-sm font-black text-primary hover:border-accent hover:text-accent"
                    >
                      {category.name}
                      <ArrowRight size={15} />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {relatedIndustries.length > 0 && (
              <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-black text-primary">Related Industries</h2>
                <div className="mt-4 space-y-3">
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
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  )
}
