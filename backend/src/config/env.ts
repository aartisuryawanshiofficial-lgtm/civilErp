import dotenv from 'dotenv'

dotenv.config()

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT ?? 3001),

  dbHost: required('DB_HOST', 'localhost'),
  dbPort: Number(process.env.DB_PORT ?? 3306),
  dbName: required('DB_NAME', 'civil_erp'),
  dbUser: required('DB_USER', 'root'),
  dbPassword: process.env.DB_PASSWORD ?? '',

  jwtSecret: required('JWT_SECRET', 'dev-only-secret-change-me'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '12h',

  uploadDir: process.env.UPLOAD_DIR ?? 'uploads',
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB ?? 15),

  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),

  seedDemo: process.env.SEED_DEMO === 'true',

  // Always ensured to exist (see seed.ts's ensureDefaultSuperAdmin, run from
  // every migrate) so a brand-new database always has a way to log in,
  // independent of the much heavier SEED_DEMO fixtures. Change the password
  // after first login on a real deployment.
  superAdminName: process.env.SUPER_ADMIN_NAME ?? 'Platform Owner',
  superAdminEmail: process.env.SUPER_ADMIN_EMAIL ?? 'superadmin@civilerp.com',
  superAdminPassword: process.env.SUPER_ADMIN_PASSWORD ?? 'SuperAdmin@123',
}
