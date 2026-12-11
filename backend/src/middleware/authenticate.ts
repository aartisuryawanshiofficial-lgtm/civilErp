import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env'
import { unauthorized } from '../utils/httpError'
import type { RoleCode } from '../models/User'

export interface AuthPayload {
  id: string
  role: RoleCode
  firmId: string | null
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthPayload
    }
  }
}

export function signToken(payload: AuthPayload): string {
  const options: jwt.SignOptions = { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] }
  return jwt.sign(payload, env.jwtSecret, options)
}

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    throw unauthorized('Missing or malformed Authorization header.')
  }
  const token = header.slice('Bearer '.length)
  try {
    req.user = jwt.verify(token, env.jwtSecret) as AuthPayload
    next()
  } catch {
    throw unauthorized('Invalid or expired token.')
  }
}
