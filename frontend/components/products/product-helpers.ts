import type { ProductListItem } from '@/types'
import { SITE_CONFIG } from '@/lib/constants'

export function isOutOfStock(product: Pick<ProductListItem, 'availability' | 'stock_quantity'>) {
  return product.availability === 'out_of_stock' || product.stock_quantity === 0
}

export function productTags(product: ProductListItem, limit = 4) {
  return [
    product.category_name,
    product.is_featured ? 'Featured' : '',
    ...product.regions_available,
  ].filter(Boolean).slice(0, limit)
}

export function cloudinaryImage(url?: string | null, width = 900, height = 680) {
  if (!url) return ''
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url
  return url.replace('/upload/', `/upload/f_auto,q_auto,c_fill,w_${width},h_${height}/`)
}

export function productUrl(product?: Pick<ProductListItem, 'slug'>) {
  return product?.slug ? `${SITE_CONFIG.url}/products/${product.slug}` : `${SITE_CONFIG.url}/products`
}

export function whatsappMessage(product?: Pick<ProductListItem, 'name' | 'slug'> & { display_name?: string; category_name?: string }, context = 'product inquiry') {
  if (!product) {
    return `Hello ${SITE_CONFIG.name}, I am interested in your refractory and insulation products. Please provide catalog and quotation assistance.`
  }

  return [
    `Hello ${SITE_CONFIG.name}, I am interested in ${product.display_name || product.name}.`,
    '',
    `Product: ${productUrl(product)}`,
    `Category: ${product.category_name || 'Refractory & insulation'}`,
    `Inquiry context: ${context}`,
    '',
    'Please provide a quotation, availability, packaging options, and delivery details.',
  ].join('\n')
}

/**
 * Fire-and-forget WhatsApp click tracker.
 * POSTs to the public backend analytics endpoint without blocking the user.
 */
function trackWhatsAppClick(source: string, productSlug?: string) {
  if (typeof window === 'undefined') return
  const apiUrl = SITE_CONFIG.apiUrl
  fetch(`${apiUrl}/analytics/whatsapp-click/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      source,
      product_slug: productSlug || '',
      page_url: window.location.href,
    }),
  }).catch(() => {
    // Silently swallow — tracking must never break the user flow
  })
}

export function whatsappHref(product?: Pick<ProductListItem, 'name' | 'slug'> & { display_name?: string; category_name?: string } | string, context = 'product inquiry') {
  const message = typeof product === 'string'
    ? `Hello ${SITE_CONFIG.name}, I am interested in ${product}. Please provide a quotation, availability, packaging options, and delivery details.`
    : whatsappMessage(product, context)
  const number = SITE_CONFIG.whatsapp.replace(/[^\d]/g, '')

  // Track the click asynchronously — fire-and-forget, no await
  const slug = typeof product === 'object' && product?.slug ? product.slug : undefined
  trackWhatsAppClick(context, slug)

  const productLabel = typeof product === 'object' ? (product?.display_name || product?.name) : undefined
  return number
    ? `https://wa.me/${number}?text=${encodeURIComponent(message)}`
    : `/contact${productLabel ? `?type=quote&product=${encodeURIComponent(productLabel)}` : ''}`
}

export function productAlt(product: { name: string; display_name?: string; category_name?: string; category?: string | { name?: string }; schema_data?: Record<string, unknown> }) {
  const customAlt = typeof product.schema_data?.image_alt_text === 'string' ? product.schema_data.image_alt_text.trim() : ''
  if (customAlt) return customAlt
  const label = product.display_name || product.name
  const categoryLabel = product.category_name || (typeof product.category === 'object' ? product.category?.name : undefined)
  return categoryLabel
    ? `${label} refractory & insulation product supplied by ${SITE_CONFIG.name} in ${categoryLabel}`
    : `${label} refractory & insulation product supplied by ${SITE_CONFIG.name}`
}
