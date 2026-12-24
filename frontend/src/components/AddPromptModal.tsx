import { useState, type FormEvent } from 'react'
import Modal from './Modal'
import { tools, type ToolId } from '../lib/promptTemplates'

interface AddPromptModalProps {
  onClose: () => void
  onSave: (data: { title: string; promptText: string; tool: ToolId; workType?: '3D' | '2D' }) => void
}

export default function AddPromptModal({ onClose, onSave }: AddPromptModalProps) {
  const [title, setTitle] = useState('')
  const [promptText, setPromptText] = useState('')
  const [tool, setTool] = useState<ToolId>('chatgpt')
  const [workType, setWorkType] = useState<'' | '3D' | '2D'>('')
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim() || !promptText.trim()) {
      setError('Add a title and the prompt text.')
      return
    }
    onSave({ title: title.trim(), promptText: promptText.trim(), tool, workType: workType || undefined })
  }

  return (
    <Modal title="Save a prompt" onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Title</span>
          <input
            autoFocus
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              setError('')
            }}
            className="input"
            placeholder="e.g. Corner plot villa, dusk lighting"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Prompt text</span>
          <textarea
            value={promptText}
            onChange={(e) => {
              setPromptText(e.target.value)
              setError('')
            }}
            rows={5}
            className="input font-mono text-xs leading-relaxed"
            placeholder="Paste or write the exact prompt you use with ChatGPT, Gemini, Midjourney, etc."
          />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">AI tool</span>
            <select value={tool} onChange={(e) => setTool(e.target.value as ToolId)} className="input">
              {tools.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Type (optional)</span>
            <select value={workType} onChange={(e) => setWorkType(e.target.value as '' | '3D' | '2D')} className="input">
              <option value="">Any</option>
              <option value="3D">3D</option>
              <option value="2D">2D</option>
            </select>
          </label>
        </div>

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
