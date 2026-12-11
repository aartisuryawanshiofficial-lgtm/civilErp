import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export type ToolId = 'chatgpt' | 'gemini' | 'claude' | 'dalle' | 'midjourney' | 'stable-diffusion' | 'other'

export class SavedPrompt extends Model<InferAttributes<SavedPrompt>, InferCreationAttributes<SavedPrompt>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare title: string
  declare promptText: string
  declare tool: ToolId
  declare workType: string | null
  declare bhk: string | null
  declare plotType: string | null
  declare plotSize: string | null
  declare structureType: string | null
  declare usageType: string | null
  declare style: string | null
  declare lighting: string | null
  declare favorite: CreationOptional<boolean>
  declare createdAt: CreationOptional<Date>
}

SavedPrompt.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    title: { type: DataTypes.STRING(200), allowNull: false },
    promptText: { type: DataTypes.TEXT, allowNull: false, field: 'prompt_text' },
    tool: {
      type: DataTypes.ENUM('chatgpt', 'gemini', 'claude', 'dalle', 'midjourney', 'stable-diffusion', 'other'),
      allowNull: false,
    },
    workType: { type: DataTypes.STRING(10), allowNull: true, field: 'work_type' },
    bhk: { type: DataTypes.STRING(20), allowNull: true },
    plotType: { type: DataTypes.STRING(30), allowNull: true, field: 'plot_type' },
    plotSize: { type: DataTypes.STRING(50), allowNull: true, field: 'plot_size' },
    structureType: { type: DataTypes.STRING(30), allowNull: true, field: 'structure_type' },
    usageType: { type: DataTypes.STRING(50), allowNull: true, field: 'usage_type' },
    style: { type: DataTypes.STRING(50), allowNull: true },
    lighting: { type: DataTypes.STRING(50), allowNull: true },
    favorite: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'SavedPrompt', tableName: 'saved_prompts' },
)
