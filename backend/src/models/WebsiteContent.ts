import { DataTypes, Model, type InferAttributes, type InferCreationAttributes } from 'sequelize'
import { sequelize } from '../config/database'

export interface WebsiteStat {
  label: string
  value: string
}

export interface WhyChooseUsItem {
  title: string
  description: string
}

export interface SocialLinks {
  facebook?: string
  instagram?: string
  linkedin?: string
  youtube?: string
  whatsapp?: string
}

export class WebsiteContent extends Model<InferAttributes<WebsiteContent>, InferCreationAttributes<WebsiteContent>> {
  declare firmId: string
  declare tagline: string | null
  declare siteTitle: string | null
  declare headline: string
  declare heroImageUrl: string | null
  declare aboutText: string
  declare contactPhone: string | null
  declare contactEmail: string | null
  declare services: string[]
  declare stats: WebsiteStat[]
  declare whyChooseUs: WhyChooseUsItem[]
  declare testimonials: { id: string; name: string; quote: string }[]
  declare socialLinks: SocialLinks
}

// MariaDB (what XAMPP/most Hostinger shared plans actually run) stores
// Sequelize's JSON type as a plain LONGTEXT column under the hood — it never
// sets the MySQL-protocol JSON flag mysql2 looks for, so the driver hands
// back a raw string instead of auto-parsing it. Every JSON column needs an
// explicit get() to parse it back into the real array/object on every read.
function jsonGetter<T>(field: string, fallback: T) {
  return function (this: WebsiteContent): T {
    const raw = this.getDataValue(field as never)
    if (raw === null || raw === undefined) return fallback
    if (typeof raw !== 'string') return raw as T
    try {
      return JSON.parse(raw) as T
    } catch {
      return fallback
    }
  }
}

WebsiteContent.init(
  {
    firmId: { type: DataTypes.UUID, primaryKey: true, field: 'firm_id' },
    tagline: { type: DataTypes.STRING(150), allowNull: true },
    // The browser tab <title> for the public Portfolio page — distinct from
    // `tagline` (shown in the page body) since a good tab title is often
    // phrased differently (e.g. including the firm name for SEO/bookmarks).
    siteTitle: { type: DataTypes.STRING(70), allowNull: true, field: 'site_title' },
    headline: { type: DataTypes.STRING(255), allowNull: false, defaultValue: 'Building your vision, one plan at a time.' },
    heroImageUrl: { type: DataTypes.STRING(500), allowNull: true, field: 'hero_image_url' },
    aboutText: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: 'We provide end-to-end civil engineering, architecture and interior design services.',
      field: 'about_text',
    },
    contactPhone: { type: DataTypes.STRING(20), allowNull: true, field: 'contact_phone' },
    contactEmail: { type: DataTypes.STRING(150), allowNull: true, field: 'contact_email' },
    services: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: ['Residential Construction', '3D/2D Design', 'Interior Design', 'Site Supervision'],
      get: jsonGetter<string[]>('services', []),
    },
    stats: { type: DataTypes.JSON, allowNull: false, defaultValue: [], get: jsonGetter<WebsiteStat[]>('stats', []) },
    whyChooseUs: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      field: 'why_choose_us',
      get: jsonGetter<WhyChooseUsItem[]>('whyChooseUs', []),
    },
    testimonials: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      get: jsonGetter<{ id: string; name: string; quote: string }[]>('testimonials', []),
    },
    socialLinks: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: {},
      field: 'social_links',
      get: jsonGetter<SocialLinks>('socialLinks', {}),
    },
  },
  { sequelize, modelName: 'WebsiteContent', tableName: 'website_content', timestamps: false },
)
