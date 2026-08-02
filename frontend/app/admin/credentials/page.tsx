'use client'

import { useEffect, useState } from 'react'
import {
  Award, MessageSquareQuote, Plus, Trash2, Eye, EyeOff, Star, AlertTriangle, Save, X,
} from 'lucide-react'
import ConfirmModal from '@/components/admin/ui/ConfirmModal'
import { useToast, useConfirm } from '@/lib/admin/hooks'
import {
  getAdminPartners, createPartner, updatePartner, deletePartner,
  getAdminTestimonials, createTestimonial, updateTestimonial, deleteTestimonial,
} from '@/lib/admin/api'
import type { AdminPartner, AdminTestimonial, PartnerType } from '@/lib/admin/types'

const PLACEHOLDER_MARKER = '[REPLACE]'

const PARTNER_TYPES: { value: PartnerType; label: string }[] = [
  { value: 'certification', label: 'Certification' },
  { value: 'supplier', label: 'Manufacturer / Supplier' },
  { value: 'distributor', label: 'Distributor' },
  { value: 'association', label: 'Association' },
  { value: 'client', label: 'Client Reference' },
]

const inputCls =
  'w-full px-3.5 py-2 text-xs bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 ' +
  'rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 ' +
  'focus:ring-[#0C094D]/20 transition-colors'
const labelCls = 'block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1'
const cardCls = 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl'

function isPlaceholder(value: string) {
  return value.startsWith(PLACEHOLDER_MARKER)
}

export default function AdminCredentialsPage() {
  const [tab, setTab] = useState<'credentials' | 'testimonials'>('credentials')
  const [partners, setPartners] = useState<AdminPartner[]>([])
  const [testimonials, setTestimonials] = useState<AdminTestimonial[]>([])
  const [loading, setLoading] = useState(true)
  const [editingPartner, setEditingPartner] = useState<AdminPartner | null>(null)
  const [editingTestimonial, setEditingTestimonial] = useState<AdminTestimonial | null>(null)
  const { success, error } = useToast()
  const { confirmState, confirm, closeConfirm, handleConfirm } = useConfirm()

  useEffect(() => {
    Promise.all([
      getAdminPartners().catch(() => []),
      getAdminTestimonials().catch(() => []),
    ]).then(([p, t]) => {
      setPartners(p)
      setTestimonials(t)
      setLoading(false)
    })
  }, [])

  const placeholderCount =
    partners.filter(p => isPlaceholder(p.name)).length +
    testimonials.filter(t => isPlaceholder(t.author_name)).length

  // ─── Partner handlers ───────────────────────────────────────────────────

  const handleSavePartner = async (partner: AdminPartner) => {
    if (isPlaceholder(partner.name) && partner.is_active) {
      error('Cannot publish a placeholder', 'Replace the [REPLACE] text with real details before activating.')
      return
    }
    try {
      const saved = await updatePartner(partner.id, {
        name: partner.name,
        url: partner.url,
        partner_type: partner.partner_type,
        description: partner.description,
        sort_order: partner.sort_order,
        is_active: partner.is_active,
      })
      setPartners(prev => prev.map(p => (p.id === saved.id ? saved : p)))
      setEditingPartner(null)
      success('Saved', `"${saved.name}" updated.`)
    } catch (e) {
      error('Save failed', e instanceof Error ? e.message : 'Unknown error')
    }
  }

  const handleAddPartner = async () => {
    try {
      const created = await createPartner({
        name: 'New credential',
        partner_type: 'certification',
        description: '',
        is_active: false,
        sort_order: partners.length + 1,
      })
      setPartners(prev => [...prev, created])
      setEditingPartner(created)
      success('Created', 'New credential added as inactive — fill it in and activate.')
    } catch (e) {
      error('Create failed', e instanceof Error ? e.message : 'Unknown error')
    }
  }

  const handleTogglePartnerActive = async (partner: AdminPartner) => {
    if (!partner.is_active && isPlaceholder(partner.name)) {
      error('Cannot publish a placeholder', 'Replace the [REPLACE] text with real details first.')
      return
    }
    try {
      const saved = await updatePartner(partner.id, { is_active: !partner.is_active })
      setPartners(prev => prev.map(p => (p.id === saved.id ? saved : p)))
      success(saved.is_active ? 'Published' : 'Unpublished', `"${saved.name}" is now ${saved.is_active ? 'live' : 'hidden'}.`)
    } catch (e) {
      error('Update failed', e instanceof Error ? e.message : 'Unknown error')
    }
  }

  const handleDeletePartner = (partner: AdminPartner) => {
    confirm('Delete credential', `Remove "${partner.name}"? This cannot be undone.`, async () => {
      await deletePartner(partner.id)
      setPartners(prev => prev.filter(p => p.id !== partner.id))
      success('Deleted', 'Credential removed.')
    })
  }

  // ─── Testimonial handlers ───────────────────────────────────────────────

  const handleSaveTestimonial = async (item: AdminTestimonial) => {
    if (isPlaceholder(item.author_name) && item.is_active) {
      error('Cannot publish a placeholder', 'Replace the [REPLACE] text with a real, attributable quote first.')
      return
    }
    try {
      const saved = await updateTestimonial(item.id, {
        author_name: item.author_name,
        author_role: item.author_role,
        company: item.company,
        text: item.text,
        rating: item.rating,
        industry: item.industry,
        is_featured: item.is_featured,
        is_active: item.is_active,
        sort_order: item.sort_order,
      })
      setTestimonials(prev => prev.map(t => (t.id === saved.id ? saved : t)))
      setEditingTestimonial(null)
      success('Saved', 'Testimonial updated.')
    } catch (e) {
      error('Save failed', e instanceof Error ? e.message : 'Unknown error')
    }
  }

  const handleAddTestimonial = async () => {
    try {
      const created = await createTestimonial({
        author_name: 'New testimonial',
        text: '',
        rating: 5,
        is_active: false,
        is_featured: false,
        sort_order: testimonials.length + 1,
      })
      setTestimonials(prev => [...prev, created])
      setEditingTestimonial(created)
      success('Created', 'New testimonial added as inactive.')
    } catch (e) {
      error('Create failed', e instanceof Error ? e.message : 'Unknown error')
    }
  }

  const handleDeleteTestimonial = (item: AdminTestimonial) => {
    confirm('Delete testimonial', `Remove the testimonial from "${item.author_name}"? This cannot be undone.`, async () => {
      await deleteTestimonial(item.id)
      setTestimonials(prev => prev.filter(t => t.id !== item.id))
      success('Deleted', 'Testimonial removed.')
    })
  }

  // ─── Render ─────────────────────────────────────────────────────────────

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Credentials &amp; Trust Signals</h1>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Certifications, manufacturer partnerships, client references, and testimonials. These are the
          E-E-A-T signals search engines and buyers use to judge whether the site is trustworthy.
        </p>
      </div>

      {placeholderCount > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-700/50 dark:bg-amber-900/20">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="text-xs leading-relaxed text-amber-900 dark:text-amber-200">
            <p className="font-bold">{placeholderCount} placeholder {placeholderCount === 1 ? 'entry' : 'entries'} still need real details.</p>
            <p className="mt-1">
              Anything marked <code className="rounded bg-amber-200/60 px-1 font-mono dark:bg-amber-800/40">{PLACEHOLDER_MARKER}</code> is
              inactive and will not appear on the site. Replace the text with genuine details, then activate it.
              Publishing invented certifications or testimonials is a legal and trust risk, so activation is
              blocked while the marker is present.
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 dark:border-gray-800">
        {([
          { key: 'credentials' as const, label: 'Certifications & Partners', icon: <Award size={15} />, count: partners.length },
          { key: 'testimonials' as const, label: 'Testimonials', icon: <MessageSquareQuote size={15} />, count: testimonials.length },
        ]).map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={[
              'flex items-center gap-2 px-4 py-2.5 text-xs font-semibold transition-colors border-b-2 -mb-px',
              tab === t.key
                ? 'border-[#F26C0C] text-[#F26C0C]'
                : 'border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200',
            ].join(' ')}
          >
            {t.icon}
            {t.label}
            <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <p className="py-10 text-center text-xs text-gray-400">Loading…</p>
      ) : tab === 'credentials' ? (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              onClick={handleAddPartner}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#F26C0C] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#d95e08]"
            >
              <Plus size={14} /> Add Credential
            </button>
          </div>

          {partners.length === 0 && (
            <div className={`${cardCls} p-10 text-center`}>
              <Award size={28} className="mx-auto text-gray-300" />
              <p className="mt-3 text-sm font-bold text-gray-700 dark:text-gray-200">No credentials yet</p>
              <p className="mt-1 text-xs text-gray-500">
                Add ISO certifications, manufacturer partnerships, and client references here.
              </p>
            </div>
          )}

          {partners.map(partner => {
            const editing = editingPartner?.id === partner.id
            const placeholder = isPlaceholder(partner.name)
            return (
              <div key={partner.id} className={`${cardCls} p-4 ${placeholder ? 'border-dashed border-amber-300 dark:border-amber-700/50' : ''}`}>
                {editing ? (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Name</label>
                        <input className={inputCls} value={editingPartner.name}
                          onChange={e => setEditingPartner({ ...editingPartner, name: e.target.value })} />
                      </div>
                      <div>
                        <label className={labelCls}>Type</label>
                        <select className={inputCls} value={editingPartner.partner_type}
                          onChange={e => setEditingPartner({ ...editingPartner, partner_type: e.target.value as PartnerType })}>
                          {PARTNER_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Description</label>
                      <textarea rows={2} className={inputCls} value={editingPartner.description}
                        onChange={e => setEditingPartner({ ...editingPartner, description: e.target.value })} />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>URL (optional)</label>
                        <input className={inputCls} value={editingPartner.url} placeholder="https://"
                          onChange={e => setEditingPartner({ ...editingPartner, url: e.target.value })} />
                      </div>
                      <div>
                        <label className={labelCls}>Sort order</label>
                        <input type="number" className={inputCls} value={editingPartner.sort_order}
                          onChange={e => setEditingPartner({ ...editingPartner, sort_order: Number(e.target.value) })} />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleSavePartner(editingPartner)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0C094D] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0C094D]/90">
                        <Save size={13} /> Save
                      </button>
                      <button onClick={() => setEditingPartner(null)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">
                        <X size={13} /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-gray-900 dark:text-white">{partner.name}</p>
                        <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                          {partner.partner_type_display}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          partner.is_active
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
                            : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                          {partner.is_active ? 'Live' : 'Hidden'}
                        </span>
                      </div>
                      {partner.description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{partner.description}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button onClick={() => handleTogglePartnerActive(partner)} title={partner.is_active ? 'Unpublish' : 'Publish'}
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800">
                        {partner.is_active ? <Eye size={15} /> : <EyeOff size={15} />}
                      </button>
                      <button onClick={() => setEditingPartner(partner)}
                        className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#0C094D] hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800">
                        Edit
                      </button>
                      <button onClick={() => handleDeletePartner(partner)} title="Delete"
                        className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              A testimonial appears publicly only when it is both <strong>Active</strong> and <strong>Featured</strong>.
            </p>
            <button
              onClick={handleAddTestimonial}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#F26C0C] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#d95e08]"
            >
              <Plus size={14} /> Add Testimonial
            </button>
          </div>

          {testimonials.length === 0 && (
            <div className={`${cardCls} p-10 text-center`}>
              <MessageSquareQuote size={28} className="mx-auto text-gray-300" />
              <p className="mt-3 text-sm font-bold text-gray-700 dark:text-gray-200">No testimonials yet</p>
              <p className="mt-1 text-xs text-gray-500">Add quotes from clients who have agreed to be named.</p>
            </div>
          )}

          {testimonials.map(item => {
            const editing = editingTestimonial?.id === item.id
            const placeholder = isPlaceholder(item.author_name)
            return (
              <div key={item.id} className={`${cardCls} p-4 ${placeholder ? 'border-dashed border-amber-300 dark:border-amber-700/50' : ''}`}>
                {editing ? (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelCls}>Author name</label>
                        <input className={inputCls} value={editingTestimonial.author_name}
                          onChange={e => setEditingTestimonial({ ...editingTestimonial, author_name: e.target.value })} />
                      </div>
                      <div>
                        <label className={labelCls}>Role</label>
                        <input className={inputCls} value={editingTestimonial.author_role}
                          onChange={e => setEditingTestimonial({ ...editingTestimonial, author_role: e.target.value })} />
                      </div>
                      <div>
                        <label className={labelCls}>Company</label>
                        <input className={inputCls} value={editingTestimonial.company}
                          onChange={e => setEditingTestimonial({ ...editingTestimonial, company: e.target.value })} />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Quote</label>
                      <textarea rows={3} className={inputCls} value={editingTestimonial.text}
                        onChange={e => setEditingTestimonial({ ...editingTestimonial, text: e.target.value })} />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelCls}>Industry</label>
                        <input className={inputCls} value={editingTestimonial.industry}
                          onChange={e => setEditingTestimonial({ ...editingTestimonial, industry: e.target.value })} />
                      </div>
                      <div>
                        <label className={labelCls}>Rating (1–5)</label>
                        <input type="number" min={1} max={5} className={inputCls} value={editingTestimonial.rating}
                          onChange={e => setEditingTestimonial({ ...editingTestimonial, rating: Number(e.target.value) })} />
                      </div>
                      <div>
                        <label className={labelCls}>Sort order</label>
                        <input type="number" className={inputCls} value={editingTestimonial.sort_order}
                          onChange={e => setEditingTestimonial({ ...editingTestimonial, sort_order: Number(e.target.value) })} />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300">
                        <input type="checkbox" checked={editingTestimonial.is_active}
                          onChange={e => setEditingTestimonial({ ...editingTestimonial, is_active: e.target.checked })} />
                        Active
                      </label>
                      <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300">
                        <input type="checkbox" checked={editingTestimonial.is_featured}
                          onChange={e => setEditingTestimonial({ ...editingTestimonial, is_featured: e.target.checked })} />
                        Featured (required to show publicly)
                      </label>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleSaveTestimonial(editingTestimonial)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0C094D] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0C094D]/90">
                        <Save size={13} /> Save
                      </button>
                      <button onClick={() => setEditingTestimonial(null)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 px-3.5 py-2 text-xs font-bold text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800">
                        <X size={13} /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-gray-900 dark:text-white">{item.author_name}</p>
                        {item.company && <span className="text-xs text-gray-500">— {item.company}</span>}
                        <span className="flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: item.rating }).map((_, i) => <Star key={i} size={11} fill="currentColor" />)}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          item.is_active && item.is_featured
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300'
                            : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                          {item.is_active && item.is_featured ? 'Live' : 'Hidden'}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-500 dark:text-gray-400">{item.text}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button onClick={() => setEditingTestimonial(item)}
                        className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#0C094D] hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800">
                        Edit
                      </button>
                      <button onClick={() => handleDeleteTestimonial(item)} title="Delete"
                        className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        onConfirm={handleConfirm}
        onCancel={closeConfirm}
        variant="danger"
      />
    </div>
  )
}
