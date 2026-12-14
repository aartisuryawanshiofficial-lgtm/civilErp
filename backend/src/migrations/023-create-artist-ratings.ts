import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('artist_ratings', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    artist_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'artists', key: 'id' },
      onDelete: 'CASCADE',
    },
    customer_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'customers', key: 'id' },
      onDelete: 'SET NULL',
    },
    rating: { type: DataTypes.INTEGER, allowNull: false },
    review: { type: DataTypes.STRING(500), allowNull: true },
    rated_by: { type: DataTypes.STRING(150), allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('artist_ratings', ['artist_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('artist_ratings')
}
