import { apiGet, apiPut } from './apiClient'

export interface Testimonial {
  id: string
  name: string
  quote: string
}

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

export interface WebsiteContent {
  tagline: string
  siteTitle: string
  headline: string
  heroImageUrl: string | null
  aboutText: string
  contactPhone: string
  contactEmail: string
  services: string[]
  stats: WebsiteStat[]
  whyChooseUs: WhyChooseUsItem[]
  testimonials: Testimonial[]
  socialLinks: SocialLinks
}

const defaultContent: WebsiteContent = {
  tagline: 'Architecture & Construction',
  siteTitle: '',
  headline: 'Building your vision, one plan at a time.',
  heroImageUrl: null,
  aboutText: 'We provide end-to-end civil engineering, architecture and interior design services.',
  contactPhone: '',
  contactEmail: '',
  services: ['Residential Construction', '3D/2D Design', 'Interior Design', 'Site Supervision'],
  stats: [],
  whyChooseUs: [],
  testimonials: [],
  socialLinks: {},
}

// The backend returns SQL NULL (not undefined) for unset nullable fields —
// `??` here instead of a plain spread so those nulls don't overwrite the
// string defaults and reach a controlled <input> as null.
function normalize(content: Partial<WebsiteContent>): WebsiteContent {
  return {
    tagline: content.tagline ?? defaultContent.tagline,
    siteTitle: content.siteTitle ?? defaultContent.siteTitle,
    headline: content.headline ?? defaultContent.headline,
    heroImageUrl: content.heroImageUrl ?? null,
    aboutText: content.aboutText ?? defaultContent.aboutText,
    contactPhone: content.contactPhone ?? defaultContent.contactPhone,
    contactEmail: content.contactEmail ?? defaultContent.contactEmail,
    services: content.services ?? defaultContent.services,
    stats: content.stats ?? defaultContent.stats,
    whyChooseUs: content.whyChooseUs ?? defaultContent.whyChooseUs,
    testimonials: content.testimonials ?? defaultContent.testimonials,
    socialLinks: content.socialLinks ?? defaultContent.socialLinks,
  }
}

// Used by the admin CMS editor (WebsiteContent.tsx), which already knows
// the firmId it's editing while authenticated as admin/super_admin.
export async function getWebsiteContent(firmId: string): Promise<WebsiteContent> {
  try {
    return normalize(await apiGet<Partial<WebsiteContent>>(`/public/firms/${firmId}/content`))
  } catch {
    return defaultContent
  }
}

// Used by the public Portfolio page itself — resolves via this build's own
// site key (see apiClient.ts) instead of needing to know its firmId at all.
export async function getSiteContent(): Promise<WebsiteContent> {
  try {
    return normalize(await apiGet<Partial<WebsiteContent>>('/public/site/content'))
  } catch {
    return defaultContent
  }
}

export function saveWebsiteContent(firmId: string, content: WebsiteContent, heroImage?: File): Promise<WebsiteContent> {
  const form = new FormData()
  form.set('tagline', content.tagline)
  form.set('siteTitle', content.siteTitle)
  form.set('headline', content.headline)
  form.set('aboutText', content.aboutText)
  form.set('contactPhone', content.contactPhone)
  form.set('contactEmail', content.contactEmail)
  form.set('services', JSON.stringify(content.services))
  form.set('stats', JSON.stringify(content.stats))
  form.set('whyChooseUs', JSON.stringify(content.whyChooseUs))
  form.set('testimonials', JSON.stringify(content.testimonials))
  form.set('socialLinks', JSON.stringify(content.socialLinks))
  if (content.heroImageUrl) form.set('heroImageUrl', content.heroImageUrl)
  if (heroImage) form.set('heroImage', heroImage)
  return apiPut<WebsiteContent>(`/firms/${firmId}/content`, form)
}
