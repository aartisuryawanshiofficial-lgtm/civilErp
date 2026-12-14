import bcrypt from 'bcryptjs'
import {
  Firm,
  User,
  StaffPermission,
  Customer,
  CustomerType,
  CustomerWorkBasis,
  CustomerDocument,
  Payment,
  Visit,
  GalleryItem,
} from './models'
import { env } from './config/env'

// Runs on every migrate (see migrate.ts) — independent of SEED_DEMO, so a
// brand-new production database always has exactly one way to log in,
// without pulling in the full demo dataset below. Idempotent: does nothing
// once any super_admin row exists, so it never resets a password that was
// already changed after first login.
export async function ensureDefaultSuperAdmin(): Promise<void> {
  const existing = await User.findOne({ where: { role: 'super_admin' } })
  if (existing) return

  await User.create({
    name: env.superAdminName,
    username: env.superAdminEmail,
    passwordHash: await bcrypt.hash(env.superAdminPassword, 10),
    role: 'super_admin',
    firmId: null,
  })
  console.log(
    `[seed] created default super admin (${env.superAdminEmail}) — change this password after first login.`,
  )
}

function placeholderSvg(label: string, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="640" height="420" fill="${color}"/><text x="24" y="396" font-family="system-ui,sans-serif" font-size="20" font-weight="600" fill="white">${label.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const PALETTE = ['#0f172a', '#1e3a5f', '#78350f', '#14532d', '#3730a3', '#581c87', '#7f1d1d', '#134e4a']

// Same fixtures as frontend/src/lib/seedDemoData.ts, ported to real rows.
// Idempotent: skips entirely if any firm already exists.
export async function seedDemoDataIfNeeded(): Promise<void> {
  const existing = await Firm.count()
  if (existing > 0) {
    console.log('[seed] data already present, skipping')
    return
  }

  console.log('[seed] inserting demo data...')

  const firm = await Firm.create({ name: 'Shiv Buildcon', primaryColor: '#b45309' })

  await User.create({
    name: 'Platform Owner',
    username: 'superadmin@civilerp.com',
    passwordHash: await bcrypt.hash('SuperAdmin@123', 10),
    role: 'super_admin',
    firmId: null,
  })
  const admin = await User.create({
    name: 'Rajesh Patil',
    username: 'admin@civilerp.com',
    passwordHash: await bcrypt.hash('Admin@123', 10),
    role: 'admin',
    firmId: firm.id,
  })
  const staff = await User.create({
    name: 'Site Staff',
    username: 'staff@civilerp.com',
    passwordHash: await bcrypt.hash('Staff@123', 10),
    role: 'staff',
    firmId: firm.id,
  })
  await StaffPermission.create({ userId: staff.id })

  const customerSeeds = [
    {
      name: 'Deshmukh Residence', phone: '9823011223', email: 'deshmukh.family@gmail.com', area: 'Kothrud',
      plotAddress: 'Plot 14, Vanaz Corner, Kothrud, Pune', plotSize: '30x50',
      customerTypes: ['Construction'], workBasis: ['Supervision'], status: 'Ongoing', contractValue: 4800000,
      startDate: '2025-02-10', expectedCompletionDate: '2026-06-30',
      notes: '3 BHK duplex, corner plot. Client wants modern elevation with stone cladding.',
    },
    {
      name: 'Joshi Bungalow', phone: '9881122334', email: 'rohan.joshi@gmail.com', area: 'Baner',
      plotAddress: 'Survey No. 62, Baner-Pashan Link Road', plotSize: '40x60',
      customerTypes: ['Construction'], workBasis: ['3D/2D Design Only'], status: 'Lead', contractValue: 6200000,
      startDate: '2026-01-05',
      notes: '2 BHK on a middle plot. Awaiting plan approval before advance.',
    },
    {
      name: 'Kale Farmhouse', phone: '9767788990', area: 'Lonavala', plotAddress: 'Village Tungarli, Lonavala',
      plotSize: '2 Acre', customerTypes: ['Construction', 'Commercial'], workBasis: ['Supervision', 'Commercial'],
      status: 'On Hold', contractValue: 9500000, startDate: '2024-08-15',
      notes: 'Farm house with event lawn. On hold pending NA land conversion.',
    },
    {
      name: 'Patil Commercial Complex', phone: '9922334455', email: 'accounts@patilgroup.in', area: 'Hinjewadi',
      plotAddress: 'Phase 2, Hinjewadi IT Park Road', plotSize: '60x90',
      customerTypes: ['Commercial'], workBasis: ['Supervision', 'Commercial'], status: 'Ongoing', contractValue: 32000000,
      startDate: '2025-04-01', expectedCompletionDate: '2027-03-31',
      notes: 'G+4 commercial complex with ground floor retail and office floors above.',
    },
    {
      name: 'Sharma Interiors', phone: '9112233445', email: 'anita.sharma@yahoo.com', area: 'Aundh',
      plotAddress: 'Sakal Nagar, Aundh, Pune', plotSize: '4 BHK Flat', customerTypes: ['Interior'],
      workBasis: ['Site Visit Only'], status: 'Completed', contractValue: 2100000, startDate: '2023-05-20',
      expectedCompletionDate: '2023-11-10', notes: 'Full interior fit-out for a 4 BHK flat including modular kitchen.',
    },
    {
      name: 'Verma Duplex', phone: '9000112233', email: 'vikram.verma@gmail.com', area: 'Wakad',
      plotAddress: 'Plot 7, Datta Nagar, Wakad', plotSize: '35x45', customerTypes: ['Construction'],
      workBasis: ['Supervision'], status: 'Completed', contractValue: 5400000, startDate: '2023-01-12',
      expectedCompletionDate: '2024-04-20', notes: 'Corner plot duplex, completed and handed over.',
    },
    {
      name: 'Deshpande Weight Bridge', phone: '9823344556', email: 'info@deshpandeweigh.com', area: 'Chakan',
      plotAddress: 'MIDC Road, Chakan Industrial Area', plotSize: '80x40', customerTypes: ['Commercial'],
      workBasis: ['Commercial'], status: 'Completed', contractValue: 1800000, startDate: '2022-06-01',
      expectedCompletionDate: '2022-09-15', notes: 'Industrial weight bridge with control cabin.',
    },
    {
      name: 'Kulkarni Renovation', phone: '9876501234', email: 'suhas.kulkarni@gmail.com', area: 'Kothrud',
      plotAddress: 'Near Kothrud Depot, Pune', plotSize: '28x40', customerTypes: ['Renovation'],
      workBasis: ['Site Visit Only'], status: 'Ongoing', contractValue: 950000, startDate: '2025-09-01',
      expectedCompletionDate: '2026-02-28', notes: 'Kitchen and facade renovation for an existing single-floor house.',
    },
  ] as const

  const customersByName = new Map<string, Customer>()
  for (const seed of customerSeeds) {
    const { customerTypes, workBasis, ...rest } = seed
    const customer = await Customer.create({ ...rest, firmId: firm.id })
    await CustomerType.bulkCreate(customerTypes.map((type) => ({ customerId: customer.id, type })))
    await CustomerWorkBasis.bulkCreate(workBasis.map((basis) => ({ customerId: customer.id, basis })))
    customersByName.set(seed.name, customer)
  }

  const docPlan: { customer: string; category: CustomerDocument['category']; title: string }[] = [
    { customer: 'Deshmukh Residence', category: '3D Layout', title: 'Front elevation – Deshmukh Residence' },
    { customer: 'Deshmukh Residence', category: '2D Layout', title: 'Ground floor plan – Deshmukh Residence' },
    { customer: 'Deshmukh Residence', category: 'Permission / Approval Paperwork', title: 'PMC building plan approval' },
    { customer: 'Patil Commercial Complex', category: '3D Layout', title: 'Commercial complex exterior render' },
    { customer: 'Patil Commercial Complex', category: 'Progress Report', title: 'Foundation stage progress photos' },
    { customer: 'Sharma Interiors', category: '3D Layout', title: 'Living room interior concept' },
    { customer: 'Verma Duplex', category: '2D Layout', title: 'As-built floor plan' },
    { customer: 'Kulkarni Renovation', category: 'Progress Report', title: 'Facade renovation – week 3' },
  ]
  let docSeedIndex = 0
  for (const d of docPlan) {
    const customer = customersByName.get(d.customer)!
    await CustomerDocument.create({
      firmId: firm.id,
      customerId: customer.id,
      category: d.category,
      title: d.title,
      fileUrl: placeholderSvg(d.title, PALETTE[docSeedIndex % PALETTE.length]),
      fileType: 'image/svg+xml',
      version: 1,
      uploadedBy: 'Rajesh Patil',
    })
    docSeedIndex += 1
  }

  const paymentPlan: { customer: string; amount: number; date: string; mode: Payment['mode']; milestone: string }[] = [
    { customer: 'Deshmukh Residence', amount: 1000000, date: '2025-02-15', mode: 'Bank Transfer', milestone: 'Advance' },
    { customer: 'Deshmukh Residence', amount: 1200000, date: '2025-06-10', mode: 'Cheque', milestone: 'Foundation stage' },
    { customer: 'Deshmukh Residence', amount: 900000, date: '2025-10-02', mode: 'UPI', milestone: 'Lintel stage' },
    { customer: 'Patil Commercial Complex', amount: 8000000, date: '2025-04-05', mode: 'Bank Transfer', milestone: 'Advance' },
    { customer: 'Patil Commercial Complex', amount: 6000000, date: '2025-09-20', mode: 'Bank Transfer', milestone: 'Plinth stage' },
    { customer: 'Sharma Interiors', amount: 700000, date: '2023-05-25', mode: 'UPI', milestone: 'Advance' },
    { customer: 'Sharma Interiors', amount: 1400000, date: '2023-10-15', mode: 'Bank Transfer', milestone: 'Final payment' },
    { customer: 'Verma Duplex', amount: 2000000, date: '2023-01-20', mode: 'Cheque', milestone: 'Advance' },
    { customer: 'Verma Duplex', amount: 3400000, date: '2024-03-18', mode: 'Bank Transfer', milestone: 'Final payment' },
    { customer: 'Deshpande Weight Bridge', amount: 1800000, date: '2022-08-10', mode: 'Bank Transfer', milestone: 'Full payment' },
    { customer: 'Kulkarni Renovation', amount: 400000, date: '2025-09-05', mode: 'Cash', milestone: 'Advance' },
    { customer: 'Kale Farmhouse', amount: 1500000, date: '2024-08-20', mode: 'Bank Transfer', milestone: 'Advance' },
  ]
  let receiptSerial = 0
  for (const p of paymentPlan) {
    const customer = customersByName.get(p.customer)!
    receiptSerial += 1
    await Payment.create({
      firmId: firm.id,
      customerId: customer.id,
      amount: p.amount,
      date: p.date,
      mode: p.mode,
      milestone: p.milestone,
      reference: null,
      remarks: null,
      receiptNo: `RCPT/${new Date(p.date).getFullYear()}/${String(receiptSerial).padStart(4, '0')}`,
    })
  }

  const visitPlan: { customer: string; date: string; type: Visit['type']; status: Visit['status']; notes?: string }[] = [
    { customer: 'Deshmukh Residence', date: '2025-11-02', type: 'Site Visit', status: 'Scheduled', notes: 'Check lintel-level shuttering.' },
    { customer: 'Deshmukh Residence', date: '2025-09-18', type: 'Inspection', status: 'Completed', notes: 'Foundation inspection passed.' },
    { customer: 'Patil Commercial Complex', date: '2025-10-28', type: 'Site Visit', status: 'Scheduled' },
    { customer: 'Patil Commercial Complex', date: '2025-08-02', type: 'Client Meeting', status: 'Completed', notes: 'Discussed facade material change.' },
    { customer: 'Joshi Bungalow', date: '2025-11-05', type: 'Client Meeting', status: 'Scheduled', notes: 'Present initial 3D concepts.' },
    { customer: 'Kulkarni Renovation', date: '2025-10-20', type: 'Site Visit', status: 'Completed', notes: 'Facade demolition reviewed.' },
    { customer: 'Kale Farmhouse', date: '2025-07-15', type: 'Site Visit', status: 'Cancelled', notes: 'Postponed due to NA approval delay.' },
  ]
  for (const v of visitPlan) {
    const customer = customersByName.get(v.customer)!
    await Visit.create({
      firmId: firm.id,
      customerId: customer.id,
      date: v.date,
      type: v.type,
      status: v.status,
      notes: v.notes ?? null,
      assignedToUserId: null,
    })
  }

  interface GallerySeed {
    title: string
    workType: string
    bhk?: string
    plotType?: string
    plotSize?: string
    structureType?: string
    usageType?: string
    floors?: string
    sqftRange?: string
    viewType?: string
    isPublic: boolean
  }

  const galleryTagSeeds: GallerySeed[] = [
    { title: 'Modern 3 BHK Duplex – Corner Plot', workType: '3D', bhk: '3 BHK', plotType: 'Corner Plot', plotSize: '30x50', structureType: 'Duplex', usageType: 'Residential', floors: '2 Floor', sqftRange: '2000-3000 sqft', viewType: 'Exterior', isPublic: true },
    { title: 'Contemporary 2 BHK – Middle Plot', workType: '3D', bhk: '2 BHK', plotType: 'Middle Plot', plotSize: '25x40', structureType: 'Single Floor', usageType: 'Residential', floors: '1 Floor', sqftRange: '1000-2000 sqft', viewType: 'Exterior', isPublic: true },
    { title: '4 BHK Duplex Elevation', workType: '3D', bhk: '4 BHK', plotType: 'Corner Plot', plotSize: '40x60', structureType: 'Duplex', usageType: 'Residential', floors: '2 Floor', sqftRange: '3000-4000 sqft', viewType: 'Exterior', isPublic: true },
    { title: '5 BHK Luxury Villa', workType: '3D', bhk: '5 BHK', plotType: 'Corner Plot', plotSize: '50x80', structureType: 'Multi-Floor', usageType: 'Residential', floors: '3 Floor', sqftRange: '4000-5000 sqft', viewType: 'Exterior', isPublic: true },
    { title: 'Farm House Concept', workType: '3D', plotSize: '2 Acre', structureType: 'Single Floor', usageType: 'Farm House', floors: '1 Floor', sqftRange: '7500-10000 sqft', viewType: 'Exterior', isPublic: true },
    { title: 'Commercial Complex Elevation', workType: '3D', plotSize: '60x90', structureType: 'Multi-Floor', usageType: 'Commercial Complex', floors: '5+ Floor', sqftRange: '10000+ sqft', viewType: 'Exterior', isPublic: true },
    { title: 'Mixed-Use Commercial + Residential', workType: '3D', plotSize: '45x60', structureType: 'Multi-Floor', usageType: 'Commercial + Residential', floors: '4 Floor', sqftRange: '5000-7500 sqft', viewType: 'Exterior', isPublic: false },
    { title: 'Industrial Weight Bridge Layout', workType: '2D', plotSize: '80x40', usageType: 'Weight Bridge', sqftRange: '3000-4000 sqft', viewType: 'Exterior', isPublic: false },
    { title: '1 BHK Compact Floor Plan', workType: '2D', bhk: '1 BHK', plotSize: '20x30', usageType: 'Residential', floors: '1 Floor', sqftRange: 'Under 1000 sqft', viewType: 'Exterior', isPublic: true },
    { title: '3 BHK Floor Plan – Vastu Compliant', workType: '2D', bhk: '3 BHK', plotSize: '30x50', usageType: 'Residential', floors: '2 Floor', sqftRange: '2000-3000 sqft', viewType: 'Exterior', isPublic: true },
    { title: 'Single Floor Bungalow', workType: '3D', structureType: 'Single Floor', usageType: 'Residential', bhk: '2 BHK', floors: '1 Floor', sqftRange: '1000-2000 sqft', viewType: 'Exterior', isPublic: false },
    { title: 'Duplex 2D Working Drawing', workType: '2D', bhk: '4 BHK', structureType: 'Duplex', plotSize: '40x60', floors: '2 Floor', sqftRange: '3000-4000 sqft', viewType: 'Exterior', isPublic: false },
    { title: 'Luxury Living Room Interior', workType: '3D', bhk: '3 BHK', usageType: 'Residential', viewType: 'Interior', isPublic: true },
    { title: 'Modular Kitchen Design', workType: '3D', bhk: '2 BHK', usageType: 'Residential', viewType: 'Interior', isPublic: true },
    { title: 'Master Bedroom Concept', workType: '3D', bhk: '4 BHK', usageType: 'Residential', viewType: 'Interior', isPublic: true },
    { title: 'Office Interior – Reception Lobby', workType: '3D', usageType: 'Commercial', viewType: 'Interior', isPublic: true },
  ]
  let gallerySeedIndex = 0
  for (const g of galleryTagSeeds) {
    await GalleryItem.create({
      firmId: firm.id,
      title: g.title,
      imageUrl: placeholderSvg(g.title, PALETTE[(gallerySeedIndex + 3) % PALETTE.length]),
      customerId: null,
      prompt: null,
      isPublic: g.isPublic,
      bhk: g.bhk ?? null,
      plotType: g.plotType ?? null,
      plotSize: g.plotSize ?? null,
      structureType: g.structureType ?? null,
      usageType: g.usageType ?? null,
      workType: g.workType,
      floors: g.floors ?? null,
      sqftRange: g.sqftRange ?? null,
      viewType: g.viewType ?? null,
    })
    gallerySeedIndex += 1
  }

  console.log(`[seed] done — firm=${firm.id} admin=${admin.username} staff=${staff.username}`)
}

if (require.main === module) {
  seedDemoDataIfNeeded()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[seed] failed:', err)
      process.exit(1)
    })
}
