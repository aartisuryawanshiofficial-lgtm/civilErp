import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// Daily office running costs (stationery, tea, printing, equipment,
// electricity, fuel, etc.) — firm-wide, never tied to a customer, unlike
// Expense (site/material/labour cost against a specific project). See
// Expense.ts for that distinction.
export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('office_expenses', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    // Free text, not an enum — same reasoning as Expense.category: a brand
    // new kind of office cost should never be blocked on a migration.
    category: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.STRING(255), allowNull: true },
    amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false },
    payment_mode: { type: DataTypes.ENUM('Cash', 'UPI'), allowNull: false, defaultValue: 'Cash' },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    recorded_by: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
    },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('office_expenses', ['firm_id'])
  await qi.addIndex('office_expenses', ['date'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('office_expenses')
}
