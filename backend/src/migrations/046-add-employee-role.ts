import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// Adds the 'employee' role: a login that can only open its own salary portal
// (view / print / download salary slips) and dashboard notes. Existing roles
// and users are untouched — the enum only gains a value.
export const up: Migration = async ({ context: qi }) => {
  await qi.changeColumn('users', 'role', {
    type: DataTypes.ENUM('super_admin', 'admin', 'staff', 'employee'),
    allowNull: false,
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.sequelize.query("DELETE FROM users WHERE role = 'employee'")
  await qi.changeColumn('users', 'role', {
    type: DataTypes.ENUM('super_admin', 'admin', 'staff'),
    allowNull: false,
  })
}
