import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.addColumn('firms', 'site_api_key', { type: DataTypes.STRING(64), allowNull: true })
  await qi.addIndex('firms', ['site_api_key'], { unique: true })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('firms', 'site_api_key')
}
