import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.changeColumn('documents', 'category', {
    type: DataTypes.ENUM(
      '3D Layout',
      '2D Layout',
      'Permission / Approval Paperwork',
      'Progress Report',
      'Payment Receipt',
      'Agreement / Bond',
      'Other',
    ),
    allowNull: false,
  })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.changeColumn('documents', 'category', {
    type: DataTypes.ENUM('3D Layout', '2D Layout', 'Permission / Approval Paperwork', 'Progress Report', 'Payment Receipt', 'Other'),
    allowNull: false,
  })
}
