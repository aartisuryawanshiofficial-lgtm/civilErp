import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { env } from './config/env'
import { Firm } from './models'
import { authRouter } from './routes/auth.routes'
import { firmsRouter, publicFirmsRouter } from './routes/firms.routes'
import { usersRouter } from './routes/users.routes'
import { customersRouter } from './routes/customers.routes'
import { customerDocumentsRouter, documentsRouter } from './routes/documents.routes'
import { customerPaymentsRouter, paymentsRouter } from './routes/payments.routes'
import { customerExpensesRouter, expensesRouter } from './routes/expenses.routes'
import { officeExpensesRouter } from './routes/officeExpenses.routes'
import { customerVisitsRouter, visitsRouter } from './routes/visits.routes'
import { galleryRouter } from './routes/gallery.routes'
import { employeesRouter, staffDetailsRouter } from './routes/staffDetails.routes'
import { salaryRouter } from './routes/salary.routes'
import { notesRouter } from './routes/notes.routes'
import { dropdownOptionsRouter } from './routes/dropdownOptions.routes'
import { systemGuideRouter } from './routes/systemGuide.routes'
import { reimbursementsRouter } from './routes/reimbursements.routes'
import { searchRouter } from './routes/search.routes'
import { artistsRouter } from './routes/artists.routes'
import { vendorsRouter } from './routes/vendors.routes'
import { packagesRouter } from './routes/packages.routes'
import { leadsRouter } from './routes/leads.routes'
import { publicSiteRouter } from './routes/publicSite.routes'
import { promptsRouter } from './routes/prompts.routes'
import { dashboardRouter } from './routes/dashboard.routes'
import { errorHandler, notFoundHandler } from './middleware/errorHandler'
import { uploadRoot } from './middleware/upload'

export const app = express()

// Hostinger (and most shared-hosting Node setups) front the app with a
// reverse proxy that terminates TLS, so req.protocol must trust its
// X-Forwarded-Proto header to report "https" correctly — this matters for
// the absolute upload URLs built in middleware/upload.ts.
if (env.isProduction) app.set('trust proxy', 1)

// Helmet's default Cross-Origin-Resource-Policy: same-origin would block the
// frontend (a different origin/port, especially in local dev) from loading
// uploaded images/files served under /uploads.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))

// A super admin onboarding a new firm's public site sets its `domain` from
// the admin portal (Super Admin → Firms) — that alone should let the
// browser on that domain actually call this API with no backend redeploy,
// so the allowlist isn't just the static CORS_ORIGINS env var: any origin
// whose host matches a firm's registered domain is allowed too. This only
// controls which origins the browser lets read the response — it is not
// what authorizes the request; /public/site/* still requires a valid
// X-Site-Key regardless of origin, same as any other caller.
function normalizeOrigin(origin: string): string {
  return origin
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/.*$/, '')
    .replace(/:\d+$/, '')
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.corsOrigins.includes(origin)) return callback(null, true)
      Firm.findOne({ where: { domain: normalizeOrigin(origin) } })
        .then((firm) => callback(null, !!firm))
        .catch(() => callback(null, false))
    },
  }),
)
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true }))
if (!env.isProduction) app.use(morgan('dev'))
// In production, log only failed requests (4xx/5xx), so a rejected upload or
// expired login is visible in the server logs instead of leaving no trace.
else app.use(morgan('tiny', { skip: (_req, res) => res.statusCode < 400 }))

// Uploaded files (documents, gallery images) are served statically.
app.use('/uploads', express.static(uploadRoot))

app.get('/health', (_req, res) => res.json({ status: 'ok' }))

const v1 = express.Router()

v1.use('/auth', authRouter)
v1.use('/firms', firmsRouter)
v1.use('/users', usersRouter)
v1.use('/customers', customersRouter)
v1.use('/customers/:customerId/documents', customerDocumentsRouter)
v1.use('/customers/:customerId/payments', customerPaymentsRouter)
v1.use('/customers/:customerId/expenses', customerExpensesRouter)
v1.use('/customers/:customerId/visits', customerVisitsRouter)
v1.use('/documents', documentsRouter)
v1.use('/payments', paymentsRouter)
v1.use('/expenses', expensesRouter)
v1.use('/office-expenses', officeExpensesRouter)
v1.use('/visits', visitsRouter)
v1.use('/gallery', galleryRouter)
v1.use('/artists', artistsRouter)
v1.use('/vendors', vendorsRouter)
v1.use('/packages', packagesRouter)
v1.use('/leads', leadsRouter)
v1.use('/prompts', promptsRouter)
v1.use('/dashboard', dashboardRouter)
v1.use('/staff-details', staffDetailsRouter)
v1.use('/employees', employeesRouter)
v1.use('/salary', salaryRouter)
v1.use('/notes', notesRouter)
v1.use('/dropdown-options', dropdownOptionsRouter)
v1.use('/system-guide', systemGuideRouter)
v1.use('/reimbursements', reimbursementsRouter)
v1.use('/search', searchRouter)

// publicFirmsRouter still backs the admin CMS editor's own preview fetch
// (GET /public/firms/:firmId/content, called with a known firmId while
// authenticated as admin/super_admin) and the unscoped firms list. Every
// data fetch the public Portfolio site itself makes goes through
// publicSiteRouter instead, gated by X-Site-Key — see requireSiteKey.ts.
v1.use('/public/firms', publicFirmsRouter)
v1.use('/public/site', publicSiteRouter)

app.use('/api/v1', v1)

app.use(notFoundHandler)
app.use(errorHandler)
