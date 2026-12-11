import { useEffect, useState, type FormEvent } from 'react'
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

interface GalleryUploadModalProps {
  onClose: () => void
  onSave: (data: { title: string; file?: File; tags: DesignTags; isPublic: boolean }) => void
  initialTags?: Partial<DesignTags>
  initial?: { title: string; imageUrl: string; tags: DesignTags; isPublic: boolean }
}

export default function GalleryUploadModal({ onClose, onSave, initialTags, initial }: GalleryUploadModalProps) {
  const tags = initial?.tags ?? initialTags
  const [title, setTitle] = useState(initial?.title ?? '')
  const [file, setFile] = useState<File | undefined>(undefined)
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(initial?.imageUrl)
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

  // Revoke the blob URL we create for the preview once it's no longer needed.
  useEffect(() => {
    return () => {
      if (file && previewUrl) URL.revokeObjectURL(previewUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewUrl])

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0]
    if (!selected) return
    setFile(selected)
    setPreviewUrl(URL.createObjectURL(selected))
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!title || !previewUrl) {
      setError('Please add a title and an image.')
      return
    }
    onSave({
      title,
      file,
      isPublic,
      tags: {
        workType,
        bhk: bhk || undefined,
        plotType: plotType || undefined,
        plotSize: plotSize || undefined,
        structureType: structureType || undefined,
        usageType: usageType || undefined,
        floors: floors || undefined,
        sqftRange: sqftRange || undefined,
        viewType: viewType || undefined,
      },
    })
  }

  return (
    <Modal title={initial ? 'Edit Gallery Image' : 'Add to Gallery'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Image</span>
          <input type="file" accept="image/*" onChange={handleFile} />
          {previewUrl && <img src={previewUrl} alt="" className="mt-2 h-32 rounded-lg object-cover" />}
          {initial && !file && <p className="mt-1 text-xs text-slate-400">Leave empty to keep the current image.</p>}
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="e.g. Modern 3 BHK duplex, corner plot" />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <Select label="Work type" value={workType} onChange={setWorkType} options={[...workTypeOptions]} />
          <Select label="BHK" value={bhk} onChange={setBhk} options={['', ...bhkOptions]} />
          <Select label="Plot type" value={plotType} onChange={setPlotType} options={['', ...plotTypeOptions]} />
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Plot size</span>
            <input value={plotSize} onChange={(e) => setPlotSize(e.target.value)} className="input" placeholder="e.g. 30x40" />
          </label>
          <Select label="Structure type" value={structureType} onChange={setStructureType} options={['', ...structureTypeOptions]} />
          <Select label="Usage type" value={usageType} onChange={setUsageType} options={['', ...usageTypeOptions]} />
          <Select label="Floors" value={floors} onChange={setFloors} options={['', ...floorsOptions]} />
          <Select label="Built-up area" value={sqftRange} onChange={setSqftRange} options={['', ...sqftRangeOptions]} />
          <Select label="Interior / Exterior" value={viewType} onChange={setViewType} options={['', ...viewTypeOptions]} />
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
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {initial ? 'Save changes' : 'Add to gallery'}
          </button>
        </div>
      </form>
    </Modal>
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
        {options.map((o) => (
          <option key={o} value={o}>
            {o || 'Any'}
          </option>
        ))}
      </select>
    </label>
  )
}
