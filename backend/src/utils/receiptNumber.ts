import { Op } from 'sequelize'
import { Payment } from '../models'

// Sequential per firm, per year, zero-padded: RCPT/2026/0001.
//
// Takes the highest serial this firm has already used this year and adds
// one. (It used to COUNT the firm's payments, which reissued an existing
// number as soon as any payment was deleted, so every later save failed with
// a duplicate-receipt error.) A deleted receipt's number is never reused.
export async function nextReceiptNo(firmId: string): Promise<string> {
  const year = new Date().getFullYear()
  const prefix = `RCPT/${year}/`
  const receipts = await Payment.findAll({
    attributes: ['receiptNo'],
    where: { firmId, receiptNo: { [Op.like]: `${prefix}%` } },
    raw: true,
  })
  let lastSerial = 0
  for (const { receiptNo } of receipts) {
    const serial = Number(receiptNo.slice(prefix.length))
    if (Number.isInteger(serial) && serial > lastSerial) lastSerial = serial
  }
  return `${prefix}${String(lastSerial + 1).padStart(4, '0')}`
}
