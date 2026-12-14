import { DataTypes, QueryTypes } from 'sequelize'
import type { Migration } from '../migrate'

export const up: Migration = async ({ context: qi }) => {
  await qi.addColumn('firms', 'package_id', {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'packages', key: 'id' },
    onDelete: 'SET NULL',
  })

  // Backfill every existing firm onto the default "All Features" package so
  // nothing currently working loses access the moment this ships.
  const [defaultPackage] = await qi.sequelize.query<{ id: string }>('SELECT id FROM packages WHERE is_default = 1 LIMIT 1', {
    type: QueryTypes.SELECT,
  })
  if (defaultPackage) {
    await qi.bulkUpdate('firms', { package_id: defaultPackage.id }, { package_id: null })
  }
}

export const down: Migration = async ({ context: qi }) => {
  await qi.removeColumn('firms', 'package_id')
}
