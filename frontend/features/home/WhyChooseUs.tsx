'use client'

import { ShieldCheck, Truck, Settings, HeartHandshake, Award, Flame } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/constants'

const features = [
  // {
  //   icon: ShieldCheck,
  //   title: 'OEM & Quality Assured',
  //   desc: 'All equipment supplied is OEM-certified, KEBS-compliant, and meets international engineering standards.',
  // },
  {
    icon: Settings,
    title: 'Expert Technical Support',
    desc: 'Our team provides material selection, installation guidance, and post-sale technical assistance for every project.',
  },
  {
    icon: Truck,
    title: 'Reliable Regional Delivery',
    desc: `We deliver refractory and insulation materials safely across ${SITE_CONFIG.serviceArea} with tracked logistics.`,
  },
  {
    icon: Flame,
    title: 'High-Temperature Grade Materials',
    desc: 'From 1000°C fire clay bricks to 1430°C ceramic fibre, we stock materials rated for the most demanding thermal applications.',
  },
]

export default function WhyChooseUs() {
  return (
    <section className="section bg-[#292929] relative overflow-hidden text-white pattern-dots">
      {/* Glow elements */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-128 h-128 bg-accent/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="container-xl relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="section-tag text-accent">Value Proposition</span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
            Setting the Benchmark in Insulation &amp; Refractory Supply
          </h2>
          <p className="text-lg text-gray-300 leading-relaxed">
            {SITE_CONFIG.name} partners with industrial operators to deliver maximum thermal efficiency,
            durable refractory linings, and reliable material supply across {SITE_CONFIG.serviceArea}.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feat, i) => {
            const Icon = feat.icon
            return (
              <div
                key={i}
                className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 hover:border-accent/20 transition-all duration-300 group hover:-translate-y-1"
              >
                <div className="w-12 h-12 rounded-xl bg-accent/15 flex items-center justify-center text-accent mb-5 group-hover:scale-110 transition-transform">
                  <Icon size={22} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{feat.title}</h3>
                <p className="text-sm text-gray-300 leading-relaxed">{feat.desc}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
