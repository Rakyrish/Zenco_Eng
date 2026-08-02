// ─── Zenco Admin — API Service Layer ─────────────────────────────────────
import { SITE_CONFIG } from '@/lib/constants'
import { getAdminToken, getRefreshToken, setAdminTokens, clearAdminTokens } from './auth'
import type {
  AdminPaginatedResponse, AdminProduct, ProductFormData, AdminBlogPost,
  BlogFormData, AdminInquiry, AdminQuote, ChatbotConversation,
  InventoryItem, Supplier, AnalyticsOverview, TopContent, ConversionStats,
  SeoPageMeta, SiteSetting, DashboardStats, AdminUser, AuthTokens,
  AdminProductCategory, AdminBlogCategory, MonitoringOverview, InquiryStats,
  AdminPartner, PartnerFormData, AdminTestimonial, TestimonialFormData,
} from './types'

const BASE_URL = SITE_CONFIG.apiUrl

// ─── Core Fetch Wrapper ───────────────────────────────────────────────────

async function adminFetch<T>(endpoint: string, options: RequestInit = {}, retry = true): Promise<T> {
  const token = getAdminToken()
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (res.status === 401 && retry) {
    const refreshed = await tryRefreshToken()
    if (refreshed) return adminFetch<T>(endpoint, options, false)
    clearAdminTokens()
    if (typeof window !== 'undefined') window.location.href = '/admin/login'
    throw new Error('Session expired.')
  }

  if (!res.ok) {
    let msg = `API Error ${res.status}`
    try {
      const b = await res.json()
      msg = b.detail || b.message || Object.entries(b).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : String(value)}`).join(' | ') || msg
    } catch { /* */ }
    throw new Error(msg)
  }

  if (res.status === 204) return undefined as unknown as T
  return res.json() as Promise<T>
}

async function adminUpload<T>(endpoint: string, formData: FormData, method: 'POST' | 'PATCH' = 'POST'): Promise<T> {
  const token = getAdminToken()
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers: { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: formData,
  })
  if (!res.ok) {
    let msg = `Upload failed: ${res.status}`
    try {
      const b = await res.json()
      msg = b.detail || b.message || msg
    } catch { /* */ }
    throw new Error(msg)
  }
  return res.json() as Promise<T>
}

async function tryRefreshToken(): Promise<boolean> {
  const refresh = getRefreshToken()
  if (!refresh) return false
  try {
    const res = await fetch(`${BASE_URL}/accounts/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    })
    if (!res.ok) return false
    setAdminTokens(await res.json() as AuthTokens)
    return true
  } catch { return false }
}

// ─── Auth ─────────────────────────────────────────────────────────────────
export async function adminLogin(username: string, password: string): Promise<AuthTokens> {
  const res = await fetch(`${BASE_URL}/accounts/token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!res.ok) throw new Error('Invalid credentials.')
  return res.json() as Promise<AuthTokens>
}

export async function getAdminProfile(): Promise<AdminUser> {
  return adminFetch<AdminUser>('/accounts/me/')
}

export async function changePassword(current_password: string, new_password: string): Promise<{ detail: string }> {
  return adminFetch<{ detail: string }>('/accounts/change-password/', {
    method: 'POST',
    body: JSON.stringify({ current_password, new_password }),
  })
}

// ─── Dashboard ────────────────────────────────────────────────────────────
export async function getDashboardStats(): Promise<DashboardStats> {
  return adminFetch<DashboardStats>('/admin/dashboard/stats/')
}

// ─── Products ─────────────────────────────────────────────────────────────
export async function getAdminProducts(p?: { search?: string; category?: string; status?: string; page?: number }): Promise<AdminPaginatedResponse<AdminProduct>> {
  const q = new URLSearchParams()
  if (p?.search)   q.set('search', p.search)
  if (p?.category) q.set('category__slug', p.category)
  if (p?.status)   q.set('status', p.status)
  if (p?.page)     q.set('page', String(p.page))
  return adminFetch<AdminPaginatedResponse<AdminProduct>>(`/products/admin/?${q}`)
}

export async function getAdminProductById(id: string): Promise<AdminProduct> {
  return adminFetch<AdminProduct>(`/products/admin/${id}/`)
}

export async function createProduct(data: ProductFormData): Promise<AdminProduct> {
  return adminFetch<AdminProduct>('/products/admin/', { method: 'POST', body: JSON.stringify(data) })
}

export async function updateProduct(id: string, data: Partial<ProductFormData>): Promise<AdminProduct> {
  return adminFetch<AdminProduct>(`/products/admin/${id}/`, { method: 'PATCH', body: JSON.stringify(data) })
}

export async function deleteProduct(id: string): Promise<void> {
  return adminFetch<void>(`/products/admin/${id}/`, { method: 'DELETE' })
}

export async function uploadProductImage(productId: string, file: File): Promise<{ image: string }> {
  const form = new FormData(); form.append('image', file)
  return adminUpload<{ image: string }>(`/products/admin/${productId}/upload-image/`, form)
}

export async function importProductImage(productId: string, imageUrl: string): Promise<{ image: string }> {
  return adminFetch<{ image: string }>(`/products/admin/${productId}/import-image/`, {
    method: 'POST',
    body: JSON.stringify({ image_url: imageUrl }),
  })
}

export async function getAdminCategories(): Promise<AdminProductCategory[]> {
  return adminFetch<AdminProductCategory[]>('/products/categories/?all=true')
}

export async function createProductCategory(data: {
  name: string
  slug?: string
  description?: string
  seo_title?: string
  seo_description?: string
}): Promise<AdminProductCategory> {
  return adminFetch<AdminProductCategory>('/products/categories/', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// ─── Blog ─────────────────────────────────────────────────────────────────
export async function getAdminBlogPosts(p?: { search?: string; status?: string; page?: number }): Promise<AdminPaginatedResponse<AdminBlogPost>> {
  const q = new URLSearchParams()
  if (p?.search) q.set('search', p.search)
  if (p?.status) q.set('status', p.status)
  if (p?.page)   q.set('page', String(p.page))
  return adminFetch<AdminPaginatedResponse<AdminBlogPost>>(`/blog/admin/?${q}`)
}

export async function getAdminBlogPostById(id: string): Promise<AdminBlogPost> {
  return adminFetch<AdminBlogPost>(`/blog/admin/${id}/`)
}

export async function createBlogPost(data: BlogFormData): Promise<AdminBlogPost> {
  return adminFetch<AdminBlogPost>('/blog/admin/', { method: 'POST', body: JSON.stringify(data) })
}

export async function updateBlogPost(id: string, data: Partial<BlogFormData>): Promise<AdminBlogPost> {
  return adminFetch<AdminBlogPost>(`/blog/admin/${id}/`, { method: 'PATCH', body: JSON.stringify(data) })
}

export async function deleteBlogPost(id: string): Promise<void> {
  return adminFetch<void>(`/blog/admin/${id}/`, { method: 'DELETE' })
}

export async function getAdminBlogCategories(): Promise<AdminBlogCategory[]> {
  const data = await adminFetch<AdminPaginatedResponse<AdminBlogCategory>>('/blog/categories/')
  return data.results
}

export async function generateAiBlogPost(topic: string, image?: File): Promise<AdminBlogPost> {
  const formData = new FormData()
  formData.append('topic', topic)
  if (image) formData.append('image', image)
  return adminUpload<AdminBlogPost>('/blog/admin/generate-ai/', formData)
}

export async function auditBlogPostQuality(id: string): Promise<AdminBlogPost> {
  return adminFetch<AdminBlogPost>(`/blog/admin/${id}/audit-quality/`, { method: 'POST' })
}

export async function getBlogAnalytics(): Promise<any> {
  return adminFetch<any>('/blog/admin/analytics/')
}

export async function uploadBlogContentImage(id: string, file: File, caption?: string): Promise<any> {
  const formData = new FormData()
  formData.append('image', file)
  if (caption) formData.append('caption', caption)
  return adminUpload<any>(`/blog/admin/${id}/upload-image/`, formData)
}

export async function getAdminServices(): Promise<any[]> {
  const res = await adminFetch<any>('/services/')
  return Array.isArray(res) ? res : (res.results || [])
}

// ─── Inquiries ────────────────────────────────────────────────────────────
export async function getAdminInquiries(p?: {
  search?: string
  status?: string
  inquiry_type?: string
  product_name?: string
  country?: string
  start_date?: string
  end_date?: string
  page?: number
}): Promise<AdminPaginatedResponse<AdminInquiry>> {
  const q = new URLSearchParams()
  if (p?.search) q.set('search', p.search)
  if (p?.status) q.set('status', p.status)
  if (p?.inquiry_type) q.set('inquiry_type', p.inquiry_type)
  if (p?.product_name) q.set('product_name', p.product_name)
  if (p?.country) q.set('country', p.country)
  if (p?.start_date) q.set('start_date', p.start_date)
  if (p?.end_date) q.set('end_date', p.end_date)
  if (p?.page) q.set('page', String(p.page))
  return adminFetch<AdminPaginatedResponse<AdminInquiry>>(`/inquiries/admin/?${q}`)
}

export async function updateInquiryStatus(id: string, status: string, admin_notes?: string): Promise<AdminInquiry> {
  return adminFetch<AdminInquiry>(`/inquiries/admin/${id}/`, { method: 'PATCH', body: JSON.stringify({ status, ...(admin_notes ? { admin_notes } : {}) }) })
}

export async function deleteInquiry(id: string): Promise<void> {
  return adminFetch<void>(`/inquiries/admin/${id}/`, { method: 'DELETE' })
}

export async function replyToInquiry(id: string, message: string): Promise<{ message: string; status: string; replied_at: string; admin_notes: string }> {
  return adminFetch<{ message: string; status: string; replied_at: string; admin_notes: string }>(`/inquiries/admin/${id}/reply/`, {
    method: 'POST',
    body: JSON.stringify({ message }),
  })
}

export async function getInquiryStats(): Promise<InquiryStats> {
  return adminFetch<InquiryStats>('/inquiries/admin/stats/')
}

// ─── Quotes ───────────────────────────────────────────────────────────────
function toAdminQuote(inq: AdminInquiry): AdminQuote {
  return {
    id: inq.id,
    reference_number: inq.ticket_number ? `ZQ-${inq.ticket_number}` : `ZQ-${inq.id.slice(0, 8).toUpperCase()}`,
    full_name: inq.full_name,
    email: inq.email,
    phone: inq.phone,
    company: inq.company,
    country: inq.country,
    items: [{ product_name: inq.product_interest || inq.product_name || 'General quote', quantity: inq.quantity || '', unit: '' }],
    status: inq.status === 'new' ? 'pending' : inq.status === 'in_progress' ? 'reviewing' : inq.status === 'quotation_sent' || inq.status === 'replied' ? 'quoted' : 'rejected',
    priority: inq.priority || 'normal',
    quoted_amount: inq.quoted_amount,
    currency: inq.quoted_currency || 'KES',
    admin_notes: inq.admin_notes,
    created_at: inq.created_at,
    updated_at: inq.updated_at,
  }
}

export async function getAdminQuotes(p?: { search?: string; status?: string; page?: number }): Promise<AdminPaginatedResponse<AdminQuote>> {
  const q = new URLSearchParams()
  if (p?.search) q.set('search', p.search)
  if (p?.status) q.set('status', p.status)
  if (p?.page)   q.set('page', String(p.page))
  q.set('inquiry_type', 'quote')
  const data = await adminFetch<AdminPaginatedResponse<AdminInquiry>>(`/inquiries/admin/?${q}`)
  return { ...data, results: data.results.map(toAdminQuote) }
}

export async function updateQuoteStatus(id: string, status: string, admin_notes?: string): Promise<AdminQuote> {
  const inquiryStatus = status === 'pending' ? 'new' : status === 'reviewing' ? 'in_progress' : status === 'quoted' || status === 'accepted' ? 'quotation_sent' : 'closed'
  const inq = await adminFetch<AdminInquiry>(`/inquiries/admin/${id}/`, { method: 'PATCH', body: JSON.stringify({ status: inquiryStatus, ...(admin_notes ? { admin_notes } : {}) }) })
  return toAdminQuote(inq)
}

export async function updateQuotePriority(id: string, priority: string): Promise<AdminQuote> {
  const inq = await adminFetch<AdminInquiry>(`/inquiries/admin/${id}/`, { method: 'PATCH', body: JSON.stringify({ priority }) })
  return toAdminQuote(inq)
}

export async function sendOfficialQuote(id: string, data: { amount: number; currency: string; message: string }): Promise<AdminQuote> {
  // Send the email first (this also stamps status='replied' and appends an
  // audit-trail entry to admin_notes), then mark the quote as sent with the
  // amount — an email send failure aborts before the quote is ever marked sent.
  await replyToInquiry(id, data.message)
  const inq = await adminFetch<AdminInquiry>(`/inquiries/admin/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify({
      status: 'quotation_sent',
      quoted_amount: data.amount,
      quoted_currency: data.currency,
    }),
  })
  return toAdminQuote(inq)
}

// ─── Chatbot ──────────────────────────────────────────────────────────────
export async function getChatbotConversations(p?: { search?: string; is_resolved?: boolean; page?: number }): Promise<AdminPaginatedResponse<ChatbotConversation>> {
  const q = new URLSearchParams()
  if (p?.search)      q.set('search', p.search)
  if (p?.is_resolved !== undefined) q.set('is_resolved', String(p.is_resolved))
  if (p?.page)        q.set('page', String(p.page))
  return adminFetch<AdminPaginatedResponse<ChatbotConversation>>(`/chatbot/conversations/?${q}`)
}

export async function resolveChatbotConversation(id: string): Promise<void> {
  return adminFetch<void>(`/chatbot/conversations/${id}/resolve/`, { method: 'POST' })
}

// ─── Inventory ────────────────────────────────────────────────────────────
export async function getInventory(p?: { search?: string; low_stock?: boolean; page?: number }): Promise<AdminPaginatedResponse<InventoryItem>> {
  const q = new URLSearchParams()
  if (p?.search)    q.set('search', p.search)
  if (p?.low_stock) q.set('low_stock', 'true')
  if (p?.page)      q.set('page', String(p.page))
  return adminFetch<AdminPaginatedResponse<InventoryItem>>(`/inventory/?${q}`)
}

export async function updateInventoryStock(id: string, quantity: number): Promise<InventoryItem> {
  return adminFetch<InventoryItem>(`/inventory/${id}/`, { method: 'PATCH', body: JSON.stringify({ stock_quantity: quantity }) })
}

export async function getSuppliers(): Promise<AdminPaginatedResponse<Supplier>> {
  return adminFetch<AdminPaginatedResponse<Supplier>>('/inventory/suppliers/')
}

// ─── Analytics ────────────────────────────────────────────────────────────
export async function getAnalyticsOverview(period?: '7d' | '30d' | '90d'): Promise<AnalyticsOverview> {
  return adminFetch<AnalyticsOverview>(`/analytics/overview/?period=${period || '30d'}`)
}

export async function getTopProducts(): Promise<TopContent[]> {
  return adminFetch<TopContent[]>('/analytics/top-products/')
}

export async function getTopBlogPosts(): Promise<TopContent[]> {
  return adminFetch<TopContent[]>('/analytics/top-blog-posts/')
}

export async function getConversionStats(): Promise<ConversionStats> {
  return adminFetch<ConversionStats>('/analytics/conversions/')
}

export async function getMonitoringOverview(): Promise<MonitoringOverview> {
  return adminFetch<MonitoringOverview>('/admin/monitoring/overview/')
}

// ─── SEO ──────────────────────────────────────────────────────────────────
export async function getSeoPages(): Promise<SeoPageMeta[]> {
  return adminFetch<SeoPageMeta[]>('/seo/pages/')
}

export async function updateSeoPage(id: string, data: Partial<SeoPageMeta>): Promise<SeoPageMeta> {
  return adminFetch<SeoPageMeta>(`/seo/pages/${id}/`, { method: 'PATCH', body: JSON.stringify(data) })
}

// ─── Settings ─────────────────────────────────────────────────────────────
export async function getSiteSettings(): Promise<SiteSetting[]> {
  return adminFetch<SiteSetting[]>('/settings/')
}

export async function updateSiteSetting(key: string, value: string): Promise<SiteSetting> {
  return adminFetch<SiteSetting>(`/settings/${key}/`, { method: 'PATCH', body: JSON.stringify({ value }) })
}

// ─── Users ────────────────────────────────────────────────────────────────
export async function getAdminUsers(): Promise<AdminPaginatedResponse<AdminUser>> {
  return adminFetch<AdminPaginatedResponse<AdminUser>>('/accounts/admin/users/')
}

export async function updateAdminUser(id: string, data: Partial<AdminUser>): Promise<AdminUser> {
  return adminFetch<AdminUser>(`/accounts/admin/users/${id}/`, { method: 'PATCH', body: JSON.stringify(data) })
}

export async function createAdminUser(data: Pick<AdminUser, 'username' | 'email'> & { first_name?: string; last_name?: string }): Promise<AdminUser> {
  return adminFetch<AdminUser>('/accounts/admin/users/', { method: 'POST', body: JSON.stringify(data) })
}

// ─── AI Assistants ───────────────────────────────────────────────────────
export async function generateProductContent(data: { image_url?: string; image?: File; prompt?: string }): Promise<{ content: string }> {
  if (data.image) {
    const form = new FormData()
    form.append('image', data.image)
    if (data.prompt) form.append('prompt', data.prompt)
    if (data.image_url) form.append('image_url', data.image_url)
    return adminUpload<{ content: string }>('/ai/product-content/', form)
  }
  return adminFetch<{ content: string }>('/ai/product-content/', { method: 'POST', body: JSON.stringify(data) })
}

export async function auditSeo(data: Record<string, unknown>): Promise<{ recommendations: string }> {
  return adminFetch<{ recommendations: string }>('/ai/seo-audit/', { method: 'POST', body: JSON.stringify(data) })
}

export async function auditWebsiteHealth(data: Record<string, unknown>): Promise<{ recommendations: string }> {
  return adminFetch<{ recommendations: string }>('/ai/website-health/', { method: 'POST', body: JSON.stringify(data) })
}

export async function getPerformanceSnapshots(): Promise<AdminPaginatedResponse<Record<string, unknown>>> {
  return adminFetch<AdminPaginatedResponse<Record<string, unknown>>>('/performance/snapshots/')
}

export async function getWhatsAppAnalytics(): Promise<{ total_clicks: number; clicks_by_day: { date: string; clicks: number }[] }> {
  return adminFetch<{ total_clicks: number; clicks_by_day: { date: string; clicks: number }[] }>('/analytics/whatsapp/')
}

export async function syncGoogleSheets(data: { resource: string; sheet_name?: string; spreadsheet_id?: string; direction?: 'push' | 'pull' }) {
  return adminFetch<Record<string, unknown>>('/integrations/google-sheets/sync/', { method: 'POST', body: JSON.stringify(data) })
}

// ─── EEAT: Credentials & Testimonials ─────────────────────────────────────
// These hit the /admin/ sub-routes, which return inactive records too — the
// public endpoints filter them out, so they cannot back an editing UI.

export async function getAdminPartners(): Promise<AdminPartner[]> {
  return adminFetch<AdminPartner[]>('/partners/admin/')
}

export async function createPartner(data: PartnerFormData): Promise<AdminPartner> {
  return adminFetch<AdminPartner>('/partners/admin/', { method: 'POST', body: JSON.stringify(data) })
}

export async function updatePartner(id: string, data: Partial<PartnerFormData>): Promise<AdminPartner> {
  return adminFetch<AdminPartner>(`/partners/admin/${id}/`, { method: 'PATCH', body: JSON.stringify(data) })
}

export async function deletePartner(id: string): Promise<void> {
  return adminFetch<void>(`/partners/admin/${id}/`, { method: 'DELETE' })
}

export async function uploadPartnerLogo(id: string, file: File): Promise<AdminPartner> {
  const formData = new FormData()
  formData.append('logo', file)
  return adminUpload<AdminPartner>(`/partners/admin/${id}/`, formData, 'PATCH')
}

export async function getAdminTestimonials(): Promise<AdminTestimonial[]> {
  return adminFetch<AdminTestimonial[]>('/testimonials/admin/')
}

export async function createTestimonial(data: TestimonialFormData): Promise<AdminTestimonial> {
  return adminFetch<AdminTestimonial>('/testimonials/admin/', { method: 'POST', body: JSON.stringify(data) })
}

export async function updateTestimonial(id: string, data: Partial<TestimonialFormData>): Promise<AdminTestimonial> {
  return adminFetch<AdminTestimonial>(`/testimonials/admin/${id}/`, { method: 'PATCH', body: JSON.stringify(data) })
}

export async function deleteTestimonial(id: string): Promise<void> {
  return adminFetch<void>(`/testimonials/admin/${id}/`, { method: 'DELETE' })
}
