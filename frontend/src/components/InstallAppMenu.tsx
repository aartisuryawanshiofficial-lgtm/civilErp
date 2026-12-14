import { useEffect, useRef, useState } from 'react'
import { useInstallPrompt } from '../lib/useInstallPrompt'

const LABEL = { ios: 'Install for iOS', android: 'Install for Android', desktop: 'Install app' } as const

// Sits right under the profile name/avatar in the header. Renders nothing at
// all once the app is already installed, or on a browser with no install
// path (e.g. desktop Firefox) — there's nothing useful to offer there.
export default function InstallAppMenu() {
  const { platform, canOfferInstall, hasNativePrompt, promptInstall } = useInstallPrompt()
  const [open, setOpen] = useState(false)
  const [outcome, setOutcome] = useState<'dismissed' | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [open])

  if (!canOfferInstall) return null

  async function handleInstallClick() {
    const result = await promptInstall()
    if (result === 'dismissed') {
      setOutcome('dismissed')
      setTimeout(() => setOutcome(null), 2500)
    } else if (result === 'accepted') {
      setOpen(false)
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
      >
        <DownloadIcon />
        <span className="hidden sm:inline">{LABEL[platform]}</span>
        <span className="sm:hidden">Install</span>
        <ChevronIcon open={open} />
      </button>

      {open && (
        <div className="absolute right-0 z-30 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-700 dark:bg-slate-800">
          {platform === 'ios' ? (
            <>
              <p className="text-sm font-medium text-slate-900 dark:text-white">Add to Home Screen</p>
              <ol className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 font-semibold dark:bg-slate-700">1</span>
                  Tap the <ShareIcon className="inline h-3.5 w-3.5 align-text-bottom" /> Share button in Safari's toolbar
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 font-semibold dark:bg-slate-700">2</span>
                  Scroll down and tap <span className="font-medium text-slate-800 dark:text-slate-100">Add to Home Screen</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 font-semibold dark:bg-slate-700">3</span>
                  Tap <span className="font-medium text-slate-800 dark:text-slate-100">Add</span> — Civil ERP opens full-screen from your Home Screen next time
                </li>
              </ol>
              <p className="mt-2 text-[11px] text-slate-400">Must be opened in Safari — this doesn't work from Chrome on iOS.</p>
            </>
          ) : (
            <>
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                Install {platform === 'android' ? 'on your phone' : 'as an app'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Opens full-screen with its own icon — {platform === 'android' ? 'no Play Store needed' : 'no App Store or download needed'}.
              </p>
              {outcome === 'dismissed' ? (
                <p className="mt-3 text-xs text-slate-400">No problem — you can install it anytime from here.</p>
              ) : (
                <button
                  type="button"
                  disabled={!hasNativePrompt}
                  onClick={handleInstallClick}
                  className="mt-3 w-full rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Install
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}

function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="M7 10l5 5 5-5M12 15V3" />
    </svg>
  )
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform ${open ? 'rotate-180' : ''}`}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function ShareIcon({ className }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 2v13" />
      <path d="m8 6 4-4 4 4" />
      <path d="M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6" />
    </svg>
  )
}
