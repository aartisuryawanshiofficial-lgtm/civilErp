import { DataTypes, Model, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// Join table — an artist can cover more than one area (so a civil engineer
// can be suggested one whose coverage matches a customer's own area), same
// shape as CustomerType but free text, not an enum, to match customer.area.
export class ArtistArea extends Model<InferAttributes<ArtistArea>, InferCreationAttributes<ArtistArea>> {
  declare artistId: string
  declare area: string
}

ArtistArea.init(
  {
    artistId: { type: DataTypes.UUID, primaryKey: true, field: 'artist_id' },
    area: { type: DataTypes.STRING(150), primaryKey: true },
  },
  { sequelize, modelName: 'ArtistArea', tableName: 'artist_areas', timestamps: false },
)
