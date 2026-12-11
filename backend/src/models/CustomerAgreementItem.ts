import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

// A dynamic scope-of-work / agreement line item (e.g. "Column work" = "RCC
// M20"), recorded against a customer whose project is "With Material" so the
// firm's own agreed scope and values are on record — printable, and the
// line items are completely free text so a brand new one is never blocked
// on a code change (see Expense.category for the same reasoning).
export class CustomerAgreementItem extends Model<
  InferAttributes<CustomerAgreementItem>,
  InferCreationAttributes<CustomerAgreementItem>
> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare customerId: string
  declare section: string
  declare name: string
  declare value: string | null
  declare createdAt: CreationOptional<Date>
}

CustomerAgreementItem.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    customerId: { type: DataTypes.UUID, allowNull: false, field: 'customer_id' },
    section: { type: DataTypes.STRING(50), allowNull: false },
    name: { type: DataTypes.STRING(150), allowNull: false },
    value: { type: DataTypes.STRING(255), allowNull: true },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'CustomerAgreementItem', tableName: 'customer_agreement_items', updatedAt: false },
)
