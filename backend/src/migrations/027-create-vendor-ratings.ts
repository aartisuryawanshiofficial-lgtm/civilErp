import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('vendor_ratings', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    vendor_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'material_vendors', key: 'id' },
      onDelete: 'CASCADE',
    },
    customer_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'customers', key: 'id' },
      onDelete: 'SET NULL',
    },
    rating: { type: DataTypes.INTEGER, allowNull: false },
    review: { type: DataTypes.STRING(500), allowNull: true },
    rated_by: { type: DataTypes.STRING(150), allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('vendor_ratings', ['vendor_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('vendor_ratings')
}
