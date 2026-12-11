import type { NextFunction, Request, Response } from 'express'
import { ValidationError as SequelizeValidationError, UniqueConstraintError } from 'sequelize'
import { HttpError } from '../utils/httpError'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message })
  }
  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({ error: 'A record with this value already exists.' })
  }
  if (err instanceof SequelizeValidationError) {
    return res.status(400).json({ error: err.errors.map((e) => e.message).join('; ') })
  }

  console.error('[unhandled error]', err)
  return res.status(500).json({ error: 'Internal server error.' })
}

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({ error: `No route for ${req.method} ${req.path}` })
}
