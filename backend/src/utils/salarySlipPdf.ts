import fs from 'fs'
import path from 'path'
import PDFDocument from 'pdfkit'
import type { Writable } from 'stream'
import type { Firm, SalarySlip, StaffProfile } from '../models'
import { uploadRoot } from '../middleware/upload'

// Renders one salary slip as an A4 PDF. The built-in PDF fonts have no "₹"
// glyph, so amounts are written as "Rs." — a common, unambiguous convention
// on Indian payslips.

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']

function twoDigits(n: number): string {
  return n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? ' ' + ONES[n % 10] : ''}`
}

function threeDigits(n: number): string {
  const h = Math.floor(n / 100)
  const rest = n % 100
  return [h ? `${ONES[h]} Hundred` : '', rest ? twoDigits(rest) : ''].filter(Boolean).join(' ')
}

// Indian numbering: crore, lakh, thousand, hundred.
export function amountInWords(amount: number): string {
  const rupees = Math.floor(Math.abs(amount))
  const paise = Math.round((Math.abs(amount) - rupees) * 100)
  if (rupees === 0 && paise === 0) return 'Rupees Zero Only'
  const parts: string[] = []
  let n = rupees
  const crore = Math.floor(n / 10_000_000)
  n %= 10_000_000
  const lakh = Math.floor(n / 100_000)
  n %= 100_000
  const thousand = Math.floor(n / 1000)
  n %= 1000
  if (crore) parts.push(`${crore < 1000 ? threeDigits(crore) : amountInWords(crore).replace(/^Rupees | Only$/g, '')} Crore`)
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`)
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`)
  if (n) parts.push(threeDigits(n))
  let words = `Rupees ${parts.join(' ') || 'Zero'}`
  if (paise) words += ` and ${twoDigits(paise)} Paise`
  return `${words} Only`
}

const money = (n: number) =>
  `Rs. ${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export function monthLabel(month: string): string {
  const [y, m] = month.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' })
}

// Shows only the last 4 digits of a bank account number on the slip.
const maskAccount = (acc: string | null) => (acc ? `XXXX${acc.slice(-4)}` : '-')

// The firm logo is an uploaded file served by this API; read it straight
// from the uploads folder when it's a PNG/JPEG we hold locally.
function localLogoPath(logoUrl: string | null): string | null {
  if (!logoUrl) return null
  const match = logoUrl.match(/\/uploads\/(.+)$/)
  if (!match) return null
  const file = path.resolve(uploadRoot, decodeURIComponent(match[1]))
  if (!file.startsWith(path.resolve(uploadRoot)) || !/\.(png|jpe?g)$/i.test(file)) return null
  return fs.existsSync(file) ? file : null
}

export function writeSalarySlipPdf(out: Writable, slip: SalarySlip, firm: Firm, profile: StaffProfile | null) {
  const doc = new PDFDocument({ size: 'A4', margin: 40, info: { Title: `Salary Slip ${slip.slipNo}`, Author: firm.name } })
  doc.pipe(out)

  const left = 40
  const width = doc.page.width - 80
  const accent = '#3730a3'
  const muted = '#64748b'
  const line = '#cbd5e1'

  // --- Letterhead ---
  let y = 40
  const logo = localLogoPath(firm.logoUrl)
  let textX = left
  if (logo) {
    try {
      doc.image(logo, left, y, { fit: [56, 56] })
      textX = left + 68
    } catch {
      textX = left
    }
  }
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(18).text(firm.name, textX, y, { width: width - (textX - left) })
  doc.font('Helvetica').fontSize(9).fillColor(muted)
  const contact = [firm.address, [firm.phone, firm.email].filter(Boolean).join('  |  '), firm.gstin ? `GSTIN: ${firm.gstin}` : null].filter(Boolean)
  for (const c of contact) doc.text(c as string, textX, doc.y + 2, { width: width - (textX - left) })
  y = Math.max(doc.y, textX > left ? y + 56 : doc.y) + 12 // leave room for the logo only when there is one

  doc.rect(left, y, width, 26).fill(accent)
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(12).text(`SALARY SLIP  -  ${monthLabel(slip.month).toUpperCase()}`, left, y + 8, { width, align: 'center' })
  y += 38

  // --- Employee details (two columns) ---
  const details: [string, string][] = [
    ['Employee Name', slip.employeeName],
    ['Slip No.', slip.slipNo],
    ['Employee Code', slip.employeeCode || '-'],
    ['Pay Period', monthLabel(slip.month)],
    ['Designation', slip.designation || '-'],
    ['Department', slip.department || '-'],
    ['Date of Joining', profile?.dateOfJoining || '-'],
    ['PAN', profile?.panNumber || '-'],
    ['Bank', profile?.bankName || '-'],
    ['Bank A/c No.', maskAccount(profile?.bankAccountNumber ?? null)],
    ['Working Days', slip.workingDays != null ? String(slip.workingDays) : '-'],
    ['Paid Days', slip.paidDays != null ? String(slip.paidDays) : '-'],
  ]
  const colW = width / 2
  const rowH = 18
  const detailsTop = y
  doc.rect(left, detailsTop, width, Math.ceil(details.length / 2) * rowH + 8).strokeColor(line).lineWidth(0.8).stroke()
  details.forEach(([label, value], i) => {
    const cx = left + (i % 2) * colW + 10
    const cy = detailsTop + 6 + Math.floor(i / 2) * rowH
    doc.font('Helvetica').fontSize(9).fillColor(muted).text(label, cx, cy, { width: 95 })
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#0f172a').text(value, cx + 98, cy, { width: colW - 115, ellipsis: true, lineBreak: false })
  })
  y = detailsTop + Math.ceil(details.length / 2) * rowH + 22

  // --- Earnings | Deductions table ---
  const earnings: [string, number][] = [['Basic Salary', slip.basic], ...slip.allowances.map((a) => [a.name, Number(a.amount)] as [string, number])]
  const deductions: [string, number][] = slip.deductions.map((d) => [d.name, Number(d.amount)] as [string, number])
  const rows = Math.max(earnings.length, deductions.length, 1)
  const half = width / 2
  const amtW = 90

  doc.rect(left, y, width, 20).fill('#eef2ff')
  doc.fillColor(accent).font('Helvetica-Bold').fontSize(10)
  doc.text('EARNINGS', left + 10, y + 6)
  doc.text('AMOUNT', left + half - amtW - 10, y + 6, { width: amtW, align: 'right' })
  doc.text('DEDUCTIONS', left + half + 10, y + 6)
  doc.text('AMOUNT', left + width - amtW - 10, y + 6, { width: amtW, align: 'right' })
  y += 20

  const tableTop = y
  doc.font('Helvetica').fontSize(9.5).fillColor('#0f172a')
  for (let i = 0; i < rows; i++) {
    const ry = tableTop + 6 + i * 18
    const e = earnings[i]
    const d = deductions[i]
    if (e) {
      doc.text(e[0], left + 10, ry, { width: half - amtW - 30, ellipsis: true, lineBreak: false })
      doc.text(money(e[1]), left + half - amtW - 10, ry, { width: amtW, align: 'right' })
    }
    if (d) {
      doc.text(d[0], left + half + 10, ry, { width: half - amtW - 30, ellipsis: true, lineBreak: false })
      doc.text(money(d[1]), left + width - amtW - 10, ry, { width: amtW, align: 'right' })
    }
  }
  if (deductions.length === 0) doc.fillColor(muted).text('No deductions', left + half + 10, tableTop + 6)
  const tableBottom = tableTop + rows * 18 + 10
  doc.rect(left, tableTop - 20, width, tableBottom - tableTop + 20).strokeColor(line).stroke()
  doc.moveTo(left + half, tableTop - 20).lineTo(left + half, tableBottom + 22).strokeColor(line).stroke()

  // Totals row
  doc.rect(left, tableBottom, width, 22).fillAndStroke('#f8fafc', line)
  doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(10)
  doc.text('Gross Earnings', left + 10, tableBottom + 7)
  doc.text(money(slip.gross), left + half - amtW - 10, tableBottom + 7, { width: amtW, align: 'right' })
  doc.text('Total Deductions', left + half + 10, tableBottom + 7)
  doc.text(money(slip.totalDeductions), left + width - amtW - 10, tableBottom + 7, { width: amtW, align: 'right' })
  y = tableBottom + 36

  // --- Net pay ---
  doc.rect(left, y, width, 46).fill(accent)
  doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(13).text('NET PAY', left + 14, y + 9)
  doc.fontSize(16).text(money(slip.net), left, y + 8, { width: width - 14, align: 'right' })
  doc.font('Helvetica').fontSize(9).text(amountInWords(slip.net), left + 14, y + 29, { width: width - 28 })
  y += 60

  // --- Payment info ---
  doc.fillColor(muted).font('Helvetica').fontSize(9)
  const pay = [
    `Status: ${slip.status}`,
    slip.paymentDate ? `Payment date: ${slip.paymentDate}` : null,
    slip.paymentMode ? `Payment mode: ${slip.paymentMode}` : null,
  ].filter(Boolean)
  doc.text(pay.join('     '), left, y, { width })
  if (slip.remarks) doc.text(`Remarks: ${slip.remarks}`, left, doc.y + 4, { width })

  // --- Footer ---
  const footerY = doc.page.height - 70
  doc.moveTo(left, footerY).lineTo(left + width, footerY).strokeColor(line).stroke()
  doc.fontSize(8).fillColor(muted).text(
    'This is a computer-generated salary slip and does not require a signature.',
    left,
    footerY + 8,
    { width, align: 'center' },
  )
  doc.text(`Generated on ${new Date().toLocaleDateString('en-IN')}`, left, footerY + 20, { width, align: 'center' })

  doc.end()
}
