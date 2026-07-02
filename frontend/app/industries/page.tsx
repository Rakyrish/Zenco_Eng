import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CheckCircle } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/constants'
import { INDUSTRY_PAGES } from '@/lib/navigation-content'
import { generatePageMetadata, breadcrumbSchema } from '@/lib/metadata'
import { getIndustries } from '@/lib/api'
import DynamicIcon from '@/components/shared/DynamicIcon'
import type { Industry } from '@/types'

export const metadata: Metadata = generatePageMetadata({
  title: `Target Industrial Sectors & Engineering Solutions`,
  description: `Find industrial machinery, motor control systems, backup generators, and automation solutions tailored for heavy manufacturing, water utilities, food processing, agriculture, and construction in ${SITE_CONFIG.serviceArea}.`,
  path: '/industries',
  keywords: [
    'industrial engineering solutions by industry',
    'manufacturing machinery Kenya',
    'water utility pump systems',
    'food-grade sanitary pumps',
    'agricultural solar pumps',
  ],
})

export default async function IndustriesPage() {
  let dbIndustries: Industry[] = []
  try {
    dbIndustries = await getIndustries()
  } catch (error) {
    console.error('Failed to fetch industries from database:', error)
  }

  // Map database industries, or fallback to static INDUSTRY_PAGES
  const industries = dbIndustries.length > 0
    ? dbIndustries.map(ind => ({
        slug: ind.slug,
        title: ind.name,
        tagline: ind.tagline,
        desc: ind.short_description || ind.description,
        solutions: ind.solutions || [],
        iconName: ind.icon || 'Factory',
      }))
    : INDUSTRY_PAGES.map(ind => {
        let iconName = 'Factory'
        if (ind.slug === 'water-utilities') iconName = 'Droplets'
        else if (ind.slug === 'food-processing') iconName = 'UtensilsCrossed'
        else if (ind.slug === 'agriculture') iconName = 'Sprout'
        else if (ind.slug === 'energy-power') iconName = 'Zap'
        else if (ind.slug === 'construction-infrastructure') iconName = 'Wrench'
        
        return {
          slug: ind.slug,
          title: ind.title,
          tagline: ind.tagline,
          desc: ind.description,
          solutions: ind.solutions || [],
          iconName,
        }
      })

  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'Industries', href: '/industries' },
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
      <div className="container-xl px-4">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="section-tag">Target Sectors</span>
          <h1 className="text-3xl md:text-5xl font-bold text-primary mb-3">Industries We Serve</h1>
          <p className="text-gray-500 leading-relaxed">
            {SITE_CONFIG.name} supplies robust machinery, motor controls, and engineering solutions customized to meet the strict quality and uptime benchmarks of diverse regional sectors.
          </p>
        </div>

        {/* Industries Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {industries.map((ind, idx) => {
            return (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-gray-100 p-8 shadow-card hover:shadow-card-hover hover:border-accent/15 transition-all duration-300 flex flex-col justify-between group"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-primary/5 flex items-center justify-center text-primary mb-6 group-hover:bg-accent/10 group-hover:text-accent transition-colors duration-300">
                    <DynamicIcon name={ind.iconName} size={22} />
                  </div>
                  <h2 className="text-xl font-bold text-primary mb-2 group-hover:text-accent transition-colors">
                    {ind.title}
                  </h2>
                  <p className="text-accent text-xs font-semibold uppercase tracking-wider mb-4">{ind.tagline}</p>
                  <p className="text-xs text-gray-500 leading-relaxed mb-6">{ind.desc}</p>
                  
                  {/* Solutions list */}
                  <div className="space-y-2 border-t border-gray-50 pt-4 mb-6">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Core Solutions supplied:</p>
                    <ul className="grid grid-cols-1 gap-1.5">
                      {ind.solutions.map((sol, sIdx) => (
                        <li key={sIdx} className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle size={12} className="text-accent flex-shrink-0" />
                          <span>{sol}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <Link
                  href={`/industries/${ind.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary group-hover:text-accent transition-colors"
                >
                  View Industry Solutions
                  <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

