import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export type LeadStatus = 'New' | 'Contacted' | 'Converted' | 'Closed'

export class Lead extends Model<InferAttributes<Lead>, InferCreationAttributes<Lead>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare name: string
  declare phone: string | null
  declare email: string | null
  declare message: string | null
  declare source: CreationOptional<string>
  declare status: CreationOptional<LeadStatus>
  declare createdAt: CreationOptional<Date>
}

Lead.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    name: { type: DataTypes.STRING(150), allowNull: false },
    phone: { type: DataTypes.STRING(30), allowNull: true },
    email: { type: DataTypes.STRING(150), allowNull: true },
    message: { type: DataTypes.STRING(1000), allowNull: true },
    source: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'website' },
    status: { type: DataTypes.ENUM('New', 'Contacted', 'Converted', 'Closed'), allowNull: false, defaultValue: 'New' },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'Lead', tableName: 'leads' },
)
