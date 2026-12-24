import Modal from './Modal'
import FirmLogo from './FirmLogo'
import { useFirm } from '../context/FirmContext'
import type { Customer } from '../lib/customers'
import { agreementSections } from '../data/agreementItems'

interface AgreementPrintModalProps {
  customer: Customer
  onClose: () => void
}

export default function AgreementPrintModal({ customer, onClose }: AgreementPrintModalProps) {
  const { firm } = useFirm()

  function handlePrint() {
    window.print()
  }

  // Built-in sections in their usual order, then any custom sections the
  // firm added (custom dropdown options), so no item is left off the print.
  const customSections = [...new Set(customer.agreementItems.map((i) => i.section))].filter(
    (section) => !(agreementSections as readonly string[]).includes(section),
  )
  const bySection = [...agreementSections, ...customSections]
    .map((section) => ({ section, items: customer.agreementItems.filter((i) => i.section === section) }))
    .filter((g) => g.items.length > 0)

  return (
    <Modal title="Agreement — Scope of Work" onClose={onClose} wide>
      <div className="printable relative overflow-hidden rounded-lg border border-slate-200 p-6 dark:border-slate-700">
        {/* Watermark — shown behind the content on screen and, crucially, in the printed/PDF output
            for legal/official use (proof this came from the firm, not an unmarked copy). */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden opacity-[0.07] print:opacity-[0.12]"
        >
          {firm?.logoUrl ? (
            <img src={firm.logoUrl} alt="" className="w-2/3 max-w-xs -rotate-[30deg] grayscale" />
          ) : (
            <p className="-rotate-[30deg] whitespace-nowrap text-6xl font-extrabold uppercase tracking-widest text-slate-900 dark:text-white">
              {firm?.name ?? 'Civil ERP'}
            </p>
          )}
        </div>

        <div className="relative z-10">
          <div className="mb-4 flex items-center justify-between border-b border-dashed border-slate-300 pb-4 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <FirmLogo name={firm?.name ?? 'Civil ERP'} logoUrl={firm?.logoUrl} color={firm?.primaryColor ?? '#4338ca'} size={48} />
              <div>
                <p className="text-lg font-semibold text-slate-900 dark:text-white">{firm?.name ?? 'Civil ERP'}</p>
                {firm?.address && <p className="text-xs text-slate-500">{firm.address}</p>}
                {(firm?.phone || firm?.email) && (
                  <p className="text-xs text-slate-500">{[firm?.phone, firm?.email].filter(Boolean).join(' · ')}</p>
                )}
                {firm?.gstin && <p className="text-xs text-slate-500">GSTIN: {firm.gstin}</p>}
              </div>
            </div>
            <div className="text-right text-xs text-slate-500">
              <p className="font-medium text-slate-700 dark:text-slate-300">Agreement date</p>
              <p>{new Date().toLocaleDateString('en-IN')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-b border-dashed border-slate-300 py-3 text-sm dark:border-slate-700 sm:grid-cols-2 print:grid-cols-2">
            <div>
              <p className="text-slate-400">Customer</p>
              <p className="font-medium text-slate-800 dark:text-slate-100">{customer.name}</p>
            </div>
            <div>
              <p className="text-slate-400">Phone</p>
              <p className="font-medium text-slate-800 dark:text-slate-100">{customer.phone}</p>
            </div>
            <div>
              <p className="text-slate-400">Site / plot address</p>
              <p className="font-medium text-slate-800 dark:text-slate-100">{customer.plotAddress || customer.area}</p>
            </div>
            <div>
              <p className="text-slate-400">Contract value</p>
              {/* customer.contractValue is only ever null when the viewer lacks
                  payment access, and the Print button that opens this modal is
                  hidden for them (see CustomerDetail's canPrint) — ?? 0 is just
                  to satisfy the type, never actually hit. */}
              <p className="font-medium text-slate-800 dark:text-slate-100">₹{(customer.contractValue ?? 0).toLocaleString('en-IN')}</p>
            </div>
          </div>

          <div className="py-3">
            {bySection.length === 0 ? (
              <p className="text-sm text-slate-400">No scope-of-work items recorded yet.</p>
            ) : (
              bySection.map((group) => (
                <div key={group.section} className="mb-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">{group.section}</p>
                  <table className="w-full text-sm">
                    <tbody>
                      {group.items.map((item, i) => (
                        <tr key={item.id ?? i} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                          <td className="py-1.5 pr-3 text-slate-700 dark:text-slate-200">{item.name}</td>
                          <td className="py-1.5 text-right text-slate-500 dark:text-slate-400">{item.value || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))
            )}

            <div className="mt-2 flex items-center justify-between border-t-2 border-slate-800 pt-2 dark:border-slate-200">
              <p className="text-sm font-semibold uppercase tracking-wide text-slate-800 dark:text-slate-100">Grand Total</p>
              <p className="text-base font-bold text-slate-900 dark:text-white">₹{(customer.contractValue ?? 0).toLocaleString('en-IN')}</p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-dashed border-slate-300 pt-6 text-sm dark:border-slate-700 sm:grid-cols-2 print:grid-cols-2">
            <div>
              <p className="mt-10 border-t border-slate-400 pt-1 text-xs text-slate-500">Customer signature</p>
            </div>
            <div>
              <p className="mt-10 border-t border-slate-400 pt-1 text-xs text-slate-500">
                For {firm?.name ?? 'Civil ERP'} — authorized signatory
              </p>
            </div>
          </div>

          <p className="mt-4 text-center text-xs text-slate-400">
            Values recorded here are as agreed on {new Date().toLocaleDateString('en-IN')}. Keep this with the signed
            bond/agreement copy uploaded under Documents.
          </p>
        </div>
      </div>

      <div className="mt-4 flex justify-end gap-2 print:hidden">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300"
        >
          Close
        </button>
        <button type="button" onClick={handlePrint} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
          Print
        </button>
      </div>
    </Modal>
  )
}
