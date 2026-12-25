import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// Reimbursement module: staff claim back money they spent for the firm
// (with a receipt), the admin approves / rejects / marks it paid.
// reimbursement_events is the per-request history (status changes and admin
// comments) shown on each request.
export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('reimbursements', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    firm_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'firms', key: 'id' }, onDelete: 'CASCADE' },
    // The staff member being reimbursed.
    user_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'users', key: 'id' }, onDelete: 'CASCADE' },
    // Who filled the request in — the staff member, or the admin on their behalf.
    submitted_by: { type: DataTypes.UUID, allowNull: true, references: { model: 'users', key: 'id' }, onDelete: 'SET NULL' },
    title: { type: DataTypes.STRING(150), allowNull: false },
    category: { type: DataTypes.STRING(50), allowNull: false },
    amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    expense_date: { type: DataTypes.DATEONLY, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    receipt_url: { type: DataTypes.TEXT, allowNull: false },
    receipt_name: { type: DataTypes.STRING(255), allowNull: true },
    receipt_type: { type: DataTypes.STRING(100), allowNull: true },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'Pending' },
    rejection_reason: { type: DataTypes.TEXT, allowNull: true },
    reviewed_by: { type: DataTypes.UUID, allowNull: true, references: { model: 'users', key: 'id' }, onDelete: 'SET NULL' },
    reviewed_at: { type: DataTypes.DATE, allowNull: true },
    paid_date: { type: DataTypes.DATEONLY, allowNull: true },
    payment_mode: { type: DataTypes.STRING(50), allowNull: true },
    payment_reference: { type: DataTypes.STRING(100), allowNull: true },
    paid_by: { type: DataTypes.UUID, allowNull: true, references: { model: 'users', key: 'id' }, onDelete: 'SET NULL' },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  })
  await qi.addIndex('reimbursements', ['firm_id', 'status'])
  await qi.addIndex('reimbursements', ['firm_id', 'user_id'])
  await qi.addIndex('reimbursements', ['firm_id', 'expense_date'])

  await qi.createTable('reimbursement_events', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    reimbursement_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'reimbursements', key: 'id' }, onDelete: 'CASCADE' },
    user_id: { type: DataTypes.UUID, allowNull: true, references: { model: 'users', key: 'id' }, onDelete: 'SET NULL' },
    // Kept so the history still reads correctly if that user is deleted.
    user_name: { type: DataTypes.STRING(150), allowNull: true },
    action: { type: DataTypes.STRING(20), allowNull: false },
    note: { type: DataTypes.TEXT, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false },
  })
  await qi.addIndex('reimbursement_events', ['reimbursement_id'])
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('reimbursement_events')
  await qi.dropTable('reimbursements')
}
