import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('customer_types', {
    customer_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      references: { model: 'customers', key: 'id' },
      onDelete: 'CASCADE',
    },
    type: {
      type: DataTypes.ENUM('Construction', 'Interior', 'Renovation', 'Commercial'),
      primaryKey: true,
    },
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('customer_types')
}
