import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// Each employee's current monthly salary: basic + itemised allowances and
// deductions (JSON lists of { name, amount }). Gross and net are always
// computed from these, never stored, so they can't drift.
export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('salary_structures', {
    user_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    basic: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    allowances: { type: DataTypes.TEXT, allowNull: true },
    deductions: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('salary_structures', ['firm_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('salary_structures')
}
