import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// A vendor/freelancer directory entry — 3D/2D artists, decorators,
// consultants etc. the firm works with. No login of their own; admin
// maintains these as plain contact records, rated per project (see
// ArtistRating) rather than being customers or staff.
export class Artist extends Model<InferAttributes<Artist>, InferCreationAttributes<Artist>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare name: string
  declare phone: string
  declare address: string | null
  declare experienceYears: number | null
  // Free text, not an enum — same reasoning as Expense.category: a brand
  // new specialization is never blocked on a code change.
  declare expertise: string | null
  declare createdAt: CreationOptional<Date>
}

Artist.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    name: { type: DataTypes.STRING(150), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    address: { type: DataTypes.STRING(255), allowNull: true },
    experienceYears: { type: DataTypes.INTEGER, allowNull: true, field: 'experience_years' },
    expertise: { type: DataTypes.STRING(150), allowNull: true },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'Artist', tableName: 'artists' },
)
