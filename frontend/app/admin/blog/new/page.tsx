'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, Save, Eye, Upload, Plus, X, Sparkles, Loader2, HelpCircle, Check, Info } from 'lucide-react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { createBlogPost, getAdminBlogCategories, getAdminProducts, getAdminServices, generateAiBlogPost } from '@/lib/admin/api'
import type { BlogFormData, AdminBlogCategory } from '@/lib/admin/types'
import { SITE_CONFIG } from '@/lib/constants'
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

const TABS = ['Content', 'Settings', 'SEO', 'FAQs']

export default function NewBlogPostPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { success, error: toastError } = useToast()
  const [activeTab, setActiveTab] = useState('Content')
  const [saving, setSaving] = useState(false)
  
  // State for advanced fields
  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [featuredImageFile, setFeaturedImageFile] = useState<File | null>(null)
  
  // FAQs State
  const [faqs, setFaqs] = useState<{ question: string; answer: string }[]>([])
  const [newQuestion, setNewQuestion] = useState('')
  const [newAnswer, setNewAnswer] = useState('')
  
  // Relations State
  const [categories, setCategories] = useState<AdminBlogCategory[]>([])
  const [products, setProducts] = useState<any[]>([])
  const [services, setServices] = useState<any[]>([])
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])
  const [selectedServices, setSelectedServices] = useState<string[]>([])

  // AI Generator Modal State
  const [aiModalOpen, setAiModalOpen] = useState(() => searchParams.get('generate') === 'true')
  const [aiTopic, setAiTopic] = useState('')
  const [aiImageFile, setAiImageFile] = useState<File | null>(null)
  const [aiImagePreview, setAiImagePreview] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [genStep, setGenStep] = useState('')

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'draft', is_featured: false },
  })

  // Load data on mount
  useEffect(() => {
    getAdminBlogCategories().then(setCategories).catch(() => {})
    getAdminProducts().then(res => setProducts(res.results || [])).catch(() => {})
    getAdminServices().then(setServices).catch(() => {})
  }, [])

  // Auto-generate slug from title
  const watchTitle = watch('title')
  useEffect(() => {
    if (watchTitle && activeTab === 'Content') {
      const slug = watchTitle
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim()
      setValue('slug', slug)
    }
  }, [watchTitle, setValue])

  const addTag = () => {
    const t = tagInput.trim().toLowerCase()
    if (t && !tags.includes(t)) setTags(prev => [...prev, t])
    setTagInput('')
  }

  const addFaq = () => {
    if (newQuestion.trim() && newAnswer.trim()) {
      setFaqs(prev => [...prev, { question: newQuestion.trim(), answer: newAnswer.trim() }])
      setNewQuestion('')
      setNewAnswer('')
    }
  }

  const removeFaq = (idx: number) => {
    setFaqs(prev => prev.filter((_, i) => i !== idx))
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
      // Create blog post
      const newPost = await createBlogPost(payload)
      
      // If we have a featured image, upload it
      if (featuredImageFile) {
        const formData = new FormData()
        formData.append('featured_image', featuredImageFile)
        // Since we created the post, we can PATCH it to upload the image
        const token = localStorage.getItem('admin_token')
        await fetch(`${SITE_CONFIG.apiUrl}/blog/admin/${newPost.id}/`, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        })
      }

      success('Blog post created successfully!')
      router.push('/admin/blog')
    } catch (err: any) {
      toastError(err.message || 'Failed to create blog post.')
    } finally {
      setSaving(false)
    }
  }

  // Trigger AI Generation
  const handleAiGenerate = async () => {
    if (!aiTopic.trim()) return
    setGenerating(true)
    setGenStep('Initializing Zenco Content Architect...')
    
    try {
      setTimeout(() => setGenStep('Analyzing topic and generating comprehensive engineering article...'), 1500)
      setTimeout(() => setGenStep('Integrating industrial standards (ISO/IEC) & best practices...'), 5000)
      setTimeout(() => setGenStep('Running editorial content quality check and readability audit...'), 9000)
      setTimeout(() => setGenStep('Applying semantic internal linking engine to products & services...'), 12000)
      
      const result = await generateAiBlogPost(aiTopic, aiImageFile || undefined)
      
      // Populate fields
      setValue('title', result.title)
      setValue('slug', result.slug)
      setValue('excerpt', result.excerpt)
      setValue('content', result.content)
      setValue('seo_title', result.seo_title || result.title)
      setValue('seo_description', result.seo_description || result.excerpt)
      
      if (result.category) {
        setValue('category', String(result.category.id))
      }
      
      if (result.tags) {
        setTags(result.tags)
      }
      
      if (result.faq_data) {
        setFaqs(result.faq_data)
      }

      success('AI Blog post generated successfully! Review the content below.')
      setAiModalOpen(false)
    } catch (err: any) {
      toastError(err.message || 'AI blog generation failed.')
    } finally {
      setGenerating(false)
      setGenStep('')
    }
  }

  const inputCls = 'w-full px-3.5 py-2.5 text-sm bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0C094D]/20 transition-colors'
  const labelCls = 'block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5'

  return (
    <div className="max-w-5xl space-y-5 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link href="/admin/blog" className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">New Blog Post</h1>
            <p className="text-sm text-gray-500 mt-0.5">Write and publish a new engineering article</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setAiModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-xl transition-all shadow-md hover:shadow-indigo-500/10">
            <Sparkles size={15} /> Generate with AI
          </button>
          <button form="blog-form" type="submit" onClick={() => setValue('status', 'draft')} disabled={saving}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 rounded-xl transition-colors">
            <Save size={15} /> Save Draft
          </button>
          <button form="blog-form" type="submit" onClick={() => setValue('status', 'published')} disabled={saving}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0C094D] hover:bg-[#1a1760] rounded-xl transition-colors disabled:opacity-60">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Eye size={15} />}
            Publish
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
        {TABS.map(tab => (
          <button key={tab} type="button" onClick={() => setActiveTab(tab)}
            className={`flex-1 text-sm font-semibold py-2 px-3 rounded-lg transition-all ${activeTab === tab ? 'bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
            {tab}
          </button>
        ))}
      </div>

      <form id="blog-form" onSubmit={handleSubmit(onSubmit)}>
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 shadow-sm space-y-5">
          {activeTab === 'Content' && (
            <>
              <div>
                <label className={labelCls}>Post Title *</label>
                <input {...register('title')} placeholder="e.g. Motor Control Panel Wiring Best Practices" className={`${inputCls} text-lg font-semibold`} />
                {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className={labelCls}>Slug *</label>
                  <input {...register('slug')} placeholder="motor-control-panel-wiring-best-practices" className={inputCls} />
                  {errors.slug && <p className="text-xs text-red-500 mt-1">{errors.slug.message}</p>}
                </div>
                <div>
                  <label className={labelCls}>Category</label>
                  <select {...register('category')} className={inputCls}>
                    <option value="">Uncategorised</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className={labelCls}>Excerpt / Summary *</label>
                <textarea {...register('excerpt')} rows={2} placeholder="Brief summary shown in blog listings…" className={`${inputCls} resize-none`} />
                {errors.excerpt && <p className="text-xs text-red-500 mt-1">{errors.excerpt.message}</p>}
              </div>
              
              {/* Featured image */}
              <div>
                <label className={labelCls}>Featured Image</label>
                <div className="relative border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-6 text-center hover:border-[#F26C0C]/50 transition-colors cursor-pointer group">
                  {imagePreview ? (
                    <div className="relative inline-block">
                      <img src={imagePreview} alt="Preview" className="h-40 mx-auto object-cover rounded-lg shadow-sm" />
                      <button type="button" onClick={(e) => { e.preventDefault(); setImagePreview(null); setFeaturedImageFile(null) }}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors">
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center mx-auto">
                        <Upload size={20} className="text-gray-400" />
                      </div>
                      <p className="text-sm text-gray-500">Upload featured image</p>
                    </div>
                  )}
                  <input type="file" accept="image/*" onChange={e => {
                    const f = e.target.files?.[0]
                    if (f) {
                      setFeaturedImageFile(f)
                      setImagePreview(URL.createObjectURL(f))
                    }
                  }} className="absolute inset-0 opacity-0 cursor-pointer" />
                </div>
              </div>

              {/* Content */}
              <div>
                <label className={labelCls}>Content * <span className="text-gray-400 font-normal text-xs">(HTML / Markdown supported)</span></label>
                <textarea {...register('content')} rows={18} placeholder="Write your article content here. HTML or Markdown is supported." className={`${inputCls} resize-y font-mono text-sm leading-relaxed`} />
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

              {/* Related Products */}
              <div>
                <label className={labelCls}>Related Products</label>
                <p className="text-xs text-gray-400 mb-2">Select products mentioned in or highly relevant to this article to display as recommended cards.</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-gray-50 dark:bg-gray-800/30">
                  {products.map(p => {
                    const isSelected = selectedProducts.includes(p.id)
                    return (
                      <button key={p.id} type="button" onClick={() => {
                        setSelectedProducts(prev => isSelected ? prev.filter(id => id !== p.id) : [...prev, p.id])
                      }} className={`flex items-center gap-2 p-2.5 rounded-lg border text-left transition-all ${isSelected ? 'border-[#0C094D] bg-[#0C094D]/5 dark:border-purple-500 dark:bg-purple-500/10 text-[#0C094D] dark:text-purple-400' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300'}`}>
                        <div className={`w-4 h-4 rounded border flex items-center justify-center ${isSelected ? 'bg-[#0C094D] border-[#0C094D] dark:bg-purple-500 dark:border-purple-500 text-white' : 'border-gray-300 bg-white'}`}>
                          {isSelected && <Check size={11} />}
                        </div>
                        <span className="text-xs font-semibold truncate">{p.name}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Related Services */}
              <div>
                <label className={labelCls}>Related Services</label>
                <p className="text-xs text-gray-400 mb-2">Select services relevant to this article to display as recommended cards.</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-xl p-3 bg-gray-50 dark:bg-gray-800/30">
                  {services.map(s => {
                    const isSelected = selectedServices.includes(s.id)
                    return (
                      <button key={s.id} type="button" onClick={() => {
                        setSelectedServices(prev => isSelected ? prev.filter(id => id !== s.id) : [...prev, s.id])
                      }} className={`flex items-center gap-2 p-2.5 rounded-lg border text-left transition-all ${isSelected ? 'border-[#0C094D] bg-[#0C094D]/5 dark:border-purple-500 dark:bg-purple-500/10 text-[#0C094D] dark:text-purple-400' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300'}`}>
                        <div className={`w-4 h-4 rounded border flex items-center justify-center ${isSelected ? 'bg-[#0C094D] border-[#0C094D] dark:bg-purple-500 dark:border-purple-500 text-white' : 'border-gray-300 bg-white'}`}>
                          {isSelected && <Check size={11} />}
                        </div>
                        <span className="text-xs font-semibold truncate">{s.name}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className={labelCls}>Tags</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1.5 bg-[#0C094D]/10 dark:bg-white/10 text-[#0C094D] dark:text-white text-xs font-semibold px-2.5 py-1 rounded-lg">
                      {tag}
                      <button type="button" onClick={() => setTags(prev => prev.filter(t => t !== tag))} className="text-[#0C094D]/40 hover:text-red-500 dark:text-white/40 transition-colors">
                        <X size={11} />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input value={tagInput} onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                    placeholder="Type a tag and press Enter" className={`${inputCls} flex-1`} />
                  <button type="button" onClick={addTag} className="px-4 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-semibold hover:bg-gray-200 transition-colors">
                    <Plus size={15} />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center gap-3 pt-2">
                <input type="checkbox" {...register('is_featured')} id="is_featured" className="w-4 h-4 accent-[#F26C0C]" />
                <label htmlFor="is_featured" className="text-sm font-medium text-gray-700 dark:text-gray-300">Feature this post on the blog homepage</label>
              </div>
            </div>
          )}

          {activeTab === 'SEO' && (
            <div className="space-y-5">
              <div>
                <label className={labelCls}>SEO Title <span className="text-gray-400 font-normal">(60 chars)</span></label>
                <input {...register('seo_title')} maxLength={60} placeholder={watch('title') || 'Post title'} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Meta Description <span className="text-gray-400 font-normal">(160 chars)</span></label>
                <textarea {...register('seo_description')} rows={3} maxLength={160} placeholder={watch('excerpt') || 'Post excerpt'} className={`${inputCls} resize-none`} />
              </div>
              <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-4 space-y-1 bg-gray-50 dark:bg-gray-800/30">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Search Engine Preview</p>
                <p className="text-sm text-blue-700 dark:text-blue-400 font-medium">{watch('seo_title') || watch('title') || 'Post Title'} | Zenco Systems</p>
                <p className="text-xs text-green-700 dark:text-green-500">{SITE_CONFIG.url}/blog/{watch('slug') || 'post-slug'}</p>
                <p className="text-xs text-gray-600 dark:text-gray-400">{watch('seo_description') || watch('excerpt') || 'Meta description…'}</p>
              </div>
            </div>
          )}

          {activeTab === 'FAQs' && (
            <div className="space-y-5">
              <div className="rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 p-4 flex gap-3">
                <Info className="text-blue-500 flex-shrink-0 mt-0.5" size={16} />
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  FAQs will be displayed beautifully at the bottom of the article page. They also inject valid <strong>FAQPage Structured Schema</strong> server-side, which can dramatically boost your visibility and search rich snippet placement on Google.
                </p>
              </div>

              {/* FAQ List */}
              <div className="space-y-3">
                {faqs.map((faq, idx) => (
                  <div key={idx} className="flex gap-3 p-3.5 border border-gray-100 dark:border-gray-800 rounded-xl bg-gray-50/50 dark:bg-gray-800/10 relative group">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[#0C094D] dark:text-purple-400 uppercase tracking-wide">Q: {faq.question}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">A: {faq.answer}</p>
                    </div>
                    <button type="button" onClick={() => removeFaq(idx)}
                      className="p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors self-start">
                      <X size={14} />
                    </button>
                  </div>
                ))}
                {faqs.length === 0 && (
                  <p className="text-sm text-gray-400 text-center py-6">No FAQs added yet. Add one below!</p>
                )}
              </div>

              {/* Add FAQ Form */}
              <div className="border-t border-gray-100 dark:border-gray-800 pt-5 space-y-4">
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">Add Question & Answer</h3>
                <div>
                  <label className={labelCls}>Question</label>
                  <input value={newQuestion} onChange={e => setNewQuestion(e.target.value)} placeholder="e.g. What is the efficiency rating of the Zenco VFD?" className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Answer</label>
                  <textarea value={newAnswer} onChange={e => setNewAnswer(e.target.value)} rows={3} placeholder="Provide a detailed, technically accurate answer…" className={inputCls} />
                </div>
                <button type="button" onClick={addFaq} className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-[#0C094D] dark:text-white border border-[#0C094D] dark:border-purple-500 hover:bg-[#0C094D]/5 dark:hover:bg-purple-500/10 rounded-xl transition-colors">
                  <Plus size={14} /> Add FAQ Item
                </button>
              </div>
            </div>
          )}
        </div>
      </form>

      {/* AI Generator Modal */}
      {aiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 p-6 shadow-2xl w-full max-w-lg space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-purple-400">
                <Sparkles size={20} className="animate-pulse" />
                <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">AI Blog Post Generator</h2>
              </div>
              {!generating && (
                <button type="button" onClick={() => setAiModalOpen(false)} className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <X size={18} />
                </button>
              )}
            </div>

            {generating ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                <div className="relative">
                  <Loader2 size={40} className="text-indigo-600 dark:text-purple-500 animate-spin" />
                  <Sparkles size={16} className="text-amber-500 absolute -top-1 -right-1 animate-bounce" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Crafting Engineering Masterpiece...</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 h-4 transition-all duration-300">{genStep}</p>
                </div>
                <div className="w-48 bg-gray-100 dark:bg-gray-800 h-1 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full animate-infinite-loading" style={{ width: '60%' }} />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className={labelCls}>Topic / Keywords *</label>
                  <textarea rows={3} value={aiTopic} onChange={e => setAiTopic(e.target.value)} placeholder="e.g. Preventive Maintenance and Alignment of Centrifugal Water Pumps in Kenya" className={inputCls} />
                  <p className="text-[11px] text-gray-400 mt-1">Be descriptive. Mentioning specific standards, equipment, or locations yields the best technical results.</p>
                </div>

                <div>
                  <label className={labelCls}>Reference Image <span className="text-gray-400 font-normal">(Optional, Multi-modal)</span></label>
                  <p className="text-[11px] text-gray-400 mb-2">Upload a machinery diagram, layout, or issue image. The AI will analyze it and integrate it into the article.</p>
                  <div className="relative border border-dashed border-gray-200 dark:border-gray-700 rounded-xl p-4 text-center hover:border-indigo-500/50 transition-colors cursor-pointer group">
                    {aiImagePreview ? (
                      <div className="relative inline-block">
                        <img src={aiImagePreview} alt="AI Reference Preview" className="h-28 mx-auto object-cover rounded-lg shadow-sm" />
                        <button type="button" onClick={(e) => { e.preventDefault(); setAiImagePreview(null); setAiImageFile(null) }}
                          className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors">
                          <X size={10} />
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <Upload size={16} className="text-gray-400 mx-auto" />
                        <p className="text-xs text-gray-500">Attach Engineering Image</p>
                      </div>
                    )}
                    <input type="file" accept="image/*" onChange={e => {
                      const f = e.target.files?.[0]
                      if (f) {
                        setAiImageFile(f)
                        setAiImagePreview(URL.createObjectURL(f))
                      }
                    }} className="absolute inset-0 opacity-0 cursor-pointer" />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setAiModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white transition-colors">
                    Cancel
                  </button>
                  <button type="button" onClick={handleAiGenerate} disabled={!aiTopic.trim()}
                    className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 rounded-xl transition-all shadow-md disabled:opacity-50">
                    <Sparkles size={14} /> Start Generation
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
