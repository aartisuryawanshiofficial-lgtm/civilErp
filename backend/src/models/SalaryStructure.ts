import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'
import { moneyColumn, salaryLinesColumn, type SalaryLine } from './salaryTypes'

// An employee's current monthly salary — see migration 041.
export class SalaryStructure extends Model<InferAttributes<SalaryStructure>, InferCreationAttributes<SalaryStructure>> {
  declare userId: string
  declare firmId: string
  declare basic: number
  declare allowances: SalaryLine[]
  declare deductions: SalaryLine[]
  declare createdAt: CreationOptional<Date>
}

SalaryStructure.init(
  {
    userId: { type: DataTypes.UUID, primaryKey: true, field: 'user_id' },
    firmId: { type: DataTypes.UUID, allowNull: false, field: 'firm_id' },
    basic: moneyColumn<SalaryStructure>('basic'),
    allowances: salaryLinesColumn<SalaryStructure>('allowances'),
    deductions: salaryLinesColumn<SalaryStructure>('deductions'),
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'SalaryStructure', tableName: 'salary_structures' },
)
