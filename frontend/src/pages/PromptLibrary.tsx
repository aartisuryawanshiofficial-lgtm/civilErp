import { useMemo, useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import CopyButton from '../components/CopyButton'
import OpenInToolButton from '../components/OpenInToolButton'
import GalleryUploadModal from '../components/GalleryUploadModal'
import SavePromptModal from '../components/SavePromptModal'
import AddPromptModal from '../components/AddPromptModal'
import ConfirmDialog from '../components/ConfirmDialog'
import StatCard from '../components/StatCard'
import { useFirm } from '../context/FirmContext'
import { createGalleryItem } from '../lib/gallery'
import {
  bhkOptions,
  plotTypeOptions,
  structureTypeOptions,
  usageTypeOptions,
  workTypeOptions,
  styleOptions,
  lightingOptions,
} from '../data/designTags'
import type { DesignTags } from '../data/designTags'
import { composePrompt, tools, type ToolId, type PromptInputs } from '../lib/promptTemplates'
import {
  listSavedPrompts,
  createSavedPrompt,
  updateSavedPrompt,
  deleteSavedPrompt,
  type SavedPrompt,
} from '../lib/savedPrompts'
import { useAsyncData } from '../lib/useAsyncData'

const toolLabel: Record<ToolId, string> = Object.fromEntries(tools.map((t) => [t.id, t.label])) as Record<ToolId, string>

export default function PromptLibrary() {
  const { firm } = useFirm()
  const [workType, setWorkType] = useState<'3D' | '2D'>('3D')
  const [bhk, setBhk] = useState('')
  const [plotType, setPlotType] = useState('')
  const [plotSize, setPlotSize] = useState('')
  const [structureType, setStructureType] = useState('')
  const [usageType, setUsageType] = useState('')
  const [style, setStyle] = useState('')
  const [lighting, setLighting] = useState('')
  const [tool, setTool] = useState<ToolId>('chatgpt')
  const [showSaveToGallery, setShowSaveToGallery] = useState(false)
  const [showSavePrompt, setShowSavePrompt] = useState(false)
  const [showAddPrompt, setShowAddPrompt] = useState(false)
  const [deletingPromptId, setDeletingPromptId] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [libraryFilter, setLibraryFilter] = useState<'All' | '3D' | '2D'>('All')
  const [favoritesOnly, setFavoritesOnly] = useState(false)

  const inputs: PromptInputs = { workType, bhk, plotType, plotSize, structureType, usageType, style, lighting }
  const prompt = useMemo(() => composePrompt(inputs, tool), [inputs, tool])

  const { data: savedPrompts, reload } = useAsyncData<SavedPrompt[]>(
    () => (firm ? listSavedPrompts(firm.id) : Promise.resolve([])),
    [firm],
    [],
  )

  const filteredSaved = savedPrompts.filter((p) => {
    if (favoritesOnly && !p.favorite) return false
    if (libraryFilter !== 'All' && p.inputs?.workType !== libraryFilter) return false
    const q = search.trim().toLowerCase()
    if (q && !p.title.toLowerCase().includes(q) && !p.promptText.toLowerCase().includes(q)) {
      return false
    }
    return true
  })

  async function handleSaveToGallery(data: { title: string; file?: File; tags: DesignTags; isPublic: boolean; onProgress?: (pct: number) => void }) {
    if (!firm) throw new Error('Your firm details are still loading. Please try again in a moment.')
    await createGalleryItem({ firmId: firm.id, ...data, prompt })
  }

  async function handleSavePrompt(title: string) {
    if (!firm) return
    await createSavedPrompt({ firmId: firm.id, title, promptText: prompt, tool, inputs, favorite: false })
    setShowSavePrompt(false)
    reload()
  }

  function handleLoadPrompt(sp: SavedPrompt) {
    if (sp.inputs) {
      setWorkType(sp.inputs.workType === '2D' ? '2D' : '3D')
      setBhk(sp.inputs.bhk ?? '')
      setPlotType(sp.inputs.plotType ?? '')
      setPlotSize(sp.inputs.plotSize ?? '')
      setStructureType(sp.inputs.structureType ?? '')
      setUsageType(sp.inputs.usageType ?? '')
      setStyle(sp.inputs.style ?? '')
      setLighting(sp.inputs.lighting ?? '')
    }
    setTool(sp.tool)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleAddPrompt(data: { title: string; promptText: string; tool: ToolId; workType?: '3D' | '2D' }) {
    if (!firm) return
    await createSavedPrompt({
      firmId: firm.id,
      title: data.title,
      promptText: data.promptText,
      tool: data.tool,
      inputs: data.workType ? { workType: data.workType } : undefined,
      favorite: false,
    })
    setShowAddPrompt(false)
    reload()
  }

  async function toggleFavorite(sp: SavedPrompt) {
    await updateSavedPrompt(sp.id, { favorite: !sp.favorite })
    reload()
  }

  return (
    <DashboardShell title="Admin">
      <div className="mt-6 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
          <SparklesIcon />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">AI Prompt Library</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Build ready-to-use render prompts from the same tags as your Gallery, and keep the good ones for next time.
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard label="Saved Prompts" value={savedPrompts.length} />
        <StatCard label="Favorites" value={savedPrompts.filter((p) => p.favorite).length} />
        <StatCard label="3D Renders" value={savedPrompts.filter((p) => p.inputs?.workType === '3D').length} />
        <StatCard label="2D Plans" value={savedPrompts.filter((p) => p.inputs?.workType === '2D').length} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white shadow-sm p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-semibold text-slate-900 dark:text-white">1. Describe the design</h3>

          <div className="flex gap-2">
            {workTypeOptions.map((w) => (
              <button
                key={w}
                onClick={() => setWorkType(w as '3D' | '2D')}
                className={`rounded-lg border px-4 py-1.5 text-sm font-medium ${
                  workType === w
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'border-slate-300 text-slate-500 dark:border-slate-700 dark:text-slate-400'
                }`}
              >
                {w} {w === '3D' ? 'Exterior Render' : 'Floor Plan'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select label="BHK" value={bhk} onChange={setBhk} options={[...bhkOptions]} />
            <Select label="Plot type" value={plotType} onChange={setPlotType} options={[...plotTypeOptions]} />
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Plot size</span>
              <input value={plotSize} onChange={(e) => setPlotSize(e.target.value)} className="input" placeholder="e.g. 30x40" />
            </label>
            <Select label="Structure type" value={structureType} onChange={setStructureType} options={[...structureTypeOptions]} />
            <Select label="Usage type" value={usageType} onChange={setUsageType} options={[...usageTypeOptions]} />
            {workType === '3D' && (
              <>
                <Select label="Architectural style" value={style} onChange={setStyle} options={[...styleOptions]} />
                <Select label="Lighting" value={lighting} onChange={setLighting} options={[...lightingOptions]} />
              </>
            )}
          </div>
        </div>

        <div className="space-y-4 rounded-xl border border-slate-200 bg-white shadow-sm p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-semibold text-slate-900 dark:text-white">2. Copy into your AI tool</h3>

          <div className="flex flex-wrap gap-2">
            {tools.map((t) => (
              <button
                key={t.id}
                onClick={() => setTool(t.id)}
                className={`rounded-full border px-3 py-1 text-xs font-medium ${
                  tool === t.id
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'border-slate-300 text-slate-500 dark:border-slate-700 dark:text-slate-400'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
            {prompt}
          </div>

          <div className="flex flex-wrap items-start gap-2">
            <CopyButton value={prompt} label="Copy prompt" />
            <OpenInToolButton tool={tool} toolLabel={toolLabel[tool]} prompt={prompt} />
            <button
              type="button"
              onClick={() => setShowSavePrompt(true)}
              className="inline-flex items-center gap-1 rounded-md border border-indigo-300 bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 dark:hover:bg-indigo-900"
            >
              <BookmarkIcon /> Save prompt to library
            </button>
            <button
              type="button"
              onClick={() => setShowSaveToGallery(true)}
              className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Generated an image? Save to gallery
            </button>
          </div>

          <p className="text-xs text-slate-400">
            Paste this into the AI tool's chat or image box. Once you have the result, use "Save to gallery" to
            upload it here with these same tags already applied.
          </p>
        </div>
      </div>

      {/* Saved Prompts library */}
      <div className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
            <BookmarkIcon size={18} /> Saved Prompts
            <span className="text-sm font-normal text-slate-400">({filteredSaved.length})</span>
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddPrompt(true)}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              + Add Prompt
            </button>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saved prompts…"
              className="input w-56"
            />
            <div className="flex overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700">
              {(['All', '3D', '2D'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setLibraryFilter(f)}
                  className={`px-3 py-1.5 text-xs font-medium ${
                    libraryFilter === f
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setFavoritesOnly((v) => !v)}
              className={`flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                favoritesOnly
                  ? 'border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300'
                  : 'border-slate-300 text-slate-500 dark:border-slate-700 dark:text-slate-400'
              }`}
            >
              <StarIcon filled={favoritesOnly} /> Favorites
            </button>
          </div>
        </div>

        {filteredSaved.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {savedPrompts.length === 0 ? 'No saved prompts yet' : 'No prompts match these filters'}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {savedPrompts.length === 0
                ? 'Build a prompt above and save it, or click "+ Add Prompt" to save one you already have.'
                : 'Try a different search term or clear the filters.'}
            </p>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filteredSaved.map((sp) => (
              <div
                key={sp.id}
                className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-slate-800 dark:text-slate-100">{sp.title}</p>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(sp)}
                    aria-label={sp.favorite ? 'Unfavorite' : 'Favorite'}
                    className="shrink-0 text-slate-300 hover:text-amber-500 dark:text-slate-600"
                  >
                    <StarIcon filled={sp.favorite} />
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap gap-1">
                  {sp.inputs?.workType && (
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {sp.inputs.workType}
                    </span>
                  )}
                  {sp.inputs?.bhk && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">{sp.inputs.bhk}</span>}
                  {sp.inputs?.usageType && <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700 dark:bg-teal-950 dark:text-teal-300">{sp.inputs.usageType}</span>}
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">{toolLabel[sp.tool]}</span>
                </div>

                <p className="mt-3 line-clamp-3 flex-1 font-mono text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {sp.promptText}
                </p>

                <p className="mt-2 text-[11px] text-slate-400">
                  Saved {new Date(sp.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>

                <div className="mt-3 flex flex-wrap items-start gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <CopyButton value={sp.promptText} label="Copy" />
                  <OpenInToolButton tool={sp.tool} toolLabel={toolLabel[sp.tool]} prompt={sp.promptText} />
                  <button
                    type="button"
                    onClick={() => handleLoadPrompt(sp)}
                    className="rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Load into builder
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingPromptId(sp.id)}
                    className="ml-auto text-xs font-medium text-red-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showSaveToGallery && (
        <GalleryUploadModal
          onClose={() => setShowSaveToGallery(false)}
          onSave={handleSaveToGallery}
          onComplete={() => setShowSaveToGallery(false)}
          initialTags={{ workType, bhk, plotType, plotSize, structureType, usageType }}
        />
      )}

      {showSavePrompt && (
        <SavePromptModal
          defaultTitle={[bhk, usageType || (workType === '3D' ? 'Exterior Render' : 'Floor Plan')].filter(Boolean).join(' – ')}
          onClose={() => setShowSavePrompt(false)}
          onSave={handleSavePrompt}
        />
      )}

      {showAddPrompt && <AddPromptModal onClose={() => setShowAddPrompt(false)} onSave={handleAddPrompt} />}

      {deletingPromptId && (
        <ConfirmDialog
          title="Delete this saved prompt?"
          message="This removes it from your Saved Prompts library. This cannot be undone."
          onConfirm={async () => {
            await deleteSavedPrompt(deletingPromptId)
            setDeletingPromptId(null)
            reload()
          }}
          onCancel={() => setDeletingPromptId(null)}
        />
      )}
    </DashboardShell>
  )
}

function Select({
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
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="input">
        <option value="">Any</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  )
}

function SparklesIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
      <path d="m18 6-2 2M8 16l-2 2M18 18l-2-2M8 8 6 6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  )
}

function BookmarkIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21 12 16l-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16Z" />
    </svg>
  )
}

function StarIcon({ filled }: { filled?: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8l-6.2 3.3 1.2-6.9-5-4.9 6.9-1L12 2Z" />
    </svg>
  )
}
