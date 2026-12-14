import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export class VisitPhoto extends Model<InferAttributes<VisitPhoto>, InferCreationAttributes<VisitPhoto>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare visitId: string
  declare imageUrl: string
  declare latitude: number | null
  declare longitude: number | null
  declare capturedAt: CreationOptional<Date>
  declare createdAt: CreationOptional<Date>
}

VisitPhoto.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    visitId: { type: DataTypes.UUID, allowNull: false, field: 'visit_id' },
    imageUrl: { type: DataTypes.TEXT, allowNull: false, field: 'image_url' },
    latitude: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
    longitude: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
    capturedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW, field: 'captured_at' },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
  },
  { sequelize, modelName: 'VisitPhoto', tableName: 'visit_photos', updatedAt: false },
)
