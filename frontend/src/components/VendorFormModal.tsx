import { useState, type FormEvent } from 'react'
import Modal from './Modal'
import VendorMaterialsEditor from './VendorMaterialsEditor'
import TagInput from './TagInput'
import type { MaterialVendor, CreateVendorInput, MaterialInput } from '../lib/vendors'

interface VendorFormModalProps {
  initial?: MaterialVendor | null
  categoryOptions: string[]
  onClose: () => void
  onSave: (data: CreateVendorInput) => void
}

export default function VendorFormModal({ initial, categoryOptions, onClose, onSave }: VendorFormModalProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [address, setAddress] = useState(initial?.address ?? '')
  const [categories, setCategories] = useState<string[]>(initial?.categories ?? [])
  const [materials, setMaterials] = useState<MaterialInput[]>(
    initial?.materials.map((m) => ({
      materialName: m.materialName,
      quality: m.quality ?? '',
      price: m.price != null ? Number(m.price) : undefined,
      unit: m.unit ?? '',
      supplyType: m.supplyType ?? '',
    })) ?? [],
  )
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
      categories,
      materials: materials.filter((m) => m.materialName.trim()),
    })
  }

  return (
    <Modal title={initial ? 'Edit Vendor' : 'Register Material Vendor'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Vendor / supplier name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Shree Cement Agency" />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Mobile number</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input" placeholder="e.g. 9876543210" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Address (optional)</span>
            <input value={address} onChange={(e) => setAddress(e.target.value)} className="input" />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Categories</span>
          <TagInput value={categories} onChange={setCategories} suggestions={categoryOptions} placeholder="e.g. Plumbing, Tiles, Painting…" />
        </label>

        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Materials supplied</span>
          <VendorMaterialsEditor materials={materials} onChange={setMaterials} />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {initial ? 'Save changes' : 'Register Vendor'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
