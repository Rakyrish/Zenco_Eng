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
  { name: 'Thermal Insulation', slug: 'thermal-insulation', icon: 'Flame' },
  { name: 'Refractory Bricks', slug: 'refractory-bricks', icon: 'Grid' },
  { name: 'Castables & Mortars', slug: 'castables-mortars', icon: 'Hammer' },
  { name: 'Ceramic Fibre Products', slug: 'ceramic-fibre-products', icon: 'Flame' },
  { name: 'Calcium Silicate Products', slug: 'calcium-silicate-products', icon: 'Layers' },
  { name: 'Mineral Wool Products', slug: 'mineral-wool-products', icon: 'Activity' },
  { name: 'High Temperature Textiles', slug: 'high-temperature-textiles', icon: 'Shirt' },
  { name: 'Gaskets & Packings', slug: 'gaskets-packings', icon: 'Disc' },
  { name: 'Refractory Accessories', slug: 'refractory-accessories', icon: 'Activity' },
  { name: 'Expansion Joints', slug: 'expansion-joints', icon: 'FoldHorizontal' },
  { name: 'Accessories', slug: 'accessories', icon: 'Package' },
] as const

export const INDUSTRIES = [
  { name: 'Steel & Metal Manufacturing', slug: 'steel-metal-manufacturing', icon: 'Factory' },
  { name: 'Cement & Lime Processing', slug: 'cement-lime-processing', icon: 'Construction' },
  { name: 'Glass Manufacturing', slug: 'glass-manufacturing', icon: 'Flame' },
  { name: 'Power Generation & Energy', slug: 'power-generation-energy', icon: 'Power' },
  { name: 'Chemicals & Petrochemicals', slug: 'chemicals-petrochemicals', icon: 'Droplets' },
  { name: 'Pulp & Paper Mills', slug: 'pulp-paper-mills', icon: 'FileText' },
  { name: 'Food & Beverage Processing', slug: 'food-beverage-processing', icon: 'UtensilsCrossed' },
  { name: 'Waste Incineration & Cremation', slug: 'waste-incineration-cremation', icon: 'Flame' },
  { name: 'Boiler & Furnace Contractors', slug: 'boiler-furnace-contractors', icon: 'Wrench' },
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
      { label: 'Equipment Inspection', href: '/services/equipment-inspection' },
      { label: 'Spare Parts Supply', href: '/services/spare-parts-supply' },
    ],
  },
  {
    label: 'Industries Served',
    href: '/industries',
    hasIndustriesMega: true,
  },
  { label: 'About', href: '/about' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
] as const
