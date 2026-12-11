import { Link } from 'react-router-dom'
import DashboardShell from '../components/DashboardShell'

export default function StaffDashboard() {
  return (
    <DashboardShell title="Staff">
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
      </div>
    </DashboardShell>
  )
}
