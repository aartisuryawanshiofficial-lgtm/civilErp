import { useState, type FormEvent } from 'react'
import Modal from './Modal'

interface SavePromptModalProps {
  defaultTitle: string
  onClose: () => void
  onSave: (title: string) => void
}

export default function SavePromptModal({ defaultTitle, onClose, onSave }: SavePromptModalProps) {
  const [title, setTitle] = useState(defaultTitle)
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) {
      setError('Give this prompt a short name so you can find it again.')
      return
    }
    onSave(title.trim())
  }

  return (
    <Modal title="Save prompt to your library" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Prompt name</span>
          <input
            autoFocus
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              setError('')
            }}
            className="input"
            placeholder="e.g. 3 BHK corner plot – modern dusk render"
          />
        </label>
        <p className="text-xs text-slate-400">
          Saved prompts show up in your Saved Prompts library below — reuse, copy or tweak them anytime.
        </p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Save prompt
          </button>
        </div>
      </form>
    </Modal>
  )
}
