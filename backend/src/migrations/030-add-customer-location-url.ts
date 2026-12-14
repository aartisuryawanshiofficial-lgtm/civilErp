import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.addColumn('customers', 'location_url', { type: DataTypes.STRING(500), allowNull: true })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('customers', 'location_url')
}
