import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// A 1-5 star rating admin/staff gives a material vendor after a project —
// same shape as ArtistRating, builds a track record per vendor over time.
export class VendorRating extends Model<InferAttributes<VendorRating>, InferCreationAttributes<VendorRating>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare vendorId: string
  declare customerId: string | null
  declare rating: number
  declare review: string | null
  declare ratedBy: string
  declare createdAt: CreationOptional<Date>
}

VendorRating.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    vendorId: { type: DataTypes.UUID, allowNull: false, field: 'vendor_id' },
    customerId: { type: DataTypes.UUID, allowNull: true, field: 'customer_id' },
    rating: { type: DataTypes.INTEGER, allowNull: false },
    review: { type: DataTypes.STRING(500), allowNull: true },
    ratedBy: { type: DataTypes.STRING(150), allowNull: false, field: 'rated_by' },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'VendorRating', tableName: 'vendor_ratings', updatedAt: false },
)
