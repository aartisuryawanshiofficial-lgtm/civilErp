import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'
import { useFirm } from '../context/FirmContext'

export default function SuperAdminDashboard() {
  const { firms } = useFirm()

  return (
    <DashboardShell title="Super Admin">
      <div className="mt-6 flex items-center justify-between rounded-xl border border-slate-200 bg-white shadow-sm p-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {firms.length} firm{firms.length === 1 ? '' : 's'} on the platform
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Each firm has its own configurable name, logo and brand color.
          </p>
        </div>
        <Link
          to="/super-admin/firms"
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Manage firms
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/super-admin/reports" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
          Platform Reports
        </Link>
        <Link to="/super-admin/website" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
          Website Content
        </Link>
      </div>
    </DashboardShell>
  )
}
