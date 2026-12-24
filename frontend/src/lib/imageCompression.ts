// Shrinks an image client-side before it's uploaded: downsizes to at most
// MAX_DIMENSION on the long edge and re-encodes as JPEG, stepping the
// quality down until it's under MAX_SIZE_BYTES (or the quality floor) — so
// a multi-MB phone photo or screenshot doesn't eat the upload limit or the
// user's mobile data for what's ultimately shown as a gallery thumbnail.
const MAX_DIMENSION = 2000
const MAX_SIZE_BYTES = 1.5 * 1024 * 1024
const QUALITY_STEPS = [0.85, 0.75, 0.65, 0.55, 0.45]

export async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') return file

  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
    const width = Math.round(bitmap.width * scale)
    const height = Math.round(bitmap.height * scale)

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      bitmap.close()
      return file
    }
    ctx.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()

    let best: Blob | null = null
    for (const quality of QUALITY_STEPS) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
      if (!blob) continue
      best = blob
      if (blob.size <= MAX_SIZE_BYTES) break
    }

    // If re-encoding somehow produced a bigger file (already a tiny, highly
    // optimized image), keep the original rather than make things worse.
    if (!best || best.size >= file.size) return file

    const name = file.name.replace(/\.[^./\\]+$/, '') + '.jpg'
    return new File([best], name, { type: 'image/jpeg', lastModified: Date.now() })
  } catch {
    // Any decode/canvas failure (corrupt file, unsupported format, a browser
    // without createImageBitmap) falls back to the original upload instead
    // of blocking it.
    return file
  }
}
