import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('staff_permissions', {
    user_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    view_customers: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    edit_customers: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    view_payments: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    edit_payments: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    upload_documents: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    manage_gallery: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('staff_permissions')
}
