import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// A 1-5 star rating admin/staff gives an artist after their work on a
// customer's project — builds a track record per artist over time.
export class ArtistRating extends Model<InferAttributes<ArtistRating>, InferCreationAttributes<ArtistRating>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare artistId: string
  declare customerId: string | null
  declare rating: number
  declare review: string | null
  declare ratedBy: string
  declare createdAt: CreationOptional<Date>
}

ArtistRating.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    artistId: { type: DataTypes.UUID, allowNull: false, field: 'artist_id' },
    customerId: { type: DataTypes.UUID, allowNull: true, field: 'customer_id' },
    rating: { type: DataTypes.INTEGER, allowNull: false },
    review: { type: DataTypes.STRING(500), allowNull: true },
    ratedBy: { type: DataTypes.STRING(150), allowNull: false, field: 'rated_by' },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'ArtistRating', tableName: 'artist_ratings', updatedAt: false },
)
