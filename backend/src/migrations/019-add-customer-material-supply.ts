import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  // Nullable: existing customers have no value until someone sets it.
  // Determines whether a project's material/labour costs are the firm's to
  // track at all — a "Without Material" job has the customer buying their
  // own material, so there's nothing for Expenses to record there.
  await qi.addColumn('customers', 'material_supply', {
    type: DataTypes.ENUM('With Material', 'Without Material'),
    allowNull: true,
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('customers', 'material_supply')
}
