import { useState, type FormEvent } from 'react'
import Modal from './Modal'
import AgreementItemsEditor from './AgreementItemsEditor'
import type { Customer, CustomerType, CustomerStatus, WorkBasis, MaterialSupply, AgreementItem } from '../lib/customers'

const customerTypeOptions: CustomerType[] = ['Construction', 'Interior', 'Renovation', 'Commercial']
const statusOptions: CustomerStatus[] = ['Lead', 'Ongoing', 'Completed', 'On Hold']
const workBasisOptions: WorkBasis[] = ['Supervision', 'Site Visit Only', '3D/2D Design Only', 'Commercial']
const materialSupplyOptions: MaterialSupply[] = ['With Material', 'Without Material']

interface CustomerFormModalProps {
  initial?: Customer
  onClose: () => void
  onSave: (data: Omit<Customer, 'id' | 'firmId' | 'createdAt'>) => void
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

export default function CustomerFormModal({ initial, onClose, onSave }: CustomerFormModalProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [phone, setPhone] = useState(initial?.phone ?? '')
  const [email, setEmail] = useState(initial?.email ?? '')
  const [area, setArea] = useState(initial?.area ?? '')
  const [plotAddress, setPlotAddress] = useState(initial?.plotAddress ?? '')
  const [plotSize, setPlotSize] = useState(initial?.plotSize ?? '')
  const [customerTypes, setCustomerTypes] = useState<CustomerType[]>(initial?.customerTypes ?? [])
  const [workBasis, setWorkBasis] = useState<WorkBasis[]>(initial?.workBasis ?? [])
  const [materialSupply, setMaterialSupply] = useState<MaterialSupply | ''>(initial?.materialSupply ?? '')
  const [agreementItems, setAgreementItems] = useState<AgreementItem[]>(initial?.agreementItems ?? [])
  const [status, setStatus] = useState<CustomerStatus>(initial?.status ?? 'Lead')
  const [contractValue, setContractValue] = useState(initial?.contractValue?.toString() ?? '')
  const [startDate, setStartDate] = useState(initial?.startDate ?? new Date().toISOString().slice(0, 10))
  const [expectedCompletionDate, setExpectedCompletionDate] = useState(initial?.expectedCompletionDate ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [error, setError] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name || !phone || !area) {
      setError('Name, phone and area are required.')
      return
    }
    onSave({
      name,
      phone,
      email: email || undefined,
      area,
      plotAddress: plotAddress || undefined,
      plotSize: plotSize || undefined,
      customerTypes,
      workBasis,
      materialSupply: materialSupply || null,
      agreementItems: materialSupply === 'With Material' ? agreementItems.filter((i) => i.name.trim()) : [],
      status,
      contractValue: Number(contractValue) || 0,
      startDate,
      expectedCompletionDate: expectedCompletionDate || undefined,
      notes: notes || undefined,
    })
  }

  return (
    <Modal title={initial ? 'Edit Customer' : 'Add Customer'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Customer / Firm name">
            <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
          </Field>
          <Field label="Phone">
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="input" />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Email">
            <input value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
          </Field>
          <Field label="Area / Locality">
            <input value={area} onChange={(e) => setArea(e.target.value)} className="input" />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Plot address">
            <input value={plotAddress} onChange={(e) => setPlotAddress(e.target.value)} className="input" />
          </Field>
          <Field label="Plot size">
            <input value={plotSize} onChange={(e) => setPlotSize(e.target.value)} placeholder="e.g. 30x40" className="input" />
          </Field>
        </div>

        <Field label="Customer type">
          <div className="flex flex-wrap gap-2">
            {customerTypeOptions.map((t) => (
              <Chip key={t} active={customerTypes.includes(t)} onClick={() => setCustomerTypes(toggle(customerTypes, t))}>
                {t}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="Work basis">
          <div className="flex flex-wrap gap-2">
            {workBasisOptions.map((w) => (
              <Chip key={w} active={workBasis.includes(w)} onClick={() => setWorkBasis(toggle(workBasis, w))}>
                {w}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="Material supply">
          <div className="flex flex-wrap gap-2">
            {materialSupplyOptions.map((m) => (
              <Chip key={m} active={materialSupply === m} onClick={() => setMaterialSupply(materialSupply === m ? '' : m)}>
                {m}
              </Chip>
            ))}
          </div>
          <span className="mt-1 block text-xs text-slate-400">
            "With Material" means the firm buys material and tracks its cost under Site Expenses.
          </span>
        </Field>

        {materialSupply === 'With Material' && (
          <Field label="Agreement / scope of work">
            <AgreementItemsEditor items={agreementItems} onChange={setAgreementItems} />
            <span className="mt-1 block text-xs text-slate-400">
              Add every construction, interior or furniture item this agreement covers, with its agreed value/spec.
              You can keep adding items later from the customer's own page, upload the signed agreement there too, and
              print this list.
            </span>
          </Field>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Status">
            <select value={status} onChange={(e) => setStatus(e.target.value as CustomerStatus)} className="input">
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Contract value (₹)">
            <input
              type="number"
              value={contractValue}
              onChange={(e) => setContractValue(e.target.value)}
              className="input"
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Start date">
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input" />
          </Field>
          <Field label="Expected completion">
            <input
              type="date"
              value={expectedCompletionDate}
              onChange={(e) => setExpectedCompletionDate(e.target.value)}
              className="input"
            />
          </Field>
        </div>

        <Field label="Notes">
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="input" />
        </Field>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
            Cancel
          </button>
          <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            {initial ? 'Save changes' : 'Add customer'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
      {children}
    </label>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
        active
          ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
          : 'border-slate-300 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
      }`}
    >
      {children}
    </button>
  )
}
