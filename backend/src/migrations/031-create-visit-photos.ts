import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('visit_photos', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    visit_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'visits', key: 'id' },
      onDelete: 'CASCADE',
    },
    image_url: { type: DataTypes.TEXT, allowNull: false },
    latitude: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
    longitude: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
    captured_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('visit_photos', ['firm_id'])
  await qi.addIndex('visit_photos', ['visit_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('visit_photos')
}
