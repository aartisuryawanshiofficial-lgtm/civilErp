import { DataTypes, Model, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export type WorkBasisValue = 'Supervision' | 'Site Visit Only' | '3D/2D Design Only' | 'Commercial'

// Join table — workBasis is also an array in frontend/src/lib/customers.ts.
export class CustomerWorkBasis extends Model<InferAttributes<CustomerWorkBasis>, InferCreationAttributes<CustomerWorkBasis>> {
  declare customerId: string
  declare basis: WorkBasisValue
}

CustomerWorkBasis.init(
  {
    customerId: { type: DataTypes.UUID, primaryKey: true, field: 'customer_id' },
    basis: {
      type: DataTypes.ENUM('Supervision', 'Site Visit Only', '3D/2D Design Only', 'Commercial'),
      primaryKey: true,
    },
  },
  { sequelize, modelName: 'CustomerWorkBasis', tableName: 'customer_work_basis', timestamps: false },
)
