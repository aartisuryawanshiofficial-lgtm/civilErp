import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('leads', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    name: { type: DataTypes.STRING(150), allowNull: false },
    phone: { type: DataTypes.STRING(30), allowNull: true },
    email: { type: DataTypes.STRING(150), allowNull: true },
    message: { type: DataTypes.STRING(1000), allowNull: true },
    source: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'website' },
    status: {
      type: DataTypes.ENUM('New', 'Contacted', 'Converted', 'Closed'),
      allowNull: false,
      defaultValue: 'New',
    },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('leads', ['firm_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('leads')
}
