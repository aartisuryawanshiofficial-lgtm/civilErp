import Modal from './Modal'
import { useFirm } from '../context/FirmContext'
import type { Payment } from '../lib/payments'
import type { Customer } from '../lib/customers'

interface ReceiptModalProps {
  payment: Payment
  customer: Customer
  onClose: () => void
}

export default function ReceiptModal({ payment, customer, onClose }: ReceiptModalProps) {
  const { firm } = useFirm()

  function handlePrint() {
    window.print()
  }

  function handleWhatsApp() {
    const message =
      `Payment receipt from ${firm?.name ?? 'Civil ERP'}\n` +
      `Receipt No: ${payment.receiptNo}\n` +
      `Customer: ${customer.name}\n` +
      `Amount: ₹${payment.amount.toLocaleString('en-IN')}\n` +
      `Date: ${payment.date}\n` +
      `Mode: ${payment.mode}` +
      (payment.milestone ? `\nMilestone: ${payment.milestone}` : '') +
      `\n\nThank you for your payment.`
    const phoneDigits = customer.phone.replace(/\D/g, '')
    const url = `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <Modal title="Payment Receipt" onClose={onClose}>
      <div id="receipt-printable" className="rounded-lg border border-slate-200 p-5 dark:border-slate-700">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-lg font-semibold text-slate-900 dark:text-white">{firm?.name ?? 'Civil ERP'}</p>
            {firm?.address && <p className="text-xs text-slate-500">{firm.address}</p>}
            {firm?.gstin && <p className="text-xs text-slate-500">GSTIN: {firm.gstin}</p>}
          </div>
          <div className="text-right text-xs text-slate-500">
            <p className="font-medium text-slate-700 dark:text-slate-300">{payment.receiptNo}</p>
            <p>{payment.date}</p>
          </div>
        </div>

        <div className="border-t border-dashed border-slate-300 py-3 text-sm dark:border-slate-700">
          <p>
            <span className="text-slate-400">Received from:</span>{' '}
            <span className="font-medium text-slate-800 dark:text-slate-100">{customer.name}</span>
          </p>
          <p className="text-slate-400">{customer.phone}</p>
        </div>

        <div className="border-t border-dashed border-slate-300 py-3 text-sm dark:border-slate-700">
          <div className="flex justify-between">
            <span className="text-slate-500">Amount</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              ₹{payment.amount.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Mode</span>
            <span>{payment.mode}</span>
          </div>
          {payment.milestone && (
            <div className="flex justify-between">
              <span className="text-slate-500">Milestone</span>
              <span>{payment.milestone}</span>
            </div>
          )}
        </div>

        <p className="mt-3 text-center text-xs text-slate-400">Thank you for your payment.</p>
      </div>

      <div className="mt-4 flex justify-end gap-2 print:hidden">
        <button
          type="button"
          onClick={handleWhatsApp}
          className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          Share on WhatsApp
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Print
        </button>
      </div>
    </Modal>
  )
}
