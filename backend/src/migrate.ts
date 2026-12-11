import type { QueryInterface } from 'sequelize'
import { Umzug, SequelizeStorage, type MigrationFn } from 'umzug'
import { sequelize } from './config/database'

export type Migration = MigrationFn<QueryInterface>

const umzug = new Umzug({
  migrations: {
    glob: ['migrations/*.{ts,js}', { cwd: __dirname }],
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
})

export async function runMigrations(): Promise<void> {
  const pending = await umzug.pending()
  if (pending.length === 0) {
    console.log('[migrate] database schema already up to date')
    return
  }
  console.log(`[migrate] applying ${pending.length} migration(s)...`)
  await umzug.up()
  console.log('[migrate] done')
}

// Allow `npm run migrate` to run this standalone, in addition to being
// called automatically from server.ts on boot (see README for why: basic
// Hostinger shared plans often have no SSH access to run a CLI command).
if (require.main === module) {
  runMigrations()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[migrate] failed:', err)
      process.exit(1)
    })
}
