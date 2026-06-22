import type { Metadata } from 'next'
import { Award, ShieldCheck, HeartHandshake, Eye, Target, Users, Map } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/constants'
import { generatePageMetadata, breadcrumbSchema } from '@/lib/metadata'

export const metadata: Metadata = generatePageMetadata({
  title: `About Us | ${SITE_CONFIG.fullName}`,
  description: `Learn about ${SITE_CONFIG.fullName}, a leading industrial engineering equipment and automation supplier in Kenya and East Africa. Our mission, values, and quality assurance.`,
  path: '/about',
  keywords: ['about zenco systems', 'engineering supplier Kenya', 'industrial equipment East Africa', 'machinery maintenance', 'SCADA automation'],
})

export default function AboutPage() {
  const breadcrumbs = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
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
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="section-tag">About {SITE_CONFIG.name}</span>
          <h1 className="text-3xl md:text-5xl font-bold text-primary mb-3">{SITE_CONFIG.division} {SITE_CONFIG.serviceArea}</h1>
          <p className="text-gray-500 leading-relaxed">
            {SITE_CONFIG.name} is a premium industrial partner, distributing high-grade engineering equipment, spare parts, and automated control systems for manufacturing, processing, and municipal utility plants.
          </p>
        </div>

        {/* Vision & Mission Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-card flex gap-5">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent flex-shrink-0">
              <Target size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-primary mb-2">Our Mission</h2>
              <p className="text-sm text-gray-500 leading-relaxed">
                To source, supply, and support premium industrial machinery and automation systems across {SITE_CONFIG.serviceArea}, maximizing client uptime and operational efficiency through rigorous OEM quality compliance and professional service delivery.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-card flex gap-5">
            <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent flex-shrink-0">
              <Eye size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-primary mb-2">Our Vision</h2>
              <p className="text-sm text-gray-500 leading-relaxed">
                To be the primary reference point for state-of-the-art machinery, smart automation integrations, and professional field engineering support across the {SITE_CONFIG.serviceArea} region.
              </p>
            </div>
          </div>
        </div>

        {/* Experience details & Quality Controls */}
        <div className="max-w-3xl mx-auto text-center mb-16 space-y-6">
          <h2 className="text-2xl md:text-3xl font-bold text-primary">Uncompromising Quality Controls</h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            At {SITE_CONFIG.name}, quality control is paramount. We form direct partnerships with certified global manufacturers and original equipment manufacturers (OEMs) to supply genuine parts with full warranties.
          </p>
          <p className="text-sm text-gray-500 leading-relaxed">
            Every system, control panel, and pump package assembled at our {SITE_CONFIG.address.city} facility undergoes comprehensive load testing, electrical isolation checks, and pressure tests by our certified engineers prior to site delivery.
          </p>

          <div className="flex flex-wrap justify-center gap-6 pt-4">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-accent" />
              <span className="text-sm font-semibold text-primary">Certified Field Engineers</span>
            </div>
            <div className="flex items-center gap-2">
              <Map size={18} className="text-accent" />
              <span className="text-sm font-semibold text-primary">{SITE_CONFIG.serviceArea} Support</span>
            </div>
          </div>
        </div>

        {/* Core Values */}
        <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-card">
          <h2 className="text-2xl font-bold text-primary text-center mb-8">Our Core Operating Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center mx-auto">
                <ShieldCheck size={22} />
              </div>
              <h3 className="font-bold text-primary text-lg">Safety First</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Adhering strictly to international machinery safety standards, electrical wiring codes, and robust pressure vessel guidelines for all mechanical and automation integrations.
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center mx-auto">
                <HeartHandshake size={22} />
              </div>
              <h3 className="font-bold text-primary text-lg">Client Partnership</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Providing comprehensive SLA-based maintenance, priority spares supply, and 24/7 technical help desks to minimize unplanned facility downtime.
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-accent/10 text-accent flex items-center justify-center mx-auto">
                <Award size={22} />
              </div>
              <h3 className="font-bold text-primary text-lg">Engineering Excellence</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Employing qualified, licensed engineering talent and utilizing high-precision tools for alignment, vibration analysis, and telemetry setups.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
