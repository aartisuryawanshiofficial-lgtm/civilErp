import { useState } from 'react'
import { toolUrl, type ToolId } from '../lib/promptTemplates'

interface OpenInToolButtonProps {
  tool: ToolId
  toolLabel: string
  prompt: string
}

// Opens the AI tool in a new tab and copies the prompt to the clipboard —
// some tools (ChatGPT, Gemini, Claude) best-effort pre-fill it via an
// undocumented URL param, but that can stop working anytime, so the
// clipboard copy is the reliable part: paste it if it isn't already there.
export default function OpenInToolButton({ tool, toolLabel, prompt }: OpenInToolButtonProps) {
  const [justOpened, setJustOpened] = useState(false)
  const url = toolUrl(tool, prompt)

  async function handleClick() {
    try {
      await navigator.clipboard.writeText(prompt)
    } catch {
      // clipboard access denied — the tab still opens, user can copy manually
    }
    window.open(url ?? `https://www.google.com/search?q=${encodeURIComponent(toolLabel)}`, '_blank', 'noopener,noreferrer')
    setJustOpened(true)
    setTimeout(() => setJustOpened(false), 4000)
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-500 dark:hover:bg-slate-700"
      >
        <ExternalLinkIcon /> Open in {toolLabel}
      </button>
      {justOpened && <p className="text-[11px] text-slate-400">Prompt copied — paste it there if it isn't already filled in.</p>}
    </div>
  )
}

function ExternalLinkIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <path d="M15 3h6v6M10 14 21 3" />
    </svg>
  )
}
