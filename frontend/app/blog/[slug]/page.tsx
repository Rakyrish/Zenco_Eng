import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Calendar, User, Clock, CheckCircle, ChevronDown } from 'lucide-react'
import { getBlogPostBySlug, getAllBlogPosts } from '@/lib/api'
import { generatePageMetadata } from '@/lib/metadata'
import { formatDate } from '@/lib/utils'
import { SITE_CONFIG } from '@/lib/constants'

type BlogPageProps = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug } = await params
  try {
    const post = await getBlogPostBySlug(slug)
    return generatePageMetadata({
      title: post.seo_title || `${post.title} | Zenco Systems Blog`,
      description: post.seo_description || post.excerpt,
      path: `/blog/${post.slug}`,
      image: post.og_image || post.featured_image || undefined,
      type: 'article',
      publishedTime: post.published_at,
      modifiedTime: post.updated_at,
      keywords: [post.title, post.category?.name || 'Engineering', ...(post.tags || []), 'industrial engineering Kenya'],
    })
  } catch {
    return generatePageMetadata({ title: 'Blog Article', description: SITE_CONFIG.description, path: '/blog' })
  }
}

export async function generateStaticParams() {
  try {
    const posts = await getAllBlogPosts()
    return posts.map(post => ({ slug: post.slug }))
  } catch {
    return []
  }
}

export default async function BlogDetailPage({ params }: BlogPageProps) {
  const { slug } = await params

  try {
    const post = await getBlogPostBySlug(slug)

    const breadcrumbs = [
      { name: 'Home', item: SITE_CONFIG.url },
      { name: 'Blog', item: `${SITE_CONFIG.url}/blog` },
      { name: post.title, item: `${SITE_CONFIG.url}/blog/${post.slug}` },
    ]

    // Build combined schema array from backend-generated schema_markup
    const allSchemas = post.schema_markup && post.schema_markup.length > 0
      ? post.schema_markup
      : [
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: post.title,
            description: post.excerpt,
            datePublished: post.published_at,
            dateModified: post.updated_at,
            author: { '@type': 'Person', name: post.author_name },
            publisher: { '@type': 'Organization', name: 'Zenco Systems Ltd' },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: breadcrumbs.map((b, i) => ({
              '@type': 'ListItem', position: i + 1, name: b.name, item: b.item,
            })),
          },
        ]

    return (
      <div className="min-h-screen bg-surface py-12">

        {/* Server-side injected Schema.org JSON-LD (All schemas in one pass) */}
        {allSchemas.map((schema: any, i: number) => (
          <script
            key={i}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
          />
        ))}

        <div className="container-xl px-4">
          <Link href="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-accent mb-8 transition-colors group">
            <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" />
            Back to Blog List
          </Link>

          <article className="max-w-4xl mx-auto bg-white rounded-3xl border border-gray-100 p-6 md:p-12 shadow-card">
            {/* Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-6 mb-8 text-xs md:text-sm text-gray-500">
              <div className="flex items-center gap-4">
                <span className="text-[10px] md:text-xs font-bold text-accent bg-accent/5 px-2.5 py-1 rounded-md uppercase tracking-wider">
                  {post.category?.name || 'Engineering'}
                </span>
                <div className="flex items-center gap-1.5 font-medium">
                  <User size={14} className="text-accent" />
                  <span>{post.author_name || 'Zenco Engineering Team'}</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <Calendar size={14} />
                  <span>{formatDate(post.published_at)}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={14} />
                  <span>{post.reading_time} min read</span>
                </div>
              </div>
            </div>

            {/* Featured Image */}
            {post.featured_image && (
              <div className="mb-8 -mx-6 md:-mx-12 rounded-2xl overflow-hidden">
                <img
                  src={post.featured_image}
                  alt={post.title}
                  className="w-full h-64 md:h-96 object-cover"
                />
              </div>
            )}

            {/* Heading */}
            <h1 className="text-3xl md:text-5xl font-bold text-primary mb-6 leading-tight">
              {post.title}
            </h1>

            <p className="text-lg text-gray-600 leading-relaxed font-medium italic border-l-4 border-accent pl-4 mb-8">
              {post.excerpt}
            </p>

            {/* Content Block */}
            <div
              className="prose prose-primary max-w-none prose-sm md:prose-base text-gray-600 leading-relaxed
                         prose-headings:text-primary prose-headings:font-bold prose-headings:mt-8 prose-headings:mb-3
                         prose-h2:text-2xl prose-h3:text-xl
                         prose-ul:list-disc prose-ul:pl-6 prose-ol:list-decimal prose-ol:pl-6
                         prose-li:mb-1
                         prose-a:text-accent prose-a:font-semibold prose-a:underline hover:prose-a:text-accent/80
                         prose-strong:text-primary prose-strong:font-bold
                         prose-table:border-collapse prose-td:border prose-td:border-gray-200 prose-td:px-3 prose-td:py-2 prose-th:border prose-th:border-gray-200 prose-th:px-3 prose-th:py-2 prose-th:bg-gray-50 prose-th:font-bold"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-8 mt-12">
                {post.tags.map(tag => (
                  <span key={tag} className="text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-full">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </article>

          {/* FAQ Section */}
          {post.faq_data && post.faq_data.length > 0 && (
            <section className="max-w-4xl mx-auto mt-10">
              <h2 className="text-2xl font-bold text-primary mb-6 flex items-center gap-2">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {post.faq_data.map((faq, i) => (
                  <details key={i} className="group bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <summary className="flex items-center justify-between gap-4 p-5 cursor-pointer list-none font-semibold text-primary hover:text-accent transition-colors">
                      <span>{faq.question}</span>
                      <ChevronDown size={18} className="text-gray-400 transition-transform duration-200 group-open:rotate-180 flex-shrink-0" />
                    </summary>
                    <div className="px-5 pb-5 text-gray-600 text-sm leading-relaxed border-t border-gray-50 pt-4">
                      {faq.answer}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Related Products */}
          {post.related_products && post.related_products.length > 0 && (
            <section className="max-w-4xl mx-auto mt-10">
              <h2 className="text-xl font-bold text-primary mb-4">Related Products</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {post.related_products.map(product => (
                  <Link key={product.id} href={`/products/${product.slug}`}
                    className="group bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-accent/30 transition-all">
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="w-full h-24 object-contain mb-3 rounded-xl" />
                    ) : (
                      <div className="w-full h-24 bg-gray-50 rounded-xl mb-3 flex items-center justify-center text-xs text-gray-300">No image</div>
                    )}
                    <p className="text-xs font-bold text-gray-900 group-hover:text-accent transition-colors leading-tight">{product.name}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Related Services */}
          {post.related_services && post.related_services.length > 0 && (
            <section className="max-w-4xl mx-auto mt-8">
              <h2 className="text-xl font-bold text-primary mb-4">Related Services</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {post.related_services.map(service => (
                  <Link key={service.id} href={`/services/${service.slug}`}
                    className="group bg-gradient-to-br from-[#0C094D]/5 to-[#0C094D]/10 rounded-2xl border border-[#0C094D]/10 p-5 shadow-sm hover:shadow-md hover:border-accent/30 transition-all">
                    <p className="text-sm font-bold text-primary group-hover:text-accent transition-colors">{service.name}</p>
                    <p className="text-xs text-gray-500 mt-1">Learn more →</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* CTA Strip */}
          <div className="max-w-4xl mx-auto bg-gradient-hero rounded-3xl p-8 text-white mt-12 flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl border border-white/10">
            <div className="space-y-1 text-center md:text-left">
              <h4 className="font-bold text-lg">Need Industrial Engineering Support?</h4>
              <p className="text-xs text-white/70">Schedule a technical assessment at your facility with our engineering team.</p>
            </div>
            <Link href="/contact?type=technical" className="btn-primary flex items-center gap-2 whitespace-nowrap shadow-glow-accent">
              Contact Technical Team <CheckCircle size={16} />
            </Link>
          </div>
        </div>
      </div>
    )
  } catch {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center flex-col px-4 text-center">
        <h1 className="text-2xl font-bold text-primary mb-2">Article Not Found</h1>
        <p className="text-gray-500 mb-6">The blog post you are looking for has been archived or does not exist.</p>
        <Link href="/blog" className="btn-primary">Back to Blog</Link>
      </div>
    )
  }
}
