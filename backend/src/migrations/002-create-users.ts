import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('users', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    name: { type: DataTypes.STRING(150), allowNull: false },
    username: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING(100), allowNull: false },
    role: { type: DataTypes.ENUM('super_admin', 'admin', 'staff'), allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('users', ['firm_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('users')
}
