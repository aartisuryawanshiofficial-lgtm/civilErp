import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.addColumn('website_content', 'site_title', { type: DataTypes.STRING(70), allowNull: true })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('website_content', 'site_title')
}
