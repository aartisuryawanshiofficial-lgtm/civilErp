import { useState, type FormEvent } from 'react'
import Modal from './Modal'
import MaterialNameSelect from './MaterialNameSelect'
import { suggestedVendorUnits } from '../data/vendorMaterials'
import {
  listMaterialCatalog,
  vendorMaterialQualities,
  vendorMaterialSupplyTypes,
  type MaterialCatalogItem,
  type MaterialInput,
  type VendorMaterial,
} from '../lib/vendors'
import { useAsyncData } from '../lib/useAsyncData'

interface MaterialFormModalProps {
  vendorName: string
  initial?: VendorMaterial | null
  onClose: () => void
  onSave: (data: MaterialInput) => Promise<void>
}

// Add or edit one material a vendor supplies. The name comes from the firm's
// own material list (add custom / rename / remove right in the dropdown);
// unit is a plain text box with suggestions.
export default function MaterialFormModal({ vendorName, initial, onClose, onSave }: MaterialFormModalProps) {
  const [materialName, setMaterialName] = useState(initial?.materialName ?? '')
  const [quality, setQuality] = useState<MaterialInput['quality']>(initial?.quality ?? '')
  const [price, setPrice] = useState(initial?.price != null ? String(Number(initial.price)) : '')
  const [unit, setUnit] = useState(initial?.unit ?? '')
  const [supplyType, setSupplyType] = useState<MaterialInput['supplyType']>(initial?.supplyType ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const { data: catalog, reload: reloadCatalog } = useAsyncData<MaterialCatalogItem[]>(() => listMaterialCatalog(), [], [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (saving) return
    if (!materialName.trim()) {
      setError('Enter a material name.')
      return
    }
    if (price && (!Number.isFinite(Number(price)) || Number(price) < 0)) {
      setError('Price must be 0 or more.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await onSave({
        materialName: materialName.trim(),
        quality,
        price: price ? Number(price) : undefined,
        unit: unit.trim(),
        supplyType,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the material.')
      setSaving(false)
    }
  }

  return (
    <Modal title={initial ? `Edit material · ${vendorName}` : `Add material · ${vendorName}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Material name</span>
          <MaterialNameSelect
            value={materialName}
            onChange={setMaterialName}
            catalog={catalog}
            onCatalogChanged={(change) => {
              reloadCatalog()
              if (change && materialName.trim().toLowerCase() === change.renamedFrom.toLowerCase()) setMaterialName(change.renamedTo)
            }}
            placeholder="Search or add a material…"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Price (₹, optional)</span>
            <input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className="input" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Unit (optional)</span>
            <input value={unit} onChange={(e) => setUnit(e.target.value)} list="material-unit-suggestions" className="input" placeholder="e.g. per bag" />
            <datalist id="material-unit-suggestions">
              {suggestedVendorUnits.map((u) => (
                <option key={u} value={u} />
              ))}
            </datalist>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Quality</span>
            <select value={quality ?? ''} onChange={(e) => setQuality(e.target.value as MaterialInput['quality'])} className="input">
              <option value="">Not set</option>
              {vendorMaterialQualities.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Supply type</span>
            <select value={supplyType ?? ''} onChange={(e) => setSupplyType(e.target.value as MaterialInput['supplyType'])} className="input">
              <option value="">Not set</option>
              {vendorMaterialSupplyTypes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? 'Saving…' : initial ? 'Save changes' : 'Add material'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
