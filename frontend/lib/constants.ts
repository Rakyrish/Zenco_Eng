import { appConfig } from '@/lib/config'

// ─── Zenco Systems Constants ──────────────────────────────────────────────

export const SITE_CONFIG = {
  name: appConfig.companyName,
  division: appConfig.companyDivision,
  fullName: appConfig.companyFullName || [appConfig.companyName, appConfig.companyDivision].filter(Boolean).join(' - '),
  tagline: appConfig.companyTagline,
  description: appConfig.companyDescription,
  url: appConfig.siteUrl,
  apiUrl: appConfig.apiUrl,
  email: appConfig.companyEmail,
  phone: appConfig.phoneNumber,
  whatsapp: appConfig.whatsappNumber,
  address: {
    street: appConfig.streetAddress,
    city: appConfig.city,
    country: appConfig.country,
    postalCode: appConfig.postalCode,
  },
  social: {
    linkedin: appConfig.linkedinUrl,
    instagram: appConfig.instagramUrl,
    facebook: appConfig.facebookUrl,
    tiktok: appConfig.tiktokUrl,
    twitter: appConfig.twitterUrl,

  },
  openingHours: appConfig.openingHours,
  serviceArea: appConfig.serviceArea,
  locale: appConfig.locale,
  timeZone: appConfig.timeZone,
  currency: appConfig.currency,
  acceptedCurrencies: appConfig.acceptedCurrencies,
  coordinates: {
    latitude: appConfig.latitude,
    longitude: appConfig.longitude,
  },
  twitterHandle: appConfig.twitterHandle,
  defaultKeywords: appConfig.defaultKeywords
    .split(',')
    .map(keyword => keyword.trim())
    .filter(Boolean),
  mapEmbed: appConfig.googleMapsEmbedKey && appConfig.googleMapsPlaceQuery
    ? `https://www.google.com/maps/embed/v1/place?key=${appConfig.googleMapsEmbedKey}&q=${encodeURIComponent(appConfig.googleMapsPlaceQuery)}`
    : '',
} as const

export const BRAND = {
  primary: '#0B2240',
  accent: '#E5C118',
  dark: '#051020',
} as const

export const PRODUCT_CATEGORIES = [
  { name: 'Pumps', slug: 'pumps', icon: 'Droplets' },
  { name: 'Valves', slug: 'valves', icon: 'Sliders' },
  { name: 'Motors & Drives', slug: 'motors-drives', icon: 'Zap' },
  { name: 'Compressors', slug: 'compressors', icon: 'Wind' },
  { name: 'Generators', slug: 'generators', icon: 'Power' },
  { name: 'Safety Equipment', slug: 'safety-equipment', icon: 'Shield' },
  { name: 'Automation Systems', slug: 'automation-systems', icon: 'Cpu' },
  { name: 'HVAC', slug: 'hvac', icon: 'Thermometer' },
  { name: 'Power Tools', slug: 'power-tools', icon: 'Hammer' },
  { name: 'Construction', slug: 'construction', icon: 'HardHat' },
  { name: 'Spares', slug: 'spares', icon: 'Package' },
  { name: 'Bearings', slug: 'bearings', icon: 'Disc' },
  { name: 'Instrumentation', slug: 'instrumentation', icon: 'Gauge' },
  { name: 'Welding', slug: 'welding', icon: 'Flame' },
  { name: 'Material Handling', slug: 'material-handling', icon: 'Truck' },
  { name: 'Electrical', slug: 'electrical', icon: 'Cable' },
] as const

export const INDUSTRIES = [
  { name: 'Manufacturing', slug: 'manufacturing', icon: 'Factory' },
  { name: 'Construction', slug: 'construction', icon: 'HardHat' },
  { name: 'Water Treatment', slug: 'water-treatment', icon: 'Droplets' },
  { name: 'Energy & Power', slug: 'energy-power', icon: 'Power' },
  { name: 'Food Processing', slug: 'food-processing', icon: 'UtensilsCrossed' },
  { name: 'Mining', slug: 'mining', icon: 'Pickaxe' },
  { name: 'Agriculture', slug: 'agriculture', icon: 'Sprout' },
  { name: 'Oil & Gas', slug: 'oil-gas', icon: 'Flame' },
  { name: 'Healthcare', slug: 'healthcare', icon: 'Activity' },
  { name: 'Telecommunications', slug: 'telecom', icon: 'Radio' },
] as const

export const COMPANY_STATS = [
  { value: '5,000+', label: 'Products & Spares', icon: 'Package' },
  { value: '150+', label: 'Corporate Clients', icon: 'Users' },
  // { value: '24/7', label: 'Support & Maintenance', icon: 'Clock' },
  { value: '100%', label: 'Quality Assured', icon: 'CheckCircle' },
] as const


export const INQUIRY_TYPES = [
  { value: 'general', label: 'General Inquiry' },
  { value: 'product', label: 'Product Inquiry' },
  { value: 'quote', label: 'Request a Quote' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'technical', label: 'Technical Support' },
] as const

export const AVAILABILITY_LABELS: Record<string, { label: string; color: string }> = {
  in_stock: { label: 'In Stock', color: 'text-green-600 ring-1 ring-green-200' },
  limited: { label: 'Limited Stock', color: 'text-amber-600 bg-amber-50' },
  out_of_stock: { label: 'Out of Stock', color: 'text-red-600 ring-1 ring-red-200' },
  on_order: { label: 'Available on Order', color: 'text-blue-600 bg-blue-50' },
}

export const NAV_LINKS = [
  { label: 'Home', href: '/' },
  {
    label: 'Products',
    href: '/products',
    hasMega: true,
  },
  {
    label: 'Services',
    href: '/services',
    children: [
      { label: 'Equipment Installation', href: '/services/equipment-installation' },
      { label: 'Maintenance & Repair', href: '/services/maintenance-repair' },
      { label: 'Engineering Consultation', href: '/services/engineering-consultation' },
      { label: 'Industrial Automation', href: '/services/industrial-automation' },
      { label: 'Equipment Inspection', href: '/services/equipment-inspection' },
      { label: 'Spare Parts Supply', href: '/services/spare-parts-supply' },
    ],
  },
  { label: 'About', href: '/about' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
] as const
