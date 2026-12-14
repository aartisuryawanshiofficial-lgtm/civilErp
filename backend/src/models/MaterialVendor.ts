import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// A building-material vendor directory entry (cement, steel, tiles, etc.
// suppliers) — no login of their own, same shape as Artist but the
// materials they supply are itemized separately (see VendorMaterial)
// instead of a single expertise field.
export class MaterialVendor extends Model<InferAttributes<MaterialVendor>, InferCreationAttributes<MaterialVendor>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare name: string
  declare phone: string
  declare address: string | null
  declare createdAt: CreationOptional<Date>
}

MaterialVendor.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    name: { type: DataTypes.STRING(150), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    address: { type: DataTypes.STRING(255), allowNull: true },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'MaterialVendor', tableName: 'material_vendors' },
)
