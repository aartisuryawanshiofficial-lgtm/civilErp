import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('gallery_items', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    title: { type: DataTypes.STRING(200), allowNull: false },
    image_url: { type: DataTypes.TEXT, allowNull: false },
    customer_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'customers', key: 'id' },
      onDelete: 'SET NULL',
    },
    prompt: { type: DataTypes.TEXT, allowNull: true },
    is_public: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    bhk: { type: DataTypes.STRING(20), allowNull: true },
    plot_type: { type: DataTypes.STRING(30), allowNull: true },
    plot_size: { type: DataTypes.STRING(50), allowNull: true },
    structure_type: { type: DataTypes.STRING(30), allowNull: true },
    usage_type: { type: DataTypes.STRING(50), allowNull: true },
    work_type: { type: DataTypes.STRING(10), allowNull: false },
    floors: { type: DataTypes.STRING(20), allowNull: true },
    sqft_range: { type: DataTypes.STRING(30), allowNull: true },
    view_type: { type: DataTypes.STRING(20), allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('gallery_items', ['firm_id'])
  await qi.addIndex('gallery_items', ['is_public'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('gallery_items')
}
