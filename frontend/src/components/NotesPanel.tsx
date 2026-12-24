import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { deleteNote, listNotes, markNoteRead, sendNote, setNotesEnabledForAllStaff, type NotesResponse, type StaffNote } from '../lib/notes'
import { useAsyncData } from '../lib/useAsyncData'

const MAX = 2000

// Dashboard notes between the admin and staff / employees. Staff and
// employees can send a note to the admin only while their "Send Notes"
// switch is on (Permission Matrix for staff, Employees page for employees, or
// the switches here); the admin can write to one person or a whole group.
export default function NotesPanel() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'admin'
  const { data, loading, reload } = useAsyncData<NotesResponse | null>(() => listNotes(), [], null)
  const staff = (data?.recipients ?? []).filter((r) => r.role === 'staff')
  const employees = (data?.recipients ?? []).filter((r) => r.role === 'employee')
  const [message, setMessage] = useState('')
  const [recipient, setRecipient] = useState('all')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError('')
    setInfo('')
    try {
      await action()
      reload()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  function handleSend(e: FormEvent) {
    e.preventDefault()
    if (!message.trim()) return setError('Write a note first.')
    void run(async () => {
      const res = await sendNote(message.trim(), isAdmin ? recipient : undefined)
      setMessage('')
      setInfo(isAdmin && res.created > 1 ? `Note sent to ${res.created} people.` : 'Note sent.')
    })
  }

  const isUnreadForMe = (n: StaffNote) => !n.readAt && (isAdmin ? n.recipientId === null : n.recipientId === user?.id)
  const who = (n: StaffNote) => {
    const from = n.senderId === user?.id ? 'You' : n.sender?.name ?? 'Unknown'
    const to = n.recipientId === null ? 'Admin' : n.recipientId === user?.id ? 'you' : n.recipient?.name ?? 'Unknown'
    return `${from} → ${to}`
  }

  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Notes
          {!!data?.unread && <span className="ml-2 rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">{data.unread} new</span>}
        </h2>
        <button type="button" onClick={() => reload()} className="text-xs font-medium text-indigo-600 hover:underline">
          Refresh
        </button>
      </div>

      {isAdmin && data && (
        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          <span>
            Staff & employees allowed to send notes: <b>{data.enabledCount ?? 0}</b> of {data.staffCount ?? 0}
          </span>
          <button type="button" disabled={busy || !data.staffCount} onClick={() => run(async () => void (await setNotesEnabledForAllStaff(true)))} className="rounded border border-emerald-300 px-2 py-0.5 font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-50">
            Enable for all
          </button>
          <button type="button" disabled={busy || !data.staffCount} onClick={() => run(async () => void (await setNotesEnabledForAllStaff(false)))} className="rounded border border-red-200 px-2 py-0.5 font-medium text-red-600 hover:bg-red-50 disabled:opacity-50">
            Disable for all
          </button>
          <Link to="/admin/permissions" className="ml-auto font-medium text-indigo-600 hover:underline">
            View / send per staff member → Permission Matrix
          </Link>
          <Link to="/admin/employees" className="font-medium text-indigo-600 hover:underline">
            Per employee → Employees
          </Link>
        </div>
      )}

      {data?.canSend ? (
        <form onSubmit={handleSend} className="mt-3 space-y-2">
          {isAdmin && (
            <select value={recipient} onChange={(e) => setRecipient(e.target.value)} className="input w-auto text-sm">
              <option value="all">To: Everyone (staff & employees)</option>
              <option value="all-staff">To: All staff</option>
              <option value="all-employees">To: All employees</option>
              {staff.length > 0 && (
                <optgroup label="Staff">
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      To: {s.name}
                    </option>
                  ))}
                </optgroup>
              )}
              {employees.length > 0 && (
                <optgroup label="Employees">
                  {employees.map((s) => (
                    <option key={s.id} value={s.id}>
                      To: {s.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          )}
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, MAX))}
            rows={2}
            className="input text-sm"
            placeholder={isAdmin ? 'Write a note to your staff or employees…' : 'Write a note to your admin…'}
          />
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">
              {message.length}/{MAX}
            </span>
            <button type="submit" disabled={busy} className="rounded-lg bg-indigo-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
              {busy ? 'Sending…' : 'Send note'}
            </button>
          </div>
        </form>
      ) : (
        data && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-500 dark:bg-slate-800">Sending notes is turned off for your account. Notes from your admin still appear below.</p>
      )}

      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
      {info && <p className="mt-2 text-sm text-emerald-600">{info}</p>}

      <div className="mt-3 max-h-80 space-y-2 overflow-y-auto">
        {loading && !data && <p className="text-sm text-slate-400">Loading…</p>}
        {data?.notes.map((n) => (
          <div key={n.id} className={`rounded-lg border p-3 ${isUnreadForMe(n) ? 'border-indigo-200 bg-indigo-50/60 dark:border-indigo-900 dark:bg-indigo-950/40' : 'border-slate-200 dark:border-slate-800'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="font-medium text-slate-700 dark:text-slate-200">{who(n)}</span>
              <span>{new Date(n.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </div>
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-800 dark:text-slate-100">{n.message}</p>
            <div className="mt-1.5 flex gap-3 text-xs font-medium">
              {isUnreadForMe(n) && (
                <button type="button" disabled={busy} onClick={() => run(async () => void (await markNoteRead(n.id)))} className="text-indigo-600 hover:underline">
                  Mark as read
                </button>
              )}
              {(isAdmin || n.senderId === user?.id) && (
                <button type="button" disabled={busy} onClick={() => window.confirm('Delete this note?') && run(() => deleteNote(n.id))} className="text-red-500 hover:underline">
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
        {data && data.notes.length === 0 && <p className="text-sm text-slate-400">No notes yet.</p>}
      </div>
    </div>
  )
}
