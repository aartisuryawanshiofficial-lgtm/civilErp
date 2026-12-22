import { DataTypes } from 'sequelize'
import type { Migration } from '../migrate'

// Each firm's own editable list of material names, shown in the vendor
// form's material dropdown (add custom / rename / remove). Filled on first
// use with the starter list plus names the firm already used — see
// vendors.routes.ts's GET /material-catalog.
export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('material_catalog', {
    id: { type: DataTypes.UUID, primaryKey: true },
    firm_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'firms', key: 'id' },
      onDelete: 'CASCADE',
    },
    name: { type: DataTypes.STRING(150), allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  })
  await qi.addIndex('material_catalog', ['firm_id', 'name'], { unique: true, name: 'material_catalog_firm_id_name' })
}

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('material_catalog')
}
