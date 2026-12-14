import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('vendor_categories', {
    vendor_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      references: { model: 'material_vendors', key: 'id' },
      onDelete: 'CASCADE',
    },
    category: { type: DataTypes.STRING(150), primaryKey: true },
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('vendor_categories')
}
