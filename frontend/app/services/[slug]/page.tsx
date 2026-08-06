import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, CheckCircle, ClipboardList, MessageCircle, Package, Wrench } from 'lucide-react'
import { SERVICE_PAGES, serviceBySlug, industryBySlug } from '@/lib/navigation-content'
import { serviceDepthBySlug } from '@/lib/service-content'
import { getCategories } from '@/lib/api'
import { SITE_CONFIG } from '@/lib/constants'
import { breadcrumbSchema, faqSchema, generatePageMetadata, serviceSchema } from '@/lib/metadata'
import { whatsappHref } from '@/components/products/product-helpers'

type ServiceDetailProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return SERVICE_PAGES.map(service => ({ slug: service.slug }))
}

export async function generateMetadata({ params }: ServiceDetailProps): Promise<Metadata> {
  const { slug } = await params
  const service = serviceBySlug(slug)

  if (!service) {
    return generatePageMetadata({
      title: 'Service Support',
      description: SITE_CONFIG.description,
      path: '/services',
    })
  }

  return generatePageMetadata({
    title: service.title,
    description: service.description,
    path: `/services/${service.slug}`,
    keywords: [
      service.title,
      service.relatedProductSearch,
      SITE_CONFIG.serviceArea,
      ...(serviceDepthBySlug(slug)?.semanticTerms ?? []),
    ],
  })
}

export default async function ServiceDetailPage({ params }: ServiceDetailProps) {
  const { slug } = await params
  const service = serviceBySlug(slug)

  if (!service) {
    notFound()
  }

  const depth = serviceDepthBySlug(slug)
  const categories = await getCategories().catch(() => [])
  const relatedCategories = (depth?.relatedCategories ?? [])
    .map(s => categories.find(c => c.slug === s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
  const relatedIndustries = (depth?.relatedIndustries ?? [])
    .map(s => industryBySlug(s))
    .filter((i): i is NonNullable<typeof i> => Boolean(i))
  const relatedServices = (depth?.relatedServices ?? [])
    .map(s => serviceBySlug(s))
    .filter((x): x is NonNullable<typeof x> => Boolean(x))

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Services', href: '/services' },
    { name: service.title, href: `/services/${service.slug}` },
  ]

  return (
    <main className="min-h-screen bg-zinc-50 pb-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema({
        name: service.title,
        description: service.description,
        slug: service.slug,
      })) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(breadcrumbs)) }} />
      {depth && depth.faqs.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(depth.faqs)) }} />
      )}

      <section className="border-b border-zinc-200 bg-white">
        <div className="container-xl px-4 py-10">
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-500">
            <Link href="/" className="hover:text-accent">Home</Link>
            <span>/</span>
            <Link href="/services" className="hover:text-accent">Services</Link>
            <span>/</span>
            <span className="text-primary">{service.title}</span>
          </div>
          <p className="text-xs font-black uppercase tracking-[0.28em] text-accent">Service Detail</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-black leading-tight text-primary md:text-6xl">{service.title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-600">{service.tagline}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link href={`/contact?type=technical&service=${encodeURIComponent(service.title)}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-black text-white hover:bg-primary-600">
              Request Technical Help
              <ArrowRight size={16} />
            </Link>
            <a href={whatsappHref(service.title, 'service detail inquiry')} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-green-600 px-5 text-sm font-black text-white hover:bg-green-700">
              <MessageCircle size={17} />
              WhatsApp Sales
            </a>
          </div>
        </div>
      </section>

      <section className="container-xl grid gap-6 px-4 py-10 lg:grid-cols-[1fr_0.72fr]">
        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-2xl font-black text-primary">How We Help</h2>
          <p className="mt-4 text-sm leading-7 text-zinc-600">{depth?.intro ?? service.description}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {service.features.map(feature => (
              <div key={feature} className="flex items-start gap-3 rounded-md border border-zinc-100 bg-zinc-50 p-4">
                <CheckCircle size={17} className="mt-0.5 shrink-0 text-accent" />
                <span className="text-sm font-semibold leading-relaxed text-primary">{feature}</span>
              </div>
            ))}
          </div>
        </div>

        <aside className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-primary">Related Catalog</h2>
          <p className="mt-3 text-sm leading-7 text-zinc-600">
            Review products related to {service.relatedProductSearch}, or send the service brief to our team for quotation guidance.
          </p>
          <div className="mt-5 space-y-3">
            <Link href={`/products?search=${encodeURIComponent(service.relatedProductSearch)}`} className="flex items-center justify-between rounded-md border border-zinc-200 px-4 py-3 text-sm font-black text-primary hover:border-accent hover:text-accent">
              Search Related Products
              <ArrowRight size={15} />
            </Link>
            <Link href="/products" className="flex items-center justify-between rounded-md border border-zinc-200 px-4 py-3 text-sm font-black text-primary hover:border-accent hover:text-accent">
              Browse Full Catalog
              <ArrowRight size={15} />
            </Link>
            <Link href="/industries" className="flex items-center justify-between rounded-md border border-zinc-200 px-4 py-3 text-sm font-black text-primary hover:border-accent hover:text-accent">
              View Industries
              <ArrowRight size={15} />
            </Link>
          </div>
        </aside>
      </section>

      {depth && (
        <div className="container-xl space-y-6 px-4 pb-4">
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-2xl font-black text-primary">
              <ClipboardList size={22} className="text-accent" />
              {depth.scopeHeading}
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {depth.scope.map(item => (
                <div key={item.title} className="rounded-md border border-zinc-100 bg-zinc-50 p-5">
                  <h3 className="text-base font-black leading-snug text-primary">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-zinc-600">{item.detail}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 text-xl font-black text-primary">
                <Wrench size={19} className="text-accent" />
                How the Work Runs
              </h2>
              {/* Numbered because these are genuinely sequential stages. */}
              <ol className="mt-5 space-y-4">
                {depth.process.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent/10 text-xs font-black text-accent">
                      {index + 1}
                    </span>
                    <span>
                      <span className="block text-sm font-black text-primary">{step.title}</span>
                      <span className="mt-1 block text-sm leading-7 text-zinc-600">{step.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="space-y-6">
              <div className="rounded-lg border border-accent/20 bg-accent/5 p-6">
                <h2 className="text-xl font-black text-primary">What You Receive</h2>
                <ul className="mt-4 space-y-3">
                  {depth.deliverables.map(item => (
                    <li key={item} className="flex items-start gap-3">
                      <CheckCircle size={16} className="mt-1 shrink-0 text-accent" />
                      <span className="text-sm leading-7 text-zinc-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
                <h2 className="text-xl font-black text-primary">When You Need This</h2>
                <p className="mt-3 text-sm leading-7 text-zinc-600">{depth.whenYouNeedIt}</p>
              </div>
            </div>
          </section>

          {depth.faqs.length > 0 && (
            <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-black text-primary">{service.title} FAQs</h2>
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

          {(relatedCategories.length > 0 || relatedIndustries.length > 0 || relatedServices.length > 0) && (
            <section className="grid gap-6 lg:grid-cols-3">
              {relatedCategories.length > 0 && (
                <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
                  <h2 className="flex items-center gap-2 text-lg font-black text-primary">
                    <Package size={18} className="text-accent" /> Materials
                  </h2>
                  <div className="mt-4 space-y-2.5">
                    {relatedCategories.map(c => (
                      <Link key={c.slug} href={`/products/category/${c.slug}`} className="flex items-center justify-between rounded-md border border-zinc-200 px-4 py-2.5 text-sm font-black text-primary hover:border-accent hover:text-accent">
                        {c.name}
                        <ArrowRight size={14} />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {relatedIndustries.length > 0 && (
                <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-black text-primary">Industries</h2>
                  <div className="mt-4 space-y-2.5">
                    {relatedIndustries.map(i => (
                      <Link key={i.slug} href={`/industries/${i.slug}`} className="flex items-center justify-between rounded-md border border-zinc-200 px-4 py-2.5 text-sm font-black text-primary hover:border-accent hover:text-accent">
                        {i.title}
                        <ArrowRight size={14} />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {relatedServices.length > 0 && (
                <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-black text-primary">Related Services</h2>
                  <div className="mt-4 space-y-2.5">
                    {relatedServices.map(x => (
                      <Link key={x.slug} href={`/services/${x.slug}`} className="flex items-center justify-between rounded-md border border-zinc-200 px-4 py-2.5 text-sm font-black text-primary hover:border-accent hover:text-accent">
                        {x.title}
                        <ArrowRight size={14} />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </main>
  )
}
