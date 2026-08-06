import { Suspense } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { MessageCircle, Phone } from 'lucide-react'
import { whatsappHref } from '@/components/products/product-helpers'
import { SITE_CONFIG } from '@/lib/constants'
import { generatePageMetadata, breadcrumbSchema, ORGANIZATION_ID } from '@/lib/metadata'
import ContactPageContent from './ContactPageContent'

export const metadata: Metadata = generatePageMetadata({
  title: `Contact Us | Engineering Division Sourcing & Quotes`,
  description: `Contact ${SITE_CONFIG.fullName} for refractory and insulation material quotes, technical specifications, distribution partnerships, and technical support. Speak directly to our Nairobi depot or call ${SITE_CONFIG.phone}.`,
  path: '/contact',
  keywords: [
    'contact refractory supplier',
    'refractory quote request',
    'Nairobi refractory depot address',
    'insulation material sales Kenya',
    'refractory technical support contact',
  ],
})

export default function ContactPage() {
  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Contact', href: '/contact' },
  ]

  return (
    <div className="min-h-screen bg-surface py-12">
      {/* Breadcrumb Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema(breadcrumbs)),
        }}
      />
      {/* ContactPage referencing the sitewide business node. The full
          LocalBusiness block used to be repeated here, duplicating the one the
          root layout already emits on every page. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            url: `${SITE_CONFIG.url}/contact`,
            name: 'Contact Zenco Systems Ltd',
            description: 'Request quotations, technical specifications and lead times for refractory and insulation supply.',
            mainEntity: { '@id': ORGANIZATION_ID },
          }),
        }}
      />
      <div className="container-xl px-4">
        {/* Rendered on the server. ContactPageContent calls useSearchParams,
            which forces its Suspense boundary to emit the fallback server-side —
            so anything left inside it is invisible to crawlers. The heading and
            contact details belong out here. */}
        <div className="mb-4 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-zinc-500">
          <Link href="/" className="hover:text-accent">Home</Link>
          <span>/</span>
          <span className="text-primary">Contact</span>
        </div>
        <div className="mb-10 text-center">
          <span className="section-tag">Get in Touch</span>
          <h1 className="text-3xl md:text-5xl font-bold text-primary mb-3">Contact Engineering Division</h1>
          <p className="mx-auto max-w-2xl text-gray-500">
            Speak to {SITE_CONFIG.name} about refractory and insulation supply across {SITE_CONFIG.serviceArea}.
            Send the material, operating temperature, quantity, and destination and the technical team will
            confirm specification, packaging, and lead time.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={whatsappHref(undefined, 'contact page inquiry')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full max-w-xs items-center justify-center gap-2 rounded-md bg-green-600 px-5 text-sm font-black text-white hover:bg-green-700 sm:w-auto"
            >
              <MessageCircle size={18} />
              WhatsApp Sales Directly
            </a>
            {SITE_CONFIG.phone && (
              <a
                href={`tel:${SITE_CONFIG.phone}`}
                className="inline-flex h-12 w-full max-w-xs items-center justify-center gap-2 rounded-md border border-primary/20 bg-white px-5 text-sm font-black text-primary hover:bg-primary hover:text-white sm:w-auto"
              >
                <Phone size={18} />
                {SITE_CONFIG.phone}
              </a>
            )}
          </div>
        </div>
        <Suspense fallback={<div className="text-center py-12 text-zinc-500 text-sm">Loading contact form...</div>}>
          <ContactPageContent />
        </Suspense>
      </div>
    </div>
  )
}
