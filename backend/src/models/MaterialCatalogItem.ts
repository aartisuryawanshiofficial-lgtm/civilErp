import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// One name in a firm's editable material list (the vendor form's material
// dropdown). Unique per firm; MySQL's default collation makes that
// case-insensitive, so "cement" and "Cement" can't both exist.
export class MaterialCatalogItem extends Model<InferAttributes<MaterialCatalogItem>, InferCreationAttributes<MaterialCatalogItem>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare name: string
  declare createdAt: CreationOptional<Date>
}

MaterialCatalogItem.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    name: { type: DataTypes.STRING(150), allowNull: false },
    createdAt: { type: DataTypes.DATE },
  },
  {
    sequelize,
    modelName: 'MaterialCatalogItem',
    tableName: 'material_catalog',
    indexes: [{ unique: true, fields: ['firm_id', 'name'], name: 'material_catalog_firm_id_name' }],
  },
)
