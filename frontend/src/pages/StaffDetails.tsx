import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import DataTable, { type DataTableColumn } from '../components/DataTable'
import StatCard from '../components/StatCard'
import Badge from '../components/Badge'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'
import EmployeeFormModal from '../components/EmployeeFormModal'
import { createPerson, deletePerson, listPeople, updatePerson, type Employee, type PersonKind, type StaffProfile } from '../lib/staffDetails'
import { inr } from '../lib/salary'
import { useAsyncData } from '../lib/useAsyncData'
import { useFirm } from '../context/FirmContext'

export const statusColor = (status?: string | null) =>
  status === 'Active' ? 'green' : status === 'On Leave' ? 'amber' : status === 'Resigned' ? 'red' : 'slate'

const linkButton =
  'rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'

// Admin > Staff Details: the firm's staff (the people who work in the ERP) —
// add, edit and delete their logins plus personal, contact, job, ID and bank
// details. Replaces the old Staff page; their access is set on the
// Permission Matrix. Their salary is shown here to the admin only.
export default function StaffDetails() {
  return <PeopleDirectory kind="staff" />
}

// Shared by Staff Details (kind 'staff') and Employees (kind 'employee',
// see pages/Employees.tsx). Salary columns show only when the firm's package
// includes the salary module.
export function PeopleDirectory({ kind }: { kind: PersonKind }) {
  const isEmployee = kind === 'employee'
  const { firm } = useFirm()
  const hasSalary = !firm?.features || firm.features.includes('staffSalary')
  const noun = isEmployee ? 'Employee' : 'Staff Member'
  const { data: people, loading, reload } = useAsyncData<Employee[]>(() => listPeople(kind), [kind], [])
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<Employee | null>(null)
  const [viewing, setViewing] = useState<Employee | null>(null)
  const [deleting, setDeleting] = useState<Employee | null>(null)
  const [deleteError, setDeleteError] = useState('')

  const active = people.filter((e) => (e.profile?.status ?? 'Active') === 'Active')
  const onLeave = people.filter((e) => e.profile?.status === 'On Leave')
  const monthlyNet = active.reduce((s, e) => s + (e.salary?.net ?? 0), 0)

  const columns: DataTableColumn<Employee>[] = useMemo(
    () => [
      {
        key: 'name',
        header: isEmployee ? 'Employee' : 'Staff member',
        sortValue: (e) => e.name,
        render: (e) => (
          <div>
            <p className="font-medium text-slate-900 dark:text-white">{e.name}</p>
            <p className="text-xs text-slate-400">
              {e.profile?.employeeCode ? `${e.profile.employeeCode} · ` : ''}
              {e.username}
            </p>
          </div>
        ),
      },
      {
        key: 'designation',
        header: 'Designation',
        sortValue: (e) => e.profile?.designation ?? '',
        render: (e) => (
          <div className="text-slate-600 dark:text-slate-300">
            <p>{e.profile?.designation || '—'}</p>
            {e.profile?.department && <p className="text-xs text-slate-400">{e.profile.department}</p>}
          </div>
        ),
      },
      {
        key: 'contact',
        header: 'Contact',
        render: (e) => (
          <div className="text-slate-600 dark:text-slate-300">
            <p>{e.profile?.phone || '—'}</p>
            {e.profile?.email && <p className="text-xs text-slate-400">{e.profile.email}</p>}
          </div>
        ),
      },
      {
        key: 'status',
        header: 'Status',
        sortValue: (e) => e.profile?.status ?? 'Active',
        render: (e) => <Badge color={statusColor(e.profile?.status ?? 'Active')}>{e.profile?.status ?? 'Active'}</Badge>,
      },
      ...(hasSalary
        ? [
            {
              key: 'net',
              header: 'Net salary',
              align: 'right' as const,
              sortValue: (e: Employee) => e.salary?.net ?? -1,
              render: (e: Employee) =>
                e.salary ? (
                  <span className="font-medium text-slate-900 dark:text-white">{inr(e.salary.net)}</span>
                ) : (
                  <span className="text-xs text-slate-400">Not set</span>
                ),
            },
          ]
        : []),
      {
        key: 'actions',
        header: '',
        align: 'right',
        render: (e) => (
          <div className="flex justify-end gap-3" onClick={(ev) => ev.stopPropagation()}>
            <button type="button" onClick={() => setViewing(e)} className="text-xs font-medium text-slate-600 hover:underline dark:text-slate-300">
              View
            </button>
            <button type="button" onClick={() => setEditing(e)} className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400">
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                setDeleteError('')
                setDeleting(e)
              }}
              className="text-xs font-medium text-red-600 hover:underline"
            >
              Delete
            </button>
          </div>
        ),
      },
    ],
    [isEmployee, hasSalary],
  )

  return (
    <DashboardShell title="Admin">
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{isEmployee ? 'Employees' : 'Staff Details'}</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isEmployee
              ? 'Employee personal, contact, job and bank details. Each employee gets a login that opens only their own salary portal, to view, print and download their salary slips.'
              : 'Add and manage your staff logins with their personal, contact, job and bank details. Their ERP access is set on the Permission Matrix. Each person can see only their own salary slips.'}
          </p>
        </div>
        <div className="flex gap-2">
          {!isEmployee && (
            <Link to="/admin/permissions" className={linkButton}>
              Permission Matrix
            </Link>
          )}
          {hasSalary && (
            <Link to="/admin/salary" className={linkButton}>
              Salary & Payslips
            </Link>
          )}
          <button type="button" onClick={() => setShowAdd(true)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            + Add {noun}
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label={isEmployee ? 'Employees' : 'Staff members'} value={people.length} />
        <StatCard label="Active" value={active.length} />
        {hasSalary ? <StatCard label="Monthly net payroll (active)" value={inr(monthlyNet)} /> : <StatCard label="On leave" value={onLeave.length} />}
      </div>

      {loading && <p className="mt-4 text-sm text-slate-400">Loading…</p>}

      <div className="mt-4">
        <DataTable
          columns={columns}
          data={people}
          getRowKey={(e) => e.id}
          onRowClick={(e) => setViewing(e)}
          searchValue={(e) => `${e.name} ${e.username} ${e.profile?.employeeCode ?? ''} ${e.profile?.designation ?? ''} ${e.profile?.department ?? ''} ${e.profile?.phone ?? ''}`}
          searchPlaceholder="Search by name, code, designation, department or phone…"
          defaultSortKey="name"
          defaultSortDir="asc"
          emptyMessage={`No ${isEmployee ? 'employees' : 'staff members'} yet. Use “+ Add ${noun}” to add one.`}
        />
      </div>

      {showAdd && (
        <EmployeeFormModal
          kind={kind}
          onClose={() => setShowAdd(false)}
          onSave={async (data) => {
            await createPerson(kind, data)
            setShowAdd(false)
            reload()
          }}
        />
      )}
      {editing && (
        <EmployeeFormModal
          kind={kind}
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={async (data) => {
            const { password, ...rest } = data
            await updatePerson(kind, editing.id, password ? data : rest)
            setEditing(null)
            setViewing(null)
            reload()
          }}
        />
      )}
      {viewing && !editing && <PersonDetailModal person={viewing} showSalary={hasSalary} onClose={() => setViewing(null)} onEdit={() => setEditing(viewing)} />}
      {deleting && (
        <ConfirmDialog
          title={`Delete ${deleting.name}?`}
          message={
            deleteError ||
            `This removes ${isEmployee ? "the employee's" : "the staff member's"} login, details, salary and all their salary slips. This cannot be undone. To keep their records, edit them and set the status to Resigned instead.`
          }
          onConfirm={async () => {
            try {
              await deletePerson(kind, deleting.id)
              setDeleting(null)
              setViewing(null)
              reload()
            } catch (err) {
              setDeleteError(err instanceof Error ? err.message : `Could not delete the ${noun.toLowerCase()}.`)
            }
          }}
          onCancel={() => setDeleting(null)}
        />
      )}
    </DashboardShell>
  )
}

export function EmployeeDetailRows({ profile, extra = [] }: { profile: StaffProfile | null; extra?: [string, string | null | undefined][] }) {
  const p = profile
  const groups: [string, [string, string | null | undefined][]][] = [
    ['Job', [...extra, ['Employee code', p?.employeeCode], ['Designation', p?.designation], ['Department', p?.department], ['Employment type', p?.employmentType], ['Date of joining', p?.dateOfJoining]]],
    ['Personal', [['Date of birth', p?.dateOfBirth], ['Gender', p?.gender], ['Blood group', p?.bloodGroup]]],
    ['Contact', [['Mobile', p?.phone], ['Alternate', p?.alternatePhone], ['Email', p?.email], ['Address', [p?.address, p?.city, p?.state, p?.pincode].filter(Boolean).join(', ')]]],
    ['Emergency contact', [['Name', p?.emergencyContactName], ['Phone', p?.emergencyContactPhone], ['Relation', p?.emergencyContactRelation]]],
    ['ID & bank', [['PAN', p?.panNumber], ['Aadhaar', p?.aadhaarNumber], ['Bank', p?.bankName], ['Account no.', p?.bankAccountNumber], ['IFSC', p?.bankIfsc]]],
  ]
  return (
    <div className="space-y-4">
      {groups.map(([title, rows]) => (
        <div key={title}>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-600">{title}</p>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 border-b border-slate-100 pb-1 dark:border-slate-800">
                <dt className="text-slate-400">{label}</dt>
                <dd className="text-right font-medium text-slate-800 dark:text-slate-100">{value || '—'}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      {p?.notes && (
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-indigo-600">Notes</p>
          <p className="whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">{p.notes}</p>
        </div>
      )}
    </div>
  )
}

function PersonDetailModal({ person, showSalary, onClose, onEdit }: { person: Employee; showSalary: boolean; onClose: () => void; onEdit: () => void }) {
  const isEmployee = person.role === 'employee'
  return (
    <Modal title={person.name} onClose={onClose} wide>
      <div className="max-h-[70vh] overflow-y-auto pr-1">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Badge color={statusColor(person.profile?.status ?? 'Active')}>{person.profile?.status ?? 'Active'}</Badge>
          <span className="text-xs text-slate-400">Login: {person.username}</span>
          {isEmployee && <span className="text-xs text-slate-400">· Notes {person.sendNotes === false ? 'off' : 'on'}</span>}
          {showSalary && person.salary && <span className="ml-auto text-sm text-slate-600 dark:text-slate-300">Net salary: <b>{inr(person.salary.net)}</b> / month</span>}
        </div>
        <EmployeeDetailRows profile={person.profile} />
      </div>
      <div className="mt-4 flex justify-end gap-2">
        {showSalary && (
          <Link to="/admin/salary" className={linkButton}>
            Manage salary
          </Link>
        )}
        <button type="button" onClick={onEdit} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          Edit details
        </button>
      </div>
    </Modal>
  )
}
