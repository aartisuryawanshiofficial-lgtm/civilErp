import { useId, useState, type ChangeEvent } from 'react'
import { useAsyncData } from '../lib/useAsyncData'
import { listVisitPhotos, uploadVisitPhoto, deleteVisitPhoto } from '../lib/visitPhotos'

interface VisitPhotosCardProps {
  visitId: string
}

// Wraps the callback-style geolocation API in a promise and resolves to null
// on denial/timeout/unsupported instead of throwing, since a missing geo-tag
// should never block the photo upload itself.
function captureLocation(): Promise<{ latitude: number; longitude: number } | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout: 8000 },
    )
  })
}

export default function VisitPhotosCard({ visitId }: VisitPhotosCardProps) {
  const { data: photos, loading, reload } = useAsyncData(() => listVisitPhotos(visitId), [visitId], [])
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const inputId = useId()

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    setUploading(true)
    try {
      const location = await captureLocation()
      await uploadVisitPhoto(visitId, file, location)
      reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload photo.')
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(photoId: string) {
    await deleteVisitPhoto(visitId, photoId)
    reload()
  }

  return (
    <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Site photos</p>
        {/* A <label for=...> is used instead of a button + ref.click() — iOS
            Safari does not reliably open the camera/file picker from a
            script-triggered click() on a hidden input, but a native label
            click always works across iPhone, iPad and Android browsers. */}
        <label
          htmlFor={inputId}
          aria-disabled={uploading}
          className={`rounded-md px-3 py-1.5 text-xs font-semibold text-white ${
            uploading ? 'pointer-events-none bg-indigo-400' : 'cursor-pointer bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {uploading ? 'Uploading…' : 'Capture site photo'}
        </label>
        <input id={inputId} type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="sr-only" />
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}

      {loading ? (
        <p className="mt-2 text-xs text-slate-400">Loading photos…</p>
      ) : photos.length === 0 ? (
        <p className="mt-2 text-xs text-slate-400">No photos captured yet.</p>
      ) : (
        <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
          {photos.map((p) => (
            <div key={p.id} className="group relative overflow-hidden rounded-md border border-slate-200 dark:border-slate-800">
              <a href={p.imageUrl} target="_blank" rel="noreferrer">
                <img src={p.imageUrl} alt="Site" className="aspect-square w-full object-cover" />
              </a>
              <button
                type="button"
                onClick={() => handleDelete(p.id)}
                className="absolute right-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-[10px] text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                Remove
              </button>
              <div className="bg-slate-900/80 px-1.5 py-1 text-[10px] text-white">
                <p>{new Date(p.capturedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                {p.latitude != null && p.longitude != null ? (
                  <a href={`https://www.google.com/maps?q=${p.latitude},${p.longitude}`} target="_blank" rel="noreferrer" className="underline">
                    Geo-tagged
                  </a>
                ) : (
                  <span className="text-slate-400">No location</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
