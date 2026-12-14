import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  // Quality moves from free text to a fixed scale — closed list, not a
  // "grows from usage" field like material name.
  await qi.changeColumn('vendor_materials', 'quality', {
    type: DataTypes.ENUM('Very Poor', 'Poor', 'OK', 'Good', 'Very Good'),
    allowNull: true,
  })
  await qi.addColumn('vendor_materials', 'supply_type', {
    type: DataTypes.ENUM('Home Delivery', 'Pickup', 'Both'),
    allowNull: true,
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('vendor_materials', 'supply_type')
  await qi.changeColumn('vendor_materials', 'quality', {
    type: DataTypes.STRING(150),
    allowNull: true,
  })
}
