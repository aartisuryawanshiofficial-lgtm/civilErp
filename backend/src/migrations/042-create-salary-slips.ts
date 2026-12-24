import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// One salary slip per employee per month. Amounts and employee details are
// a snapshot taken when the slip is generated, so a later salary change or
// promotion never rewrites an old slip.
export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('salary_slips', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onDelete: 'CASCADE',
    },
    month: { type: DataTypes.STRING(7), allowNull: false }, // YYYY-MM
    slip_no: { type: DataTypes.STRING(50), allowNull: false },
    employee_name: { type: DataTypes.STRING(150), allowNull: false },
    employee_code: { type: DataTypes.STRING(50), allowNull: true },
    designation: { type: DataTypes.STRING(100), allowNull: true },
    department: { type: DataTypes.STRING(100), allowNull: true },
    basic: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    allowances: { type: DataTypes.TEXT, allowNull: true },
    deductions: { type: DataTypes.TEXT, allowNull: true },
    gross: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    total_deductions: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    net: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    working_days: { type: DataTypes.INTEGER, allowNull: true },
    paid_days: { type: DataTypes.DECIMAL(5, 1), allowNull: true },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Issued' },
    payment_date: { type: DataTypes.DATEONLY, allowNull: true },
    payment_mode: { type: DataTypes.STRING(30), allowNull: true },
    remarks: { type: DataTypes.STRING(255), allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('salary_slips', ['user_id', 'month'], { unique: true, name: 'salary_slips_user_month' })
  await qi.addIndex('salary_slips', ['firm_id', 'slip_no'], { unique: true, name: 'salary_slips_firm_slip_no' })
  await qi.addIndex('salary_slips', ['firm_id', 'month'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('salary_slips')
}
