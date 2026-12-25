import fs from 'fs'
import path from 'path'
import { randomUUID } from 'crypto'
import multer from 'multer'
import type { Request } from 'express'
import { env } from '../config/env'
import { badRequest, unauthorized } from '../utils/httpError'

const uploadRoot = path.resolve(process.cwd(), env.uploadDir)

function firmUploadDir(firmId: string): string {
  const dir = path.join(uploadRoot, firmId)
  fs.mkdirSync(dir, { recursive: true })
  return dir
}

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    if (!req.user?.firmId && req.user?.role !== 'super_admin') {
      return cb(unauthorized('Cannot upload without a firm context.'), '')
    }
    const firmId = req.user!.firmId ?? (req.params.firmId as string)
    cb(null, firmUploadDir(firmId))
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${randomUUID()}${ext}`)
  },
})

export const upload = multer({
  storage,
  limits: { fileSize: env.maxUploadMb * 1024 * 1024 },
})

// Receipts / bills for the Reimbursement module: images (JPG, JPEG, PNG) or
// PDF only, checked by both extension and MIME type.
const RECEIPT_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.pdf'])
const RECEIPT_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/pjpeg', 'image/png', 'application/pdf'])

export const receiptUpload = multer({
  storage,
  limits: { fileSize: env.maxUploadMb * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    if (!RECEIPT_EXTENSIONS.has(ext) || !RECEIPT_MIME_TYPES.has(file.mimetype)) {
      return cb(badRequest('The receipt must be a JPG, JPEG, PNG or PDF file.'))
    }
    cb(null, true)
  },
})

// Deletes a previously uploaded file given its stored URL (…/uploads/<firm>/<file>).
// Only ever touches a file directly inside that firm's own upload folder.
export function removeUploadedFile(url: string | null | undefined, firmId: string): void {
  if (!url) return
  const filename = path.basename(url.split('?')[0])
  if (!filename || !url.includes(`/uploads/${firmId}/`)) return
  fs.promises.unlink(path.join(uploadRoot, firmId, filename)).catch(() => undefined)
}

// Converts the saved file's disk path into the URL clients should store/use.
// Absolute (not just "/uploads/...") because the frontend and API can be on
// different origins in local dev (different Vite/Node ports) — a relative
// path would resolve against the frontend's own origin and 404. In
// production this still resolves correctly since the API serves /uploads
// from the same host clients already see.
export function uploadedFileUrl(req: Request, firmId: string, filename: string): string {
  return `${req.protocol}://${req.get('host')}/uploads/${firmId}/${filename}`
}

export { uploadRoot }
