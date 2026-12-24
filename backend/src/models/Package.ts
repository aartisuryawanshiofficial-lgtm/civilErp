import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// Single source of truth for which optional modules exist — mirrored by
// frontend/src/data/features.ts for labels, and checked against by
// requireFeature.ts on every gated route.
export const FEATURE_KEYS = [
  'leads',
  'gallery',
  'artists',
  'vendors',
  'promptLibrary',
  'vastuShastra',
  'payments',
  'expenses',
  'documents',
  'scheduling',
  'websiteContent',
  'officeExpenses',
  'staffSalary',
] as const

export type FeatureKey = (typeof FEATURE_KEYS)[number]

export class Package extends Model<InferAttributes<Package>, InferCreationAttributes<Package>> {
  declare id: CreationOptional<string>
  declare name: string
  declare description: string | null
  declare features: FeatureKey[]
  declare isDefault: CreationOptional<boolean>
  declare createdAt: CreationOptional<Date>
}

// MariaDB (what XAMPP/most Hostinger shared plans actually run) stores
// Sequelize's JSON type as a plain LONGTEXT column under the hood — see the
// identical note in WebsiteContent.ts — so this needs an explicit get() to
// parse it back into a real array on every read.
function jsonGetter<T>(field: string, fallback: T) {
  return function (this: Package): T {
    const raw = this.getDataValue(field as never)
    if (raw === null || raw === undefined) return fallback
    if (typeof raw !== 'string') return raw as T
    try {
      return JSON.parse(raw) as T
    } catch {
      return fallback
    }
  }
}

Package.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.STRING(300), allowNull: true },
    features: { type: DataTypes.JSON, allowNull: false, defaultValue: [], get: jsonGetter<FeatureKey[]>('features', []) },
    isDefault: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_default' },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'Package', tableName: 'packages' },
)
