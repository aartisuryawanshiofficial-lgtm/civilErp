import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// Nav-visibility-only toggle, same family as 034's — default true so this
// never silently takes away access an existing staff member already had.
export const up: Migration = async ({ context: qi }) => {
  await qi.addColumn('staff_permissions', 'manage_office_expenses', {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('staff_permissions', 'manage_office_expenses')
}
