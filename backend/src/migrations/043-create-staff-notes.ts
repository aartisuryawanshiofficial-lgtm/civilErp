import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// Short notes between a firm's admin and its staff. recipient_id NULL means
// "to the firm's admin"; otherwise it's the staff member the admin wrote to.
export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('staff_notes', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    sender_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    recipient_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    message: { type: DataTypes.TEXT, allowNull: false },
    read_at: { type: DataTypes.DATE, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('staff_notes', ['firm_id', 'created_at'])
  await qi.addIndex('staff_notes', ['recipient_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('staff_notes')
}
