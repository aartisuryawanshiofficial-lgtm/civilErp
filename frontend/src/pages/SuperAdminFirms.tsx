import { useEffect, useRef, useState, type FormEvent } from 'react'
import DashboardShell from '../components/DashboardShell'
import FirmLogo from '../components/FirmLogo'
import CopyButton from '../components/CopyButton'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import { useFirm } from '../context/FirmContext'
import { createUser, getFirmAdmin, updateUser, type AuthUser } from '../lib/auth'
import type { Firm } from '../lib/firms'
import { listPackages, type Package } from '../lib/packages'

// Not meant to be memorable — it's shown once to the super admin to relay
// to the firm's admin as a temporary password.
function generateTempPassword(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(9))
  return btoa(String.fromCharCode(...bytes)).replace(/[+/=]/g, '').slice(0, 12)
}

const PRESET_COLORS = ['#b45309', '#0f766e', '#4338ca', '#be123c', '#15803d', '#1d4ed8']

export default function SuperAdminFirms() {
  const { firms, createFirm, editFirm, uploadLogo, generateSiteKey, revokeSiteKey, removeFirm, refreshFirms } = useFirm()

  const [showForm, setShowForm] = useState(false)
  const [firmName, setFirmName] = useState('')
  const [color, setColor] = useState(PRESET_COLORS[0])
  const [adminName, setAdminName] = useState('')
  const [adminUsername, setAdminUsername] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [error, setError] = useState('')
  const [created, setCreated] = useState<{ firmName: string; username: string; password: string } | null>(null)
  const [editingFirm, setEditingFirm] = useState<Firm | null>(null)
  const [deletingFirm, setDeletingFirm] = useState<Firm | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!firmName || !adminName || !adminUsername || !adminPassword) {
      setError('Please fill in every field.')
      return
    }
    try {
      const firm = await createFirm({ name: firmName, primaryColor: color })
      await createUser({
        name: adminName,
        username: adminUsername,
        password: adminPassword,
        role: 'admin',
        firmId: firm.id,
      })
      await refreshFirms()
      setCreated({ firmName: firm.name, username: adminUsername, password: adminPassword })
      setFirmName('')
      setAdminName('')
      setAdminUsername('')
      setAdminPassword('')
      setColor(PRESET_COLORS[0])
      setShowForm(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create firm.')
    }
  }

  return (
    <DashboardShell title="Super Admin">
      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Firms</h2>
        <button
          type="button"
          onClick={() => {
            setShowForm((v) => !v)
            setCreated(null)
          }}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          {showForm ? 'Cancel' : '+ Add firm'}
        </button>
      </div>

      {created && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm dark:border-emerald-900 dark:bg-emerald-950">
          <p className="font-medium text-emerald-700 dark:text-emerald-300">
            {created.firmName} onboarded. Share these admin login details:
          </p>
          <div className="mt-2 flex items-center justify-between gap-2 font-mono text-xs">
            <span>{created.username}</span>
            <CopyButton value={created.username} />
          </div>
          <div className="mt-1 flex items-center justify-between gap-2 font-mono text-xs">
            <span>{created.password}</span>
            <CopyButton value={created.password} />
          </div>
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-4 space-y-4 rounded-xl border border-slate-200 bg-white shadow-sm p-5 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Firm name
              </label>
              <input
                type="text"
                value={firmName}
                onChange={(e) => setFirmName(e.target.value)}
                placeholder="e.g. Shiv Buildcon"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Brand color
              </span>
              <div className="flex items-center gap-2 pt-1">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className="h-7 w-7 rounded-full"
                    style={{ backgroundColor: c, outline: color === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
                    aria-label={`Use color ${c}`}
                  />
                ))}
              </div>
            </div>
          </div>

          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">First admin login</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Admin name
              </label>
              <input
                type="text"
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
                Username / email
              </label>
              <input
                type="text"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Temporary password
            </label>
            <input
              type="text"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Create firm
          </button>
        </form>
      )}

      <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {firms.map((firm) => (
          <div key={firm.id} className="flex items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3">
              <FirmLogo name={firm.name} logoUrl={firm.logoUrl} color={firm.primaryColor} size={40} />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{firm.name}</p>
                <p className="text-xs text-slate-400">
                  Added {new Date(firm.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setEditingFirm(firm)}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Edit
              </button>
              <button
                onClick={() => setDeletingFirm(firm)}
                className="rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
        {firms.length === 0 && (
          <p className="p-4 text-sm text-slate-400">No firms yet.</p>
        )}
      </div>

      {editingFirm && (
        <EditFirmModal
          firm={editingFirm}
          onClose={() => setEditingFirm(null)}
          onSave={async (patch) => {
            await editFirm(editingFirm.id, patch)
            setEditingFirm(null)
          }}
          onUploadLogo={async (file) => {
            await uploadLogo(editingFirm.id, file)
          }}
          onGenerateSiteKey={() => generateSiteKey(editingFirm.id)}
          onRevokeSiteKey={() => revokeSiteKey(editingFirm.id)}
        />
      )}

      {deletingFirm && (
        <ConfirmDialog
          title={`Delete ${deletingFirm.name}?`}
          message="This permanently deletes the firm along with all of its customers, staff, documents, payments and gallery items. This cannot be undone."
          onConfirm={async () => {
            await removeFirm(deletingFirm.id)
            setDeletingFirm(null)
          }}
          onCancel={() => setDeletingFirm(null)}
        />
      )}
    </DashboardShell>
  )
}

function EditFirmModal({
  firm,
  onClose,
  onSave,
  onUploadLogo,
  onGenerateSiteKey,
  onRevokeSiteKey,
}: {
  firm: Firm
  onClose: () => void
  onSave: (patch: Partial<Omit<Firm, 'id' | 'createdAt'>>) => void
  onUploadLogo: (file: File) => Promise<void>
  onGenerateSiteKey: () => Promise<string>
  onRevokeSiteKey: () => Promise<void>
}) {
  const [name, setName] = useState(firm.name)
  const [color, setColor] = useState(firm.primaryColor)
  const [domain, setDomain] = useState(firm.domain ?? '')
  const [packageId, setPackageId] = useState(firm.packageId ?? '')
  const [packages, setPackages] = useState<Package[]>([])
  const [logoUrl, setLogoUrl] = useState(firm.logoUrl)
  const [uploading, setUploading] = useState(false)
  const [logoError, setLogoError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    listPackages().then(setPackages).catch(() => setPackages([]))
  }, [])

  const [siteKey, setSiteKey] = useState(firm.siteApiKey ?? null)
  const [keyBusy, setKeyBusy] = useState(false)
  const [keyError, setKeyError] = useState('')

  const [firmAdmin, setFirmAdmin] = useState<AuthUser | null>(null)
  const [newPassword, setNewPassword] = useState<string | null>(null)
  const [resetBusy, setResetBusy] = useState(false)
  const [resetError, setResetError] = useState('')

  useEffect(() => {
    getFirmAdmin(firm.id).then(setFirmAdmin).catch(() => setFirmAdmin(null))
  }, [firm.id])

  async function handleResetPassword() {
    if (!firmAdmin) return
    setResetError('')
    setResetBusy(true)
    try {
      const password = generateTempPassword()
      await updateUser(firmAdmin.id, { password })
      setNewPassword(password)
    } catch (err) {
      setResetError(err instanceof Error ? err.message : 'Could not reset the password.')
    } finally {
      setResetBusy(false)
    }
  }

  async function handleGenerateKey() {
    setKeyError('')
    setKeyBusy(true)
    try {
      setSiteKey(await onGenerateSiteKey())
    } catch (err) {
      setKeyError(err instanceof Error ? err.message : 'Could not generate a key.')
    } finally {
      setKeyBusy(false)
    }
  }

  async function handleRevokeKey() {
    setKeyError('')
    setKeyBusy(true)
    try {
      await onRevokeSiteKey()
      setSiteKey(null)
    } catch (err) {
      setKeyError(err instanceof Error ? err.message : 'Could not revoke the key.')
    } finally {
      setKeyBusy(false)
    }
  }

  async function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setLogoError('')
    setUploading(true)
    try {
      await onUploadLogo(file)
      setLogoUrl(URL.createObjectURL(file))
    } catch (err) {
      setLogoError(err instanceof Error ? err.message : 'Could not upload logo.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSave({ name, primaryColor: color, domain: domain.trim() || null, packageId: packageId || null })
  }

  return (
    <Modal title="Edit Firm" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-4">
          <FirmLogo name={name || 'Firm'} logoUrl={logoUrl} color={color} size={56} />
          <div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {uploading ? 'Uploading…' : logoUrl ? 'Replace logo' : 'Upload logo'}
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
            <p className="mt-1 text-xs text-slate-400">Uploads immediately. No logo shows initials instead.</p>
            {logoError && <p className="mt-1 text-xs text-red-600">{logoError}</p>}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Firm admin</span>
          {firmAdmin ? (
            newPassword ? (
              <>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  New password for <span className="font-medium">{firmAdmin.username}</span>:
                </p>
                <div className="mt-1 flex items-center justify-between gap-2 rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900">
                  <span>{newPassword}</span>
                  <CopyButton value={newPassword} />
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Share this with them directly — it won't be shown again. Resetting again overwrites it.
                </p>
              </>
            ) : (
              <>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium">{firmAdmin.username}</span> — if they've forgotten their password,
                  reset it here and relay the new one to them.
                </p>
                <button
                  type="button"
                  onClick={handleResetPassword}
                  disabled={resetBusy}
                  className="mt-2 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {resetBusy ? 'Resetting…' : 'Reset admin password'}
                </button>
              </>
            )
          ) : (
            <p className="text-xs text-slate-400">No admin found for this firm yet.</p>
          )}
          {resetError && <p className="mt-1 text-xs text-red-600">{resetError}</p>}
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Firm name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Website domain</span>
          <input
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="e.g. shivbuildcon.com"
            className="input"
          />
          <span className="mt-1 block text-xs text-slate-400">
            Informational only, for your own reference — where this firm's site is actually deployed. It does not
            grant access; the site key below is what the deployed site actually authenticates with.
          </span>
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Package</span>
          <select value={packageId} onChange={(e) => setPackageId(e.target.value)} className="input">
            <option value="">Unrestricted (no package — every module enabled)</option>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-slate-400">
            Decides which optional modules this firm's admin/staff can see. Manage packages from Super Admin &gt;
            Packages.
          </span>
        </label>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Site API key</span>
          {siteKey ? (
            <>
              <div className="flex items-center justify-between gap-2 rounded-md border border-slate-300 bg-white px-2 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900">
                <span className="truncate">{siteKey}</span>
                <CopyButton value={siteKey} />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Give this to whoever deploys {name || 'this firm'}'s site, as VITE_SITE_API_KEY. It's sent as the
                X-Site-Key header on every request for that firm's public data.
              </p>
              <div className="mt-2 flex gap-3">
                <button type="button" onClick={handleGenerateKey} disabled={keyBusy} className="text-xs font-medium text-indigo-600 hover:underline disabled:opacity-60 dark:text-indigo-400">
                  Rotate (invalidates the current key)
                </button>
                <button type="button" onClick={handleRevokeKey} disabled={keyBusy} className="text-xs font-medium text-red-500 hover:underline disabled:opacity-60">
                  Revoke
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-400">No key yet — this firm's public site can't fetch any data until one exists.</p>
              <button
                type="button"
                onClick={handleGenerateKey}
                disabled={keyBusy}
                className="mt-2 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {keyBusy ? 'Generating…' : 'Generate site key'}
              </button>
            </>
          )}
          {keyError && <p className="mt-1 text-xs text-red-600">{keyError}</p>}
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Brand color</span>
          <div className="flex items-center gap-2 pt-1">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className="h-7 w-7 rounded-full"
                style={{ backgroundColor: c, outline: color === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
                aria-label={`Use color ${c}`}
              />
            ))}
          </div>
        </div>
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
