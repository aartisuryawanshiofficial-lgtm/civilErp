import type { NextFunction, Request, Response } from 'express'
import { MulterError } from 'multer'
import { ValidationError as SequelizeValidationError, UniqueConstraintError } from 'sequelize'
import { env } from '../config/env'
import { HttpError } from '../utils/httpError'

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message })
  }
  // Upload problems (e.g. a file over MAX_UPLOAD_MB) are the client's to fix,
  // so say what went wrong instead of a generic 500.
  if (err instanceof MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `The file is too large. The maximum size is ${env.maxUploadMb} MB.`
        : `Upload failed: ${err.message}`
    return res.status(400).json({ error: message })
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
