import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('firms', {
    id: { type: DataTypes.UUID, primaryKey: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    logo_url: { type: DataTypes.TEXT, allowNull: true },
    primary_color: { type: DataTypes.STRING(9), allowNull: false, defaultValue: '#4338ca' },
    address: { type: DataTypes.STRING(255), allowNull: true },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    email: { type: DataTypes.STRING(150), allowNull: true },
    gstin: { type: DataTypes.STRING(20), allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('firms')
}
