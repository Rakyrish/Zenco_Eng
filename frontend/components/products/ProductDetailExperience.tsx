'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  Award,
  BadgeCheck,
  CheckCircle2,
  Download,
  Factory,
  Layers,
  Mail,
  MessageCircle,
  Package,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ProductDetail } from '@/types'
import { AVAILABILITY_LABELS, SITE_CONFIG } from '@/lib/constants'
import ProductCard from './ProductCard'
import ProductGallery from './ProductGallery'
import { isOutOfStock, whatsappHref } from './product-helpers'
import { getProducts } from '@/lib/api'
import type { LinkSuggestion } from '@/lib/seo-utils'

function listFromSchema(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String).filter(Boolean) : []
}

function stringFromSchema(value: unknown): string {
  return String(value || '').trim()
}

function recordFromSchema(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => [key, String(item ?? '').trim()])
      .filter(([, item]) => item),
  )
}

function compactText(value: string, maxLength = 260) {
  const text = value.replace(/\s+/g, ' ').trim()
  if (text.length <= maxLength) return text
  const sentence = text.slice(0, maxLength).match(/^.*?[.!?](?=\s|$)/)?.[0]
  return sentence || `${text.slice(0, maxLength).replace(/\s+\S*$/, '')}...`
}

function productHighlightGroups(benefits: string[], features: string[], industries: string[]): { title: string; items: string[]; Icon: LucideIcon }[] {
  return [
    { title: 'Benefits', items: benefits, Icon: CheckCircle2 },
    { title: 'Product Features', items: features, Icon: Sparkles },
    { title: 'Industries Served', items: industries, Icon: Factory },
  ].filter(group => group.items.length > 0)
}

function firstRecordFromSchema(...values: unknown[]): Record<string, string> {
  for (const value of values) {
    const record = recordFromSchema(value)
    if (Object.keys(record).length) return record
  }
  return {}
}

function faqsFromSchema(value: unknown) {
  if (!Array.isArray(value)) return []
  return value
    .map(item => {
      if (typeof item === 'string') return { question: item, answer: `Contact ${SITE_CONFIG.name} sales for product handling, packaging, and availability guidance.` }
      if (item && typeof item === 'object') {
        const data = item as Record<string, unknown>
        return { question: String(data.question || ''), answer: String(data.answer || '') }
      }
      return null
    })
    .filter((item): item is { question: string; answer: string } => Boolean(item?.question && item.answer))
}

export default function ProductDetailExperience({
  product,
  // Already validated against live routes by the server component — render as
  // given. Never re-derive links from schema_data here.
  resourceLinks = [],
}: {
  product: ProductDetail
  resourceLinks?: LinkSuggestion[]
}) {
  const [recentProducts, setRecentProducts] = useState<ProductDetail['related_products']>([])
  const [featuredProducts, setFeaturedProducts] = useState<ProductDetail['related_products']>([])
  const schema = product.schema_data || {}
  const label = AVAILABILITY_LABELS[product.availability] || AVAILABILITY_LABELS.in_stock
  const unavailable = isOutOfStock(product)
  const forceWhiteStatus = unavailable || product.availability === 'in_stock'
  const benefits = listFromSchema(schema.benefits)
  const features = listFromSchema(schema.features)
  const properties = listFromSchema(schema.properties)
  const industries = listFromSchema(schema.industries_served)
  const safety = listFromSchema(schema.safety_considerations)
  const links = resourceLinks
  const faqs = faqsFromSchema(schema.faq_section)
  const productTypes = listFromSchema(schema.product_types)
  const packagingOptions = listFromSchema(schema.packaging_options)
  const productInformationSummary = stringFromSchema(schema.product_information_summary)
  const whatItIs = stringFromSchema(schema.what_it_is)
  const whyItMatters = stringFromSchema(schema.why_it_matters)
  const mainApplication = stringFromSchema(schema.main_application)
  const whyBuyFromZenco = stringFromSchema(schema.why_buy_from_zenco)
  const qualityAssurance = stringFromSchema(schema.quality_assurance)
  const safeHandlingStorage = stringFromSchema(schema.safe_handling_storage) || stringFromSchema(schema.storage_conditions) || stringFromSchema(schema.storage_handling)
  const explicitTds = firstRecordFromSchema(schema.technical_data_sheet, schema.tds, schema.technical_specifications)
  const fallbackTds: Record<string, string> = Object.fromEntries(
    [
      ['Material Composition', schema.material_composition],
      ['Temperature Rating', schema.temperature_rating],
      ['Density', schema.density],
      ['Thermal Conductivity', schema.thermal_conductivity],
      ['Compressive Strength', schema.compressive_strength],
      ['Dimensions & Thickness', schema.dimensions_thickness],
      ['Standards Compliance', schema.standards_compliance],
      ['Installation Guidelines', schema.installation_guidelines],
      ['Chemical Name', schema.chemical_name],
      ['Formula', schema.formula],
      ['Appearance', schema.appearance],
      ['CAS Number', schema.cas_number],
      ['Purity', schema.purity],
      ['Grade', schema.grade],
    ].map(([key, value]) => [key, String(value || '').trim()]).filter(([, value]) => value),
  )
  const technicalDataSheet: Record<string, string> = Object.keys(explicitTds).length ? explicitTds : fallbackTds
  // Merge structured `specifications` (manually entered) with the AI-generated TDS into one
  // table — these two previously rendered as separate, near-duplicate sections on the page
  // (e.g. "Density" appearing twice), which reads as redundant, low-quality content to both
  // users and Google. `specifications` wins on key collisions since it's the human-verified source.
  const combinedSpecs: Record<string, string> = { ...technicalDataSheet, ...(product.specifications || {}) }
  const comparisonParagraph = String(schema.comparison_paragraph || '').trim()
  const displayDescription = compactText(product.description || product.short_description)
  const displayName = product.display_name || product.name
  const whatsappProduct = {
    name: product.name,
    display_name: product.display_name,
    slug: product.slug,
    category_name: product.category?.name || product.category_name,
  }

  useEffect(() => {
    async function loadRelatedCatalogs() {
      try {
        const [recent, featured] = await Promise.all([
          getProducts({ ordering: '-created_at', page: 1 }),
          getProducts({ featured: true, page: 1 }),
        ])
        setRecentProducts(recent.results.filter(item => item.slug !== product.slug).slice(0, 4))
        setFeaturedProducts(featured.results.filter(item => item.slug !== product.slug).slice(0, 4))
      } catch {
        setRecentProducts([])
        setFeaturedProducts([])
      }
    }
    loadRelatedCatalogs()
  }, [product.slug])

  return (
    <div className="min-h-screen bg-zinc-50 pb-20">
      <section className="border-b border-zinc-200 bg-white">
        <div className="container-xl px-4 py-8">
          <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-500">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link href="/" className="hover:text-accent">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/products" className="hover:text-accent">Products</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href={`/products/category/${product.category.slug}`} className="hover:text-accent">{product.category.name}</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-primary">{displayName}</li>
            </ol>
          </nav>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
            <ProductGallery product={product} />

            <div className="flex flex-col justify-center">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <Link href={`/products/category/${product.category.slug}`} className="rounded bg-accent/10 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-accent">
                  {product.category.name}
                </Link>
                <span
                  className={`rounded px-3 py-1 text-xs font-bold ${unavailable ? AVAILABILITY_LABELS.out_of_stock.color : label.color}`}
                  style={forceWhiteStatus ? { backgroundColor: '#fff' } : undefined}
                >
                  {unavailable ? 'Out of Stock' : label.label}
                </span>
              </div>

              <h1 className="max-w-3xl text-3xl font-black leading-tight text-primary md:text-5xl">{displayName}</h1>
              <p className="mt-4 max-w-3xl text-lg font-semibold leading-relaxed text-zinc-600">{product.short_description}</p>
              {SITE_CONFIG.publishPrices && product.price_per_unit != null && (
                <p className="mt-3 text-2xl font-black text-primary">
                  From {product.price_currency || SITE_CONFIG.currency} {Number(product.price_per_unit).toLocaleString()}
                  <span className="ml-2 text-sm font-semibold text-zinc-500">per unit — request a bulk quote</span>
                </p>
              )}
              <p className="mt-5 max-w-3xl text-sm leading-7 text-zinc-600">{displayDescription}</p>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <a href={whatsappHref(whatsappProduct, 'product detail hero inquiry')} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-green-600 px-4 text-sm font-extrabold text-white hover:bg-green-700">
                  <MessageCircle size={18} />
                  WhatsApp
                </a>
                <Link href={`/contact?type=quote&product=${encodeURIComponent(displayName)}`} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-extrabold text-white hover:bg-orange-600">
                  <Send size={18} />
                  Request Quote
                </Link>
                <Link href="/contact?type=product" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-primary/20 bg-white px-4 text-sm font-extrabold text-primary hover:bg-primary hover:text-white">
                  Contact Sales
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-zinc-600">
                {SITE_CONFIG.phone && <a href={`tel:${SITE_CONFIG.phone}`} className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-3 py-2"><Phone size={14} /> {SITE_CONFIG.phone}</a>}
                {SITE_CONFIG.email && <a href={`mailto:${SITE_CONFIG.email}`} className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-3 py-2"><Mail size={14} /> Email Sales</a>}
                {product.datasheet && <a href={product.datasheet} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded border border-zinc-200 bg-white px-3 py-2"><Download size={14} /> Datasheet</a>}
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="container-xl space-y-10 px-4 py-10">
        <section className="grid gap-4 md:grid-cols-3">
          {[
            ['Packaging', product.packaging || 'Confirm with sales'],
            ['Supply Region', product.regions_available.join(', ') || SITE_CONFIG.serviceArea],
            ['Supplier', SITE_CONFIG.name],
          ].map(([labelText, value]) => (
            <div key={labelText} className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-widest text-zinc-400">{labelText}</p>
              <p className="mt-2 text-sm font-bold leading-relaxed text-primary">{value}</p>
            </div>
          ))}
        </section>

        {!!productInformationSummary && (
          <section className="rounded-lg border border-accent/20 bg-accent/5 p-6">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-accent">Product Information Summary</h2>
            <p className="mt-3 text-sm font-semibold leading-relaxed text-primary">{productInformationSummary}</p>
          </section>
        )}

        <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-primary">Description</h2>
          <p className="mt-4 whitespace-pre-line text-sm leading-7 text-zinc-600">{product.description}</p>
        </section>

        {!!mainApplication && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-primary">Main Application</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-600">{mainApplication}</p>
          </section>
        )}

        {(whatItIs || whyItMatters) && (
          <section className="grid gap-6 md:grid-cols-2">
            {whatItIs && (
              <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-black text-primary">What It Is</h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">{whatItIs}</p>
              </div>
            )}
            {whyItMatters && (
              <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-black text-primary">Why It Matters</h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">{whyItMatters}</p>
              </div>
            )}
          </section>
        )}

        {!!productTypes.length && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-xl font-black text-primary"><Layers size={20} className="text-accent" /> Types of {displayName}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {productTypes.map(type => (
                <span key={type} className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-bold text-primary">{type}</span>
              ))}
            </div>
          </section>
        )}

        {!!whyBuyFromZenco && (
          <section className="rounded-lg border border-primary/20 bg-primary/5 p-6">
            <h2 className="flex items-center gap-2 text-xl font-black text-primary"><Award size={20} className="text-accent" /> Why Buy From {SITE_CONFIG.name}</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-700">{whyBuyFromZenco}</p>
          </section>
        )}

        <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-primary">Technical Data Sheet</h2>
            <div className="mt-5 divide-y divide-zinc-100">
              {Object.keys(combinedSpecs).length ? Object.entries(combinedSpecs).map(([key, value]) => (
                <div key={key} className="grid grid-cols-[0.9fr_1.1fr] gap-4 py-3 text-sm">
                  <span className="font-semibold text-zinc-500">{key}</span>
                  <span className="font-bold text-primary">{value}</span>
                </div>
              )) : <p className="text-sm text-zinc-500">Technical specifications are available on request.</p>}
            </div>
          </div>

          <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-primary">Applications</h2>
            <ul className="mt-5 space-y-3">
              {(product.applications || []).map(item => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-zinc-600">
                  <ShieldCheck className="mt-0.5 shrink-0 text-accent" size={17} />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {comparisonParagraph && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-primary">Which Option Is Right for You?</h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">{comparisonParagraph}</p>
          </section>
        )}

        {!!properties.length && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-primary">Properties of {displayName}</h2>
            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              {properties.map(item => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-zinc-600">
                  <CheckCircle2 className="mt-0.5 shrink-0 text-accent" size={17} />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        )}

        {!!packagingOptions.length && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-xl font-black text-primary"><Package size={20} className="text-accent" /> Available Packaging Options</h2>
            <ul className="mt-5 grid gap-3 md:grid-cols-2">
              {packagingOptions.map(item => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-zinc-600">
                  <Package className="mt-0.5 shrink-0 text-accent" size={16} />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        )}

        {!!safeHandlingStorage && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-primary">Safe Handling & Storage</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-600">{safeHandlingStorage}</p>
          </section>
        )}

        {!!safety.length && (
          <section className="rounded-lg border border-amber-200 bg-amber-50 p-6">
            <h2 className="text-lg font-black text-amber-900">Safety Considerations</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-amber-800">
              {safety.map(item => <li key={item}>- {item}</li>)}
            </ul>
          </section>
        )}

        {!!qualityAssurance && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-xl font-black text-primary"><BadgeCheck size={20} className="text-accent" /> Quality Assurance</h2>
            <p className="mt-4 text-sm leading-7 text-zinc-600">{qualityAssurance}</p>
          </section>
        )}

        {(benefits.length || features.length || industries.length) && (
          <section className="grid gap-6 md:grid-cols-3">
            {productHighlightGroups(benefits, features, industries).map(({ title, items, Icon }) => (
              <div key={title} className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-black text-primary">{title}</h2>
                <ul className="mt-4 space-y-3">
                  {items.slice(0, 8).map(item => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-zinc-600">
                      <Icon className="mt-0.5 shrink-0 text-accent" size={16} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {!!faqs.length && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-primary">FAQs</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {faqs.map(faq => (
                <details key={faq.question} className="rounded-md border border-zinc-200 p-4">
                  <summary className="cursor-pointer text-sm font-bold text-primary">{faq.question}</summary>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-600">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {!!links.length && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-black text-primary">Explore Related Resources</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {links.slice(0, 8).map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-600 hover:bg-zinc-100 hover:border-accent/40 hover:text-accent transition-all duration-200"
                >
                  {link.text}
                </Link>
              ))}
            </div>
          </section>
        )}

        {!!product.related_products.length && (
          <section>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-primary">Related Products</h2>
                <p className="mt-1 text-sm text-zinc-500">More equipment in {product.category.name}</p>
              </div>
              <Link href={`/products/category/${product.category.slug}`} className="text-sm font-bold text-accent hover:text-primary">View category</Link>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
              {product.related_products.map(item => <ProductCard key={item.id} product={item} />)}
            </div>
          </section>
        )}

        {!!product.overview && (
          <section className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-primary">Overview</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-600">{product.overview}</p>
          </section>
        )}

        {!!recentProducts.length && (
          <section>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-primary">Recently Added Products</h2>
                <p className="mt-1 text-sm text-zinc-500">Fresh catalog entries for procurement review.</p>
              </div>
              <Link href="/products?sort=-created_at" className="text-sm font-bold text-accent hover:text-primary">View newest</Link>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
              {recentProducts.map(item => <ProductCard key={item.id} product={item} />)}
            </div>
          </section>
        )}

        {!!featuredProducts.length && (
          <section>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black text-primary">Featured Products</h2>
                <p className="mt-1 text-sm text-zinc-500">High-priority products from the {SITE_CONFIG.name} catalog.</p>
              </div>
              <Link href="/products" className="text-sm font-bold text-accent hover:text-primary">Browse catalog</Link>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
              {featuredProducts.map(item => <ProductCard key={item.id} product={item} />)}
            </div>
          </section>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/95 p-3 shadow-2xl backdrop-blur md:hidden">
        <a href={whatsappHref(whatsappProduct, 'mobile sticky product inquiry')} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-md bg-green-600 text-sm font-black text-white">
          <MessageCircle size={18} />
          Inquire on WhatsApp
        </a>
      </div>
    </div>
  )
}
