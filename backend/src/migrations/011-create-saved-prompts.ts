import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('saved_prompts', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    title: { type: DataTypes.STRING(200), allowNull: false },
    prompt_text: { type: DataTypes.TEXT, allowNull: false },
    tool: {
      type: DataTypes.ENUM('chatgpt', 'gemini', 'claude', 'dalle', 'midjourney', 'stable-diffusion', 'other'),
      allowNull: false,
    },
    work_type: { type: DataTypes.STRING(10), allowNull: true },
    bhk: { type: DataTypes.STRING(20), allowNull: true },
    plot_type: { type: DataTypes.STRING(30), allowNull: true },
    plot_size: { type: DataTypes.STRING(50), allowNull: true },
    structure_type: { type: DataTypes.STRING(30), allowNull: true },
    usage_type: { type: DataTypes.STRING(50), allowNull: true },
    style: { type: DataTypes.STRING(50), allowNull: true },
    lighting: { type: DataTypes.STRING(50), allowNull: true },
    favorite: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('saved_prompts', ['firm_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('saved_prompts')
}
