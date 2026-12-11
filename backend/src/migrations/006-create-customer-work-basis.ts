import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('customer_work_basis', {
    customer_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      references: { model: 'customers', key: 'id' },
      onDelete: 'CASCADE',
    },
    basis: {
      type: DataTypes.ENUM('Supervision', 'Site Visit Only', '3D/2D Design Only', 'Commercial'),
      primaryKey: true,
    },
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('customer_work_basis')
}
