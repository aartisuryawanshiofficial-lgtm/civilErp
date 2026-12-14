import { DataTypes } from 'sequelize'
import { randomUUID } from 'crypto'
import type { Migration } from '../migrate'

const ALL_FEATURES = [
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
]

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('packages', {
    id: { type: DataTypes.UUID, primaryKey: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.STRING(300), allowNull: true },
    features: { type: DataTypes.JSON, allowNull: false },
    is_default: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })

  // Every firm gets this one, fully-enabled package until Super Admin
  // deliberately assigns a more restricted one — see the next migration's
  // backfill.
  await qi.bulkInsert('packages', [
    {
      id: randomUUID(),
      name: 'All Features',
      description: 'Every module enabled.',
      features: JSON.stringify(ALL_FEATURES),
      is_default: true,
      created_at: new Date(),
    },
  ])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('packages')
}
