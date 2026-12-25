import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// Several history events can happen within the same second (e.g. reject +
// comment). Millisecond precision keeps the history in the right order.
export const up: Migration = async ({ context: qi }) => {
  await qi.changeColumn('reimbursement_events', 'created_at', { type: DataTypes.DATE(3), allowNull: false })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.changeColumn('reimbursement_events', 'created_at', { type: DataTypes.DATE, allowNull: false })
}
