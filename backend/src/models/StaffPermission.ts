import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export class StaffPermission extends Model<InferAttributes<StaffPermission>, InferCreationAttributes<StaffPermission>> {
  declare userId: string
  declare viewCustomers: CreationOptional<boolean>
  declare editCustomers: CreationOptional<boolean>
  declare viewPayments: CreationOptional<boolean>
  declare editPayments: CreationOptional<boolean>
  declare uploadDocuments: CreationOptional<boolean>
  declare manageGallery: CreationOptional<boolean>
}

// Defaults mirror frontend/src/lib/staffPermissions.ts's defaultStaffPermissions
StaffPermission.init(
  {
    userId: { type: DataTypes.UUID, primaryKey: true, field: 'user_id' },
    viewCustomers: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'view_customers' },
    editCustomers: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'edit_customers' },
    viewPayments: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'view_payments' },
    editPayments: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'edit_payments' },
    uploadDocuments: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'upload_documents' },
    manageGallery: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'manage_gallery' },
  },
  { sequelize, modelName: 'StaffPermission', tableName: 'staff_permissions', timestamps: false },
)
