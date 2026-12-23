import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { demoAccounts, type RoleCode } from '../data/demoAccounts'

const ROLE_HOME: Record<RoleCode, string> = {
  super_admin: '/super-admin',
  admin: '/admin',
  staff: '/staff',
  employee: '/employee',
}

const FEATURES = [
  { icon: 'users', text: 'Customers, documents & site progress' },
  { icon: 'image', text: '3D & 2D design library' },
  { icon: 'card', text: 'Payments, invoices & accounting' },
]

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [selectedRole, setSelectedRole] = useState<RoleCode | null>(null)
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!username || !password) {
      setError('Please enter both username and password.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      const user = await login(username, password)
      navigate(ROLE_HOME[user.role], { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.')
    } finally {
      setSubmitting(false)
    }
  }

  function applyDemoAccount(roleCode: RoleCode, user: string, pass: string) {
    setUsername(user)
    setPassword(pass)
    setSelectedRole(roleCode)
    setError('')
  }

  const selectedAccount = demoAccounts.find((a) => a.roleCode === selectedRole)

  return (
    <div className="safe-top safe-bottom relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-slate-950 px-4 py-10 sm:px-6">
      {/* Blueprint canvas background */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #818cf8 1px, transparent 1px), linear-gradient(to bottom, #818cf8 1px, transparent 1px)',
          backgroundSize: '44px 44px',
        }}
      />
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-600/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />
      <div className="pointer-events-none absolute right-1/3 top-10 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl" />

      {/* Floating architectural line-art */}
      <CompassIcon className="pointer-events-none absolute left-[8%] top-[14%] hidden text-indigo-400/20 animate-float-slow lg:block" style={{ animationDelay: '0s' }} />
      <RulerIcon className="pointer-events-none absolute right-[10%] top-[22%] hidden text-indigo-300/15 animate-float-slow lg:block" style={{ animationDelay: '1.2s' }} />
      <BuildingOutlineIcon className="pointer-events-none absolute bottom-[12%] left-[12%] hidden text-indigo-300/15 animate-float-slow lg:block" style={{ animationDelay: '2.1s' }} />

      <div className="relative z-10 grid w-full max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
        {/* Left: brand & pitch */}
        <div className="hidden animate-fade-in-up flex-col gap-10 text-white lg:flex">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/10 backdrop-blur-md">
              <BrandMark />
            </div>
            <span className="text-lg font-semibold tracking-tight">Civil ERP</span>
          </div>

          <div>
            <h1 className="text-4xl font-semibold leading-[1.15] tracking-tight xl:text-5xl">
              Run your civil engineering
              <br />
              practice from one place.
            </h1>
            <p className="mt-5 max-w-md text-indigo-200/90">
              Customers, documents, 3D/2D design library, site progress, payments and accounting —
              built for civil engineers, architects and interior firms.
            </p>
          </div>

          <ul className="space-y-3">
            {FEATURES.map((f) => (
              <li
                key={f.icon}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 text-sm text-indigo-100 backdrop-blur-md"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                  <FeatureIcon name={f.icon} />
                </span>
                <span>{f.text}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-white/10 pt-6 text-sm text-indigo-300/80">
            <span>© {new Date().getFullYear()} Civil ERP. All rights reserved.</span>
            <Link to="/portfolio" className="font-medium text-indigo-200 hover:text-white hover:underline">
              View public portfolio →
            </Link>
          </div>
        </div>

        {/* Right: auth card */}
        <div className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="mb-6 flex items-center gap-3 text-white lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 backdrop-blur-md">
              <BrandMark size={22} />
            </div>
            <span className="text-lg font-semibold tracking-tight">Civil ERP</span>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.07] p-6 shadow-2xl shadow-black/40 backdrop-blur-2xl sm:p-8">
            <h2 className="text-2xl font-semibold text-white">Welcome back</h2>
            <p className="mt-1 text-sm text-indigo-200/80">
              Super Admin, Admin and Staff all sign in here — your role is detected automatically.
            </p>

            {/* Quick role picker with pre-filled demo credentials — dev-only.
                import.meta.env.DEV is false in any production build (even one
                served locally via `vite preview`), so this never ships to
                real users; only `npm run dev` ever sees it. */}
            {import.meta.env.DEV && (
              <>
                <div className="mt-6 grid grid-cols-3 gap-2">
                  {demoAccounts.map((acc) => (
                    <button
                      key={acc.roleCode}
                      type="button"
                      onClick={() => applyDemoAccount(acc.roleCode, acc.username, acc.password)}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition ${
                        selectedRole === acc.roleCode
                          ? 'border-indigo-400 bg-indigo-500/20 text-white'
                          : 'border-white/10 bg-white/[0.04] text-indigo-200/80 hover:border-white/20 hover:bg-white/[0.08]'
                      }`}
                    >
                      <RoleIcon roleCode={acc.roleCode} />
                      {acc.role}
                    </button>
                  ))}
                </div>

                {selectedAccount && (
                  <div className="mt-3 space-y-1.5 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs">
                    <CredentialRow value={selectedAccount.username} />
                    <CredentialRow value={selectedAccount.password} mono />
                  </div>
                )}

                <div className="my-6 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-indigo-300/60">
                  <span className="h-px flex-1 bg-white/10" />
                  Or sign in manually
                  <span className="h-px flex-1 bg-white/10" />
                </div>
              </>
            )}

            <form onSubmit={handleSubmit} className={`space-y-4 ${import.meta.env.DEV ? '' : 'mt-6'}`}>
              <div>
                <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-indigo-100">
                  Username or Email
                </label>
                <div className="relative">
                  <MailIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-indigo-300/60" />
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value)
                      setSelectedRole(null)
                    }}
                    placeholder="you@company.com"
                    className="w-full rounded-xl border border-white/15 bg-white/[0.06] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-indigo-300/40 transition focus:border-indigo-400 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="password" className="block text-sm font-medium text-indigo-100">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-xs font-medium text-indigo-300 hover:text-white hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <LockIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-indigo-300/60" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      setSelectedRole(null)
                    }}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/15 bg-white/[0.06] py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-indigo-300/40 transition focus:border-indigo-400 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-300/60 hover:text-white"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-900/40 transition hover:from-indigo-400 hover:to-violet-400 hover:shadow-indigo-700/40 focus:outline-none focus:ring-2 focus:ring-indigo-400/50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
          </div>

          <p className="mt-4 text-center text-xs text-indigo-300/60 lg:hidden">
            <Link to="/portfolio" className="font-medium text-indigo-200 hover:text-white hover:underline">
              View public portfolio →
            </Link>
          </p>
        </div>
      </div>

      {showForgotPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Dismiss dialog"
            className="fixed inset-0 bg-black/60"
            onClick={() => setShowForgotPassword(false)}
          />
          <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-base font-semibold text-white">Forgot your password?</h3>
            <p className="mt-2 text-sm leading-relaxed text-indigo-200/80">
              Passwords here are reset by a person, not an automated email link.
            </p>
            <ul className="mt-3 space-y-2 text-sm text-indigo-200/80">
              <li>
                <span className="font-medium text-white">Admin?</span> Ask your Super Admin to reset it from Super
                Admin → Firms.
              </li>
              <li>
                <span className="font-medium text-white">Staff?</span> Ask your firm's Admin to reset it from the
                Staff page.
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setShowForgotPassword(false)}
              className="mt-5 w-full rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function CredentialRow({ value, mono }: { value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = value
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1200)
  }

  return (
    <div className="flex items-center justify-between gap-2">
      <span className={`truncate text-indigo-100 ${mono ? 'font-mono tracking-wide' : ''}`}>{value}</span>
      <button
        type="button"
        onClick={copy}
        className="shrink-0 rounded-md border border-white/10 bg-white/10 px-2 py-0.5 font-medium text-indigo-200 hover:bg-white/20"
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  )
}

function BrandMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white">
      <path d="M3 21h18" />
      <path d="M5 21V7l8-4v18" />
      <path d="M19 21V11l-6-4" />
    </svg>
  )
}

function RoleIcon({ roleCode }: { roleCode: RoleCode }) {
  if (roleCode === 'super_admin') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 2 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.4l-4.8 2.5.9-5.4L4.2 7.7l5.4-.8L12 2Z" />
      </svg>
    )
  }
  if (roleCode === 'admin') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="2" width="16" height="20" rx="1" />
        <path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01" />
      </svg>
    )
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="m16 11 2 2 4-4" />
    </svg>
  )
}

function FeatureIcon({ name }: { name: string }) {
  if (name === 'users') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    )
  }
  if (name === 'image') {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-5-5L5 21" />
      </svg>
    )
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M2 10h20" />
    </svg>
  )
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 6-10 7L2 6" />
    </svg>
  )
}

function LockIcon({ className }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <path d="M2 2l20 20" />
    </svg>
  )
}

function CompassIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className={className} style={style}>
      <circle cx="12" cy="12" r="10" />
      <path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12Z" />
    </svg>
  )
}

function RulerIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg width="110" height="110" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className={className} style={style}>
      <path d="M3 17 17 3l4 4L7 21l-4-4Z" />
      <path d="m8 16 2-2M11 13l2-2M14 10l2-2" />
    </svg>
  )
}

function BuildingOutlineIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg width="130" height="130" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className={className} style={style}>
      <path d="M4 21V9l8-5 8 5v12" />
      <path d="M4 21h16M9 21v-6h6v6M9 11h.01M15 11h.01M9 15h.01M15 15h.01" />
    </svg>
  )
}
