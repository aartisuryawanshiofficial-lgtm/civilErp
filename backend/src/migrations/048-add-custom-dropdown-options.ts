import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// Custom dropdown options: a firm's admin (or a staff member with the "Add
// Dropdown Options" permission) can add a value to a dropdown whenever the
// one they need isn't listed (see utils/dropdownOptions.ts for the lists).
//
// To store those values, the dropdown columns that were fixed ENUMs become
// plain strings. MySQL keeps every existing value as-is when an ENUM column
// becomes VARCHAR, so no data changes. The short gallery tag columns are
// widened to 50 characters, the length allowed for a custom option.
const STRING_COLUMNS: [table: string, column: string, allowNull: boolean, defaultValue?: string][] = [
  ['payments', 'mode', false],
  ['office_expenses', 'payment_mode', false, 'Cash'],
  ['documents', 'category', false],
  ['visits', 'type', false],
  ['vendor_materials', 'quality', true],
  ['vendor_materials', 'supply_type', true],
  ['gallery_items', 'bhk', true],
  ['gallery_items', 'plot_type', true],
  ['gallery_items', 'structure_type', true],
  ['gallery_items', 'floors', true],
  ['gallery_items', 'sqft_range', true],
  ['gallery_items', 'view_type', true],
]

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('dropdown_options', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    list_key: { type: DataTypes.STRING(50), allowNull: false },
    value: { type: DataTypes.STRING(50), allowNull: false },
    created_by: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
    },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('dropdown_options', ['firm_id', 'list_key', 'value'], { unique: true, name: 'dropdown_options_firm_list_value' })

  await qi.addColumn('staff_permissions', 'add_dropdown_options', {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })

  for (const [table, column, allowNull, defaultValue] of STRING_COLUMNS) {
    await qi.changeColumn(table, column, {
      type: DataTypes.STRING(50),
      allowNull,
      ...(defaultValue !== undefined ? { defaultValue } : {}),
    })
  }
}

// Only removes the new table and permission. The string columns are left as
// strings: turning them back into ENUMs would fail (or lose data) for any
// row that uses a custom value.
export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('staff_permissions', 'add_dropdown_options')
  await qi.dropTable('dropdown_options')
}
