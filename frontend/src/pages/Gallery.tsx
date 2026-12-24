import { useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import Badge from '../components/Badge'
import GalleryUploadModal from '../components/GalleryUploadModal'
import ConfirmDialog from '../components/ConfirmDialog'
import ZoomableImageModal from '../components/ZoomableImageModal'
import { useAuth } from '../context/AuthContext'
import { useFirm } from '../context/FirmContext'
import { listGallery, createGalleryItem, updateGalleryItem, deleteGalleryItem, type GalleryItem } from '../lib/gallery'
import { useAsyncData } from '../lib/useAsyncData'
import { useOptionList } from '../lib/dropdownOptions'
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

export default function Gallery() {
  const { user } = useAuth()
  const { firm } = useFirm()
  const [showUpload, setShowUpload] = useState(false)
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)

  const canEdit = user?.role === 'admin' || (user?.role === 'staff' && user.permissions?.manageGallery)

  // Filters include the firm's custom tag options as well.
  const bhkList = useOptionList('bhk', bhkOptions)
  const plotTypeList = useOptionList('plotType', plotTypeOptions)
  const structureTypeList = useOptionList('structureType', structureTypeOptions)
  const usageTypeList = useOptionList('usageType', usageTypeOptions)
  const floorsList = useOptionList('floors', floorsOptions)
  const sqftRangeList = useOptionList('sqftRange', sqftRangeOptions)
  const viewTypeList = useOptionList('viewType', viewTypeOptions)

  const [workType, setWorkType] = useState('All')
  const [bhk, setBhk] = useState('All')
  const [plotType, setPlotType] = useState('All')
  const [structureType, setStructureType] = useState('All')
  const [usageType, setUsageType] = useState('All')
  const [floors, setFloors] = useState('All')
  const [sqftRange, setSqftRange] = useState('All')
  const [viewType, setViewType] = useState('All')

  const {
    data: items,
    loading,
    reload,
  } = useAsyncData<GalleryItem[]>(() => (firm ? listGallery(firm.id) : Promise.resolve([])), [firm], [])

  const filtered = items.filter((i) => {
    if (workType !== 'All' && i.tags.workType !== workType) return false
    if (bhk !== 'All' && i.tags.bhk !== bhk) return false
    if (plotType !== 'All' && i.tags.plotType !== plotType) return false
    if (structureType !== 'All' && i.tags.structureType !== structureType) return false
    if (usageType !== 'All' && i.tags.usageType !== usageType) return false
    if (floors !== 'All' && i.tags.floors !== floors) return false
    if (sqftRange !== 'All' && i.tags.sqftRange !== sqftRange) return false
    if (viewType !== 'All' && i.tags.viewType !== viewType) return false
    return true
  })

  async function handleUpload(data: { title: string; file?: File; tags: DesignTags; isPublic: boolean; onProgress?: (pct: number) => void }) {
    if (!firm) throw new Error('Your firm details are still loading. Please try again in a moment.')
    await createGalleryItem({ firmId: firm.id, ...data })
  }

  async function handleEditSave(data: { title: string; file?: File; tags: DesignTags; isPublic: boolean; onProgress?: (pct: number) => void }) {
    if (!editingItem) return
    await updateGalleryItem(editingItem.id, data)
  }

  return (
    <DashboardShell title={user?.role === 'staff' ? 'Staff' : 'Admin'}>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Design Gallery <span className="text-sm font-normal text-slate-400">({filtered.length})</span>
        </h2>
        <div className="flex gap-2">
          <Link
            to="/admin/prompt-library"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Generate with AI
          </Link>
          <button type="button" onClick={() => setShowUpload(true)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            + Add Image
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <FilterSelect label="Work type" value={workType} onChange={setWorkType} options={[...workTypeOptions]} />
        <FilterSelect label="BHK" value={bhk} onChange={setBhk} options={bhkList} />
        <FilterSelect label="Plot type" value={plotType} onChange={setPlotType} options={plotTypeList} />
        <FilterSelect label="Structure" value={structureType} onChange={setStructureType} options={structureTypeList} />
        <FilterSelect label="Usage" value={usageType} onChange={setUsageType} options={usageTypeList} />
        <FilterSelect label="Floors" value={floors} onChange={setFloors} options={floorsList} />
        <FilterSelect label="Built-up area" value={sqftRange} onChange={setSqftRange} options={sqftRangeList} />
        <FilterSelect label="Interior/Exterior" value={viewType} onChange={setViewType} options={viewTypeList} />
      </div>

      {loading && <p className="mt-4 text-sm text-slate-400">Loading…</p>}

      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((item, index) => (
          <div key={item.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewerIndex(index)}
              className="group relative block h-36 w-full overflow-hidden"
              aria-label={`View ${item.title} full-size`}
            >
              <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
              <div className="absolute inset-0 flex items-center justify-center bg-slate-950/0 transition-colors group-hover:bg-slate-950/20">
                <span className="scale-75 rounded-full bg-white/90 p-2 text-slate-800 opacity-0 shadow transition-all group-hover:scale-100 group-hover:opacity-100">
                  <ZoomIcon />
                </span>
              </div>
            </button>
            <div className="p-3">
              <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{item.title}</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {item.tags.bhk && <Badge>{item.tags.bhk}</Badge>}
                {item.tags.floors && <Badge>{item.tags.floors}</Badge>}
                {item.tags.plotType && <Badge>{item.tags.plotType}</Badge>}
                {item.tags.sqftRange && <Badge color="amber">{item.tags.sqftRange}</Badge>}
                {item.tags.usageType && <Badge color="teal">{item.tags.usageType}</Badge>}
                {item.tags.viewType && <Badge color="indigo">{item.tags.viewType}</Badge>}
                <Badge color="indigo">{item.tags.workType}</Badge>
                {item.isPublic && <Badge color="green">Public</Badge>}
              </div>
              {canEdit && (
                <div className="mt-2 flex gap-3 text-xs">
                  <button onClick={() => setEditingItem(item)} className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                    Edit
                  </button>
                  <button onClick={() => setDeletingId(item.id)} className="font-medium text-red-500 hover:underline">
                    Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full text-sm text-slate-400">No images match these filters yet.</p>
        )}
      </div>

      {showUpload && (
        <GalleryUploadModal
          onClose={() => setShowUpload(false)}
          onSave={handleUpload}
          onComplete={() => {
            setShowUpload(false)
            reload()
          }}
        />
      )}
      {editingItem && (
        <GalleryUploadModal
          onClose={() => setEditingItem(null)}
          onSave={handleEditSave}
          onComplete={() => {
            setEditingItem(null)
            reload()
          }}
          initial={{ title: editingItem.title, imageUrl: editingItem.imageUrl, tags: editingItem.tags, isPublic: editingItem.isPublic }}
        />
      )}
      {deletingId && (
        <ConfirmDialog
          title="Delete this image?"
          message="This removes it from the gallery and the public portfolio if it was published. This cannot be undone."
          onConfirm={async () => {
            await deleteGalleryItem(deletingId)
            setDeletingId(null)
            reload()
          }}
          onCancel={() => setDeletingId(null)}
        />
      )}

      {viewerIndex !== null && (
        <ZoomableImageModal
          images={filtered.map((item) => ({
            src: item.imageUrl,
            title: item.title,
            caption: [item.tags.bhk, item.tags.usageType, item.tags.workType].filter(Boolean).join(' · '),
          }))}
          index={viewerIndex}
          onClose={() => setViewerIndex(null)}
          onNavigate={setViewerIndex}
        />
      )}
    </DashboardShell>
  )
}

function ZoomIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3M11 8v6M8 11h6" />
    </svg>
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
    <select value={value} onChange={(e) => onChange(e.target.value)} className="input w-auto">
      <option value="All">{label}: All</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  )
}
