import { DataTypes, Model, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// Join table — a vendor can deal in more than one category (e.g. a hardware
// store supplying both Plumbing and Electrical items), free text so new
// categories can be added the same way material names grow, see
// vendors.routes.ts's /category-names.
export class VendorCategory extends Model<InferAttributes<VendorCategory>, InferCreationAttributes<VendorCategory>> {
  declare vendorId: string
  declare category: string
}

VendorCategory.init(
  {
    vendorId: { type: DataTypes.UUID, primaryKey: true, field: 'vendor_id' },
    category: { type: DataTypes.STRING(150), primaryKey: true },
  },
  { sequelize, modelName: 'VendorCategory', tableName: 'vendor_categories', timestamps: false },
)
