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
  declare viewLeads: CreationOptional<boolean>
  declare viewScheduling: CreationOptional<boolean>
  declare viewVastuShastra: CreationOptional<boolean>
  declare manageOfficeExpenses: CreationOptional<boolean>
  declare sendNotes: CreationOptional<boolean>
  declare viewNotes: CreationOptional<boolean>
  declare addDropdownOptions: CreationOptional<boolean>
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
    viewLeads: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'view_leads' },
    viewScheduling: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'view_scheduling' },
    viewVastuShastra: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'view_vastu_shastra' },
    manageOfficeExpenses: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'manage_office_expenses' },
    sendNotes: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'send_notes' },
    viewNotes: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true, field: 'view_notes' },
    addDropdownOptions: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'add_dropdown_options' },
  },
  { sequelize, modelName: 'StaffPermission', tableName: 'staff_permissions', timestamps: false },
)
