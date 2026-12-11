import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import FirmLogo from '../components/FirmLogo'
import PortfolioLightbox from '../components/PortfolioLightbox'
import { getSiteFirm, initials, type PublicFirm } from '../lib/firms'
import { erpLoginUrl, erpRoutesAvailable } from '../lib/hosting'
import { listSiteGallery, type GalleryItem } from '../lib/gallery'
import { getSiteContent, type WebsiteContent } from '../lib/websiteContent'
import { useAsyncData } from '../lib/useAsyncData'
import { useParallax } from '../lib/useParallax'
import { submitLead } from '../lib/leads'
import {
  bhkOptions,
  floorsOptions,
  sqftRangeOptions,
  usageTypeOptions,
  viewTypeOptions,
  workTypeOptions,
} from '../data/designTags'

const ALL = 'All'

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'contact', label: 'Contact' },
]

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function Portfolio() {
  const { data: firm } = useAsyncData<PublicFirm | null>(() => getSiteFirm(), [], null)
  const hasErpRoutes = erpRoutesAvailable()
  const { data: content } = useAsyncData<WebsiteContent | null>(() => getSiteContent(), [], null)
  const { data: items, loading } = useAsyncData<GalleryItem[]>(() => listSiteGallery(), [], [])

  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(() => typeof window !== 'undefined' && window.scrollY > 24)
  const [search, setSearch] = useState('')
  const [workType, setWorkType] = useState(ALL)
  const [viewType, setViewType] = useState(ALL)
  const [usageType, setUsageType] = useState(ALL)
  const [bhk, setBhk] = useState(ALL)
  const [floors, setFloors] = useState(ALL)
  const [sqftRange, setSqftRange] = useState(ALL)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const [leadName, setLeadName] = useState('')
  const [leadPhone, setLeadPhone] = useState('')
  const [leadEmail, setLeadEmail] = useState('')
  const [leadMessage, setLeadMessage] = useState('')
  const [leadSubmitting, setLeadSubmitting] = useState(false)
  const [leadError, setLeadError] = useState<string | null>(null)
  const [leadSent, setLeadSent] = useState(false)

  async function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!leadName.trim()) {
      setLeadError('Please enter your name.')
      return
    }
    if (!leadPhone.trim() && !leadEmail.trim()) {
      setLeadError('Please share a phone number or email so we can reach you.')
      return
    }
    setLeadSubmitting(true)
    setLeadError(null)
    try {
      await submitLead({
        name: leadName.trim(),
        phone: leadPhone.trim() || undefined,
        email: leadEmail.trim() || undefined,
        message: leadMessage.trim() || undefined,
      })
      setLeadSent(true)
      setLeadName('')
      setLeadPhone('')
      setLeadEmail('')
      setLeadMessage('')
    } catch (err) {
      setLeadError(err instanceof Error ? err.message : 'Something went wrong — please try again.')
    } finally {
      setLeadSubmitting(false)
    }
  }

  const grainParallax = useParallax<HTMLDivElement>(0.06)
  const dotGridParallax = useParallax<HTMLDivElement>(0.1)
  const blobOneParallax = useParallax<HTMLDivElement>(0.18)
  const blobTwoParallax = useParallax<HTMLDivElement>(-0.14)
  const blobThreeParallax = useParallax<HTMLDivElement>(0.22)
  const servicesAccentParallax = useParallax<HTMLDivElement>(-0.12)
  const testimonialsAccentParallax = useParallax<HTMLDivElement>(0.15)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((i) => {
      if (q && !i.title.toLowerCase().includes(q)) return false
      if (workType !== ALL && i.tags.workType !== workType) return false
      if (viewType !== ALL && i.tags.viewType !== viewType) return false
      if (usageType !== ALL && i.tags.usageType !== usageType) return false
      if (bhk !== ALL && i.tags.bhk !== bhk) return false
      if (floors !== ALL && i.tags.floors !== floors) return false
      if (sqftRange !== ALL && i.tags.sqftRange !== sqftRange) return false
      return true
    })
  }, [items, search, workType, viewType, usageType, bhk, floors, sqftRange])

  const hasActiveFilters =
    !!search || workType !== ALL || viewType !== ALL || usageType !== ALL || bhk !== ALL || floors !== ALL || sqftRange !== ALL

  function clearFilters() {
    setSearch('')
    setWorkType(ALL)
    setViewType(ALL)
    setUsageType(ALL)
    setBhk(ALL)
    setFloors(ALL)
    setSqftRange(ALL)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // This page is a client-rendered SPA route, not a static HTML file, so the
  // <title> from index.html (a generic fallback) is what search results and
  // the browser tab show until this runs — configurable per firm via the
  // Website Content CMS's "Browser tab title" field.
  useEffect(() => {
    if (!firm) return
    document.title = content?.siteTitle || `${firm.name}${content?.tagline ? ` — ${content.tagline}` : ''}`
  }, [firm, content])

  const activeItem = activeIndex !== null ? filtered[activeIndex] : null

  function goPrev() {
    if (activeIndex === null) return
    setActiveIndex((activeIndex - 1 + filtered.length) % filtered.length)
  }
  function goNext() {
    if (activeIndex === null) return
    setActiveIndex((activeIndex + 1) % filtered.length)
  }

  const phone = content?.contactPhone || firm?.phone
  const email = content?.contactEmail || firm?.email
  const socials = content?.socialLinks ?? {}
  const hasSocials = Object.values(socials).some(Boolean)

  const heroStats = [
    { value: items.length, label: 'Designs' },
    { value: items.filter((i) => i.tags.workType === '3D').length, label: '3D renders' },
    { value: items.filter((i) => i.tags.workType === '2D').length, label: '2D plans' },
    { value: items.filter((i) => i.tags.viewType === 'Interior').length, label: 'Interiors' },
  ]

  return (
    <div className="font-brand min-h-screen bg-slate-50 text-slate-900">
      {/* Floating navbar */}
      <header className="sticky top-3 z-30 px-3 sm:top-4 sm:px-6">
        <div
          className={`mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl border px-4 py-2.5 backdrop-blur-xl transition-all duration-500 ${
            scrolled
              ? 'border-slate-200/80 bg-white/90 shadow-lg shadow-slate-900/8'
              : 'border-white/40 bg-white/70 shadow-md shadow-slate-900/5'
          }`}
        >
          <div className="flex items-center gap-3">
            {firm && <FirmLogo name={firm.name} logoUrl={firm.logoUrl} color={firm.primaryColor} size={34} />}
            <div>
              <p className="font-display text-sm font-extrabold leading-tight tracking-tight text-slate-900">{firm?.name ?? 'Design Studio'}</p>
              <p className="text-[11px] leading-tight text-slate-500">{content?.tagline || 'Architecture & Interior Portfolio'}</p>
            </div>
          </div>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => scrollToId(l.id)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors duration-200 hover:bg-orange-50 hover:text-orange-600"
              >
                {l.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <FirmLoginLink
              onErpHost={hasErpRoutes}
              className="hidden shrink-0 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-all duration-200 hover:bg-slate-800 hover:shadow-md hover:shadow-slate-900/20 sm:inline-block sm:text-sm"
            >
              Firm Login
            </FirmLoginLink>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-50 md:hidden"
            >
              {menuOpen ? <CloseIcon size={18} /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="mx-auto mt-2 flex max-w-6xl flex-col gap-0.5 rounded-2xl border border-slate-200/70 bg-white/95 p-2 shadow-lg backdrop-blur-xl animate-fade-in-up md:hidden">
            {NAV_LINKS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  scrollToId(l.id)
                  setMenuOpen(false)
                }}
                className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                {l.label}
              </button>
            ))}
            <FirmLoginLink onErpHost={hasErpRoutes} className="mt-1 rounded-lg bg-slate-900 px-3 py-2.5 text-center text-sm font-semibold text-white">
              Firm Login
            </FirmLoginLink>
          </nav>
        )}
      </header>

      {/* Hero */}
      <section
        className="relative overflow-hidden bg-slate-950 bg-cover bg-center px-4 pb-28 pt-16 text-white sm:px-6 sm:pb-36 sm:pt-20"
        style={
          content?.heroImageUrl
            ? { backgroundImage: `linear-gradient(rgba(2,6,23,.88), rgba(2,6,23,.94)), url(${content.heroImageUrl})` }
            : undefined
        }
      >
        <div ref={grainParallax} className="bg-grain pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay" />
        <div
          ref={dotGridParallax}
          className="bg-dot-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black,transparent)]"
        />
        <div ref={blobOneParallax} className="pointer-events-none absolute -left-32 -top-32">
          <div className="h-96 w-96 animate-float-slow rounded-full bg-orange-600/30 blur-[100px]" />
        </div>
        <div ref={blobTwoParallax} className="pointer-events-none absolute -right-20 top-10">
          <div className="h-80 w-80 animate-float-slow rounded-full bg-sky-900/40 blur-[100px] [animation-delay:-2.5s]" />
        </div>
        <div ref={blobThreeParallax} className="pointer-events-none absolute bottom-0 left-1/3">
          <div className="h-72 w-72 animate-float-slow rounded-full bg-orange-500/10 blur-[100px] [animation-delay:-5s]" />
        </div>

        <div className="relative mx-auto max-w-3xl animate-fade-in-up text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium tracking-wide text-orange-200 backdrop-blur">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            {content?.tagline || 'Architecture & Construction Experts'}
          </div>

          <h1 className="font-display mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            {content?.headline || 'Explore Our Design Portfolio'}
          </h1>
          {content?.aboutText && (
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">{content.aboutText}</p>
          )}

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => scrollToId('portfolio')}
              className="group relative overflow-hidden rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-900/30 transition-all duration-300 hover:scale-[1.03] hover:shadow-xl hover:shadow-orange-900/40"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-white/0 via-white/25 to-white/0 transition-transform duration-700 group-hover:translate-x-full" />
              <span className="relative">View Our Work</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToId('contact')}
              className="rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition-all duration-300 hover:border-white/30 hover:bg-white/10"
            >
              Get in Touch
            </button>
          </div>

          <div className="mx-auto mt-10 flex max-w-lg items-center gap-2 rounded-2xl border border-white/15 bg-white/5 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl transition-colors duration-300 focus-within:border-orange-300/40 focus-within:bg-white/10">
            <SearchIcon className="ml-2 shrink-0 text-orange-200" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search designs — e.g. “3 BHK”, “villa”, “kitchen”"
              className="w-full bg-transparent px-1 py-2 text-sm text-white placeholder:text-orange-200/70 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Floating stats card, overlapping the hero */}
      <div className="relative z-10 -mt-16 px-4 sm:-mt-20 sm:px-6">
        <Reveal className="mx-auto grid max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-3xl border border-slate-200 bg-slate-200 shadow-2xl shadow-slate-900/10 sm:grid-cols-4">
          {(content && content.stats.length > 0
            ? content.stats.map((s) => ({ value: s.value, label: s.label }))
            : heroStats.map((s) => ({ value: String(s.value), label: s.label }))
          ).map((s, i) => (
            <div key={i} className="bg-white px-4 py-6 text-center sm:py-8">
              <StatValue value={s.value} />
              <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">{s.label}</p>
            </div>
          ))}
        </Reveal>
      </div>

      {/* About */}
      <section id="about" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-20 sm:px-6 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          <Reveal>
            <Eyebrow>About Us</Eyebrow>
            <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Who we are</h2>
            {content?.aboutText && <p className="mt-5 text-base leading-relaxed text-slate-600">{content.aboutText}</p>}
          </Reveal>

          {content && content.whyChooseUs.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {content.whyChooseUs.map((w, i) => (
                <Reveal key={i} delay={i * 80} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-200/70 hover:shadow-lg hover:shadow-orange-900/5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-600 to-orange-700 text-white shadow-sm shadow-orange-900/20 transition-transform duration-300 group-hover:scale-105">
                    <CheckIcon />
                  </span>
                  <p className="mt-3 font-semibold text-slate-800">{w.title}</p>
                  {w.description && <p className="mt-1.5 text-sm text-slate-500">{w.description}</p>}
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Services */}
      {content && content.services.length > 0 && (
        <section id="services" className="relative scroll-mt-24 overflow-hidden bg-white px-4 py-20 sm:px-6 sm:py-28">
          <div ref={servicesAccentParallax} className="pointer-events-none absolute -right-24 top-0">
            <div className="h-80 w-80 rounded-full bg-orange-100 opacity-70 blur-[90px]" />
          </div>
          <div className="relative mx-auto max-w-6xl">
            <Reveal className="text-center">
              <Eyebrow center>What We Do</Eyebrow>
              <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Our services</h2>
            </Reveal>
            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {content.services.map((s, i) => (
                <Reveal
                  key={i}
                  delay={i * 70}
                  className="group rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:bg-white hover:shadow-xl hover:shadow-orange-900/5"
                >
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-600 to-orange-700 text-white shadow-lg shadow-orange-900/20 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                    <ServiceIcon />
                  </span>
                  <p className="mt-4 text-sm font-semibold text-slate-800">{s}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Portfolio / gallery */}
      <section id="portfolio" className="scroll-mt-24 bg-slate-50">
        <Reveal className="mx-auto max-w-7xl px-4 pt-20 text-center sm:px-6 sm:pt-28">
          <Eyebrow center>Our Work</Eyebrow>
          <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Design portfolio</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-500 sm:text-base">
            Browse photorealistic 3D exteriors, 2D floor plans and interior concepts — filter by BHK, floors, usage
            and built-up area to find designs like yours.
          </p>
        </Reveal>

        {/* Filter bar */}
        <div className="sticky top-[68px] z-20 mt-10 border-y border-slate-200/70 bg-white/80 backdrop-blur-xl sm:top-[76px]">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
            <div className="flex flex-wrap items-center gap-2">
              <PillGroup label="2D / 3D" value={workType} onChange={setWorkType} options={[...workTypeOptions]} />
              <PillGroup label="View" value={viewType} onChange={setViewType} options={[...viewTypeOptions]} />
              <FilterSelect label="Usage" value={usageType} onChange={setUsageType} options={[...usageTypeOptions]} />
              <FilterSelect label="BHK" value={bhk} onChange={setBhk} options={[...bhkOptions]} />
              <FilterSelect label="Floors" value={floors} onChange={setFloors} options={[...floorsOptions]} />
              <FilterSelect label="Built-up area" value={sqftRange} onChange={setSqftRange} options={[...sqftRangeOptions]} />

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="ml-auto flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-orange-600 hover:bg-orange-50"
                >
                  <CloseIcon size={14} /> Clear filters
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Gallery grid */}
        <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <p className="mb-4 text-sm text-slate-500">
            Showing <span className="font-semibold text-slate-800">{filtered.length}</span> of {items.length} designs
          </p>

          {loading ? (
            <p className="text-sm text-slate-400">Loading…</p>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
              <ImageIcon className="mb-3 text-slate-300" />
              <p className="font-medium text-slate-600">No designs match these filters</p>
              <p className="mt-1 text-sm text-slate-400">Try removing a filter or searching a different term.</p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 rounded-full bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 pb-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((item, i) => (
                <Reveal key={item.id} delay={(i % 8) * 50}>
                  <GalleryCard item={item} onOpen={() => setActiveIndex(i)} />
                </Reveal>
              ))}
            </div>
          )}
        </main>
      </section>

      {/* Testimonials */}
      {content && content.testimonials.length > 0 && (
        <section id="testimonials" className="relative scroll-mt-24 overflow-hidden bg-white px-4 py-20 sm:px-6 sm:py-28">
          <div ref={testimonialsAccentParallax} className="pointer-events-none absolute -left-24 bottom-0">
            <div className="h-80 w-80 rounded-full bg-slate-200 opacity-70 blur-[90px]" />
          </div>
          <div className="relative mx-auto max-w-6xl">
            <Reveal className="text-center">
              <Eyebrow center>Testimonials</Eyebrow>
              <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">What our clients say</h2>
            </Reveal>
            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {content.testimonials.map((t, i) => (
                <Reveal
                  key={t.id}
                  delay={i * 80}
                  className="flex flex-col rounded-3xl border border-slate-200 bg-slate-50 p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-200/60 hover:shadow-lg hover:shadow-orange-900/5"
                >
                  <QuoteIcon className="font-display text-orange-200" />
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">&ldquo;{t.quote}&rdquo;</p>
                  <div className="mt-5 flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-600 to-orange-700 text-xs font-semibold text-white">
                      {initials(t.name)}
                    </span>
                    <p className="text-sm font-semibold text-slate-800">{t.name}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact (dark band, flows into footer) */}
      <section id="contact" className="scroll-mt-24 bg-slate-950 px-4 py-20 text-white sm:px-6 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <Reveal className="text-center">
            <Eyebrow light center>
              Contact
            </Eyebrow>
            <h2 className="font-display mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Let&apos;s talk about your project</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-slate-400 sm:text-base">
              Tell us a bit about your project and our team will get back to you with a free consultation.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
            <Reveal delay={60} className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl sm:p-8">
              {leadSent ? (
                <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <CheckIcon />
                  </span>
                  <p className="font-display mt-4 text-xl font-semibold">Thank you — we&apos;ve got it!</p>
                  <p className="mt-2 max-w-sm text-sm text-slate-400">
                    Your enquiry has been sent to our team. We&apos;ll reach out shortly to discuss your project.
                  </p>
                  <button
                    type="button"
                    onClick={() => setLeadSent(false)}
                    className="mt-5 text-sm font-semibold text-orange-300 hover:text-orange-200"
                  >
                    Send another enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleLeadSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <LeadField label="Your name">
                      <input
                        value={leadName}
                        onChange={(e) => setLeadName(e.target.value)}
                        placeholder="Full name"
                        autoComplete="name"
                        className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                      />
                    </LeadField>
                    <LeadField label="Phone number">
                      <input
                        value={leadPhone}
                        onChange={(e) => setLeadPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        type="tel"
                        autoComplete="tel"
                        className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                      />
                    </LeadField>
                  </div>
                  <LeadField label="Email (optional)">
                    <input
                      value={leadEmail}
                      onChange={(e) => setLeadEmail(e.target.value)}
                      placeholder="you@example.com"
                      type="email"
                      autoComplete="email"
                      className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                    />
                  </LeadField>
                  <LeadField label="Tell us about your project (optional)">
                    <textarea
                      value={leadMessage}
                      onChange={(e) => setLeadMessage(e.target.value)}
                      placeholder="Plot size, BHK, location, timeline…"
                      rows={3}
                      className="w-full resize-none bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
                    />
                  </LeadField>

                  {leadError && <p className="text-sm font-medium text-red-400">{leadError}</p>}

                  <button
                    type="submit"
                    disabled={leadSubmitting}
                    className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-900/30 transition-all duration-300 hover:shadow-xl hover:shadow-orange-900/40 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-white/0 via-white/25 to-white/0 transition-transform duration-700 group-hover:translate-x-full" />
                    <span className="relative">{leadSubmitting ? 'Sending…' : 'Request a free consultation'}</span>
                  </button>
                  <p className="text-center text-xs text-slate-500">We typically respond within one business day.</p>
                </form>
              )}
            </Reveal>

            <div className="flex flex-col gap-4">
              <Reveal delay={120} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {phone && <ContactCard icon={<PhoneIcon />} label="Call us" value={phone} href={`tel:${phone}`} />}
                {email && <ContactCard icon={<MailIcon />} label="Email us" value={email} href={`mailto:${email}`} />}
                {firm?.address && <ContactCard icon={<MapPinIcon />} label="Visit us" value={firm.address} />}
              </Reveal>

              {hasSocials && (
                <Reveal delay={180} className="flex items-center justify-center gap-3 lg:justify-start">
                  {socials.facebook && (
                    <SocialIcon href={socials.facebook}>
                      <FacebookIcon />
                    </SocialIcon>
                  )}
                  {socials.instagram && (
                    <SocialIcon href={socials.instagram}>
                      <InstagramIcon />
                    </SocialIcon>
                  )}
                  {socials.linkedin && (
                    <SocialIcon href={socials.linkedin}>
                      <LinkedinIcon />
                    </SocialIcon>
                  )}
                  {socials.youtube && (
                    <SocialIcon href={socials.youtube}>
                      <YoutubeIcon />
                    </SocialIcon>
                  )}
                  {socials.whatsapp && (
                    <SocialIcon href={`https://wa.me/${socials.whatsapp.replace(/[^0-9]/g, '')}`}>
                      <WhatsappIcon />
                    </SocialIcon>
                  )}
                </Reveal>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative border-t border-white/10 bg-slate-950 px-4 py-8 text-slate-400 sm:px-6">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-400/40 to-transparent" />
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            {firm && <FirmLogo name={firm.name} logoUrl={firm.logoUrl} color={firm.primaryColor} size={30} />}
            <div>
              <p className="font-semibold text-white">{firm?.name ?? 'Design Studio'}</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {[firm?.address, phone, email].filter(Boolean).join(' · ') || 'Get in touch to discuss your project.'}
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} {firm?.name ?? 'Civil ERP'}. All rights reserved.
          </p>
        </div>
      </footer>

      {activeItem && <PortfolioLightbox item={activeItem} onClose={() => setActiveIndex(null)} onPrev={goPrev} onNext={goNext} />}
    </div>
  )
}

// On the ERP host this is an in-app route; on a firm's own public domain
// "/login" doesn't exist in this build's routes at all (see App.tsx), so it
// has to be a real cross-domain link to the ERP host instead.
function FirmLoginLink({
  onErpHost,
  className,
  children,
}: {
  onErpHost: boolean
  className: string
  children: React.ReactNode
}) {
  return onErpHost ? (
    <Link to="/login" className={className}>
      {children}
    </Link>
  ) : (
    <a href={erpLoginUrl()} className={className}>
      {children}
    </a>
  )
}

function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined')

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          obs.disconnect()
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'} ${className}`}
      style={{ transitionDelay: visible ? `${delay}ms` : '0ms' }}
    >
      {children}
    </div>
  )
}

function StatValue({ value }: { value: string }) {
  const match = useMemo(() => value.match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/), [value])
  const ref = useRef<HTMLParagraphElement>(null)
  const [display, setDisplay] = useState(() => (match && typeof IntersectionObserver === 'undefined' ? Number(match[2]) : 0))

  useEffect(() => {
    if (!match) return
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const target = Number(match[2].replace(',', '.'))
    let raf = 0
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        const start = performance.now()
        const duration = 1100
        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / duration)
          const eased = 1 - Math.pow(1 - progress, 3)
          setDisplay(Math.round(eased * target))
          if (progress < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
        obs.disconnect()
      },
      { threshold: 0.4 },
    )
    obs.observe(el)
    return () => {
      obs.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [match])

  return (
    <p
      ref={ref}
      className="font-display bg-gradient-to-br from-orange-600 to-orange-700 bg-clip-text text-2xl font-semibold text-transparent sm:text-3xl"
    >
      {match ? `${match[1]}${display}${match[3]}` : value}
    </p>
  )
}

function Eyebrow({ children, center, light }: { children: React.ReactNode; center?: boolean; light?: boolean }) {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-widest ${
        light ? 'bg-white/10 text-orange-300' : 'bg-orange-50 text-orange-600'
      } ${center ? 'mx-auto' : ''}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${light ? 'bg-orange-300' : 'bg-orange-600'}`} />
      {children}
    </div>
  )
}

function LeadField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 transition-colors duration-200 focus-within:border-orange-300/40 focus-within:bg-white/10">
      <span className="block text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</span>
      <span className="mt-0.5 block">{children}</span>
    </label>
  )
}

function ContactCard({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href?: string }) {
  const inner = (
    <div className="group flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-5 text-center backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/10">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-950/40 transition-transform duration-300 group-hover:scale-110">
        {icon}
      </span>
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className="text-sm font-semibold text-white">{value}</p>
    </div>
  )
  return href ? (
    <a href={href} className="block">
      {inner}
    </a>
  ) : (
    inner
  )
}

function SocialIcon({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
    >
      {children}
    </a>
  )
}

function GalleryCard({ item, onOpen }: { item: GalleryItem; onOpen: () => void }) {
  const ref = useRef<HTMLButtonElement>(null)
  const reducedMotion = useRef(typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  function handleMouseMove(e: React.MouseEvent<HTMLButtonElement>) {
    const el = ref.current
    if (!el || reducedMotion.current) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    const maxTilt = 8
    el.style.transform = `perspective(900px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg) translateY(-6px) scale(1.03)`
  }

  function handleMouseLeave() {
    const el = ref.current
    if (el) el.style.transform = ''
  }

  return (
    <button
      ref={ref}
      type="button"
      onClick={onOpen}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative aspect-[4/3] w-full origin-center overflow-hidden rounded-3xl bg-slate-100 text-left shadow-sm ring-1 ring-inset ring-black/5 transition-all duration-500 ease-out will-change-transform hover:shadow-2xl hover:shadow-slate-900/15"
    >
      <img
        src={item.imageUrl}
        alt={item.title}
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-transparent" />
      <div className="absolute inset-0 flex items-center justify-center opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
        <span className="scale-90 rounded-full bg-white/95 p-2.5 text-slate-800 shadow-lg transition-transform duration-300 group-hover:scale-100">
          <EyeIcon />
        </span>
      </div>
      <span className="absolute left-3 top-3 rounded-full bg-black/50 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
        {item.tags.workType}
      </span>
      {item.tags.viewType && (
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-slate-700 backdrop-blur">
          {item.tags.viewType}
        </span>
      )}
      <div className="absolute inset-x-0 bottom-0 p-4">
        <p className="truncate text-sm font-semibold text-white">{item.title}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {item.tags.bhk && <Tag>{item.tags.bhk}</Tag>}
          {item.tags.floors && <Tag>{item.tags.floors}</Tag>}
          {item.tags.sqftRange && <Tag>{item.tags.sqftRange}</Tag>}
          {item.tags.usageType && <Tag tone="accent">{item.tags.usageType}</Tag>}
        </div>
      </div>
    </button>
  )
}

function Tag({ children, tone = 'slate' }: { children: React.ReactNode; tone?: 'slate' | 'accent' }) {
  const toneClass = tone === 'accent' ? 'bg-orange-400/20 text-orange-100' : 'bg-white/15 text-white'
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium backdrop-blur ${toneClass}`}>{children}</span>
}

function PillGroup({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
}) {
  return (
    <div className="flex items-center overflow-hidden rounded-lg border border-slate-200 bg-white">
      <span className="hidden px-2.5 py-1.5 text-xs font-medium text-slate-400 sm:inline">{label}</span>
      {[ALL, ...options].map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          className={`px-2.5 py-1.5 text-xs font-medium transition-all duration-200 ${
            value === opt ? 'bg-orange-600 text-white shadow-sm' : 'bg-white text-slate-600 hover:bg-slate-50'
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: string[]
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-100"
    >
      <option value={ALL}>{label}: All</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  )
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

function CloseIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

function MenuIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function ImageIcon({ className }: { className?: string }) {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      <path d="m21 15-5-5L5 21" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

function ServiceIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />
    </svg>
  )
}

function QuoteIcon({ className }: { className?: string }) {
  return (
    <svg width="28" height="22" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M9.5 7c-3 0-5.5 2.5-5.5 5.6 0 2.7 2 4.9 4.6 4.9.4 2.2-1.4 4-3.6 4v2c3.8 0 6.9-2.9 6.9-7.1V12c0-2.8-1.1-5-2.4-5Zm10 0c-3 0-5.5 2.5-5.5 5.6 0 2.7 2 4.9 4.6 4.9.4 2.2-1.4 4-3.6 4v2c3.8 0 6.9-2.9 6.9-7.1V12c0-2.8-1.1-5-2.4-5Z" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m2 7 9.3 6.2a1.94 1.94 0 0 0 2.4 0L22 7" />
    </svg>
  )
}

function MapPinIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9v-2.89h2.54V9.8c0-2.5 1.49-3.89 3.78-3.89 1.1 0 2.24.19 2.24.19v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.87h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
    </svg>
  )
}

function InstagramIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function LinkedinIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.03-1.85-3.03-1.85 0-2.14 1.44-2.14 2.94v5.66H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14ZM3.56 20.45h3.56V9H3.56v11.45Z" />
    </svg>
  )
}

function YoutubeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M22 12s0-3.2-.4-4.7a2.9 2.9 0 0 0-2-2C17.9 5 12 5 12 5s-5.9 0-7.6.3a2.9 2.9 0 0 0-2 2C2 8.8 2 12 2 12s0 3.2.4 4.7a2.9 2.9 0 0 0 2 2C6.1 19 12 19 12 19s5.9 0 7.6-.3a2.9 2.9 0 0 0 2-2c.4-1.5.4-4.7.4-4.7ZM10 15.5v-7l6 3.5-6 3.5Z" />
    </svg>
  )
}

function WhatsappIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Zm4.4-5.9c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1-.7-.3-1.4-.8-2-1.4-.6-.6-1.1-1.3-1.4-2-.1-.2 0-.4.1-.5l.6-.7c.1-.2.1-.4 0-.5l-.6-1.5c-.1-.3-.4-.3-.6-.3h-.5c-.2 0-.5.1-.6.3-.2.3-.8 1-.8 2.2 0 1.3.9 2.6 1 2.7.1.2 1.6 2.5 4 3.4 2 .8 2.4.6 2.8.6.4 0 1.3-.5 1.5-1 .2-.5.2-.9.1-1Z" />
    </svg>
  )
}
