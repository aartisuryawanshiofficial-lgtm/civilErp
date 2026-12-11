import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('payments', {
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
    amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    mode: { type: DataTypes.ENUM('Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Card'), allowNull: false },
    milestone: { type: DataTypes.STRING(100), allowNull: true },
    reference: { type: DataTypes.STRING(100), allowNull: true },
    remarks: { type: DataTypes.STRING(255), allowNull: true },
    receipt_no: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('payments', ['firm_id'])
  await qi.addIndex('payments', ['customer_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('payments')
}
