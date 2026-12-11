import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export type VisitType = 'Site Visit' | 'Client Meeting' | 'Inspection'
export type VisitStatus = 'Scheduled' | 'Completed' | 'Cancelled'

export class Visit extends Model<InferAttributes<Visit>, InferCreationAttributes<Visit>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare customerId: string
  declare date: string
  declare type: VisitType
  declare assignedToUserId: string | null
  declare status: VisitStatus
  declare notes: string | null
  declare createdAt: CreationOptional<Date>
}

Visit.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    customerId: { type: DataTypes.UUID, allowNull: false, field: 'customer_id' },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    type: { type: DataTypes.ENUM('Site Visit', 'Client Meeting', 'Inspection'), allowNull: false },
    assignedToUserId: { type: DataTypes.UUID, allowNull: true, field: 'assigned_to_user_id' },
    status: { type: DataTypes.ENUM('Scheduled', 'Completed', 'Cancelled'), allowNull: false, defaultValue: 'Scheduled' },
    notes: { type: DataTypes.STRING(500), allowNull: true },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'Visit', tableName: 'visits' },
)
