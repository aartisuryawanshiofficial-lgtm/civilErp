import { useEffect, useRef, useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import { useFirm } from '../context/FirmContext'
import { getWebsiteContent, saveWebsiteContent, type WebsiteContent as WebsiteContentType } from '../lib/websiteContent'
import { newId } from '../lib/id'

export default function WebsiteContent() {
  const { firms } = useFirm()
  const [firmId, setFirmId] = useState('')
  const [content, setContent] = useState<WebsiteContentType | null>(null)
  const [heroImageFile, setHeroImageFile] = useState<File | null>(null)
  const [heroPreview, setHeroPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // `firms` loads asynchronously (a fetch, not instant) — default-select the
  // first firm once it arrives, rather than only at this component's first
  // render when the list is still empty.
  useEffect(() => {
    if (!firmId && firms.length > 0) setFirmId(firms[0].id)
  }, [firms, firmId])

  useEffect(() => {
    if (!firmId) return
    let cancelled = false
    setLoading(true)
    getWebsiteContent(firmId)
      .then((c) => {
        if (!cancelled) {
          setContent(c)
          setHeroImageFile(null)
          setHeroPreview(null)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [firmId])

  useEffect(() => {
    if (!heroImageFile) return
    const url = URL.createObjectURL(heroImageFile)
    setHeroPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [heroImageFile])

  if (!firmId) {
    return (
      <DashboardShell title="Super Admin">
        <p className="mt-6 text-sm text-slate-400">Add a firm first to manage its website content.</p>
      </DashboardShell>
    )
  }

  if (loading || !content) {
    return (
      <DashboardShell title="Super Admin">
        <p className="mt-6 text-sm text-slate-400">Loading…</p>
      </DashboardShell>
    )
  }

  function update(patch: Partial<WebsiteContentType>) {
    setContent((c) => (c ? { ...c, ...patch } : c))
  }

  async function handleSave() {
    if (!content) return
    setError('')
    setSaving(true)
    try {
      const saved = await saveWebsiteContent(firmId, content, heroImageFile ?? undefined)
      setContent(saved)
      setHeroImageFile(null)
      setHeroPreview(null)
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.')
    } finally {
      setSaving(false)
    }
  }

  function addService() {
    if (!content) return
    update({ services: [...content.services, 'New service'] })
  }

  function updateService(i: number, value: string) {
    if (!content) return
    const services = [...content.services]
    services[i] = value
    update({ services })
  }

  function removeService(i: number) {
    if (!content) return
    update({ services: content.services.filter((_, idx) => idx !== i) })
  }

  function addStat() {
    if (!content) return
    update({ stats: [...content.stats, { label: 'Years experience', value: '10+' }] })
  }

  function updateStat(i: number, patch: Partial<WebsiteContentType['stats'][number]>) {
    if (!content) return
    const stats = content.stats.map((s, idx) => (idx === i ? { ...s, ...patch } : s))
    update({ stats })
  }

  function removeStat(i: number) {
    if (!content) return
    update({ stats: content.stats.filter((_, idx) => idx !== i) })
  }

  function addWhyChooseUs() {
    if (!content) return
    update({ whyChooseUs: [...content.whyChooseUs, { title: 'New reason', description: '' }] })
  }

  function updateWhyChooseUs(i: number, patch: Partial<WebsiteContentType['whyChooseUs'][number]>) {
    if (!content) return
    const whyChooseUs = content.whyChooseUs.map((w, idx) => (idx === i ? { ...w, ...patch } : w))
    update({ whyChooseUs })
  }

  function removeWhyChooseUs(i: number) {
    if (!content) return
    update({ whyChooseUs: content.whyChooseUs.filter((_, idx) => idx !== i) })
  }

  function addTestimonial() {
    if (!content) return
    update({ testimonials: [...content.testimonials, { id: newId('test'), name: '', quote: '' }] })
  }

  function updateTestimonial(i: number, patch: Partial<WebsiteContentType['testimonials'][number]>) {
    if (!content) return
    const testimonials = content.testimonials.map((t, idx) => (idx === i ? { ...t, ...patch } : t))
    update({ testimonials })
  }

  function removeTestimonial(i: number) {
    if (!content) return
    update({ testimonials: content.testimonials.filter((_, idx) => idx !== i) })
  }

  function updateSocial(key: keyof WebsiteContentType['socialLinks'], value: string) {
    if (!content) return
    update({ socialLinks: { ...content.socialLinks, [key]: value } })
  }

  return (
    <DashboardShell title="Super Admin">
      <p className="mt-6 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
        Edit the public website that visitors see at your domain — hero, about, services, stats, testimonials and
        contact details. Everything here publishes live the moment you save.
      </p>

      <label className="mt-4 block max-w-xs">
        <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Firm</span>
        <select value={firmId} onChange={(e) => setFirmId(e.target.value)} className="input">
          {firms.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </label>

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          {/* Hero */}
          <Section title="Hero section">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Tagline (small text above headline)</span>
              <input value={content.tagline} onChange={(e) => update({ tagline: e.target.value })} className="input" placeholder="e.g. Architecture & Construction" />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Browser tab title</span>
              <input
                value={content.siteTitle}
                onChange={(e) => update({ siteTitle: e.target.value })}
                className="input"
                placeholder="e.g. Shivbuildcon — Building Dreams, Constructing Reality"
                maxLength={70}
              />
              <span className="mt-1 block text-xs text-slate-400">
                Shown in the browser tab and search results. Leave blank to fall back to the firm name and tagline.
              </span>
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Homepage headline</span>
              <input value={content.headline} onChange={(e) => update({ headline: e.target.value })} className="input" />
            </label>
            <div>
              <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Hero background image</span>
              <div className="flex items-center gap-3">
                {(heroPreview ?? content.heroImageUrl) && (
                  <img src={heroPreview ?? content.heroImageUrl ?? ''} alt="Hero preview" className="h-16 w-28 rounded-lg object-cover" />
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {content.heroImageUrl || heroPreview ? 'Replace image' : 'Upload image'}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setHeroImageFile(e.target.files?.[0] ?? null)}
                />
              </div>
            </div>
          </Section>

          {/* About */}
          <Section title="About section">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">About text</span>
              <textarea value={content.aboutText} onChange={(e) => update({ aboutText: e.target.value })} rows={3} className="input" />
            </label>
          </Section>

          {/* Services */}
          <Section title="Services" onAdd={addService}>
            <div className="space-y-2">
              {content.services.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input value={s} onChange={(e) => updateService(i, e.target.value)} className="input" />
                  <button onClick={() => removeService(i)} className="text-slate-400 hover:text-red-500">
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </Section>

          {/* Stats */}
          <Section title="Stats bar (e.g. 150+ Projects)" onAdd={addStat}>
            <div className="space-y-2">
              {content.stats.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input value={s.value} onChange={(e) => updateStat(i, { value: e.target.value })} placeholder="150+" className="input w-24" />
                  <input value={s.label} onChange={(e) => updateStat(i, { label: e.target.value })} placeholder="Projects completed" className="input" />
                  <button onClick={() => removeStat(i)} className="text-slate-400 hover:text-red-500">
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </Section>

          {/* Why choose us */}
          <Section title="Why choose us" onAdd={addWhyChooseUs}>
            <div className="space-y-2">
              {content.whyChooseUs.map((w, i) => (
                <div key={i} className="rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                  <input
                    value={w.title}
                    onChange={(e) => updateWhyChooseUs(i, { title: e.target.value })}
                    placeholder="Title"
                    className="input mb-1"
                  />
                  <textarea
                    value={w.description}
                    onChange={(e) => updateWhyChooseUs(i, { description: e.target.value })}
                    placeholder="Description"
                    rows={2}
                    className="input"
                  />
                  <button onClick={() => removeWhyChooseUs(i)} className="mt-1 text-xs text-red-500 hover:underline">
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </Section>

          {/* Testimonials */}
          <Section title="Testimonials" onAdd={addTestimonial}>
            <div className="space-y-2">
              {content.testimonials.map((t, i) => (
                <div key={t.id} className="rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                  <input
                    value={t.name}
                    onChange={(e) => updateTestimonial(i, { name: e.target.value })}
                    placeholder="Client name"
                    className="input mb-1"
                  />
                  <textarea
                    value={t.quote}
                    onChange={(e) => updateTestimonial(i, { quote: e.target.value })}
                    placeholder="Quote"
                    rows={2}
                    className="input"
                  />
                  <button onClick={() => removeTestimonial(i)} className="mt-1 text-xs text-red-500 hover:underline">
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </Section>

          {/* Contact & socials */}
          <Section title="Contact & social links">
            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Contact phone</span>
                <input value={content.contactPhone} onChange={(e) => update({ contactPhone: e.target.value })} className="input" />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Contact email</span>
                <input value={content.contactEmail} onChange={(e) => update({ contactEmail: e.target.value })} className="input" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <SocialInput label="Facebook URL" value={content.socialLinks.facebook ?? ''} onChange={(v) => updateSocial('facebook', v)} />
              <SocialInput label="Instagram URL" value={content.socialLinks.instagram ?? ''} onChange={(v) => updateSocial('instagram', v)} />
              <SocialInput label="LinkedIn URL" value={content.socialLinks.linkedin ?? ''} onChange={(v) => updateSocial('linkedin', v)} />
              <SocialInput label="YouTube URL" value={content.socialLinks.youtube ?? ''} onChange={(v) => updateSocial('youtube', v)} />
              <SocialInput label="WhatsApp number" value={content.socialLinks.whatsapp ?? ''} onChange={(v) => updateSocial('whatsapp', v)} />
            </div>
          </Section>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save & publish'}
            </button>
            {saved && <span className="text-sm text-emerald-600">Saved.</span>}
            {error && <span className="text-sm text-red-600">{error}</span>}
          </div>
        </div>

        <div className="h-fit rounded-xl border border-slate-200 bg-slate-950 p-4 font-mono text-xs text-emerald-300 lg:sticky lg:top-6">
          <p className="mb-2 text-slate-400"># GET /api/public/firms/{firmId}/content</p>
          <pre className="max-h-[80vh] overflow-auto whitespace-pre-wrap">{JSON.stringify(content, null, 2)}</pre>
        </div>
      </div>
    </DashboardShell>
  )
}

function Section({ title, onAdd, children }: { title: string; onAdd?: () => void; children: React.ReactNode }) {
  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</h3>
        {onAdd && (
          <button onClick={onAdd} className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            + Add
          </button>
        )}
      </div>
      {children}
    </div>
  )
}

function SocialInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="input" />
    </label>
  )
}
