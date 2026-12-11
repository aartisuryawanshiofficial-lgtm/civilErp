import { useEffect, useState, type FormEvent } from 'react'
import DashboardShell from '../components/DashboardShell'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { useFirm } from '../context/FirmContext'
import { listUsersByFirm, createUser, updateUser, deleteUser, type AuthUser } from '../lib/auth'
import { getPermissions, setPermissions, type StaffPermissions, defaultStaffPermissions } from '../lib/staffPermissions'
import { useAsyncData } from '../lib/useAsyncData'

const permissionLabels: { key: keyof StaffPermissions; label: string }[] = [
  { key: 'viewCustomers', label: 'View customers' },
  { key: 'editCustomers', label: 'Edit customers' },
  { key: 'viewPayments', label: 'View payments' },
  { key: 'editPayments', label: 'Record payments' },
  { key: 'uploadDocuments', label: 'Upload documents' },
  { key: 'manageGallery', label: 'Manage gallery' },
]

export default function Staff() {
  const { firm } = useFirm()
  const [showAdd, setShowAdd] = useState(false)
  const [editingStaff, setEditingStaff] = useState<AuthUser | null>(null)
  const [editingDetails, setEditingDetails] = useState<AuthUser | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const { data: staff, loading, reload } = useAsyncData<AuthUser[]>(
    () => (firm ? listUsersByFirm(firm.id).then((users) => users.filter((u) => u.role === 'staff')) : Promise.resolve([])),
    [firm],
    [],
  )

  async function handleDelete(id: string) {
    await deleteUser(id)
    setDeletingId(null)
    reload()
  }

  return (
    <DashboardShell title="Admin">
      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Staff <span className="text-sm font-normal text-slate-400">({staff.length})</span>
        </h2>
        <button type="button" onClick={() => setShowAdd(true)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          + Add Staff
        </button>
      </div>

      {loading ? (
        <p className="mt-4 text-sm text-slate-400">Loading…</p>
      ) : (
        <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
          {staff.map((s) => (
            <div key={s.id} className="flex items-center justify-between p-4">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{s.name}</p>
                <p className="text-xs text-slate-400">{s.username}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingDetails(s)}
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Edit
                </button>
                <button
                  onClick={() => setEditingStaff(s)}
                  className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Permissions
                </button>
                <button
                  onClick={() => setDeletingId(s.id)}
                  className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
          {staff.length === 0 && <p className="p-4 text-sm text-slate-400">No staff added yet.</p>}
        </div>
      )}

      {showAdd && firm && (
        <AddStaffModal
          firmId={firm.id}
          onClose={() => setShowAdd(false)}
          onCreated={() => {
            setShowAdd(false)
            reload()
          }}
        />
      )}

      {editingStaff && <PermissionsModal staff={editingStaff} onClose={() => setEditingStaff(null)} />}

      {editingDetails && (
        <EditStaffModal
          staff={editingDetails}
          onClose={() => setEditingDetails(null)}
          onSaved={() => {
            setEditingDetails(null)
            reload()
          }}
        />
      )}

      {deletingId && (
        <ConfirmDialog
          title="Remove this staff member?"
          message="They will immediately lose access to the ERP. This cannot be undone."
          onConfirm={() => handleDelete(deletingId)}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </DashboardShell>
  )
}

function AddStaffModal({ firmId, onClose, onCreated }: { firmId: string; onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name || !username || !password) {
      setError('Please fill in every field.')
      return
    }
    try {
      await createUser({ name, username, password, role: 'staff', firmId })
      onCreated()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add staff.')
    }
  }

  return (
    <Modal title="Add Staff" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Username / email</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} className="input" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Temporary password</span>
          <input value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Add staff
          </button>
        </div>
      </form>
    </Modal>
  )
}

function EditStaffModal({ staff, onClose, onSaved }: { staff: AuthUser; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(staff.name)
  const [username, setUsername] = useState(staff.username)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name || !username) {
      setError('Name and username are required.')
      return
    }
    try {
      await updateUser(staff.id, { name, username, ...(password ? { password } : {}) })
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update staff.')
    }
  }

  return (
    <Modal title="Edit Staff" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Username / email</span>
          <input value={username} onChange={(e) => setUsername(e.target.value)} className="input" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Reset password <span className="text-slate-400">(leave blank to keep current)</span>
          </span>
          <input value={password} onChange={(e) => setPassword(e.target.value)} className="input" />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Save changes
          </button>
        </div>
      </form>
    </Modal>
  )
}

function PermissionsModal({ staff, onClose }: { staff: AuthUser; onClose: () => void }) {
  const [permissions, setPerms] = useState<StaffPermissions | null>(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    getPermissions(staff.id).then((p) => {
      if (!cancelled) setPerms(p)
    })
    return () => {
      cancelled = true
    }
  }, [staff.id])

  function toggle(key: keyof StaffPermissions) {
    setPerms((p) => (p ? { ...p, [key]: !p[key] } : p))
  }

  async function handleSave() {
    if (!permissions) return
    setError('')
    try {
      await setPermissions(staff.id, permissions)
      setSaved(true)
      setTimeout(() => setSaved(false), 1200)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save permissions.')
    }
  }

  return (
    <Modal title={`${staff.name}'s permissions`} onClose={onClose}>
      {!permissions ? (
        <p className="text-sm text-slate-400">Loading…</p>
      ) : (
        <>
          <div className="space-y-2">
            {permissionLabels.map(({ key, label }) => (
              <label key={key} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-800">
                {label}
                <input type="checkbox" checked={permissions[key]} onChange={() => toggle(key)} />
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Defaults applied: {Object.entries(defaultStaffPermissions).filter(([, v]) => v).length} permissions on by
            default for new staff.
          </p>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          <div className="mt-4 flex items-center justify-end gap-3">
            {saved && <span className="text-sm text-emerald-600">Saved.</span>}
            <button onClick={handleSave} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
              Save permissions
            </button>
          </div>
        </>
      )}
    </Modal>
  )
}
