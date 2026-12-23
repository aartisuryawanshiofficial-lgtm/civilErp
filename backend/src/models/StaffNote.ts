import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// A note between a firm's admin and a staff member — see migration 043.
// recipientId null = sent by staff to the firm's admin.
export class StaffNote extends Model<InferAttributes<StaffNote>, InferCreationAttributes<StaffNote>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare senderId: string
  declare recipientId: string | null
  declare message: string
  declare readAt: Date | null
  declare createdAt: CreationOptional<Date>
}

StaffNote.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    senderId: { type: DataTypes.UUID, allowNull: false, field: 'sender_id' },
    recipientId: { type: DataTypes.UUID, allowNull: true, field: 'recipient_id' },
    message: { type: DataTypes.TEXT, allowNull: false },
    readAt: { type: DataTypes.DATE, allowNull: true, field: 'read_at' },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'StaffNote', tableName: 'staff_notes' },
)
