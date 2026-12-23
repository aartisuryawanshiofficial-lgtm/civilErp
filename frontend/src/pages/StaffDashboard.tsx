import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import StatCard from '../components/StatCard'
import NotesPanel from '../components/NotesPanel'
import { useAuth } from '../context/AuthContext'
import { useFirm } from '../context/FirmContext'
import { getOfficeExpenseSummary, type OfficeExpenseSummary } from '../lib/officeExpenses'
import { useAsyncData } from '../lib/useAsyncData'

export default function StaffDashboard() {
  const { user } = useAuth()
  const { firm } = useFirm()
  // Same two-layer check DashboardShell's nav filter uses: the firm's
  // Package must include the module AND (for staff) the permission must be
  // on — see navigation.ts's staffPermissionKey doc comment.
  const canSeeOfficeExpenses =
    (!firm?.features || firm.features.includes('officeExpenses')) && !!user?.permissions?.manageOfficeExpenses
  const canSeeSalary = !firm?.features || firm.features.includes('staffSalary')

  const { data: officeExpenseSummary } = useAsyncData<OfficeExpenseSummary | null>(
    () => (canSeeOfficeExpenses ? getOfficeExpenseSummary() : Promise.resolve(null)),
    [canSeeOfficeExpenses],
    null,
  )

  return (
    <DashboardShell title="Staff">
      {canSeeOfficeExpenses && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <StatCard
            label="Office expenses (this month)"
            value={`₹${Math.round(officeExpenseSummary?.month ?? 0).toLocaleString('en-IN')}`}
          />
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/customers" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
          View Customers
        </Link>
        <Link to="/staff/scheduling" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
          Site Visits
        </Link>
        <Link to="/staff/gallery" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
          Design Gallery
        </Link>
        {canSeeOfficeExpenses && (
          <Link to="/staff/office-expenses" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
            Office Expenses
          </Link>
        )}
        {canSeeSalary && (
          <Link to="/staff/my-salary" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
            My Salary
          </Link>
        )}
      </div>

      <NotesPanel />
    </DashboardShell>
  )
}
