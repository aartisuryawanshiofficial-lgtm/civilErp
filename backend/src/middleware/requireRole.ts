import type { NextFunction, Request, Response } from 'express'
import { forbidden, unauthorized } from '../utils/httpError'
import type { RoleCode } from '../models/User'

export function requireRole(...roles: RoleCode[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) throw unauthorized()
    if (!roles.includes(req.user.role)) {
      throw forbidden(`This action requires one of these roles: ${roles.join(', ')}.`)
    }
    next()
  }
}

/**
 * Resolves the firm a firm-scoped request should operate on:
 * - super_admin may pass `?firmId=` (or a `firmId` route param) explicitly.
 * - admin/staff are always locked to their own firm, regardless of any
 *   firmId they try to pass — prevents cross-tenant data access.
 */
export function resolveFirmId(req: Request): string {
  if (!req.user) throw unauthorized()
  if (req.user.role === 'super_admin') {
    const requested = (req.params.firmId as string | undefined) ?? (req.query.firmId as string | undefined)
    if (!requested) throw forbidden('Super admin requests must specify a firmId.')
    return requested
  }
  if (!req.user.firmId) throw forbidden('This account is not linked to a firm.')
  return req.user.firmId
}

/**
 * Like resolveFirmId, but lets super_admin omit firmId entirely to mean
 * "across every firm" — used only by read endpoints that back platform-wide
 * reports (e.g. PlatformReports.tsx). Returns null for that "all firms" case;
 * admin/staff still always get back their own firmId, never null.
 */
export function resolveOptionalFirmId(req: Request): string | null {
  if (!req.user) throw unauthorized()
  if (req.user.role === 'super_admin') {
    return (req.params.firmId as string | undefined) ?? (req.query.firmId as string | undefined) ?? null
  }
  if (!req.user.firmId) throw forbidden('This account is not linked to a firm.')
  return req.user.firmId
}
