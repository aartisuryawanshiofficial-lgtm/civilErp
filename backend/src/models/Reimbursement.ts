import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export const REIMBURSEMENT_STATUSES = ['Pending', 'Approved', 'Rejected', 'Paid'] as const
export type ReimbursementStatus = (typeof REIMBURSEMENT_STATUSES)[number]

// Built-in categories; firms add their own through the shared
// 'reimbursementCategory' dropdown list.
export const REIMBURSEMENT_CATEGORIES = [
  'Travel',
  'Fuel',
  'Food & Meals',
  'Accommodation',
  'Site Material',
  'Tools & Equipment',
  'Stationery',
  'Mobile / Internet',
  'Courier / Postage',
  'Other',
]

// Money a staff member spent for the firm and is claiming back, with the
// receipt as proof. Pending → Approved → Paid, or Rejected (with a reason).
export class Reimbursement extends Model<InferAttributes<Reimbursement>, InferCreationAttributes<Reimbursement>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare userId: string
  declare submittedBy: string | null
  declare title: string
  declare category: string
  declare amount: number
  declare expenseDate: string
  declare description: string | null
  declare receiptUrl: string
  declare receiptName: string | null
  declare receiptType: string | null
  declare status: CreationOptional<ReimbursementStatus>
  declare rejectionReason: CreationOptional<string | null>
  declare reviewedBy: CreationOptional<string | null>
  declare reviewedAt: CreationOptional<Date | null>
  declare paidDate: CreationOptional<string | null>
  declare paymentMode: CreationOptional<string | null>
  declare paymentReference: CreationOptional<string | null>
  declare paidBy: CreationOptional<string | null>
  declare createdAt: CreationOptional<Date>
  declare updatedAt: CreationOptional<Date>
}

Reimbursement.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
    submittedBy: { type: DataTypes.UUID, allowNull: true, field: 'submitted_by' },
    title: { type: DataTypes.STRING(150), allowNull: false },
    category: { type: DataTypes.STRING(50), allowNull: false },
    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
      // MySQL returns DECIMAL as a string — same coercion as OfficeExpense.amount.
      get(this: Reimbursement): number {
        const raw = this.getDataValue('amount')
        return raw === null ? 0 : Number(raw)
      },
    },
    expenseDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'expense_date' },
    description: { type: DataTypes.TEXT, allowNull: true },
    receiptUrl: { type: DataTypes.TEXT, allowNull: false, field: 'receipt_url' },
    receiptName: { type: DataTypes.STRING(255), allowNull: true, field: 'receipt_name' },
    receiptType: { type: DataTypes.STRING(100), allowNull: true, field: 'receipt_type' },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Pending' },
    rejectionReason: { type: DataTypes.TEXT, allowNull: true, field: 'rejection_reason' },
    reviewedBy: { type: DataTypes.UUID, allowNull: true, field: 'reviewed_by' },
    reviewedAt: { type: DataTypes.DATE, allowNull: true, field: 'reviewed_at' },
    paidDate: { type: DataTypes.DATEONLY, allowNull: true, field: 'paid_date' },
    paymentMode: { type: DataTypes.STRING(50), allowNull: true, field: 'payment_mode' },
    paymentReference: { type: DataTypes.STRING(100), allowNull: true, field: 'payment_reference' },
    paidBy: { type: DataTypes.UUID, allowNull: true, field: 'paid_by' },
    createdAt: { type: DataTypes.DATE },
    updatedAt: { type: DataTypes.DATE },
  },
  // The project default (config/database.ts) is updatedAt: false; this table
  // keeps it so edits show a last-updated time.
  { sequelize, modelName: 'Reimbursement', tableName: 'reimbursements', updatedAt: true },
)

export const REIMBURSEMENT_ACTIONS = ['created', 'updated', 'approved', 'rejected', 'paid', 'reopened', 'comment'] as const
export type ReimbursementAction = (typeof REIMBURSEMENT_ACTIONS)[number]

// One line of a request's history: a status change or an admin comment.
export class ReimbursementEvent extends Model<InferAttributes<ReimbursementEvent>, InferCreationAttributes<ReimbursementEvent>> {
  declare id: CreationOptional<string>
  declare reimbursementId: string
  declare userId: string | null
  declare userName: string | null
  declare action: ReimbursementAction
  declare note: string | null
  declare createdAt: CreationOptional<Date>
}

ReimbursementEvent.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    reimbursementId: { type: DataTypes.UUID, allowNull: false, field: 'reimbursement_id' },
    userId: { type: DataTypes.UUID, allowNull: true, field: 'user_id' },
    userName: { type: DataTypes.STRING(150), allowNull: true, field: 'user_name' },
    action: { type: DataTypes.STRING(20), allowNull: false },
    note: { type: DataTypes.TEXT, allowNull: true },
    createdAt: { type: DataTypes.DATE(3) },
  },
  { sequelize, modelName: 'ReimbursementEvent', tableName: 'reimbursement_events', updatedAt: false },
)
