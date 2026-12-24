import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// A custom value a firm added to one of its dropdowns — see migration 048
// and utils/dropdownOptions.ts.
export class DropdownOption extends Model<InferAttributes<DropdownOption>, InferCreationAttributes<DropdownOption>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare listKey: string
  declare value: string
  declare createdBy: string | null
  declare createdAt: CreationOptional<Date>
}

DropdownOption.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    listKey: { type: DataTypes.STRING(50), allowNull: false, field: 'list_key' },
    value: { type: DataTypes.STRING(50), allowNull: false },
    createdBy: { type: DataTypes.UUID, allowNull: true, field: 'created_by' },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'DropdownOption', tableName: 'dropdown_options' },
)
