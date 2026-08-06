'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  CheckCircle2,
  Image as ImageIcon,
  Loader2,
  Plus,
  Save,
  Search,
  Sparkles,
  Upload,
  X,
} from 'lucide-react'
import {
  createProduct,
  createProductCategory,
  generateProductContent,
  getAdminCategories,
  importProductImage,
  updateProduct,
  uploadProductImage,
} from '@/lib/admin/api'
import type { AdminProduct, AdminProductCategory, ProductFormData } from '@/lib/admin/types'
import { PRODUCT_CATEGORIES } from '@/lib/constants'

type GeneratedMeta = {
  benefits?: string[]
  features?: string[]
  faq_section?: { question: string; answer: string }[] | string[]
  industries_served?: string[]
  internal_linking_suggestions?: string[]
  seo_keywords?: string[]
  image_alt_text?: string
  opengraph_description?: string
  schema_friendly_content?: Record<string, unknown>
  safety_considerations?: string[]
  category_suggestions?: string[]
  product_tags?: string[]
  common_names_synonyms?: string[]
  focus_keyword?: string
  material_composition?: string
  temperature_rating?: string
  density?: string
  thermal_conductivity?: string
  compressive_strength?: string
  dimensions_thickness?: string
  standards_compliance?: string
  installation_guidelines?: string
  technical_data_sheet?: Record<string, string>
  comparison_paragraph?: string
  properties?: string[]
  product_information_summary?: string
  what_it_is?: string
  why_it_matters?: string
  main_application?: string
  product_types?: string[]
  why_buy_from_zenco?: string
  packaging_options?: string[]
  safe_handling_storage?: string
  quality_assurance?: string
}

type Draft = ProductFormData & {
  image_alt_text: string
}

const emptyDraft: Draft = {
  name: '',
  slug: '',
  short_description: '',
  description: '',
  overview: '',
  category: null,
  packaging: '',
  price_per_unit: null,
  availability: 'in_stock',
  stock_quantity: 10,
  reorder_level: 10,
  is_featured: false,
  status: 'published',
  specifications: {},
  applications: [],
  regions_available: ['Kenya', 'East Africa'],
  seo_title: '',
  seo_description: '',
  image_alt_text: '',
  schema_data: {},
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function limit(value: string, max: number) {
  return value.length > max ? value.slice(0, max).replace(/\s+\S*$/, '').trim() : value
}

function cleanGeneratedProductName(value: string) {
  return value
    .replace(/\bindustrial\s+grade\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,|])/g, '$1')
    .trim()
}

function lines(value?: string[]) {
  return asArray(value).join('\n')
}

function asArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String).filter(Boolean)
  if (typeof value === 'string' && value.trim()) return [value.trim()]
  return []
}

function splitLines(value: string) {
  return value.split('\n').map(item => item.trim()).filter(Boolean)
}

function categoryPresetDescription(name: string) {
  return `${name} supplied by Zenco Systems Ltd for industrial, commercial, and institutional buyers across Kenya and East Africa.`
}

function calculateSeoScore(draft: Draft, meta: GeneratedMeta, hasImage: boolean) {
  const checks = [
    draft.seo_title.length >= 35 && draft.seo_title.length <= 70,
    draft.seo_description.length >= 120 && draft.seo_description.length <= 160,
    draft.slug.length > 4 && draft.slug.length < 80,
    draft.description.length >= 4000,
    draft.short_description.length >= 50,
    Boolean(meta.comparison_paragraph),
    Object.keys(draft.specifications).length >= 3,
    draft.applications.length >= 3,
    (meta.features || []).length >= 3,
    (meta.benefits || []).length >= 3,
    (meta.faq_section || []).length >= 3,
    (meta.seo_keywords || []).length >= 5,
    Boolean(draft.image_alt_text),
    hasImage,
    Boolean(meta.focus_keyword),
    (meta.product_tags || []).length >= 5,
    (meta.common_names_synonyms || []).length >= 2,
    Boolean(meta.material_composition || meta.temperature_rating || meta.density),
  ]
  return Math.round((checks.filter(Boolean).length / checks.length) * 100)
}

function seoSuggestions(draft: Draft, meta: GeneratedMeta, hasImage: boolean) {
  return [
    !hasImage && 'Add a product image before publishing.',
    draft.seo_title.length < 35 && 'SEO title is too short for competitive search snippets.',
    draft.seo_title.length > 70 && 'SEO title is too long and may be truncated.',
    draft.seo_description.length < 120 && 'Meta description needs a stronger CTR-focused summary.',
    draft.seo_description.length > 160 && 'Meta description is too long.',
    !draft.image_alt_text && 'Add descriptive image alt text.',
    (meta.faq_section || []).length < 3 && 'Add at least three FAQ entries for rich snippet coverage.',
    !meta.comparison_paragraph && 'Add a comparison paragraph vs. a common alternative — this is what matches competitor content depth.',
    draft.description.length < 4000 && 'Description is thinner than the ~700-900 word target needed to match competitor content depth.',
    (meta.seo_keywords || []).length < 5 && 'Add primary and secondary SEO keywords.',
    draft.applications.length < 3 && 'Add more applications and use cases.',
    !meta.focus_keyword && 'Define a focus keyword for SEO targeting.',
    (meta.product_tags || []).length < 5 && 'Add at least 5 product tags for better indexing.',
    (meta.common_names_synonyms || []).length < 2 && 'Add common names or synonyms for broader search coverage.',
    !meta.material_composition && !meta.temperature_rating && 'Add technical attributes (Material Composition, Temperature Rating) if applicable.',
  ].filter(Boolean) as string[]
}

export default function ProductPublishingWorkspace({ product }: { product?: AdminProduct }) {
  const router = useRouter()
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [meta, setMeta] = useState<GeneratedMeta>({})
  const [categories, setCategories] = useState<AdminProductCategory[]>([])
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageUrl, setImageUrl] = useState('')
  const [knownSpecs, setKnownSpecs] = useState('')
  const [preview, setPreview] = useState<string | null>(null)
  const [urlState, setUrlState] = useState<'idle' | 'loading' | 'valid' | 'error'>('idle')
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [categoryModal, setCategoryModal] = useState(false)
  const [categoryDraft, setCategoryDraft] = useState({ name: '', slug: '', description: '', seo_title: '', seo_description: '' })

  useEffect(() => {
    getAdminCategories().then(setCategories).catch(() => setCategories([]))
  }, [])

  useEffect(() => {
    if (!product) return
    const schema = product.schema_data || {}
    setDraft({
      ...emptyDraft,
      ...product,
      category: product.category || null,
      image_alt_text: String(schema.image_alt_text || ''),
      schema_data: schema,
    })
    setPreview(product.image)
    setMeta({
      benefits: schema.benefits as string[] | undefined,
      features: schema.features as string[] | undefined,
      faq_section: schema.faq_section as GeneratedMeta['faq_section'],
      industries_served: schema.industries_served as string[] | undefined,
      internal_linking_suggestions: schema.internal_linking_suggestions as string[] | undefined,
      seo_keywords: schema.seo_keywords as string[] | undefined,
      image_alt_text: String(schema.image_alt_text || ''),
      opengraph_description: String(schema.opengraph_description || ''),
      product_tags: schema.product_tags as string[] | undefined,
      common_names_synonyms: schema.common_names_synonyms as string[] | undefined,
      focus_keyword: String(schema.focus_keyword || ''),
      material_composition: String(schema.material_composition || ''),
      temperature_rating: String(schema.temperature_rating || ''),
      density: String(schema.density || ''),
      thermal_conductivity: String(schema.thermal_conductivity || ''),
      compressive_strength: String(schema.compressive_strength || ''),
      dimensions_thickness: String(schema.dimensions_thickness || ''),
      standards_compliance: String(schema.standards_compliance || ''),
      installation_guidelines: String(schema.installation_guidelines || ''),
      comparison_paragraph: String(schema.comparison_paragraph || ''),
      properties: schema.properties as string[] | undefined,
      product_information_summary: String(schema.product_information_summary || ''),
      what_it_is: String(schema.what_it_is || ''),
      why_it_matters: String(schema.why_it_matters || ''),
      main_application: String(schema.main_application || ''),
      product_types: schema.product_types as string[] | undefined,
      why_buy_from_zenco: String(schema.why_buy_from_zenco || ''),
      packaging_options: schema.packaging_options as string[] | undefined,
      safe_handling_storage: String(schema.safe_handling_storage || ''),
      quality_assurance: String(schema.quality_assurance || ''),
    })
  }, [product])

  useEffect(() => {
    if (!imageUrl) {
      setUrlState('idle')
      if (!imageFile && !product?.image) setPreview(null)
      return
    }
    setUrlState('loading')
    setPreview(imageUrl)
  }, [imageUrl, imageFile, product?.image])

  const score = useMemo(() => calculateSeoScore(draft, meta, Boolean(preview || product?.image)), [draft, meta, preview, product?.image])
  const suggestions = useMemo(() => seoSuggestions(draft, meta, Boolean(preview || product?.image)), [draft, meta, preview, product?.image])

  const setField = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft(prev => ({ ...prev, [key]: value }))
  }

  const chooseCategoryPreset = (name: string) => {
    const existing = categories.find(cat => cat.name.toLowerCase() === name.toLowerCase())
    if (existing) {
      setField('category', existing.id)
      return
    }

    const slug = slugify(name)
    setCategoryDraft({
      name,
      slug,
      description: categoryPresetDescription(name),
      seo_title: `${name} Supplier Kenya`,
      seo_description: `${name} supplied by Zenco Systems Ltd across Kenya and East Africa.`,
    })
    setCategoryModal(true)
  }

  const applyGenerated = (generated: any) => {
    // Handle both old and new API response formats
    const productName = cleanGeneratedProductName(generated.product_title || generated.product_name || generated.name || draft.name)
    const shortDesc = generated.short_product_description || generated.short_description || generated.product_summary || draft.short_description
    const longDesc = generated.product_description || generated.long_description || generated.full_product_description || draft.description
    const overview = generated.product_overview || draft.overview
    const generatedSeoTitle = generated.seo_title || ''
    const metaDesc = generated.meta_description || generated.seo_meta_description || draft.seo_description
    const slug = generated.seo_slug || generated.url_slug || generated.slug || generated.slug_suggestions?.[0] || productName
    
    // Extract product attributes if available
    const attrs = generated.product_attributes || {}
    const applications = generated.product_attributes?.applications || generated.applications || draft.applications
    const industryUse = asArray(generated.product_attributes?.industry_use || generated.industries_served)
    const packagingValue = generated.product_attributes?.packaging || generated.packaging || draft.packaging || 'Confirm packaging'
    const packaging = Array.isArray(packagingValue) ? packagingValue.join(', ') : (packagingValue || '')
    const synonyms = asArray(generated.common_names_synonyms)

    const nextMeta: GeneratedMeta = {
      benefits: asArray(generated.benefits),
      features: asArray(generated.features),
      faq_section: Array.isArray(generated.faq_section) ? generated.faq_section : [],
      industries_served: industryUse,
      internal_linking_suggestions: asArray(generated.internal_linking_suggestions),
      seo_keywords: asArray(generated.seo_keywords).length ? asArray(generated.seo_keywords) : asArray(generated.focus_keyword),
      image_alt_text: cleanGeneratedProductName(generated.image_alt_text || ''),
      opengraph_description: generated.opengraph_description || '',
      schema_friendly_content: generated.schema_friendly_content || {},
      safety_considerations: asArray(generated.safety_considerations),
      category_suggestions: asArray(generated.category_suggestions),
      product_tags: asArray(generated.product_tags),
      common_names_synonyms: synonyms,
      focus_keyword: generated.focus_keyword || '',
      material_composition: attrs.material_composition || '',
      temperature_rating: attrs.temperature_rating || '',
      density: attrs.density || '',
      thermal_conductivity: attrs.thermal_conductivity || '',
      compressive_strength: attrs.compressive_strength || '',
      dimensions_thickness: attrs.dimensions_thickness || '',
      standards_compliance: attrs.standards_compliance || '',
      installation_guidelines: attrs.installation_guidelines || '',
      technical_data_sheet: generated.technical_data_sheet || generated.tds || attrs.technical_data_sheet || {},
      comparison_paragraph: generated.comparison_paragraph || '',
      properties: asArray(generated.properties),
      product_information_summary: generated.product_information_summary || '',
      what_it_is: generated.what_it_is || '',
      why_it_matters: generated.why_it_matters || '',
      main_application: generated.main_application || '',
      product_types: asArray(generated.product_types),
      why_buy_from_zenco: generated.why_buy_from_zenco || '',
      packaging_options: asArray(generated.packaging_options),
      safe_handling_storage: generated.safe_handling_storage || '',
      quality_assurance: generated.quality_assurance || '',
    }
    
    setMeta(nextMeta)
    setDraft(prev => ({
      ...prev,
      name: limit(productName, 255),
      slug: slugify(cleanGeneratedProductName(slug)),
      short_description: limit(shortDesc, 700),
      description: longDesc,
      overview,
      seo_title: limit(cleanGeneratedProductName(generatedSeoTitle || productName), 70),
      seo_description: limit(metaDesc, 160),
      specifications: {
        ...(synonyms.length ? { 'Synonyms': synonyms.join(', ') } : {}),
        ...(attrs.material_composition ? { 'Material Composition': attrs.material_composition } : {}),
        ...(attrs.temperature_rating ? { 'Temperature Rating': attrs.temperature_rating } : {}),
        ...(attrs.density ? { 'Density': attrs.density } : {}),
        ...(attrs.thermal_conductivity ? { 'Thermal Conductivity': attrs.thermal_conductivity } : {}),
        ...(attrs.compressive_strength ? { 'Compressive Strength': attrs.compressive_strength } : {}),
        ...(attrs.dimensions_thickness ? { 'Dimensions & Thickness': attrs.dimensions_thickness } : {}),
        ...(attrs.standards_compliance ? { 'Standards Compliance': attrs.standards_compliance } : {}),
        ...(attrs.installation_guidelines ? { 'Installation Guidelines': attrs.installation_guidelines } : {}),
        ...prev.specifications,
      },
      applications: Array.isArray(applications) ? applications : prev.applications,
      packaging,
      image_alt_text: cleanGeneratedProductName(generated.image_alt_text || prev.image_alt_text),
      schema_data: {
        ...prev.schema_data,
        ...nextMeta,
        focus_keyword: generated.focus_keyword || '',
        product_tags: generated.product_tags || [],
        common_names_synonyms: synonyms,
        ai_generated_at: new Date().toISOString(),
      },
    }))
  }

  const generate = async () => {
    if (!imageFile && !imageUrl) {
      setMessage('Upload an image or paste a direct image URL first.')
      return
    }
    setGenerating(true)
    setMessage('')
    try {
      const result = await generateProductContent({
        image: imageFile || undefined,
        image_url: imageFile ? undefined : imageUrl,
        prompt: knownSpecs.trim() || undefined,
      })
      applyGenerated(JSON.parse(result.content))
      
      // Build success message with generated fields summary
      const generated = JSON.parse(result.content)
      const fields = [
        generated.product_title && '✓ Product Title',
        generated.product_description && '✓ Description',
        (generated.features && generated.features.length > 0) && `✓ Features (${generated.features.length})`,
        (generated.benefits && generated.benefits.length > 0) && `✓ Benefits (${generated.benefits.length})`,
        (generated.properties && generated.properties.length > 0) && `✓ Properties (${generated.properties.length})`,
        (generated.faq_section && generated.faq_section.length > 0) && `✓ FAQ (${generated.faq_section.length})`,
        generated.comparison_paragraph && '✓ Comparison Paragraph',
        generated.why_buy_from_zenco && '✓ Why Buy From Zenco',
        (generated.seo_keywords && generated.seo_keywords.length > 0) && `✓ SEO Keywords (${generated.seo_keywords.length})`,
        (generated.internal_linking_suggestions && generated.internal_linking_suggestions.length > 0) && `✓ Internal Links (${generated.internal_linking_suggestions.length})`,
        generated.product_attributes && '✓ Technical Attributes',
      ].filter(Boolean).join(' • ')
      
      setMessage(`AI generated complete product profile. ${fields}. Review, refine, then publish.`)
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Generation failed.')
    } finally {
      setGenerating(false)
    }
  }

  const saveCategory = async () => {
    const slug = categoryDraft.slug || slugify(categoryDraft.name)
    const existing = categories.find(cat =>
      cat.name.toLowerCase() === categoryDraft.name.toLowerCase()
      || cat.slug.toLowerCase() === slug.toLowerCase()
    )

    if (existing) {
      setField('category', existing.id)
      setCategoryModal(false)
      setCategoryDraft({ name: '', slug: '', description: '', seo_title: '', seo_description: '' })
      setMessage(`Using existing category: ${existing.name}.`)
      return
    }

    try {
      const created = await createProductCategory({
        ...categoryDraft,
        slug,
      })
      setCategories(prev => {
        const exists = prev.some(cat => cat.id === created.id || cat.slug.toLowerCase() === created.slug.toLowerCase())
        return (exists ? prev : [...prev, created]).sort((a, b) => a.name.localeCompare(b.name))
      })
      setField('category', created.id)
      setCategoryModal(false)
      setCategoryDraft({ name: '', slug: '', description: '', seo_title: '', seo_description: '' })
      setMessage(`Using category: ${created.name}.`)
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not save category.')
    }
  }

  const save = async (status: 'draft' | 'published') => {
    setSaving(true)
    setMessage('')
    try {
      const payload: ProductFormData = {
        ...draft,
        status,
        name: limit(draft.name, 255),
        slug: slugify(draft.slug || draft.name),
        short_description: limit(draft.short_description, 700),
        overview: draft.overview,
        seo_title: limit(draft.seo_title || draft.name, 70),
        seo_description: limit(draft.seo_description || draft.short_description, 160),
        schema_data: {
          ...(draft.schema_data || {}),
          ...meta,
          image_alt_text: draft.image_alt_text,
          seo_score: score,
        },
      }
      const saved = product ? await updateProduct(product.id, payload) : await createProduct(payload)
      if (imageFile) await uploadProductImage(saved.id, imageFile)
      if (!imageFile && imageUrl) await importProductImage(saved.id, imageUrl)
      router.push('/admin/products')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not save product.')
    } finally {
      setSaving(false)
    }
  }

  const input = 'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-950 placeholder:text-gray-500 focus:border-[#0C094D] focus:outline-none focus:ring-2 focus:ring-[#0C094D]/15 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:placeholder:text-gray-400 dark:focus:border-[#F26C0C]'
  const label = 'mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-700 dark:text-gray-300'

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/products" className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-950 dark:text-white">{product ? 'Edit Product' : 'AI Product Publisher'}</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">Image-first product creation with SEO validation and Cloudinary-ready media.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => save('draft')} disabled={saving} className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-800 hover:bg-gray-50 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100">
            <Save size={16} /> Draft
          </button>
          <button onClick={() => save('published')} disabled={saving || score < 55} className="inline-flex items-center gap-2 rounded-lg bg-[#0C094D] px-4 py-2 text-sm font-bold text-white hover:bg-[#17135f] disabled:opacity-50 dark:bg-[#F26C0C] dark:hover:bg-orange-600">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />} Publish
          </button>
        </div>
      </div>

      {message && <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">{message}</div>}

      <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)_320px]">
        <aside className="space-y-4">
          <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-950">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-gray-950 dark:text-white"><ImageIcon size={16} /> Product Image</h2>
            <label className="relative flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-4 text-center hover:border-[#F26C0C] dark:border-gray-700 dark:bg-gray-900">
              {preview ? (
                <img src={preview} alt={draft.image_alt_text || 'Product preview'} onLoad={() => setUrlState(imageUrl ? 'valid' : 'idle')} onError={() => setUrlState('error')} className="max-h-56 w-full rounded-md object-contain" />
              ) : (
                <div className="space-y-2 text-gray-600 dark:text-gray-300">
                  <Upload className="mx-auto" size={24} />
                  <p className="text-sm font-bold">Upload product image</p>
                  <p className="text-xs">PNG, JPG, or WebP</p>
                </div>
              )}
              <input type="file" accept="image/*" className="absolute inset-0 opacity-0" onChange={e => {
                const file = e.target.files?.[0]
                if (!file) return
                setImageFile(file)
                setImageUrl('')
                setPreview(URL.createObjectURL(file))
              }} />
            </label>
            <div className="mt-3">
              <label className={label}>Or paste direct image URL</label>
              <input value={imageUrl} onChange={e => { setImageFile(null); setImageUrl(e.target.value) }} placeholder="https://example.com/product.jpg" className={input} />
              <p className={`mt-2 text-xs font-semibold ${urlState === 'error' ? 'text-red-600 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'}`}>
                {urlState === 'loading' && 'Validating image URL...'}
                {urlState === 'valid' && 'Image URL validated. It will be imported to Cloudinary on save.'}
                {urlState === 'error' && 'This image URL could not be loaded.'}
                {urlState === 'idle' && 'The preview appears as soon as a URL is entered.'}
              </p>
            </div>
            <div className="mt-3">
              <label className={label}>Known specifications (optional)</label>
              <textarea
                value={knownSpecs}
                onChange={e => setKnownSpecs(e.target.value)}
                rows={3}
                placeholder="Paste real supplier spec sheet figures or the exact product/model name here — the AI will use these as ground truth instead of estimating them from the photo."
                className={`${input} resize-y`}
              />
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                Without this, technical specs (temperature rating, density, etc.) are AI-estimated typical values for the material class — always verify before publishing.
              </p>
            </div>
            <button onClick={generate} disabled={generating || urlState === 'error'} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#F26C0C] px-4 py-2.5 text-sm font-extrabold text-white hover:bg-orange-600 disabled:opacity-60">
              {generating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} Generate Product
            </button>
          </section>

          <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-950">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-extrabold text-gray-950 dark:text-white"><Search size={16} /> SEO Score</h2>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-black text-[#0C094D] dark:text-[#F26C0C]">{score}</span>
              <span className="pb-1 text-sm font-bold text-gray-500">/100</span>
            </div>
            <div className="mt-3 h-2 rounded-full bg-gray-100 dark:bg-gray-800">
              <div className="h-full rounded-full bg-[#F26C0C]" style={{ width: `${score}%` }} />
            </div>
            <div className="mt-3 space-y-2">
              {suggestions.slice(0, 5).map(item => <p key={item} className="text-xs text-gray-600 dark:text-gray-300">{item}</p>)}
              {!suggestions.length && <p className="text-xs font-semibold text-green-700 dark:text-green-400">SEO checks look publication-ready.</p>}
            </div>
          </section>
        </aside>

        <main className="space-y-4">
          <section className="grid gap-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-950 md:grid-cols-2">
            <div>
              <label className={label}>Product Name</label>
              <input value={draft.name} onChange={e => { setField('name', e.target.value); if (!draft.slug) setField('slug', slugify(e.target.value)) }} className={input} />
            </div>
            <div>
              <label className={label}>SEO Slug</label>
              <input value={draft.slug} onChange={e => setField('slug', slugify(e.target.value))} className={input} />
            </div>
            <div className="md:col-span-2">
              <label className={label}>Intro (renders under the H1 — 4-6 sentences)</label>
              <textarea value={draft.short_description} onChange={e => setField('short_description', e.target.value)} rows={3} className={`${input} resize-y`} />
            </div>
            <div className="md:col-span-2">
              <label className={label}>Full Product Description</label>
              <textarea value={draft.description} onChange={e => setField('description', e.target.value)} rows={8} className={`${input} resize-y`} />
            </div>
            <div className="md:col-span-2">
              <label className={label}>Overview (buying-guide section — 350-450 words, replaces "Available Across..." block)</label>
              <textarea value={draft.overview} onChange={e => setField('overview', e.target.value)} rows={8} className={`${input} resize-y`} />
            </div>
            <div className="md:col-span-2">
              <label className={label}>Comparison Paragraph (vs. common alternative)</label>
              <textarea value={meta.comparison_paragraph || ''} onChange={e => setMeta(prev => ({ ...prev, comparison_paragraph: e.target.value }))} rows={4} className={`${input} resize-y`} placeholder="e.g. When to choose this over the common substitute/adjacent grade, and when the alternative is the better pick." />
            </div>
          </section>

          <section className="grid gap-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-950 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={label}>Product Information Summary</label>
              <textarea value={meta.product_information_summary || ''} onChange={e => setMeta(prev => ({ ...prev, product_information_summary: e.target.value }))} rows={2} className={`${input} resize-y`} placeholder="40-60 word scannable snapshot: material class, primary use, key spec." />
            </div>
            <div>
              <label className={label}>What It Is</label>
              <textarea value={meta.what_it_is || ''} onChange={e => setMeta(prev => ({ ...prev, what_it_is: e.target.value }))} rows={4} className={`${input} resize-y`} />
            </div>
            <div>
              <label className={label}>Why It Matters</label>
              <textarea value={meta.why_it_matters || ''} onChange={e => setMeta(prev => ({ ...prev, why_it_matters: e.target.value }))} rows={4} className={`${input} resize-y`} />
            </div>
            <div className="md:col-span-2">
              <label className={label}>Main Application</label>
              <textarea value={meta.main_application || ''} onChange={e => setMeta(prev => ({ ...prev, main_application: e.target.value }))} rows={3} className={`${input} resize-y`} placeholder="The single headline use case for this product." />
            </div>
            <div className="md:col-span-2">
              <label className={label}>Why Buy From Zenco</label>
              <textarea value={meta.why_buy_from_zenco || ''} onChange={e => setMeta(prev => ({ ...prev, why_buy_from_zenco: e.target.value }))} rows={3} className={`${input} resize-y`} />
            </div>
            <TextList title="Product Types (where applicable)" value={lines(meta.product_types)} onChange={value => setMeta(prev => ({ ...prev, product_types: splitLines(value) }))} inputClass={input} />
            <TextList title="Available Packaging Options" value={lines(meta.packaging_options)} onChange={value => setMeta(prev => ({ ...prev, packaging_options: splitLines(value) }))} inputClass={input} />
            <div>
              <label className={label}>Safe Handling & Storage</label>
              <textarea value={meta.safe_handling_storage || ''} onChange={e => setMeta(prev => ({ ...prev, safe_handling_storage: e.target.value }))} rows={4} className={`${input} resize-y`} />
            </div>
            <div>
              <label className={label}>Quality Assurance</label>
              <textarea value={meta.quality_assurance || ''} onChange={e => setMeta(prev => ({ ...prev, quality_assurance: e.target.value }))} rows={4} className={`${input} resize-y`} />
            </div>
          </section>

          <section className="grid gap-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-950 md:grid-cols-2">
            <TextList title="Features" value={lines(meta.features)} onChange={value => setMeta(prev => ({ ...prev, features: splitLines(value) }))} inputClass={input} />
            <TextList title="Benefits" value={lines(meta.benefits)} onChange={value => setMeta(prev => ({ ...prev, benefits: splitLines(value) }))} inputClass={input} />
            <TextList title="Properties (15)" value={lines(meta.properties)} onChange={value => setMeta(prev => ({ ...prev, properties: splitLines(value) }))} inputClass={input} />
            <TextList title="Applications (15)" value={lines(draft.applications)} onChange={value => setField('applications', splitLines(value))} inputClass={input} />
            <TextList title="Industries Served" value={lines(meta.industries_served)} onChange={value => setMeta(prev => ({ ...prev, industries_served: splitLines(value) }))} inputClass={input} />
            <KeyValueEditor specs={draft.specifications} setSpecs={specifications => setField('specifications', specifications)} inputClass={input} />
            <FaqEditor items={meta.faq_section || []} onChange={faq_section => setMeta(prev => ({ ...prev, faq_section }))} inputClass={input} />
          </section>

          <section className="grid gap-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-950 md:grid-cols-2">
            <div>
              <label className={label}>Focus Keyword (SEO)</label>
              <input value={meta.focus_keyword || ''} onChange={e => setMeta(prev => ({ ...prev, focus_keyword: e.target.value }))} placeholder="Primary SEO keyword" className={input} />
            </div>
            <div>
              <label className={label}>Material Composition</label>
              <input value={meta.material_composition || ''} onChange={e => setMeta(prev => ({ ...prev, material_composition: e.target.value }))} placeholder="e.g., Alumina-Silica fibers" className={input} />
            </div>
            <div>
              <label className={label}>Temperature Rating</label>
              <input value={meta.temperature_rating || ''} onChange={e => setMeta(prev => ({ ...prev, temperature_rating: e.target.value }))} placeholder="e.g., 1260°C" className={input} />
            </div>
            <div>
              <label className={label}>Density</label>
              <input value={meta.density || ''} onChange={e => setMeta(prev => ({ ...prev, density: e.target.value }))} placeholder="e.g., 128 kg/m³" className={input} />
            </div>
            <div>
              <label className={label}>Thermal Conductivity</label>
              <input value={meta.thermal_conductivity || ''} onChange={e => setMeta(prev => ({ ...prev, thermal_conductivity: e.target.value }))} placeholder="e.g., 0.042 W/m·K at 200°C" className={input} />
            </div>
            <div>
              <label className={label}>Compressive Strength</label>
              <input value={meta.compressive_strength || ''} onChange={e => setMeta(prev => ({ ...prev, compressive_strength: e.target.value }))} placeholder="e.g., ≥ 0.5 MPa" className={input} />
            </div>
            <div>
              <label className={label}>Dimensions & Thickness</label>
              <input value={meta.dimensions_thickness || ''} onChange={e => setMeta(prev => ({ ...prev, dimensions_thickness: e.target.value }))} placeholder="e.g., 50mm thickness, 610x7200mm" className={input} />
            </div>
            <div>
              <label className={label}>Standards Compliance</label>
              <input value={meta.standards_compliance || ''} onChange={e => setMeta(prev => ({ ...prev, standards_compliance: e.target.value }))} placeholder="e.g., ASTM C892" className={input} />
            </div>
            <div>
              <label className={label}>Installation Guidelines</label>
              <input value={meta.installation_guidelines || ''} onChange={e => setMeta(prev => ({ ...prev, installation_guidelines: e.target.value }))} placeholder="e.g., Secure using SS310 anchors" className={input} />
            </div>
            <TextList title="Product Tags" value={(meta.product_tags || []).join('\n')} onChange={value => setMeta(prev => ({ ...prev, product_tags: splitLines(value) }))} inputClass={input} />
            <TextList title="Synonyms & Common Names" value={(meta.common_names_synonyms || []).join('\n')} onChange={value => setMeta(prev => ({ ...prev, common_names_synonyms: splitLines(value) }))} inputClass={input} />
          </section>

          <section className="grid gap-4 rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-950 md:grid-cols-2">
            <div>
              <label className={label}>SEO Title</label>
              <input value={draft.seo_title} onChange={e => setField('seo_title', e.target.value)} className={input} maxLength={70} />
            </div>
            <div>
              <label className={label}>SEO Keywords</label>
              <input value={(meta.seo_keywords || []).join(', ')} onChange={e => setMeta(prev => ({ ...prev, seo_keywords: e.target.value.split(',').map(v => v.trim()).filter(Boolean) }))} className={input} />
            </div>
            <div>
              <label className={label}>Meta Description</label>
              <textarea value={draft.seo_description} onChange={e => setField('seo_description', e.target.value)} rows={3} className={`${input} resize-none`} maxLength={160} />
            </div>
            <div>
              <label className={label}>Image Alt Text</label>
              <textarea value={draft.image_alt_text} onChange={e => setField('image_alt_text', e.target.value)} rows={3} className={`${input} resize-none`} />
            </div>
          </section>
        </main>

        <aside className="space-y-4">
          <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-950">
            <h2 className="mb-3 text-sm font-extrabold text-gray-950 dark:text-white">Publishing</h2>
            <label className={label}>Category</label>
            <div className="flex gap-2">
              <select value={draft.category || ''} onChange={e => setField('category', e.target.value || null)} className={input}>
                <option value="">No category</option>
                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
              <button onClick={() => setCategoryModal(true)} className="rounded-lg border border-gray-200 p-2 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800" aria-label="Create category">
                <Plus size={18} />
              </button>
            </div>
            <div className="mt-3">
              <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-gray-500">Recommended category options</p>
              <div className="flex flex-wrap gap-1.5">
                {PRODUCT_CATEGORIES.map(cat => {
                  const existing = categories.find(item => item.name.toLowerCase() === cat.name.toLowerCase())
                  const active = existing?.id === draft.category
                  return (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => chooseCategoryPreset(cat.name)}
                      className={`rounded-md border px-2.5 py-1.5 text-[11px] font-bold transition ${
                        active
                          ? 'border-[#F26C0C] bg-[#F26C0C] text-white'
                          : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-[#F26C0C] hover:text-[#F26C0C] dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200'
                      }`}
                      title={existing ? 'Select existing category' : 'Create this category'}
                    >
                      {cat.name}
                    </button>
                  )
                })}
              </div>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Pick a preset or use the + button to add a custom category.</p>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label className={label}>Status</label>
                <select value={draft.status} onChange={e => setField('status', e.target.value as Draft['status'])} className={input}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className={label}>Availability</label>
                <select value={draft.availability} onChange={e => setField('availability', e.target.value as Draft['availability'])} className={input}>
                  <option value="in_stock">In stock</option>
                  <option value="limited">Limited</option>
                  <option value="out_of_stock">Out of stock</option>
                  <option value="on_order">On order</option>
                </select>
              </div>
              <div>
                <label className={label}>Packaging</label>
                <input value={draft.packaging} onChange={e => setField('packaging', e.target.value)} className={input} />
              </div>
              <div>
                <label className={label}>Stock</label>
                <input type="number" value={draft.stock_quantity} onChange={e => setField('stock_quantity', Number(e.target.value))} className={input} />
              </div>
            </div>
            <label className="mt-4 flex items-center gap-2 text-sm font-bold text-gray-800 dark:text-gray-100">
              <input type="checkbox" checked={draft.is_featured} onChange={e => setField('is_featured', e.target.checked)} className="h-4 w-4 accent-[#F26C0C]" />
              Featured product
            </label>
          </section>

          <section className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-950">
            <h2 className="mb-3 text-sm font-extrabold text-gray-950 dark:text-white">Internal Links & SEO</h2>
            <div className="space-y-4">
              <div>
                <label className={label}>Internal Linking Suggestions</label>
                <div className="space-y-2">
                  {(meta.internal_linking_suggestions || []).map((item, idx) => {
                    const isExternal = item.startsWith('http://') || item.startsWith('https://')
                    return (
                    <div key={idx} className="flex items-center justify-between rounded-md bg-blue-50 px-2.5 py-1.5 dark:bg-blue-950/30">
                      {isExternal ? (
                        <a href={item} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-300">
                          {item}
                        </a>
                      ) : (
                        <a href={item} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-blue-700 hover:underline dark:text-blue-300">
                          {item}
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => setMeta(prev => ({ ...prev, internal_linking_suggestions: (prev.internal_linking_suggestions || []).filter((_, i) => i !== idx) }))}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-200"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    )
                  })}
                  {!(meta.internal_linking_suggestions || []).length && <p className="text-xs text-gray-500 dark:text-gray-400">No internal linking suggestions. Add them after generation.</p>}
                </div>
                <textarea
                  placeholder="Add internal linking suggestions (one per line, e.g., /products/related-product, /industries/manufacturing)"
                  value={(meta.internal_linking_suggestions || []).join('\n')}
                  onChange={e => setMeta(prev => ({ ...prev, internal_linking_suggestions: splitLines(e.target.value) }))}
                  rows={3}
                  className={`${input} resize-y mt-2`}
                />
              </div>

              {meta.category_suggestions && meta.category_suggestions.length > 0 && (
                <div>
                  <label className={label}>Category Suggestions</label>
                  <div className="space-y-2">
                    {meta.category_suggestions.map((item, idx) => (
                      <span key={idx} className="block rounded-md bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 dark:bg-amber-950/30 dark:text-amber-300">{item}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>

      {categoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-lg border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-800 dark:bg-gray-950">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-gray-950 dark:text-white">Create Category</h2>
              <button onClick={() => setCategoryModal(false)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"><X size={18} /></button>
            </div>
            <div className="mb-4">
              <label className={label}>Use category option</label>
              <select
                value={PRODUCT_CATEGORIES.some(cat => cat.name === categoryDraft.name) ? categoryDraft.name : ''}
                onChange={e => {
                  const name = e.target.value
                  if (!name) return
                  setCategoryDraft({
                    name,
                    slug: slugify(name),
                    description: categoryPresetDescription(name),
                    seo_title: `${name} Supplier Kenya`,
                    seo_description: `${name} supplied by Zenco Systems Ltd across Kenya and East Africa.`,
                  })
                }}
                className={input}
              >
                <option value="">Custom category</option>
                {PRODUCT_CATEGORIES.map(cat => <option key={cat.slug} value={cat.name}>{cat.name}</option>)}
              </select>
            </div>
            <div className="space-y-3">
              {(['name', 'slug', 'description', 'seo_title', 'seo_description'] as const).map(key => (
                <div key={key}>
                  <label className={label}>{key.replaceAll('_', ' ')}</label>
                  <input value={categoryDraft[key]} onChange={e => setCategoryDraft(prev => ({ ...prev, [key]: key === 'slug' ? slugify(e.target.value) : e.target.value }))} className={input} />
                </div>
              ))}
            </div>
            <button onClick={saveCategory} disabled={!categoryDraft.name} className="mt-5 w-full rounded-lg bg-[#0C094D] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50 dark:bg-[#F26C0C]">Add Category</button>
          </div>
        </div>
      )}
    </div>
  )
}

function TextList({ title, value, onChange, inputClass }: { title: string; value: string; onChange: (value: string) => void; inputClass: string }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-700 dark:text-gray-300">{title}</label>
      <textarea value={value} onChange={e => onChange(e.target.value)} rows={6} className={`${inputClass} resize-y`} />
    </div>
  )
}

function FaqEditor({ items, onChange, inputClass }: {
  items: { question: string; answer: string }[] | string[]
  onChange: (items: { question: string; answer: string }[]) => void
  inputClass: string
}) {
  const normalized: { question: string; answer: string }[] = (Array.isArray(items) ? items : []).map(item =>
    typeof item === 'string' ? { question: item, answer: '' } : item
  )
  const update = (index: number, field: 'question' | 'answer', value: string) => {
    const next = [...normalized]
    next[index] = { ...next[index], [field]: value }
    onChange(next)
  }
  const remove = (index: number) => onChange(normalized.filter((_, i) => i !== index))
  const add = () => onChange([...normalized, { question: '', answer: '' }])

  return (
    <div className="md:col-span-2">
      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-700 dark:text-gray-300">FAQ (15)</label>
      <div className="space-y-2">
        {normalized.map((item, index) => (
          <div key={index} className="grid gap-2 rounded-md border border-gray-200 p-2 dark:border-gray-700 md:grid-cols-[1fr_1fr_auto]">
            <input value={item.question} placeholder="Question" onChange={e => update(index, 'question', e.target.value)} className={inputClass} />
            <input value={item.answer} placeholder="Answer" onChange={e => update(index, 'answer', e.target.value)} className={inputClass} />
            <button type="button" onClick={() => remove(index)} aria-label="Remove FAQ item" className="rounded-md border border-gray-200 px-2 text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">
              <X size={14} />
            </button>
          </div>
        ))}
        {!normalized.length && <p className="text-xs text-gray-500 dark:text-gray-400">No FAQ items. Generate with AI or add one below.</p>}
      </div>
      <button type="button" onClick={add} className="mt-2 text-xs font-bold text-[#F26C0C]">Add FAQ item</button>
    </div>
  )
}

function KeyValueEditor({ specs, setSpecs, inputClass }: { specs: Record<string, string>; setSpecs: (specs: Record<string, string>) => void; inputClass: string }) {
  const rows = Object.entries(specs).length ? Object.entries(specs) : [['', '']]
  return (
    <div className="md:col-span-2">
      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-gray-700 dark:text-gray-300">Technical Specifications</label>
      <div className="space-y-2">
        {rows.map(([key, value], index) => (
          <div key={`${key}-${index}`} className="grid gap-2 md:grid-cols-2">
            <input value={key} placeholder="Property" onChange={e => {
              const next = [...rows]
              next[index] = [e.target.value, value]
              setSpecs(Object.fromEntries(next.filter(([k, v]) => k || v)))
            }} className={inputClass} />
            <input value={value} placeholder="Value" onChange={e => {
              const next = [...rows]
              next[index] = [key, e.target.value]
              setSpecs(Object.fromEntries(next.filter(([k, v]) => k || v)))
            }} className={inputClass} />
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setSpecs({ ...specs, '': '' })} className="mt-2 text-xs font-bold text-[#F26C0C]">Add specification</button>
    </div>
  )
}
