import { Router } from 'express'
import { Firm } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole } from '../middleware/requireRole'
import { asyncHandler } from '../utils/asyncHandler'
import { forbidden } from '../utils/httpError'
import { GUIDE_GROUPS, GUIDE_MODULES } from '../data/systemGuide'

// Mounted at /api/v1/system-guide. The System Guide belongs to the Super
// Admin; a firm's admin may read it only while the Super Admin has switched
// it on for that firm (firms.system_guide_enabled). Staff and employees
// never can.
export const systemGuideRouter = Router()
systemGuideRouter.use(authenticate, requireRole('super_admin', 'admin'))

systemGuideRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    if (req.user!.role === 'admin') {
      const firm = req.user!.firmId ? await Firm.findByPk(req.user!.firmId, { attributes: ['id', 'systemGuideEnabled'] }) : null
      if (!firm?.systemGuideEnabled) {
        throw forbidden('The System Guide is not enabled for your firm. Ask your Super Admin.')
      }
    }
    res.json({ groups: GUIDE_GROUPS, modules: GUIDE_MODULES })
  }),
)
