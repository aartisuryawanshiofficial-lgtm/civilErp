import type { NextFunction, Request, Response } from 'express'
import { Firm, Package } from '../models'
import type { FeatureKey } from '../models/Package'
import { resolveFirmId } from './requireRole'
import { forbidden } from '../utils/httpError'

// Gates a whole module behind the requesting firm's assigned Package — see
// Super Admin > Packages. super_admin always bypasses this (it can inspect
// any firm's data regardless of that firm's plan). A firm with no package
// assigned (packageId null — only possible if its package was later
// deleted) is treated as unrestricted rather than locking everyone out.
//
// Async middleware used directly in a router.use() chain, so — like
// requirePermission.ts — it must catch its own errors and forward them via
// next(), or an uncaught rejection here crashes the whole process.
export function requireFeature(key: FeatureKey) {
  return (req: Request, _res: Response, next: NextFunction) => {
    void (async () => {
      try {
        if (req.user?.role === 'super_admin') return next()
        const firmId = resolveFirmId(req)
        const firm = await Firm.findByPk(firmId, { include: [{ model: Package, as: 'package' }] })
        const plain = firm?.get({ plain: true }) as (Firm & { package?: { features: FeatureKey[] } }) | null
        const features = plain?.package?.features
        if (features && !features.includes(key)) {
          throw forbidden(`Your firm's plan does not include this feature.`)
        }
        next()
      } catch (err) {
        next(err)
      }
    })()
  }
}
