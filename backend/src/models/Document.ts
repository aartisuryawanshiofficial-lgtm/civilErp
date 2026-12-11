import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export type DocumentCategory =
  | '3D Layout'
  | '2D Layout'
  | 'Permission / Approval Paperwork'
  | 'Progress Report'
  | 'Payment Receipt'
  | 'Agreement / Bond'
  | 'Other'

export class CustomerDocument extends Model<InferAttributes<CustomerDocument>, InferCreationAttributes<CustomerDocument>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare customerId: string
  declare category: DocumentCategory
  declare title: string
  declare fileUrl: string | null
  declare fileType: string | null
  declare version: CreationOptional<number>
  declare expiryDate: string | null
  declare uploadedBy: string
  declare createdAt: CreationOptional<Date>
}

CustomerDocument.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    customerId: { type: DataTypes.UUID, allowNull: false, field: 'customer_id' },
    category: {
      type: DataTypes.ENUM(
        '3D Layout',
        '2D Layout',
        'Permission / Approval Paperwork',
        'Progress Report',
        'Payment Receipt',
        'Agreement / Bond',
        'Other',
      ),
      allowNull: false,
    },
    title: { type: DataTypes.STRING(200), allowNull: false },
    fileUrl: { type: DataTypes.TEXT, allowNull: true, field: 'file_url' },
    fileType: { type: DataTypes.STRING(50), allowNull: true, field: 'file_type' },
    version: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    expiryDate: { type: DataTypes.DATEONLY, allowNull: true, field: 'expiry_date' },
    uploadedBy: { type: DataTypes.STRING(150), allowNull: false, field: 'uploaded_by' },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'CustomerDocument', tableName: 'documents' },
)
