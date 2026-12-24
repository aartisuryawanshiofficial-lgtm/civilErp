import { useState, type FormEvent } from 'react'
import Modal from './Modal'
import SearchableSelect from './SearchableSelect'
import TagInput from './TagInput'
import type { Artist, CreateArtistInput } from '../lib/artists'

interface ArtistFormModalProps {
  initial?: Artist | null
  expertiseOptions: string[]
  areaOptions: string[]
  onClose: () => void
  onSave: (data: CreateArtistInput) => void
}

export default function ArtistFormModal({ initial, expertiseOptions, areaOptions, onClose, onSave }: ArtistFormModalProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [address, setAddress] = useState(initial?.address ?? '')
  const [experienceYears, setExperienceYears] = useState(initial?.experienceYears?.toString() ?? '')
  const [expertise, setExpertise] = useState(initial?.expertise ?? '')
  const [areas, setAreas] = useState<string[]>(initial?.areas ?? [])
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim() || !phone.trim()) {
      setError('Name and mobile number are required.')
      return
    }
    onSave({
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim() || undefined,
      experienceYears: experienceYears ? Number(experienceYears) : undefined,
      expertise: expertise.trim() || undefined,
      areas,
    })
  }

  return (
    <Modal title={initial ? 'Edit Artist' : 'Register Artist'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Ramesh Kale" />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Mobile number</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input" placeholder="e.g. 9876543210" />
        </label>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Address (optional)</span>
          <input value={address} onChange={(e) => setAddress(e.target.value)} className="input" />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Experience (years)</span>
            <input
              type="number"
              min="0"
              value={experienceYears}
              onChange={(e) => setExperienceYears(e.target.value)}
              className="input"
              placeholder="e.g. 5"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Expertise</span>
            <SearchableSelect value={expertise} onChange={setExpertise} options={expertiseOptions} placeholder="Search or add a field…" />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Areas covered <span className="font-normal text-slate-400">(so this artist can be suggested for customers in the same area)</span>
          </span>
          <TagInput value={areas} onChange={setAreas} suggestions={areaOptions} placeholder="Type an area and press Enter…" />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {initial ? 'Save changes' : 'Register Artist'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
