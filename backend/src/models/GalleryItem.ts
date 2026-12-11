import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// Tag columns are flattened (not JSON) to match exactly what
// frontend/src/pages/Gallery.tsx and Portfolio.tsx already filter on, and so
// MySQL can index them directly.
export class GalleryItem extends Model<InferAttributes<GalleryItem>, InferCreationAttributes<GalleryItem>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare title: string
  declare imageUrl: string
  declare customerId: string | null
  declare prompt: string | null
  declare isPublic: CreationOptional<boolean>
  declare bhk: string | null
  declare plotType: string | null
  declare plotSize: string | null
  declare structureType: string | null
  declare usageType: string | null
  declare workType: string
  declare floors: string | null
  declare sqftRange: string | null
  declare viewType: string | null
  declare createdAt: CreationOptional<Date>
}

GalleryItem.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    title: { type: DataTypes.STRING(200), allowNull: false },
    imageUrl: { type: DataTypes.TEXT, allowNull: false, field: 'image_url' },
    customerId: { type: DataTypes.UUID, allowNull: true, field: 'customer_id' },
    prompt: { type: DataTypes.TEXT, allowNull: true },
    isPublic: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'is_public' },
    bhk: { type: DataTypes.STRING(20), allowNull: true },
    plotType: { type: DataTypes.STRING(30), allowNull: true, field: 'plot_type' },
    plotSize: { type: DataTypes.STRING(50), allowNull: true, field: 'plot_size' },
    structureType: { type: DataTypes.STRING(30), allowNull: true, field: 'structure_type' },
    usageType: { type: DataTypes.STRING(50), allowNull: true, field: 'usage_type' },
    workType: { type: DataTypes.STRING(10), allowNull: false, field: 'work_type' },
    floors: { type: DataTypes.STRING(20), allowNull: true },
    sqftRange: { type: DataTypes.STRING(30), allowNull: true, field: 'sqft_range' },
    viewType: { type: DataTypes.STRING(20), allowNull: true, field: 'view_type' },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'GalleryItem', tableName: 'gallery_items' },
)
