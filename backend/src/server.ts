import { app } from './app'
import { env } from './config/env'
import { sequelize } from './config/database'
import { runMigrations } from './migrate'
import { seedDemoDataIfNeeded } from './seed'

async function bootstrap() {
  await sequelize.authenticate()
  console.log('[boot] database connection established')

  // Idempotent — safe to run on every boot. Required because basic Hostinger
  // shared plans often have no SSH access to run a one-off CLI migration.
  await runMigrations()

  if (env.seedDemo) {
    await seedDemoDataIfNeeded()
  }

  // Passenger (Hostinger's Node.js App runner) assigns PORT itself; locally
  // this falls back to the .env value.
  app.listen(env.port, () => {
    console.log(`[boot] listening on port ${env.port} (${env.nodeEnv})`)
  })
}

bootstrap().catch((err) => {
  console.error('[boot] failed to start:', err)
  process.exit(1)
})
