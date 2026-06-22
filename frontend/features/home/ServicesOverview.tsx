'use client'

import Link from 'next/link'
import { ArrowRight, Settings, Wrench, HardHat, Cpu, ClipboardCheck, Package } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/constants'

const services = [
  {
    icon: Settings,
    title: 'Equipment Installation',
    desc: 'Professional on-site installation and commissioning of pumps, compressors, motors, and industrial systems.',
    href: '/services/equipment-installation',
  },
  {
    icon: Wrench,
    title: 'Maintenance & Repair',
    desc: `Scheduled preventive maintenance and emergency repair services to minimise downtime across ${SITE_CONFIG.serviceArea}.`,
    href: '/services/maintenance-repair',
  },
  {
    icon: HardHat,
    title: 'Engineering Consultation',
    desc: 'Feasibility studies, system design, and equipment selection for new construction and plant upgrades.',
    href: '/services/engineering-consultation',
  },
  {
    icon: Cpu,
    title: 'Industrial Automation',
    desc: 'PLC programming, SCADA systems, VFD configuration, and smart factory integration solutions.',
    href: '/services/industrial-automation',
  },
  {
    icon: ClipboardCheck,
    title: 'Equipment Inspection',
    desc: 'Condition assessments, NDT testing, and compliance inspections for regulatory and insurance requirements.',
    href: '/services/equipment-inspection',
  },
  {
    icon: Package,
    title: 'Spare Parts Supply',
    desc: 'OEM and aftermarket spare parts for all major brands, with express delivery across the region.',
    href: '/services/spare-parts-supply',
  },
]

export default function ServicesOverview() {
  return (
    <section className="section bg-white dark:bg-gray-950">
      <div className="container-xl">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="section-tag">Our Services</span>
          <h2 className="section-title">Engineering Services for Industrial Excellence</h2>
          <p className="section-subtitle mt-2 mx-auto">
            Beyond equipment supply, we provide end-to-end engineering support — from installation
            and automation to maintenance and spare parts — ensuring your operations never stop.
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
