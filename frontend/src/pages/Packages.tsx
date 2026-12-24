import { useState } from 'react'
import DashboardShell from '../components/DashboardShell'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import Badge from '../components/Badge'
import { useAsyncData } from '../lib/useAsyncData'
import { listPackages, createPackage, updatePackage, deletePackage, type Package, type PackageInput } from '../lib/packages'
import { FEATURE_KEYS, FEATURE_LABELS, type FeatureKey } from '../data/features'

export default function Packages() {
  const { data: packages, loading, reload } = useAsyncData<Package[]>(() => listPackages(), [], [])
  const [editing, setEditing] = useState<Package | 'new' | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState('')

  return (
    <DashboardShell title="Super Admin">
      <div className="mt-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Packages</h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Bundle optional modules into a plan, then assign one to each firm from Super Admin &gt; Firms.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing('new')}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          + New Package
        </button>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-slate-400">Loading…</p>
      ) : (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {packages.map((p) => (
            <div key={p.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{p.name}</p>
                  {p.isDefault && <Badge color="indigo">Default</Badge>}
                </div>
              </div>
              {p.description && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.description}</p>}
              <div className="mt-2 flex flex-wrap gap-1">
                {p.features.length === 0 ? (
                  <span className="text-xs text-slate-400">No optional modules enabled.</span>
                ) : (
                  p.features.map((f) => (
                    <Badge key={f} color="slate">
                      {FEATURE_LABELS[f] ?? f}
                    </Badge>
                  ))
                )}
              </div>
              <div className="mt-3 flex items-center gap-3 border-t border-slate-100 pt-2 dark:border-slate-800">
                <button type="button" onClick={() => setEditing(p)} className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                  Edit
                </button>
                {!p.isDefault && (
                  <button type="button" onClick={() => setDeletingId(p.id)} className="text-xs font-medium text-red-500 hover:underline">
                    Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <PackageFormModal
          initial={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={async (data) => {
            if (editing === 'new') await createPackage(data)
            else await updatePackage(editing.id, data)
            setEditing(null)
            reload()
          }}
        />
      )}

      {deletingId && (
        <ConfirmDialog
          title="Delete this package?"
          message="Firms still on this package would need to be reassigned first. This cannot be undone."
          onConfirm={async () => {
            setDeleteError('')
            try {
              await deletePackage(deletingId)
              setDeletingId(null)
              reload()
            } catch (err) {
              setDeleteError(err instanceof Error ? err.message : 'Could not delete.')
              setDeletingId(null)
            }
          }}
          onCancel={() => setDeletingId(null)}
        />
      )}
      {deleteError && <p className="mt-3 text-sm text-red-600">{deleteError}</p>}
    </DashboardShell>
  )
}

function PackageFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial: Package | null
  onClose: () => void
  onSave: (data: PackageInput) => Promise<void>
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [features, setFeatures] = useState<FeatureKey[]>(initial?.features ?? [])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function toggleFeature(key: FeatureKey) {
    setFeatures((f) => (f.includes(key) ? f.filter((k) => k !== key) : [...f, key]))
  }

  async function handleSave() {
    if (!name.trim()) {
      setError('Name is required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSave({ name: name.trim(), description: description.trim() || null, features })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={initial ? 'Edit Package' : 'New Package'} onClose={onClose}>
      <div className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Pro" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Description (optional)</span>
          <input value={description} onChange={(e) => setDescription(e.target.value)} className="input" />
        </label>
        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Modules included</span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {FEATURE_KEYS.map((key) => (
              <label key={key} className="flex items-center gap-2 rounded-md border border-slate-200 px-2 py-1.5 text-sm dark:border-slate-700">
                <input type="checkbox" checked={features.includes(key)} onChange={() => toggleFeature(key)} className="h-4 w-4 accent-indigo-600" />
                {FEATURE_LABELS[key]}
              </label>
            ))}
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
