import DashboardShell from '../components/DashboardShell'
import NotesPanel from '../components/NotesPanel'
import { useAuth } from '../context/AuthContext'

// Notes module (/admin/notes, /staff/notes). Admin: write to staff and
// employees and control who may send. Staff: only with "View Notes" on in the
// Permission Matrix (guarded in App.tsx and by the notes API). Employees keep
// their notes on their salary portal.
export default function Notes() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  return (
    <DashboardShell title={isAdmin ? 'Admin' : 'Staff'}>
      <div className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Notes</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {isAdmin
            ? 'Send notes to your staff and employees, read their notes, and choose who can view and send notes.'
            : 'Notes between you and your admin.'}
        </p>
      </div>
      <NotesPanel />
    </DashboardShell>
  )
}
