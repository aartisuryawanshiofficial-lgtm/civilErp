import { QueryTypes } from 'sequelize'
import type { Migration } from '../migrate'

// 'officeExpenses' was added to FEATURE_KEYS after packages already existed —
// grant it to every package that was created before this migration so no
// firm loses access to a brand new module it never had a chance to opt into
// (same reasoning as 033's firm backfill and 034's staff-permission defaults).
// Real MySQL's JSON column type comes back already parsed (an array) from a
// raw query — mysql2 decodes it itself. Only MariaDB (see Package.ts's own
// jsonGetter) stores/returns it as a plain string needing JSON.parse. Handle
// both, exactly like jsonGetter does, instead of assuming a string.
function parseFeatures(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw
  if (typeof raw !== 'string') return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const up: Migration = async ({ context: qi }) => {
  const packages = (await qi.sequelize.query('SELECT id, features FROM packages', {
    type: QueryTypes.SELECT,
  })) as { id: string; features: unknown }[]

  for (const pkg of packages) {
    const features = parseFeatures(pkg.features)
    if (features.includes('officeExpenses')) continue
    features.push('officeExpenses')
    await qi.sequelize.query('UPDATE packages SET features = ? WHERE id = ?', {
      replacements: [JSON.stringify(features), pkg.id],
    })
  }
}

export const down: Migration = async ({ context: qi }) => {
  const packages = (await qi.sequelize.query('SELECT id, features FROM packages', {
    type: QueryTypes.SELECT,
  })) as { id: string; features: unknown }[]

  for (const pkg of packages) {
    const features = parseFeatures(pkg.features).filter((f) => f !== 'officeExpenses')
    await qi.sequelize.query('UPDATE packages SET features = ? WHERE id = ?', {
      replacements: [JSON.stringify(features), pkg.id],
    })
  }
}
