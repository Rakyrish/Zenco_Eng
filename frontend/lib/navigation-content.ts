export type ServicePage = {
  slug: string
  title: string
  tagline: string
  description: string
  features: string[]
  relatedProductSearch: string
}

export type IndustryPage = {
  slug: string
  title: string
  tagline: string
  description: string
  solutions: string[]
  relatedProductSearch: string
}

export const SERVICE_PAGES: ServicePage[] = [
  {
    slug: 'equipment-installation',
    title: 'Equipment Installation & Commissioning',
    tagline: 'Professional on-site setup and testing of industrial equipment.',
    description: 'Our qualified engineers perform precise, compliant installation and testing of pumps, compressors, generators, motors, and instrumentation to ensure safety and maximum uptime.',
    features: ['Precise on-site mechanical installation', 'Electrical connection and routing', 'Pre-commissioning tests and checks', 'Operator training and handovers'],
    relatedProductSearch: 'pumps',
  },
  {
    slug: 'maintenance-repair',
    title: 'Preventive Maintenance & Repair',
    tagline: 'Minimise downtime with scheduled maintenance and prompt repairs.',
    description: 'Comprehensive service contracts, vibration analysis, alignment checks, and emergency onsite repairs for heavy industrial machinery and systems.',
    features: ['Custom maintenance agreements (SLA)', 'Vibration and thermal analysis', 'Laser shaft alignment', 'Rapid response repair team'],
    relatedProductSearch: 'valves',
  },
  {
    slug: 'engineering-consultation',
    title: 'Engineering Design & Consultation',
    tagline: 'Feasibility studies, system design, and product integration support.',
    description: 'Expert engineering support from initial plant scoping, P&ID diagram checks, pipeline flow calculations, to customized machinery configurations.',
    features: ['Process and instrumentation review', 'Pipeline flow sizing calculations', 'Custom skid design/integration', 'Efficiency audit and suggestions'],
    relatedProductSearch: 'spares',
  },
  {
    slug: 'industrial-automation',
    title: 'Industrial Automation & SCADA',
    tagline: 'Smart control systems for modern industrial operations.',
    description: 'Design, configuration, and commissioning of PLCs, HMIs, VFD motor control panels, SCADA software, and telemetry integrations.',
    features: ['PLC/HMI system design and programming', 'VFD panel assembly and configuration', 'SCADA dashboard setup', 'Remote monitoring/telemetry installation'],
    relatedProductSearch: 'automation',
  },
  {
    slug: 'equipment-inspection',
    title: 'Safety & Compliance Inspection',
    tagline: 'Independent condition assessment and compliance certifications.',
    description: 'Nondestructive testing (NDT), pressure testing, and safety inspections to verify equipment integrity and satisfy regulatory standards.',
    features: ['Nondestructive thickness testing', 'Hydrostatic pressure tests', 'Safety relief valve verification', 'Compliance certificate preparation'],
    relatedProductSearch: 'safety',
  },
  {
    slug: 'spare-parts-supply',
    title: 'OEM Spare Parts & Logistics',
    tagline: 'Fast sourcing and delivery of genuine industrial components.',
    description: 'Sourcing and supply of certified spare parts, seals, bearings, filters, gaskets, and consumables for all major machinery brands.',
    features: ['Original OEM component sourcing', 'Urgent express parts delivery', 'Spares inventory audits', 'Cross-referencing old part numbers'],
    relatedProductSearch: 'spares',
  },
]

export const INDUSTRY_PAGES: IndustryPage[] = [
  {
    slug: 'manufacturing',
    title: 'Manufacturing & Heavy Industry',
    tagline: 'Motors, power systems, and automation for continuous production.',
    description: 'We supply robust pumps, compressors, motors, and automated controls to keep factory floors running efficiently under extreme conditions.',
    solutions: ['VFD motor control panels', 'Air compressor packages', 'Process pumps', 'Predictive vibration analysis'],
    relatedProductSearch: 'manufacturing',
  },
  {
    slug: 'water-utilities',
    title: 'Water Utilities & Infrastructure',
    tagline: 'Heavy-duty water pumps, valves, and flow measurement tools.',
    description: 'Specialised high-flow centrifugal pumps, dosing systems, valves, and SCADA telemetry systems for water service companies.',
    solutions: ['High-flow borehole pumps', 'Water flow meters', 'Butterfly and gate valves', 'Telemetry RTU controls'],
    relatedProductSearch: 'water treatment',
  },
  {
    slug: 'food-processing',
    title: 'Food & Beverage Processing',
    tagline: 'Hygienic stainless-steel pumps, valves, and washdown systems.',
    description: 'Equipment specifically designed for food-grade contact, sanitary standards, CIP compliance, and gentle fluid transfer.',
    solutions: ['Stainless-steel lobe pumps', 'Sanitary diaphragm valves', 'Washdown motors', 'CIP automated dosing panels'],
    relatedProductSearch: 'food processing',
  },
  {
    slug: 'agriculture',
    title: 'Agriculture & Irrigation',
    tagline: 'Solar-powered pumps, drip control systems, and generator sets.',
    description: 'Durable irrigation pumps, backup generators, control panels, and flow control systems for large-scale agricultural developers.',
    solutions: ['Solar water pump systems', 'Borehole pump control boxes', 'Backup diesel generators', 'Drip zone control valves'],
    relatedProductSearch: 'agriculture',
  },
  {
    slug: 'energy-power',
    title: 'Energy & Power Generation',
    tagline: 'Power distribution, high-voltage equipment, and backup power.',
    description: 'Industrial diesel generators, electrical panels, ATS switches, and auxiliary systems for critical continuous power setups.',
    solutions: ['Automatic Transfer Switches (ATS)', 'Diesel genset packages', 'LV/MV electrical panels', 'Power factor correction (PFC)'],
    relatedProductSearch: 'power',
  },
  {
    slug: 'construction-infrastructure',
    title: 'Construction & Mining',
    tagline: 'Dewatering pumps, generators, and heavy-duty toolsets.',
    description: 'Rugged pumps for site dewatering, mobile generators, concrete vibro-motors, and heavy tools for mining and building projects.',
    solutions: ['Submersible dewatering pumps', 'Portable site generators', 'Pneumatic tool systems', 'Safety control enclosures'],
    relatedProductSearch: 'construction',
  },
]

export function serviceBySlug(slug: string) {
  return SERVICE_PAGES.find(service => service.slug === slug)
}

export function industryBySlug(slug: string) {
  return INDUSTRY_PAGES.find(industry => industry.slug === slug)
}
