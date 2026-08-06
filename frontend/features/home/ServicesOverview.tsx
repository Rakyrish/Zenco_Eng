'use client'

import Link from 'next/link'
import { ArrowRight, Settings, Wrench, HardHat, Flame, ClipboardCheck, Package } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/constants'

const services = [
  {
    icon: Settings,
    title: 'Refractory & Insulation Installation',
    desc: 'Technical support for on-site installation of refractory bricks, castables, ceramic fibre, and insulation systems.',
    href: '/services/refractory-installation',
  },
  {
    icon: Wrench,
    title: 'Furnace & Kiln Shutdown Repairs',
    desc: `Planned shutdown repairs and emergency hot repair material supply to minimise downtime across ${SITE_CONFIG.serviceArea}.`,
    href: '/services/maintenance-repair',
  },
  {
    icon: HardHat,
    title: 'Technical Consultation',
    desc: 'Lining system design, material specification, and thermal calculations for new builds and relines.',
    href: '/services/engineering-consultation',
  },
  {
    icon: Flame,
    title: 'Thermal Efficiency Audits',
    desc: 'Surface temperature surveys and heat-loss assessments with insulation upgrade recommendations.',
    href: '/services/thermal-audits',
  },
  {
    icon: ClipboardCheck,
    title: 'Refractory Condition Inspection',
    desc: 'Wear assessments and material take-offs to plan relines ahead of scheduled shutdowns.',
    href: '/services/equipment-inspection',
  },
  {
    icon: Package,
    title: 'Materials Supply',
    desc: 'Refractory and insulation materials for all major kiln, furnace, and boiler brands, with express delivery.',
    href: '/services/spare-parts-supply',
  },
]

export default function ServicesOverview() {
  return (
    <section className="section bg-white dark:bg-gray-950">
      <div className="container-xl">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="section-tag">Our Services</span>
          <h2 className="section-title">Services for Refractory & Insulation Excellence</h2>
          <p className="section-subtitle mt-2 mx-auto">
            Beyond materials supply, we provide end-to-end technical support — from installation
            and consultation to shutdown repairs and audits — keeping your plant running efficiently.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((serv, i) => {
            const Icon = serv.icon
            return (
              <div
                key={i}
                className="card border border-gray-100 dark:border-gray-800 p-7 flex flex-col gap-5 hover:shadow-card-hover hover:border-accent/20 transition-all duration-300 group relative overflow-hidden"
              >
                {/* Gold left accent on hover */}
                <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-accent scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-top" />

                <div className="w-12 h-12 rounded-2xl bg-primary/5 dark:bg-primary/20 flex items-center justify-center text-primary dark:text-accent flex-shrink-0 group-hover:bg-accent/10 group-hover:text-accent transition-colors duration-300">
                  <Icon size={24} />
                </div>

                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-primary dark:text-white group-hover:text-accent transition-colors mb-2">
                      {serv.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                      {serv.desc}
                    </p>
                  </div>
                  <Link
                    href={serv.href}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary dark:text-accent group-hover:text-accent transition-colors"
                  >
                    Learn More
                    <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
