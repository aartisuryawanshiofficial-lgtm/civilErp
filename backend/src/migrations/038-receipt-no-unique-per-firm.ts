import type { Migration } from '../migrate'

// Receipt numbers restart at RCPT/<year>/0001 for every firm, but 008 made
// receipt_no unique across the whole table — so the second firm's first
// payment collided with the first firm's and could never be saved. Make it
// unique per firm instead.
export const up: Migration = async ({ context: qi }) => {
  await qi.addIndex('payments', ['firm_id', 'receipt_no'], {
    unique: true,
    name: 'payments_firm_id_receipt_no',
  })
  await qi.removeIndex('payments', 'receipt_no')
}

export const down: Migration = async ({ context: qi }) => {
  await qi.addIndex('payments', ['receipt_no'], { unique: true, name: 'receipt_no' })
  await qi.removeIndex('payments', 'payments_firm_id_receipt_no')
}
