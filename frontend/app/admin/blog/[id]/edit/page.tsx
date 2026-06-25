'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { ArrowLeft, Save, Eye, Upload, Plus, X, Loader2, ShieldCheck, Info, Check, BarChart2 } from 'lucide-react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  getAdminBlogPostById, updateBlogPost, getAdminBlogCategories,
  getAdminProducts, getAdminServices, auditBlogPostQuality
} from '@/lib/admin/api'
import type { BlogFormData, AdminBlogPost, AdminBlogCategory } from '@/lib/admin/types'
import { useToast } from '@/lib/admin/hooks'

const schema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  slug: z.string().min(3, 'Required').regex(/^[a-z0-9-]+$/, 'Lowercase, numbers, hyphens only'),
  excerpt: z.string().min(20, 'Min 20 characters'),
  content: z.string().min(50, 'Content must be at least 50 characters'),
  category: z.string().optional(),
  is_featured: z.boolean(),
  status: z.enum(['published', 'draft', 'scheduled', 'archived']),
  scheduled_publish_time: z.string().optional().nullable(),
  seo_title: z.string().optional(),
  seo_description: z.string().optional(),
})
type FormData = z.infer<typeof schema>

const TABS = ['Content', 'Settings', 'SEO', 'FAQs', 'Quality']

export default function EditBlogPostPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const { success, error: toastError } = useToast()

  const [activeTab, setActiveTab] = useState('Content')
  const [saving, setSaving] = useState(false)
  const [auditing, setAuditing] = useState(false)
  const [post, setPost] = useState<AdminBlogPost | null>(null)
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [faqs, setFaqs] = useState<{ question: string; answer: string }[]>([])
  const [newQ, setNewQ] = useState('')
  const [newA, setNewA] = useState('')
  const [categories, setCategories] = useState<AdminBlogCategory[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [services, setServices] = useState<any[]>([])
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [selectedServices, setSelectedServices] = useState<string[]>([])

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    const load = async () => {
      try {
        const [p, cats, prods, svcs] = await Promise.all([
          getAdminBlogPostById(id),
          getAdminBlogCategories(),
          getAdminProducts(),
          getAdminServices(),
        ])
        setPost(p)
        setCategories(cats)
        setProducts(prods.results || [])
        setServices(svcs)
        reset({
          title: p.title,
          slug: p.slug,
          excerpt: p.excerpt,
          content: p.content || '',
          category: p.category ? String(p.category.id) : '',
          is_featured: p.is_featured || false,
          status: p.status as any,
          scheduled_publish_time: p.scheduled_publish_time || null,
          seo_title: p.seo_title || p.title,
          seo_description: p.seo_description || p.excerpt,
        })
        setTags(p.tags || [])
        setFaqs(p.faq_data || [])
        setSelectedProducts((p.related_products || []).map((x: any) => x.id))
        setSelectedServices((p.related_services || []).map((x: any) => x.id))
        if (p.featured_image) setImagePreview(p.featured_image)
      } catch {
        router.push('/admin/blog')
      }
    }
    load()
  }, [id, reset, router])

  const addTag = () => {
    const t = tagInput.trim().toLowerCase()
    if (t && !tags.includes(t)) setTags(prev => [...prev, t])
    setTagInput('')
  }

  const addFaq = () => {
    if (newQ.trim() && newA.trim()) {
      setFaqs(prev => [...prev, { question: newQ.trim(), answer: newA.trim() }])
      setNewQ(''); setNewA('')
    }
  }

  const onSubmit = async (data: FormData) => {
    setSaving(true)
    const payload: BlogFormData = {
      ...data,
      tags,
      faq_data: faqs,
      related_products: selectedProducts,
      related_services: selectedServices,
      seo_title: data.seo_title || data.title,
      seo_description: data.seo_description || data.excerpt,
    }
    try {
      await updateBlogPost(id, payload)
      success('Blog post updated successfully!')
      router.push('/admin/blog')
    } catch (err: any) {
      toastError(err.message || 'Update failed.')
    } finally {
      setSaving(false)
    }
  }

  const handleAudit = async () => {
    setAuditing(true)
    try {
      const updated = await auditBlogPostQuality(id)
      setPost(updated)
      setActiveTab('Quality')
      success(`Quality audit complete! Score: ${Math.round(updated.quality_score || 0)}/100`)
    } catch (err: any) {
      toastError(err.message || 'Audit failed.')
    } finally {
      setAuditing(false)
    }
  }

  const inputCls = 'w-full px-3.5 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C094D]/20 transition-colors'
  const labelCls = 'block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5'

  const scoreColor = (s: number) => s >= 85 ? 'text-green-600' : s >= 70 ? 'text-yellow-600' : 'text-red-600'
  const barColor = (s: number) => s >= 85 ? 'bg-green-500' : s >= 70 ? 'bg-yellow-500' : 'bg-red-500'

  return (
    <div className="max-w-5xl space-y-5 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/blog" className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Edit Blog Post</h1>
            <p className="text-sm text-gray-500 mt-0.5 truncate max-w-xs">{post?.title || 'Loading...'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={handleAudit} disabled={auditing}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-indigo-700 dark:text-purple-400 bg-indigo-50 dark:bg-purple-900/20 hover:bg-indigo-100 dark:hover:bg-purple-900/30 rounded-xl transition-colors disabled:opacity-60">
            {auditing ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />}
            {auditing ? 'Auditing…' : 'Run Quality Audit'}
          </button>
          <button form="blog-edit-form" type="submit" disabled={saving}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0C094D] hover:bg-[#1a1760] rounded-xl transition-colors disabled:opacity-60">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            Save Changes
          </button>
        </div>
      </div>

      {/* Quality Score Banner */}
      {post?.quality_score && (
        <div className={`flex items-center gap-4 p-4 rounded-2xl border ${post.quality_score >= 85 ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-900' : post.quality_score >= 70 ? 'bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200 dark:border-yellow-900' : 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900'}`}>
          <BarChart2 size={20} className={scoreColor(post.quality_score)} />
          <div className="flex-1">
            <p className="text-sm font-bold text-gray-900 dark:text-white">Content Quality Score</p>
            <p className="text-xs text-gray-500">Last audit: {post.updated_at ? new Date(post.updated_at).toLocaleDateString() : '—'}</p>
          </div>
          <div className="text-right">
            <p className={`text-2xl font-extrabold ${scoreColor(post.quality_score)}`}>{Math.round(post.quality_score)}<span className="text-sm font-medium">/100</span></p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
        {TABS.map(tab => (
          <button key={tab} type="button" onClick={() => setActiveTab(tab)}
            className={`flex-1 text-sm font-semibold py-2 px-2 rounded-lg transition-all ${activeTab === tab ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
            {tab}
          </button>
        ))}
      </div>

      <form id="blog-edit-form" onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-5">

          {activeTab === 'Content' && (
            <>
              <div>
                <label className={labelCls}>Post Title *</label>
                <input {...register('title')} className={`${inputCls} text-lg font-semibold`} />
                {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className={labelCls}>Slug *</label>
                  <input {...register('slug')} className={inputCls} />
                  {errors.slug && <p className="text-xs text-red-500 mt-1">{errors.slug.message}</p>}
                </div>
                <div>
                  <label className={labelCls}>Category</label>
                  <select {...register('category')} className={inputCls}>
                    <option value="">Uncategorised</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className={labelCls}>Excerpt / Summary *</label>
                <textarea {...register('excerpt')} rows={2} className={`${inputCls} resize-none`} />
                {errors.excerpt && <p className="text-xs text-red-500 mt-1">{errors.excerpt.message}</p>}
              </div>
              <div>
                <label className={labelCls}>Featured Image</label>
                <div className="relative border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center hover:border-[#F26C0C]/50 transition-colors cursor-pointer">
                  {imagePreview
                    ? <img src={imagePreview} alt="Preview" className="h-40 mx-auto object-cover rounded-lg shadow-sm" />
                    : <div className="space-y-2"><div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center mx-auto"><Upload size={20} className="text-gray-400" /></div><p className="text-sm text-gray-500">Upload new featured image</p></div>
                  }
                  <input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) setImagePreview(URL.createObjectURL(f)) }} className="absolute inset-0 opacity-0 cursor-pointer" />
                </div>
              </div>
              <div>
                <label className={labelCls}>Content *</label>
                <textarea {...register('content')} rows={18} className={`${inputCls} resize-y font-mono text-sm leading-relaxed`} />
                {errors.content && <p className="text-xs text-red-500 mt-1">{errors.content.message}</p>}
              </div>
            </>
          )}

          {activeTab === 'Settings' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className={labelCls}>Publish Status</label>
                  <select {...register('status')} className={inputCls}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                {watch('status') === 'scheduled' && (
                  <div>
                    <label className={labelCls}>Scheduled Publish Time</label>
                    <input type="datetime-local" {...register('scheduled_publish_time')} className={inputCls} />
                  </div>
                )}
              </div>

              <div>
                <label className={labelCls}>Related Products</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-gray-50 dark:bg-gray-800/30">
                  {products.map(p => {
                    const sel = selectedProducts.includes(p.id)
                    return (
                      <button key={p.id} type="button" onClick={() => setSelectedProducts(prev => sel ? prev.filter(x => x !== p.id) : [...prev, p.id])}
                        className={`flex items-center gap-2 p-2.5 rounded-lg border text-left transition-all ${sel ? 'border-[#0C094D] bg-[#0C094D]/5 text-[#0C094D] dark:border-purple-500 dark:text-purple-400' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300'}`}>
                        <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${sel ? 'bg-[#0C094D] border-[#0C094D] text-white' : 'border-gray-300 bg-white'}`}>
                          {sel && <Check size={10} />}
                        </div>
                        <span className="text-xs font-semibold truncate">{p.name}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className={labelCls}>Related Services</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-gray-50 dark:bg-gray-800/30">
                  {services.map(s => {
                    const sel = selectedServices.includes(s.id)
                    return (
                      <button key={s.id} type="button" onClick={() => setSelectedServices(prev => sel ? prev.filter(x => x !== s.id) : [...prev, s.id])}
                        className={`flex items-center gap-2 p-2.5 rounded-lg border text-left transition-all ${sel ? 'border-[#0C094D] bg-[#0C094D]/5 text-[#0C094D] dark:border-purple-500 dark:text-purple-400' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300'}`}>
                        <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 ${sel ? 'bg-[#0C094D] border-[#0C094D] text-white' : 'border-gray-300 bg-white'}`}>
                          {sel && <Check size={10} />}
                        </div>
                        <span className="text-xs font-semibold truncate">{s.name}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className={labelCls}>Tags</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1.5 bg-[#0C094D]/10 dark:bg-white/10 text-[#0C094D] dark:text-white text-xs font-semibold px-2.5 py-1 rounded-lg">
                      {tag}
                      <button type="button" onClick={() => setTags(p => p.filter(t => t !== tag))}><X size={11} /></button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }} placeholder="Add tag…" className={`${inputCls} flex-1`} />
                  <button type="button" onClick={addTag} className="px-4 py-2.5 bg-gray-100 dark:bg-gray-800 rounded-xl"><Plus size={15} /></button>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input type="checkbox" {...register('is_featured')} id="is_featured" className="w-4 h-4 accent-[#F26C0C]" />
                <label htmlFor="is_featured" className="text-sm font-medium text-gray-700 dark:text-gray-300">Feature this post on the blog homepage</label>
              </div>
            </div>
          )}

          {activeTab === 'SEO' && (
            <div className="space-y-5">
              <div>
                <label className={labelCls}>SEO Title <span className="text-gray-400 font-normal">(60 chars)</span></label>
                <input {...register('seo_title')} maxLength={60} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Meta Description <span className="text-gray-400 font-normal">(160 chars)</span></label>
                <textarea {...register('seo_description')} rows={3} maxLength={160} className={`${inputCls} resize-none`} />
              </div>
            </div>
          )}

          {activeTab === 'FAQs' && (
            <div className="space-y-5">
              <div className="space-y-3">
                {faqs.map((faq, idx) => (
                  <div key={idx} className="flex gap-3 p-3.5 border border-gray-100 dark:border-gray-800 rounded-xl bg-gray-50/50">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#0C094D] dark:text-purple-400">Q: {faq.question}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">A: {faq.answer}</p>
                    </div>
                    <button type="button" onClick={() => setFaqs(p => p.filter((_, i) => i !== idx))} className="text-gray-400 hover:text-red-500"><X size={14} /></button>
                  </div>
                ))}
                {faqs.length === 0 && <p className="text-sm text-gray-400 text-center py-6">No FAQs yet.</p>}
              </div>
              <div className="border-t border-gray-100 dark:border-gray-800 pt-4 space-y-4">
                <div><label className={labelCls}>Question</label><input value={newQ} onChange={e => setNewQ(e.target.value)} placeholder="e.g. What is the expected lifespan?" className={inputCls} /></div>
                <div><label className={labelCls}>Answer</label><textarea value={newA} onChange={e => setNewA(e.target.value)} rows={3} placeholder="Provide a detailed, accurate answer…" className={inputCls} /></div>
                <button type="button" onClick={addFaq} className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#0C094D] dark:text-white border border-[#0C094D] dark:border-purple-500 hover:bg-[#0C094D]/5 rounded-xl transition-colors"><Plus size={13} /> Add FAQ</button>
              </div>
            </div>
          )}

          {activeTab === 'Quality' && (
            <div className="space-y-5">
              {!post?.quality_report?.overall_score ? (
                <div className="py-12 flex flex-col items-center text-center gap-4">
                  <ShieldCheck size={40} className="text-gray-300" />
                  <p className="text-sm text-gray-500">No quality audit has been run yet.</p>
                  <button type="button" onClick={handleAudit} disabled={auditing}
                    className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-xl">
                    {auditing ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />}
                    {auditing ? 'Running Audit…' : 'Run Quality Audit Now'}
                  </button>
                </div>
              ) : (
                <>
                  <div className="text-center py-4">
                    <p className={`text-5xl font-extrabold ${scoreColor(post.quality_score || 0)}`}>{Math.round(post.quality_score || 0)}</p>
                    <p className="text-sm text-gray-500 mt-1">Overall Quality Score / 100</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(post.quality_report.scores || {}).map(([k, v]) => (
                      <div key={k} className="p-4 border border-gray-100 dark:border-gray-800 rounded-xl">
                        <p className="text-xs font-bold uppercase text-gray-400 tracking-wider capitalize">{k.replace('_', ' ')}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex-1 bg-gray-100 dark:bg-gray-800 h-2 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${barColor(v as number)}`} style={{ width: `${v}%` }} />
                          </div>
                          <span className={`text-sm font-bold tabular-nums ${scoreColor(v as number)}`}>{v}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  {(post.quality_report.recommendations || []).length > 0 && (
                    <div className="border border-amber-200 dark:border-amber-900/30 bg-amber-50 dark:bg-amber-950/20 rounded-xl p-4 space-y-2">
                      <p className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Optimization Recommendations</p>
                      <ul className="space-y-1.5">
                        {post.quality_report.recommendations.map((r: string, i: number) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-amber-800 dark:text-amber-300">
                            <Info size={13} className="mt-0.5 flex-shrink-0" />
                            {r}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </form>
    </div>
  )
}
