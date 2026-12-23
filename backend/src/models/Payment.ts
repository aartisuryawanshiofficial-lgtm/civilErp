import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// Built-in payment modes; a firm can add its own (custom dropdown options,
// list 'paymentMode'), so the column is a plain string.
export const PAYMENT_MODES = ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Card'] as const
export type PaymentMode = string

export class Payment extends Model<InferAttributes<Payment>, InferCreationAttributes<Payment>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare customerId: string
  declare amount: number
  declare date: string
  declare mode: PaymentMode
  declare milestone: string | null
  declare reference: string | null
  declare remarks: string | null
  declare receiptNo: string
  declare createdAt: CreationOptional<Date>
}

Payment.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    customerId: { type: DataTypes.UUID, allowNull: false, field: 'customer_id' },
    amount: {
      type: DataTypes.DECIMAL(14, 2),
      allowNull: false,
      // see Customer.contractValue's getter for why this coercion is needed
      get(this: Payment): number {
        const raw = this.getDataValue('amount')
        return raw === null ? 0 : Number(raw)
      },
    },
    date: { type: DataTypes.DATEONLY, allowNull: false },
    mode: { type: DataTypes.STRING(50), allowNull: false },
    milestone: { type: DataTypes.STRING(100), allowNull: true },
    reference: { type: DataTypes.STRING(100), allowNull: true },
    remarks: { type: DataTypes.STRING(255), allowNull: true },
    receiptNo: { type: DataTypes.STRING(50), allowNull: false, field: 'receipt_no' },
    createdAt: { type: DataTypes.DATE },
  },
  {
    sequelize,
    modelName: 'Payment',
    tableName: 'payments',
    // Receipt numbers are unique per firm, not globally (migration 038).
    indexes: [{ unique: true, fields: ['firm_id', 'receipt_no'], name: 'payments_firm_id_receipt_no' }],
  },
)
