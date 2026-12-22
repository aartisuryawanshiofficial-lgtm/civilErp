import { listMaterialCatalog, vendorMaterialQualities, vendorMaterialSupplyTypes, type MaterialCatalogItem, type MaterialInput } from '../lib/vendors'
import { suggestedVendorUnits } from '../data/vendorMaterials'
import SearchableSelect from './SearchableSelect'
import MaterialNameSelect from './MaterialNameSelect'
import { useAsyncData } from '../lib/useAsyncData'

interface VendorMaterialsEditorProps {
  materials: MaterialInput[]
  onChange: (materials: MaterialInput[]) => void
}

export default function VendorMaterialsEditor({ materials, onChange }: VendorMaterialsEditorProps) {
  // The firm's own material list — editable from the dropdown itself
  // (add custom / rename / remove), see MaterialNameSelect.
  const { data: catalog, reload: reloadCatalog } = useAsyncData<MaterialCatalogItem[]>(() => listMaterialCatalog(), [], [])

  function handleCatalogChanged(change?: { renamedFrom: string; renamedTo: string }) {
    reloadCatalog()
    if (change) {
      const from = change.renamedFrom.toLowerCase()
      onChange(materials.map((m) => (m.materialName.trim().toLowerCase() === from ? { ...m, materialName: change.renamedTo } : m)))
    }
  }

  function updateMaterial(i: number, patch: Partial<MaterialInput>) {
    onChange(materials.map((m, idx) => (idx === i ? { ...m, ...patch } : m)))
  }
  function addMaterial() {
    onChange([...materials, { materialName: '', quality: '', unit: '', supplyType: '' }])
  }
  function removeMaterial(i: number) {
    onChange(materials.filter((_, idx) => idx !== i))
  }

  return (
    <div className="space-y-2">
      {materials.map((material, i) => {
        // Names typed into OTHER rows of this same form — so a brand new
        // material added on one line is immediately pickable on the next
        // line too, without waiting on a save + reload round-trip.
        const inProgress = materials
          .filter((other, idx) => idx !== i && other.materialName.trim())
          .map((other) => other.materialName.trim())

        return (
          <div key={i} className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
            <MaterialNameSelect
              value={material.materialName}
              onChange={(materialName) => updateMaterial(i, { materialName })}
              catalog={catalog}
              onCatalogChanged={handleCatalogChanged}
              extraOptions={inProgress}
              placeholder="Search or add a material…"
              className="min-w-[160px] flex-1"
            />
            <select
              value={material.quality ?? ''}
              onChange={(e) => updateMaterial(i, { quality: e.target.value as MaterialInput['quality'] })}
              className="input w-32 text-sm"
            >
              <option value="">Quality…</option>
              {vendorMaterialQualities.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              step="0.01"
              value={material.price ?? ''}
              onChange={(e) => updateMaterial(i, { price: e.target.value ? Number(e.target.value) : undefined })}
              placeholder="Price"
              className="input w-24 text-sm"
            />
            <SearchableSelect
              value={material.unit ?? ''}
              onChange={(unit) => updateMaterial(i, { unit })}
              options={suggestedVendorUnits}
              placeholder="Unit"
              className="w-28"
            />
            <select
              value={material.supplyType ?? ''}
              onChange={(e) => updateMaterial(i, { supplyType: e.target.value as MaterialInput['supplyType'] })}
              className="input w-36 text-sm"
            >
              <option value="">Supply type…</option>
              {vendorMaterialSupplyTypes.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button type="button" onClick={() => removeMaterial(i)} className="shrink-0 text-slate-400 hover:text-red-500" aria-label="Remove material">
              ✕
            </button>
          </div>
        )
      })}

      <button
        type="button"
        onClick={addMaterial}
        className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        + Add material
      </button>
      {materials.length === 0 && <p className="text-xs text-slate-400">No materials added yet — add as many as this vendor supplies.</p>}
    </div>
  )
}
