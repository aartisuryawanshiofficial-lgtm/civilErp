import { Payment } from '../models'

// Mirrors frontend/src/lib/payments.ts's nextReceiptNo — sequential per firm,
// per year, zero-padded. Recomputed from the DB each time (no in-memory
// counter) since a real server is multi-request/stateless across restarts.
export async function nextReceiptNo(firmId: string): Promise<string> {
  const year = new Date().getFullYear()
  const prefix = `RCPT/${year}/`
  const countThisYear = await Payment.count({
    where: { firmId },
  })
  const serial = String(countThisYear + 1).padStart(4, '0')
  return `${prefix}${serial}`
}
