import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export class Firm extends Model<InferAttributes<Firm>, InferCreationAttributes<Firm>> {
  declare id: CreationOptional<string>
  declare name: string
  declare logoUrl: string | null
  declare primaryColor: string
  declare domain: string | null
  declare siteApiKey: string | null
  declare address: string | null
  declare phone: string | null
  declare email: string | null
  declare gstin: string | null
  declare packageId: string | null
  declare systemGuideEnabled: CreationOptional<boolean>
  declare createdAt: CreationOptional<Date>
}

Firm.init(
  {
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    logoUrl: { type: DataTypes.TEXT, allowNull: true, field: 'logo_url' },
    primaryColor: { type: DataTypes.STRING(9), allowNull: false, defaultValue: '#4338ca', field: 'primary_color' },
    // The public website domain this firm's Portfolio page is served on
    // (e.g. "shivbuildcon.com") — stored normalized (no protocol/www/port),
    // matched against the incoming request's Host header by
    // GET /public/site. Null means "no custom domain configured yet".
    domain: { type: DataTypes.STRING(255), allowNull: true },
    // The secret the public Portfolio site authenticates with (X-Site-Key
    // header) to pull this firm's data from /public/site/* — generated only
    // by super_admin (see POST /firms/:id/site-key), never derived or
    // guessable from the firm id.
    siteApiKey: { type: DataTypes.STRING(64), allowNull: true, field: 'site_api_key' },
    address: { type: DataTypes.STRING(255), allowNull: true },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    email: { type: DataTypes.STRING(150), allowNull: true },
    gstin: { type: DataTypes.STRING(20), allowNull: true },
    // Which Package (feature bundle) gates this firm's admin/staff access —
    // null is treated as "unrestricted" by requireFeature.ts, a safety net
    // that only matters if a package is ever deleted out from under a firm.
    packageId: { type: DataTypes.UUID, allowNull: true, field: 'package_id' },
    // Whether this firm's admin may open the System Guide module — set only
    // by super_admin (see PATCH /firms/:id/system-guide).
    systemGuideEnabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false, field: 'system_guide_enabled' },
    createdAt: { type: DataTypes.DATE },
  },
  { sequelize, modelName: 'Firm', tableName: 'firms' },
)
