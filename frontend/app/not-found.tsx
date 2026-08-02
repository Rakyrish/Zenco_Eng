import type { Metadata } from 'next'
import Link from 'next/link'
import { AlertCircle, ArrowRight, RotateCcw } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/constants'

// Deliberately a server component. It was previously 'use client', which meant
// it could not export metadata and therefore inherited the root layout's title
// and description — so every not-found URL presented itself as the homepage.
// Combined with dead inbound links that is the textbook soft-404 signal.
export const metadata: Metadata = {
  title: 'Page Not Found (404)',
  description:
    'This page does not exist or has been moved. Browse refractory and insulation products, industries served, or contact the technical team.',
  robots: { index: false, follow: true },
}

const DESTINATIONS = [
  { href: '/products', label: 'Product Catalogue', hint: 'Refractory bricks, castables, ceramic fibre, insulation' },
  { href: '/industries', label: 'Industries Served', hint: 'Cement, steel, power, sugar, glass, mining and more' },
  { href: '/services', label: 'Services', hint: 'Installation, shutdown repairs, thermal audits' },
  { href: '/blog', label: 'Technical Guides', hint: 'Material selection, heat loss, maintenance' },
]

export default function NotFound() {
  return (
    <div className="min-h-[80vh] bg-surface px-4 py-16">
      <div className="container-xl mx-auto max-w-3xl text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 text-accent">
          <AlertCircle size={32} />
        </div>
        <p className="text-xs font-black uppercase tracking-[0.28em] text-accent">Error 404</p>
        <h1 className="mt-3 text-4xl font-extrabold text-primary">Page Not Found</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500">
          The page you are trying to access does not exist, has been moved, or the address was entered
          incorrectly. The links below cover most of what {SITE_CONFIG.name} publishes.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="btn-primary flex items-center justify-center gap-2">
            <RotateCcw size={16} />
            Back to Home Page
          </Link>
          <Link href="/contact" className="btn-secondary">
            Contact Technical Team
          </Link>
        </div>

        {/* Real onward paths rather than a dead end — helps the visitor, and
            gives a crawler that lands here something legitimate to follow. */}
        <div className="mt-12 grid gap-3 text-left sm:grid-cols-2">
          {DESTINATIONS.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-lg border border-zinc-200 bg-white p-5 transition-colors hover:border-accent"
            >
              <span className="flex items-center justify-between text-sm font-black text-primary group-hover:text-accent">
                {item.label}
                <ArrowRight size={15} />
              </span>
              <span className="mt-1.5 block text-xs leading-5 text-zinc-500">{item.hint}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
