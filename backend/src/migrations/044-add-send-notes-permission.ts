import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// Per-staff switch for the dashboard "Send note" option, toggled by the
// admin in the Permission Matrix. Default true, same as 034/037's toggles.
export const up: Migration = async ({ context: qi }) => {
  await qi.addColumn('staff_permissions', 'send_notes', {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('staff_permissions', 'send_notes')
}
