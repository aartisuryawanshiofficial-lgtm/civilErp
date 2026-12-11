import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.addColumn('firms', 'domain', { type: DataTypes.STRING(255), allowNull: true })
  await qi.addIndex('firms', ['domain'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('firms', 'domain')
}
