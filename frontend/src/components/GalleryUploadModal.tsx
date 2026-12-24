import { useEffect, useRef, useState, type FormEvent } from 'react'
import Modal from './Modal'
import {
  bhkOptions,
  floorsOptions,
  plotTypeOptions,
  sqftRangeOptions,
  structureTypeOptions,
  usageTypeOptions,
  viewTypeOptions,
  workTypeOptions,
} from '../data/designTags'
import type { DesignTags } from '../data/designTags'
import OptionSelect from './OptionSelect'
import type { DropdownListKey } from '../lib/dropdownOptions'
import { compressImage } from '../lib/imageCompression'

interface SaveData {
  title: string
  file?: File
  tags: DesignTags
  isPublic: boolean
  onProgress?: (pct: number) => void
}

interface GalleryUploadModalProps {
  onClose: () => void
  // Saves ONE gallery item (create or update) and throws on failure. When
  // adding several images at once this is called once per image in turn, so
  // it must not close the modal or reload the gallery itself — onComplete
  // does that, once, after every image has saved.
  onSave: (data: SaveData) => Promise<void>
  onComplete: () => void
  initialTags?: Partial<DesignTags>
  initial?: { title: string; imageUrl: string; tags: DesignTags; isPublic: boolean }
}

type FileStatus = 'pending' | 'compressing' | 'uploading' | 'done' | 'error'

interface StagedFile {
  id: string
  file: File
  title: string
  previewUrl: string
  status: FileStatus
  progress: number
  error?: string
}

function titleFromFilename(name: string): string {
  const base = name.replace(/\.[^./\\]+$/, '')
  const spaced = base.replace(/[-_]+/g, ' ').trim()
  return spaced.length ? spaced : 'Untitled'
}

let nextStagedId = 0
function makeStagedId(): string {
  nextStagedId += 1
  return `staged-${nextStagedId}`
}

export default function GalleryUploadModal({ onClose, onSave, onComplete, initialTags, initial }: GalleryUploadModalProps) {
  const isEdit = !!initial
  const tags = initial?.tags ?? initialTags
  const [title, setTitle] = useState(initial?.title ?? '') // edit mode only — one record, one title
  const [staged, setStaged] = useState<StagedFile[]>([])
  const [existingPreview, setExistingPreview] = useState(initial?.imageUrl)
  const [dragActive, setDragActive] = useState(false)
  const [workType, setWorkType] = useState(tags?.workType ?? '3D')
  const [bhk, setBhk] = useState(tags?.bhk ?? '')
  const [plotType, setPlotType] = useState(tags?.plotType ?? '')
  const [plotSize, setPlotSize] = useState(tags?.plotSize ?? '')
  const [structureType, setStructureType] = useState(tags?.structureType ?? '')
  const [usageType, setUsageType] = useState(tags?.usageType ?? '')
  const [floors, setFloors] = useState(tags?.floors ?? '')
  const [sqftRange, setSqftRange] = useState(tags?.sqftRange ?? '')
  const [viewType, setViewType] = useState(tags?.viewType ?? '')
  const [isPublic, setIsPublic] = useState(initial?.isPublic ?? false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const stagedRef = useRef(staged)
  useEffect(() => {
    stagedRef.current = staged
  }, [staged])

  // Revoke every staged preview's blob URL when the modal unmounts.
  useEffect(() => {
    return () => {
      stagedRef.current.forEach((s) => URL.revokeObjectURL(s.previewUrl))
    }
  }, [])

  function updateStaged(id: string, patch: Partial<StagedFile>) {
    setStaged((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }

  function addFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList)
    const images = files.filter((f) => f.type.startsWith('image/'))
    if (images.length < files.length) {
      setError(`Skipped ${files.length - images.length} file(s) that weren't images.`)
    } else {
      setError('')
    }
    if (!images.length) return

    if (isEdit) {
      // Editing replaces the single existing image — only the most recent
      // drop/selection counts.
      const f = images[images.length - 1]
      setStaged((prev) => {
        prev.forEach((s) => URL.revokeObjectURL(s.previewUrl))
        return [{ id: makeStagedId(), file: f, title, previewUrl: URL.createObjectURL(f), status: 'pending', progress: 0 }]
      })
      setExistingPreview(undefined)
      return
    }

    setStaged((prev) => [
      ...prev,
      ...images.map((f) => ({
        id: makeStagedId(),
        file: f,
        title: titleFromFilename(f.name),
        previewUrl: URL.createObjectURL(f),
        status: 'pending' as FileStatus,
        progress: 0,
      })),
    ])
  }

  function removeStaged(id: string) {
    setStaged((prev) => {
      const match = prev.find((s) => s.id === id)
      if (match) URL.revokeObjectURL(match.previewUrl)
      return prev.filter((s) => s.id !== id)
    })
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files?.length) addFiles(e.target.files)
    e.target.value = ''
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragActive(false)
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files)
  }

  function currentTags(): DesignTags {
    return {
      workType,
      bhk: bhk || undefined,
      plotType: plotType || undefined,
      plotSize: plotSize || undefined,
      structureType: structureType || undefined,
      usageType: usageType || undefined,
      floors: floors || undefined,
      sqftRange: sqftRange || undefined,
      viewType: viewType || undefined,
    }
  }

  async function saveOne(s: StagedFile | undefined, saveTitle: string) {
    if (s) updateStaged(s.id, { status: 'compressing', error: undefined })
    const file = s ? await compressImage(s.file) : undefined
    if (s) updateStaged(s.id, { status: 'uploading' })
    await onSave({
      title: saveTitle,
      file,
      isPublic,
      tags: currentTags(),
      onProgress: s ? (pct) => updateStaged(s.id, { progress: pct }) : undefined,
    })
    if (s) updateStaged(s.id, { status: 'done', progress: 100 })
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (saving) return

    if (isEdit) {
      if (!title.trim()) return setError('Please add a title.')
      if (!existingPreview && !staged.length) return setError('Please add an image.')
      setError('')
      setSaving(true)
      try {
        await saveOne(staged[0], title.trim())
        onComplete()
      } catch (err) {
        if (staged[0]) updateStaged(staged[0].id, { status: 'error' })
        setError(err instanceof Error ? err.message : 'Could not save the image. Please try again.')
      } finally {
        setSaving(false)
      }
      return
    }

    // Adding one or more images: upload one at a time, each with its own
    // title and progress bar, so a failure partway through doesn't lose the
    // ones that already succeeded.
    if (!staged.length) return setError('Please add at least one image.')
    if (staged.some((s) => !s.title.trim())) return setError('Please give every image a title.')
    setError('')
    setSaving(true)
    for (const s of staged) {
      if (s.status === 'done') continue
      try {
        await saveOne(s, s.title.trim())
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed.'
        updateStaged(s.id, { status: 'error', error: message })
        setError(`"${s.title}" failed to upload: ${message} The images above it already saved — remove or retry this one, then submit again.`)
        setSaving(false)
        return
      }
    }
    setSaving(false)
    onComplete()
  }

  return (
    <Modal title={isEdit ? 'Edit Gallery Image' : 'Add to Gallery'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">{isEdit ? 'Image' : 'Images'}</span>
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragActive(true)
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click()
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
              dragActive
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30'
                : 'border-slate-300 hover:border-indigo-400 dark:border-slate-700 dark:hover:border-indigo-500'
            }`}
          >
            <UploadIcon className="h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              Drag &amp; drop image{isEdit ? '' : 's'} here, or click to browse
            </p>
            <p className="mt-1 text-xs text-slate-400">JPG, PNG, WebP — compressed automatically before upload</p>
            <input ref={fileInputRef} type="file" accept="image/*" multiple={!isEdit} onChange={handleFileInput} className="hidden" />
          </div>

          {isEdit && existingPreview && !staged.length && (
            <div className="mt-3 flex items-center gap-3">
              <img src={existingPreview} alt="" className="h-20 w-20 rounded-lg object-cover" />
              <p className="text-xs text-slate-400">Current image — drop or choose a new one above to replace it.</p>
            </div>
          )}

          {staged.length > 0 && (
            <div className="mt-3 space-y-2">
              {staged.map((s) => (
                <div key={s.id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                  <img src={s.previewUrl} alt="" className="h-14 w-14 shrink-0 rounded-md object-cover" />
                  <div className="min-w-0 flex-1">
                    {isEdit ? (
                      <p className="truncate text-sm text-slate-600 dark:text-slate-300">{s.file.name}</p>
                    ) : (
                      <input
                        value={s.title}
                        onChange={(e) => updateStaged(s.id, { title: e.target.value })}
                        placeholder="Title for this image"
                        className="input py-1 text-sm"
                        disabled={s.status === 'uploading' || s.status === 'compressing'}
                      />
                    )}
                    {s.status === 'compressing' && <p className="mt-1 text-xs text-slate-400">Compressing…</p>}
                    {(s.status === 'uploading' || s.status === 'done') && (
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className={`h-full rounded-full transition-all ${s.status === 'done' ? 'bg-green-500' : 'bg-indigo-500'}`}
                          style={{ width: `${s.progress}%` }}
                        />
                      </div>
                    )}
                    {s.status === 'error' && <p className="mt-1 text-xs text-red-600">{s.error}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeStaged(s.id)}
                    disabled={s.status === 'uploading' || s.status === 'compressing'}
                    className="shrink-0 text-slate-400 hover:text-red-500 disabled:opacity-40"
                    aria-label="Remove image"
                  >
                    <XIcon className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {isEdit && (
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Title</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="e.g. Modern 3 BHK duplex, corner plot" />
          </label>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select label="Work type" value={workType} onChange={setWorkType} options={[...workTypeOptions]} />
          <Select label="BHK" listKey="bhk" value={bhk} onChange={setBhk} options={['', ...bhkOptions]} />
          <Select label="Plot type" listKey="plotType" value={plotType} onChange={setPlotType} options={['', ...plotTypeOptions]} />
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Plot size</span>
            <input value={plotSize} onChange={(e) => setPlotSize(e.target.value)} className="input" placeholder="e.g. 30x40" />
          </label>
          <Select label="Structure type" listKey="structureType" value={structureType} onChange={setStructureType} options={['', ...structureTypeOptions]} />
          <Select label="Usage type" listKey="usageType" value={usageType} onChange={setUsageType} options={['', ...usageTypeOptions]} />
          <Select label="Floors" listKey="floors" value={floors} onChange={setFloors} options={['', ...floorsOptions]} />
          <Select label="Built-up area" listKey="sqftRange" value={sqftRange} onChange={setSqftRange} options={['', ...sqftRangeOptions]} />
          <Select label="Interior / Exterior" listKey="viewType" value={viewType} onChange={setViewType} options={['', ...viewTypeOptions]} />
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
          Show on public website portfolio
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving
              ? 'Uploading…'
              : isEdit
                ? 'Save changes'
                : staged.length > 1
                  ? `Add ${staged.length} images to gallery`
                  : 'Add to gallery'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// Tag dropdowns with a listKey also offer the firm's custom options and
// "+ Add new option…" (see OptionSelect); Work type (3D / 2D) stays fixed.
function Select({
  label,
  listKey,
  value,
  onChange,
  options,
}: {
  label: string
  listKey?: DropdownListKey
  value: string
  onChange: (v: string) => void
  options: string[]
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
      {listKey ? (
        <OptionSelect listKey={listKey} options={options.filter(Boolean)} value={value} onChange={onChange} emptyLabel={options.includes('') ? 'Any' : undefined} ariaLabel={label} />
      ) : (
        <select value={value} onChange={(e) => onChange(e.target.value)} className="input">
          {options.map((o) => (
            <option key={o} value={o}>
              {o || 'Any'}
            </option>
          ))}
        </select>
      )}
    </label>
  )
}

function UploadIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="M17 8l-5-5-5 5" />
      <path d="M12 3v12" />
    </svg>
  )
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}
