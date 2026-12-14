import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('artists', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    name: { type: DataTypes.STRING(150), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    address: { type: DataTypes.STRING(255), allowNull: true },
    experience_years: { type: DataTypes.INTEGER, allowNull: true },
    // Free text, not an enum — a brand new specialization is never blocked
    // on a code change, same reasoning as Expense.category.
    expertise: { type: DataTypes.STRING(150), allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('artists', ['firm_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('artists')
}
