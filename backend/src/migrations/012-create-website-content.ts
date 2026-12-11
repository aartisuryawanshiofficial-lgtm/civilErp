import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('website_content', {
    firm_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    headline: { type: DataTypes.STRING(255), allowNull: false, defaultValue: 'Building your vision, one plan at a time.' },
    about_text: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: 'We provide end-to-end civil engineering, architecture and interior design services.',
    },
    contact_phone: { type: DataTypes.STRING(20), allowNull: true },
    contact_email: { type: DataTypes.STRING(150), allowNull: true },
    services: { type: DataTypes.JSON, allowNull: false },
    testimonials: { type: DataTypes.JSON, allowNull: false },
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('website_content')
}
