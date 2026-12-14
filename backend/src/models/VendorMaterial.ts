import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export const VENDOR_MATERIAL_QUALITIES = ['Very Poor', 'Poor', 'OK', 'Good', 'Very Good'] as const
export const VENDOR_MATERIAL_SUPPLY_TYPES = ['Home Delivery', 'Pickup', 'Both'] as const

// One material a vendor supplies (e.g. "Cement" / "Good" / 420 / "per bag") —
// a vendor can list several, same pattern as CustomerAgreementItem rows per customer.
export class VendorMaterial extends Model<InferAttributes<VendorMaterial>, InferCreationAttributes<VendorMaterial>> {
  declare id: CreationOptional<string>
  declare vendorId: string
  declare materialName: string
  declare quality: (typeof VENDOR_MATERIAL_QUALITIES)[number] | null
  declare price: number | null
  declare unit: string | null
  declare supplyType: (typeof VENDOR_MATERIAL_SUPPLY_TYPES)[number] | null
}

VendorMaterial.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    vendorId: { type: DataTypes.UUID, allowNull: false, field: 'vendor_id' },
    materialName: { type: DataTypes.STRING(150), allowNull: false, field: 'material_name' },
    quality: { type: DataTypes.ENUM(...VENDOR_MATERIAL_QUALITIES), allowNull: true },
    price: { type: DataTypes.DECIMAL(12, 2), allowNull: true },
    unit: { type: DataTypes.STRING(50), allowNull: true },
    supplyType: { type: DataTypes.ENUM(...VENDOR_MATERIAL_SUPPLY_TYPES), allowNull: true, field: 'supply_type' },
  },
  { sequelize, modelName: 'VendorMaterial', tableName: 'vendor_materials', timestamps: false },
)
