import Image from 'next/image'
import { Quote, Star } from 'lucide-react'
import { getTestimonials } from '@/lib/api'
import { SITE_CONFIG } from '@/lib/constants'
import type { Testimonial } from '@/types'

/**
 * Client testimonials.
 *
 * Renders nothing until real testimonials are activated in Admin →
 * Credentials. The public endpoint requires both is_active and is_featured,
 * so the inactive placeholders can never appear here.
 *
 * Review / AggregateRating schema is emitted only when genuine testimonials
 * exist. It is never synthesised — fabricated review markup is a manual-action
 * risk under Google's spam policies, and the whole point of these signals is
 * that they are verifiable.
 */
export default async function TestimonialsSection({
  heading = 'What Our Clients Say',
  limit = 6,
}: {
  heading?: string
  limit?: number
}) {
  const all = await getTestimonials().catch(() => [] as Testimonial[])
  const testimonials = all.slice(0, limit)
  if (!testimonials.length) return null

  const rated = testimonials.filter(item => item.rating > 0)
  const average = rated.length
    ? rated.reduce((sum, item) => sum + item.rating, 0) / rated.length
    : 0

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.fullName,
    url: SITE_CONFIG.url,
    ...(rated.length
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: Number(average.toFixed(1)),
            reviewCount: rated.length,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    review: testimonials.map(item => ({
      '@type': 'Review',
      reviewBody: item.text,
      author: { '@type': 'Person', name: item.author_name },
      ...(item.rating
        ? { reviewRating: { '@type': 'Rating', ratingValue: item.rating, bestRating: 5, worstRating: 1 } }
        : {}),
    })),
  }

  return (
    <section className="border-t border-zinc-200 bg-zinc-50 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="container-xl px-4">
        <p className="text-xs font-black uppercase tracking-[0.28em] text-accent">Client feedback</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-black leading-tight text-primary">{heading}</h2>
          {rated.length > 1 && (
            <p className="text-sm font-bold text-zinc-600">
              <span className="text-primary">{average.toFixed(1)}</span> average from {rated.length} clients
            </p>
          )}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map(item => (
            <figure key={item.id} className="flex flex-col rounded-lg border border-zinc-200 bg-white p-6 shadow-sm">
              <Quote size={20} className="shrink-0 text-accent" aria-hidden="true" />
              {item.rating > 0 && (
                <div className="mt-3 flex items-center gap-0.5" aria-label={`${item.rating} out of 5`}>
                  {Array.from({ length: item.rating }).map((_, index) => (
                    <Star key={index} size={13} className="text-amber-500" fill="currentColor" aria-hidden="true" />
                  ))}
                </div>
              )}
              <blockquote className="mt-3 flex-1 text-sm leading-7 text-zinc-600">{item.text}</blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-zinc-100 pt-4">
                {item.company_logo && (
                  <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded border border-zinc-200 bg-white">
                    <Image src={item.company_logo} alt={`${item.company} logo`} fill sizes="36px" className="object-contain p-1" />
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block text-sm font-black leading-snug text-primary">{item.author_name}</span>
                  <span className="block text-xs leading-5 text-zinc-500">
                    {[item.author_role, item.company].filter(Boolean).join(', ')}
                  </span>
                  {item.industry && (
                    <span className="mt-1 inline-block rounded bg-zinc-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-zinc-500">
                      {item.industry}
                    </span>
                  )}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
