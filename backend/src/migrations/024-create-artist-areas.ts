import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('artist_areas', {
    artist_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      references: { model: 'artists', key: 'id' },
      onDelete: 'CASCADE',
    },
    area: { type: DataTypes.STRING(150), primaryKey: true },
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('artist_areas')
}
