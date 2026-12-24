import { useRef, useState, type FormEvent } from 'react'
import DashboardShell from '../components/DashboardShell'
import FirmLogo from '../components/FirmLogo'
import { useAuth } from '../context/AuthContext'
import { useFirm } from '../context/FirmContext'
import { updateUser } from '../lib/auth'

const PRESET_COLORS = ['#b45309', '#0f766e', '#4338ca', '#be123c', '#15803d', '#1d4ed8']

export default function FirmSettings() {
  const { user } = useAuth()
  const { firm, updateCurrentFirm, uploadLogo } = useFirm()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [passwordError, setPasswordError] = useState('')

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault()
    setPasswordError('')
    if (!user) return
    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.')
      return
    }
    setPasswordSaving(true)
    try {
      await updateUser(user.id, { password: newPassword })
      setNewPassword('')
      setConfirmPassword('')
      setPasswordSaved(true)
      setTimeout(() => setPasswordSaved(false), 2000)
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Could not update password.')
    } finally {
      setPasswordSaving(false)
    }
  }

  const [name, setName] = useState(firm?.name ?? '')
  const [primaryColor, setPrimaryColor] = useState(firm?.primaryColor ?? '#b45309')
  const [logoUrl, setLogoUrl] = useState(firm?.logoUrl)
  const [address, setAddress] = useState(firm?.address ?? '')
  const [phone, setPhone] = useState(firm?.phone ?? '')
  const [email, setEmail] = useState(firm?.email ?? '')
  const [gstin, setGstin] = useState(firm?.gstin ?? '')
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  async function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !firm) return
    setError('')
    setUploadingLogo(true)
    try {
      const updated = await uploadLogo(firm.id, file)
      setLogoUrl(updated.logoUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not upload logo.')
    } finally {
      setUploadingLogo(false)
      e.target.value = ''
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    try {
      await updateCurrentFirm({ name, primaryColor, logoUrl, address, phone, email, gstin })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save firm settings.')
    }
  }

  if (!firm) {
    return (
      <DashboardShell title="Admin">
        <p className="mt-6 text-sm text-slate-500">No firm is linked to this account.</p>
      </DashboardShell>
    )
  }

  return (
    <DashboardShell title="Admin">
      <form
        onSubmit={handleSubmit}
        className="mt-6 max-w-xl space-y-5 rounded-xl border border-slate-200 bg-white shadow-sm p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Firm profile</h2>
        <p className="-mt-3 text-sm text-slate-500 dark:text-slate-400">
          This name, logo and color appear across your firm's ERP screens, receipts and reports.
        </p>

        <div className="flex items-center gap-4">
          <FirmLogo name={name || 'Firm'} logoUrl={logoUrl} color={primaryColor} size={56} />
          <div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingLogo}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {uploadingLogo ? 'Uploading…' : logoUrl ? 'Replace logo' : 'Upload logo'}
            </button>
            {logoUrl && (
              <button
                type="button"
                onClick={() => setLogoUrl(undefined)}
                className="ml-2 text-sm text-slate-400 hover:text-red-500"
              >
                Remove
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoChange}
            />
            <p className="mt-1 text-xs text-slate-400">No logo uploaded shows initials instead.</p>
          </div>
        </div>

        <div>
          <label htmlFor="firmName" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Firm name
          </label>
          <input
            id="firmName"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Brand color</span>
          <div className="flex items-center gap-2">
            {PRESET_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setPrimaryColor(c)}
                className="h-7 w-7 rounded-full ring-offset-2"
                style={{ backgroundColor: c, outline: primaryColor === c ? `2px solid ${c}` : 'none', outlineOffset: 2 }}
                aria-label={`Use color ${c}`}
              />
            ))}
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="h-7 w-10 cursor-pointer rounded border border-slate-300 dark:border-slate-700"
              aria-label="Custom brand color"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="phone" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Phone
            </label>
            <input
              id="phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label htmlFor="address" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Office address
          </label>
          <textarea
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div>
          <label htmlFor="gstin" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            GSTIN (for invoices)
          </label>
          <input
            id="gstin"
            type="text"
            value={gstin}
            onChange={(e) => setGstin(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Save changes
          </button>
          {saved && <span className="text-sm text-emerald-600">Saved.</span>}
          {error && <span className="text-sm text-red-600">{error}</span>}
        </div>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="mt-6 max-w-xl space-y-4 rounded-xl border border-slate-200 bg-white shadow-sm p-6 dark:border-slate-800 dark:bg-slate-900"
      >
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Reset password</h2>
        <p className="-mt-2 text-sm text-slate-500 dark:text-slate-400">
          Set a new password for your own login ({user?.username}). If you're locked out instead, your Super Admin
          can reset it from Super Admin → Firms.
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="newPassword" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              New password
            </label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
              Confirm new password
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={passwordSaving}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {passwordSaving ? 'Updating…' : 'Update password'}
          </button>
          {passwordSaved && <span className="text-sm text-emerald-600">Password updated.</span>}
          {passwordError && <span className="text-sm text-red-600">{passwordError}</span>}
        </div>
      </form>
    </DashboardShell>
  )
}
