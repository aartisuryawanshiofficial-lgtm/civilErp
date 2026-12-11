import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('expenses', {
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
    // Free text, not an enum — new expense types (a new material, a new
    // kind of labour) need to be addable on the fly, not blocked on a
    // migration. The frontend offers a suggested list but never enforces it.
    category: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.STRING(255), allowNull: true },
    amount: { type: DataTypes.DECIMAL(14, 2), allowNull: false },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('expenses', ['firm_id'])
  await qi.addIndex('expenses', ['customer_id'])
  await qi.addIndex('expenses', ['date'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('expenses')
}
