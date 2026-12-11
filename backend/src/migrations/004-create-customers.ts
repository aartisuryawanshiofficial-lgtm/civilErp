import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('customers', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    name: { type: DataTypes.STRING(150), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: true },
    area: { type: DataTypes.STRING(150), allowNull: false },
    plot_address: { type: DataTypes.STRING(255), allowNull: true },
    plot_size: { type: DataTypes.STRING(50), allowNull: true },
    status: { type: DataTypes.ENUM('Lead', 'Ongoing', 'Completed', 'On Hold'), allowNull: false, defaultValue: 'Lead' },
    contract_value: { type: DataTypes.DECIMAL(14, 2), allowNull: false, defaultValue: 0 },
    start_date: { type: DataTypes.DATEONLY, allowNull: false },
    expected_completion_date: { type: DataTypes.DATEONLY, allowNull: true },
    assigned_staff_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
    },
    notes: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('customers', ['firm_id'])
  await qi.addIndex('customers', ['area'])
  await qi.addIndex('customers', ['status'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('customers')
}
