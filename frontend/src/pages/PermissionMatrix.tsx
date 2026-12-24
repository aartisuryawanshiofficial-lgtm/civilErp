import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import { useFirm } from '../context/FirmContext'
import { listUsersByFirm, type AuthUser } from '../lib/auth'
import { getPermissions, setPermissions, type StaffPermissions } from '../lib/staffPermissions'
import { useAsyncData } from '../lib/useAsyncData'

const permissionColumns: { key: keyof StaffPermissions; label: string }[] = [
  { key: 'viewCustomers', label: 'View Customers' },
  { key: 'editCustomers', label: 'Edit Customers' },
  { key: 'viewPayments', label: 'View Payments' },
  { key: 'editPayments', label: 'Record Payments' },
  { key: 'uploadDocuments', label: 'Upload Documents' },
  { key: 'manageGallery', label: 'Manage Gallery' },
  { key: 'viewLeads', label: 'See Leads' },
  { key: 'viewScheduling', label: 'See Scheduling' },
  { key: 'viewVastuShastra', label: 'See Vastu Shastra' },
  { key: 'manageOfficeExpenses', label: 'Office Expenses' },
  { key: 'viewNotes', label: 'View Notes' },
  { key: 'sendNotes', label: 'Send Notes' },
  { key: 'addDropdownOptions', label: 'Add Dropdown Options' },
]

export default function PermissionMatrix() {
  const { firm } = useFirm()

  const { data: staff, loading: staffLoading } = useAsyncData<AuthUser[]>(
    () => (firm ? listUsersByFirm(firm.id).then((users) => users.filter((u) => u.role === 'staff')) : Promise.resolve([])),
    [firm],
    [],
  )

  const [permsById, setPermsById] = useState<Record<string, StaffPermissions>>({})
  const [permsLoading, setPermsLoading] = useState(false)

  useEffect(() => {
    if (staff.length === 0) {
      setPermsById({})
      return
    }
    let cancelled = false
    setPermsLoading(true)
    Promise.all(staff.map((s) => getPermissions(s.id).then((p) => [s.id, p] as const)))
      .then((entries) => {
        if (!cancelled) setPermsById(Object.fromEntries(entries))
      })
      .finally(() => {
        if (!cancelled) setPermsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [staff])

  async function toggle(userId: string, key: keyof StaffPermissions) {
    const current = permsById[userId]
    if (!current) return
    const updated = { ...current, [key]: !current[key] }
    setPermsById((m) => ({ ...m, [userId]: updated })) // optimistic
    try {
      await setPermissions(userId, updated)
    } catch {
      setPermsById((m) => ({ ...m, [userId]: current })) // revert on failure
    }
  }

  const loading = staffLoading || permsLoading

  return (
    <DashboardShell title="Admin">
      <div className="mt-6 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
          <ShieldIcon />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Permission Matrix</h2>
          <p className="text-sm text-slate-500">
            Feature-by-role access at a glance. Toggle a cell to change what a staff member can do — it saves instantly.
          </p>
        </div>
      </div>

      {/* Fixed role tiers */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm font-semibold text-slate-800">Admin</p>
          <p className="mt-0.5 text-xs text-slate-500">Full, unrestricted access to every feature in this firm's ERP — not configurable.</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm font-semibold text-slate-800">Staff (default for new accounts)</p>
          <p className="mt-0.5 text-xs text-slate-500">View customers, upload documents and manage the gallery by default — no payment access until granted below.</p>
        </div>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-slate-400">Loading…</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[1040px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-4 py-3 font-semibold text-slate-600">Staff member</th>
                {permissionColumns.map((col) => (
                  <th key={col.key} className="px-3 py-3 text-center font-semibold text-slate-600">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staff.map((s) => {
                const perms = permsById[s.id]
                if (!perms) return null
                return (
                  <tr key={s.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">{s.name}</p>
                      <p className="text-xs text-slate-400">{s.username}</p>
                    </td>
                    {permissionColumns.map((col) => (
                      <td key={col.key} className="px-3 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={perms[col.key]}
                          onChange={() => toggle(s.id, col.key)}
                          className="h-4 w-4 cursor-pointer accent-indigo-600"
                          aria-label={`${s.name} — ${col.label}`}
                        />
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>

          {staff.length === 0 && (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-slate-600">No staff accounts yet</p>
              <p className="mt-1 text-xs text-slate-400">
                Add staff from the{' '}
                <Link to="/admin/staff-details" className="font-medium text-indigo-600 hover:underline">
                  Staff Details
                </Link>{' '}
                page, then fine-tune their access here.
              </p>
            </div>
          )}
        </div>
      )}

      <p className="mt-3 text-xs text-slate-400">
        Changes apply immediately and take effect the next time that staff member loads a page.
      </p>
    </DashboardShell>
  )
}

function ShieldIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2 4 5v6c0 5 3.4 8.4 8 11 4.6-2.6 8-6 8-11V5l-8-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}
