import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.addColumn('staff_permissions', 'view_leads', { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true })
  await qi.addColumn('staff_permissions', 'view_scheduling', { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true })
  await qi.addColumn('staff_permissions', 'view_vastu_shastra', { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('staff_permissions', 'view_leads')
  await qi.removeColumn('staff_permissions', 'view_scheduling')
  await qi.removeColumn('staff_permissions', 'view_vastu_shastra')
}
