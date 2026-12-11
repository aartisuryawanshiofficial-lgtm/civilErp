import { DataTypes, Model, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export type CustomerTypeValue = 'Construction' | 'Interior' | 'Renovation' | 'Commercial'

// Join table — a customer can carry more than one type (customerTypes is an
// array in frontend/src/lib/customers.ts), so this isn't a simple column.
export class CustomerType extends Model<InferAttributes<CustomerType>, InferCreationAttributes<CustomerType>> {
  declare customerId: string
  declare type: CustomerTypeValue
}

CustomerType.init(
  {
    customerId: { type: DataTypes.UUID, primaryKey: true, field: 'customer_id' },
    type: {
      type: DataTypes.ENUM('Construction', 'Interior', 'Renovation', 'Commercial'),
      primaryKey: true,
    },
  },
  { sequelize, modelName: 'CustomerType', tableName: 'customer_types', timestamps: false },
)
