import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('documents', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    customer_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'customers', key: 'id' },
      onDelete: 'CASCADE',
    },
    category: {
      type: DataTypes.ENUM(
        '3D Layout',
        '2D Layout',
        'Permission / Approval Paperwork',
        'Progress Report',
        'Payment Receipt',
        'Other',
      ),
      allowNull: false,
    },
    title: { type: DataTypes.STRING(200), allowNull: false },
    file_url: { type: DataTypes.TEXT, allowNull: true },
    file_type: { type: DataTypes.STRING(50), allowNull: true },
    version: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    expiry_date: { type: DataTypes.DATEONLY, allowNull: true },
    uploaded_by: { type: DataTypes.STRING(150), allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('documents', ['firm_id'])
  await qi.addIndex('documents', ['customer_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('documents')
}
