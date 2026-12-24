import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// Built-in modes; custom ones come from the shared 'paymentMode' dropdown list.
export const OFFICE_EXPENSE_PAYMENT_MODES = ['Cash', 'UPI'] as const
export type OfficeExpensePaymentMode = string

// Daily office running costs (stationery, tea, printing, equipment,
// electricity, fuel, etc.) — firm-wide and never tied to a customer, unlike
// Expense (site/material/labour cost against a specific project).
export class OfficeExpense extends Model<InferAttributes<OfficeExpense>, InferCreationAttributes<OfficeExpense>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare category: string
  declare description: string | null
  declare amount: number
  declare paymentMode: OfficeExpensePaymentMode
  declare date: string
  declare recordedBy: string | null
  declare createdAt: CreationOptional<Date>
}

OfficeExpense.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    category: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.STRING(255), allowNull: true },
    amount: {
      type: DataTypes.DECIMAL(14, 2),
      allowNull: false,
      // see Customer.contractValue's getter for why this coercion is needed
      get(this: OfficeExpense): number {
        const raw = this.getDataValue('amount')
        return raw === null ? 0 : Number(raw)
      },
    },
    paymentMode: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'Cash',
      field: 'payment_mode',
    },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    recordedBy: { type: DataTypes.UUID, allowNull: true, field: 'recorded_by' },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'OfficeExpense', tableName: 'office_expenses' },
)
