import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.addColumn('website_content', 'tagline', { type: DataTypes.STRING(150), allowNull: true })
  await qi.addColumn('website_content', 'hero_image_url', { type: DataTypes.STRING(500), allowNull: true })
  await qi.addColumn('website_content', 'stats', { type: DataTypes.JSON, allowNull: false, defaultValue: [] })
  await qi.addColumn('website_content', 'why_choose_us', { type: DataTypes.JSON, allowNull: false, defaultValue: [] })
  await qi.addColumn('website_content', 'social_links', { type: DataTypes.JSON, allowNull: false, defaultValue: {} })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('website_content', 'tagline')
  await qi.removeColumn('website_content', 'hero_image_url')
  await qi.removeColumn('website_content', 'stats')
  await qi.removeColumn('website_content', 'why_choose_us')
  await qi.removeColumn('website_content', 'social_links')
}
