import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('vendor_materials', {
    id: { type: DataTypes.UUID, primaryKey: true },
    vendor_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'material_vendors', key: 'id' },
      onDelete: 'CASCADE',
    },
    material_name: { type: DataTypes.STRING(150), allowNull: false },
    quality: { type: DataTypes.STRING(150), allowNull: true },
    price: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
    unit: { type: DataTypes.STRING(50), allowNull: true },
  })
  await qi.addIndex('vendor_materials', ['vendor_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('vendor_materials')
}
