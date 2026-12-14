import type { NextFunction, Request, Response } from 'express'
import { StaffPermission } from '../models'
import { forbidden, unauthorized } from '../utils/httpError'

type PermissionKey = keyof Pick<
  StaffPermission,
  | 'viewCustomers'
  | 'editCustomers'
  | 'viewPayments'
  | 'editPayments'
  | 'uploadDocuments'
  | 'manageGallery'
  | 'manageOfficeExpenses'
>

// Mirrors getPermissions()/setPermissions() in frontend/src/lib/staffPermissions.ts.
// Admins always pass; staff are checked against their staff_permissions row.
//
// This is async middleware used directly on routes (not always wrapped in
// asyncHandler by the caller), so it MUST catch its own errors and forward
// them via next() — an uncaught rejection here becomes an unhandled promise
// rejection that crashes the whole Node process, not just this request.
export function requirePermission(permission: PermissionKey) {
  return (req: Request, _res: Response, next: NextFunction) => {
    void (async () => {
      try {
        if (!req.user) throw unauthorized()
        if (req.user.role === 'admin' || req.user.role === 'super_admin') return next()
        if (req.user.role !== 'staff') throw forbidden()

        const perms = await StaffPermission.findByPk(req.user.id)
        if (!perms || !perms[permission]) {
          throw forbidden(`You don't have permission to perform this action (${permission}).`)
        }
        next()
      } catch (err) {
        next(err)
      }
    })()
  }
}
