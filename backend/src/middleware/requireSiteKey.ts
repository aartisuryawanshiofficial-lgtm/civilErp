import type { NextFunction, Request, Response } from 'express'
import { Firm } from '../models'
import { asyncHandler } from '../utils/asyncHandler'
import { unauthorized } from '../utils/httpError'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      siteFirm?: Firm
    }
  }
}

// Gates every /public/site/* route: the public Portfolio site identifies
// itself with a per-firm secret (X-Site-Key) instead of a login — a firm's
// site operator gets this key from the super admin (see firms.routes.ts)
// and configures their deployment with it. No fallback, in dev or
// production alike: a key is required and must match a firm, same as any
// other environment. (See `npm run seed` output or /firms/:id/site-key for
// how to get one locally.)
export const requireSiteKey = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  const key = req.header('X-Site-Key')
  if (!key) throw unauthorized('Missing X-Site-Key header.')

  const firm = await Firm.findOne({ where: { siteApiKey: key } })
  if (!firm) throw unauthorized('Invalid site key.')

  req.siteFirm = firm
  next()
})
