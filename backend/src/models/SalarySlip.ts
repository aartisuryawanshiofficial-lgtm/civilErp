import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'
import { moneyColumn, salaryLinesColumn, type SalaryLine } from './salaryTypes'

export const SALARY_SLIP_STATUSES = ['Draft', 'Issued', 'Paid'] as const
export type SalarySlipStatus = (typeof SALARY_SLIP_STATUSES)[number]

// One month's salary slip for one employee — see migration 042. Drafts are
// visible to the admin only; Issued and Paid slips show in the employee's
// own salary portal.
export class SalarySlip extends Model<InferAttributes<SalarySlip>, InferCreationAttributes<SalarySlip>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare userId: string
  declare month: string
  declare slipNo: string
  declare employeeName: string
  declare employeeCode: string | null
  declare designation: string | null
  declare department: string | null
  declare basic: number
  declare allowances: SalaryLine[]
  declare deductions: SalaryLine[]
  declare gross: number
  declare totalDeductions: number
  declare net: number
  declare workingDays: number | null
  declare paidDays: number | null
  declare status: CreationOptional<SalarySlipStatus>
  declare paymentDate: string | null
  declare paymentMode: string | null
  declare remarks: string | null
  declare createdAt: CreationOptional<Date>
}

SalarySlip.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
    month: { type: DataTypes.STRING(7), allowNull: false },
    slipNo: { type: DataTypes.STRING(50), allowNull: false, field: 'slip_no' },
    employeeName: { type: DataTypes.STRING(150), allowNull: false, field: 'employee_name' },
    employeeCode: { type: DataTypes.STRING(50), allowNull: true, field: 'employee_code' },
    designation: { type: DataTypes.STRING(100), allowNull: true },
    department: { type: DataTypes.STRING(100), allowNull: true },
    basic: moneyColumn<SalarySlip>('basic'),
    allowances: salaryLinesColumn<SalarySlip>('allowances'),
    deductions: salaryLinesColumn<SalarySlip>('deductions'),
    gross: moneyColumn<SalarySlip>('gross'),
    totalDeductions: moneyColumn<SalarySlip>('totalDeductions', 'total_deductions'),
    net: moneyColumn<SalarySlip>('net'),
    workingDays: { type: DataTypes.INTEGER, allowNull: true, field: 'working_days' },
    paidDays: {
      type: DataTypes.DECIMAL(5, 1),
      allowNull: true,
      field: 'paid_days',
      get(this: SalarySlip): number | null {
        const raw = this.getDataValue('paidDays')
        return raw === null || raw === undefined ? null : Number(raw)
      },
    },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Issued' },
    paymentDate: { type: DataTypes.DATEONLY, allowNull: true, field: 'payment_date' },
    paymentMode: { type: DataTypes.STRING(30), allowNull: true, field: 'payment_mode' },
    remarks: { type: DataTypes.STRING(255), allowNull: true },
    createdAt: { type: DataTypes.DATE },
  },
  {
    sequelize,
    modelName: 'SalarySlip',
    tableName: 'salary_slips',
    indexes: [
      { unique: true, fields: ['user_id', 'month'], name: 'salary_slips_user_month' },
      { unique: true, fields: ['firm_id', 'slip_no'], name: 'salary_slips_firm_slip_no' },
    ],
  },
)
