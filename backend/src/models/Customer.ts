import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export type CustomerStatus = 'Lead' | 'Ongoing' | 'Completed' | 'On Hold'
export type MaterialSupply = 'With Material' | 'Without Material'

export class Customer extends Model<InferAttributes<Customer>, InferCreationAttributes<Customer>> {
  declare id: CreationOptional<string>
  declare firmId: string
  declare name: string
  declare phone: string
  declare email: string | null
  declare area: string
  declare plotAddress: string | null
  declare plotSize: string | null
  declare status: CustomerStatus
  // Whether the firm supplies material (and so bears material/labour cost,
  // tracked via Expense) or the customer does (nothing for Expenses to
  // record). Null means not set yet — existing customers before this field
  // existed, or a new one whose basis hasn't been decided.
  declare materialSupply: MaterialSupply | null
  declare contractValue: number
  declare startDate: string
  declare expectedCompletionDate: string | null
  declare assignedStaffId: string | null
  declare notes: string | null
  // A Google Maps link to the site, bookmarked once (typically by whoever
  // does the first site visit) and reused on every later visit.
  declare locationUrl: string | null
  declare createdAt: CreationOptional<Date>
}

Customer.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    name: { type: DataTypes.STRING(150), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: true },
    area: { type: DataTypes.STRING(150), allowNull: false },
    plotAddress: { type: DataTypes.STRING(255), allowNull: true, field: 'plot_address' },
    plotSize: { type: DataTypes.STRING(50), allowNull: true, field: 'plot_size' },
    status: { type: DataTypes.ENUM('Lead', 'Ongoing', 'Completed', 'On Hold'), allowNull: false, defaultValue: 'Lead' },
    materialSupply: {
      type: DataTypes.ENUM('With Material', 'Without Material'),
      allowNull: true,
      field: 'material_supply',
    },
    contractValue: {
      type: DataTypes.DECIMAL(14, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'contract_value',
      // mysql2 returns DECIMAL columns as strings on fetch (but Sequelize
      // echoes back whatever JS type was passed in on create) — coerce to a
      // real number on every read so the API's contract is always numeric.
      get(this: Customer): number {
        const raw = this.getDataValue('contractValue')
        return raw === null ? 0 : Number(raw)
      },
    },
    startDate: { type: DataTypes.DATEONLY, allowNull: false, field: 'start_date' },
    expectedCompletionDate: { type: DataTypes.DATEONLY, allowNull: true, field: 'expected_completion_date' },
    assignedStaffId: { type: DataTypes.UUID, allowNull: true, field: 'assigned_staff_id' },
    notes: { type: DataTypes.TEXT, allowNull: true },
    locationUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'location_url' },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'Customer', tableName: 'customers' },
)
