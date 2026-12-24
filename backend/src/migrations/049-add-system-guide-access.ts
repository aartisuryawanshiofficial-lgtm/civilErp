import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// Per-firm switch for the System Guide module. The guide always belongs to
// the Super Admin; this flag decides whether the firm's admin may also open
// it. Default false, so nothing new appears for any admin until the Super
// Admin turns it on.
export const up: Migration = async ({ context: qi }) => {
  await qi.addColumn('firms', 'system_guide_enabled', {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('firms', 'system_guide_enabled')
}
