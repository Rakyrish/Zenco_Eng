import type { Metadata } from 'next'
import { SITE_CONFIG } from '@/lib/constants'
import { generatePageMetadata } from '@/lib/metadata'

export const metadata: Metadata = generatePageMetadata({
  title: `Industrial Machinery & Engineering Equipment Catalog`,
  description: `Browse ${SITE_CONFIG.fullName}'s complete catalog of industrial pumps, valves, electric motors, generators, automation panels, and spare parts. Available for supply across ${SITE_CONFIG.serviceArea}. Request quotes instantly.`,
  path: '/products',
  keywords: [
    'industrial machinery catalog',
    'buy pumps and valves Kenya',
    'engineering equipment supplier East Africa',
    'electric motor distributor',
    'backup diesel generators',
    'industrial automation panels',
    'water pump supplier',
    'borehole pump controller',
    `machinery supplier ${SITE_CONFIG.address.city}`,
  ],
})

export { default } from './ProductsPageContent'
