import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export type RoleCode = 'super_admin' | 'admin' | 'staff' | 'employee'

export class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<string>
  declare firmId: string | null
  declare name: string
  declare username: string
  declare passwordHash: string
  declare role: RoleCode
  declare createdAt: CreationOptional<Date>
}

User.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: true, field: 'firm_id' },
    name: { type: DataTypes.STRING(150), allowNull: false },
    username: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING(100), allowNull: false, field: 'password_hash' },
    role: { type: DataTypes.ENUM('super_admin', 'admin', 'staff', 'employee'), allowNull: false },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'User', tableName: 'users' },
)
