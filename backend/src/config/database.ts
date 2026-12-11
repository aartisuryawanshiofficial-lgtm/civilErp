import { Sequelize } from 'sequelize'
import { env } from './env'

export const sequelize = new Sequelize(env.dbName, env.dbUser, env.dbPassword, {
  host: env.dbHost,
  port: env.dbPort,
  dialect: 'mysql',
  logging: env.isProduction ? false : console.log,
  define: {
    underscored: true, // maps the JS attribute `createdAt` to column `created_at` automatically
    timestamps: true,
    updatedAt: false,
  },
  pool: {
    max: 10,
    min: 0,
    idle: 10000,
  },
})
