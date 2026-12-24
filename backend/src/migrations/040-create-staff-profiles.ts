import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// Employee personal / contact / HR details for a staff login (one row per
// staff user). Kept in its own table so the existing users table and the
// Staff page are untouched — see routes/staffDetails.routes.ts.
export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('staff_profiles', {
    user_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    employee_code: { type: DataTypes.STRING(50), allowNull: true },
    designation: { type: DataTypes.STRING(100), allowNull: true },
    department: { type: DataTypes.STRING(100), allowNull: true },
    employment_type: { type: DataTypes.STRING(30), allowNull: true },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Active' },
    date_of_joining: { type: DataTypes.DATEONLY, allowNull: true },
    date_of_birth: { type: DataTypes.DATEONLY, allowNull: true },
    gender: { type: DataTypes.STRING(20), allowNull: true },
    blood_group: { type: DataTypes.STRING(10), allowNull: true },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    alternate_phone: { type: DataTypes.STRING(20), allowNull: true },
    email: { type: DataTypes.STRING(150), allowNull: true },
    address: { type: DataTypes.STRING(255), allowNull: true },
    city: { type: DataTypes.STRING(100), allowNull: true },
    state: { type: DataTypes.STRING(100), allowNull: true },
    pincode: { type: DataTypes.STRING(15), allowNull: true },
    emergency_contact_name: { type: DataTypes.STRING(150), allowNull: true },
    emergency_contact_phone: { type: DataTypes.STRING(20), allowNull: true },
    emergency_contact_relation: { type: DataTypes.STRING(50), allowNull: true },
    pan_number: { type: DataTypes.STRING(20), allowNull: true },
    aadhaar_number: { type: DataTypes.STRING(20), allowNull: true },
    bank_name: { type: DataTypes.STRING(100), allowNull: true },
    bank_account_number: { type: DataTypes.STRING(40), allowNull: true },
    bank_ifsc: { type: DataTypes.STRING(20), allowNull: true },
    notes: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('staff_profiles', ['firm_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('staff_profiles')
}
