import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// Per-staff switch for the Notes module (nav item, page and notes API),
// toggled by the admin in the Permission Matrix. Default true, so no staff
// member loses notes they could already see.
export const up: Migration = async ({ context: qi }) => {
  await qi.addColumn('staff_permissions', 'view_notes', {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('staff_permissions', 'view_notes')
}
