import { Router } from 'express'
import { GalleryItem, Lead, WebsiteContent } from '../models'
import { requireSiteKey } from '../middleware/requireSiteKey'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest } from '../utils/httpError'

// Mounted at /api/v1/public/site — everything the public Portfolio page
// needs, all gated by the same X-Site-Key header (see requireSiteKey) so a
// deployed site never needs to know its own firm id, just its key.
export const publicSiteRouter = Router()
publicSiteRouter.use(requireSiteKey)

publicSiteRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const firm = req.siteFirm!
    res.json({
      id: firm.id,
      name: firm.name,
      logoUrl: firm.logoUrl,
      primaryColor: firm.primaryColor,
      address: firm.address,
      phone: firm.phone,
      email: firm.email,
    })
  }),
)

publicSiteRouter.get(
  '/content',
  asyncHandler(async (req, res) => {
    const content = await WebsiteContent.findByPk(req.siteFirm!.id)
    res.json(
      content ?? {
        firmId: req.siteFirm!.id,
        tagline: null,
        siteTitle: null,
        headline: 'Building your vision, one plan at a time.',
        heroImageUrl: null,
        aboutText: 'We provide end-to-end civil engineering, architecture and interior design services.',
        contactPhone: null,
        contactEmail: null,
        services: ['Residential Construction', '3D/2D Design', 'Interior Design', 'Site Supervision'],
        stats: [],
        whyChooseUs: [],
        testimonials: [],
        socialLinks: {},
      },
    )
  }),
)

publicSiteRouter.get(
  '/gallery',
  asyncHandler(async (req, res) => {
    const items = await GalleryItem.findAll({
      where: { firmId: req.siteFirm!.id, isPublic: true },
      order: [['createdAt', 'DESC']],
    })
    res.json(items)
  }),
)

publicSiteRouter.post(
  '/leads',
  asyncHandler(async (req, res) => {
    const { name, phone, email, message } = req.body as Record<string, string>
    if (!name) throw badRequest('name is required.')
    if (!phone && !email) throw badRequest('A phone number or email is required so the firm can respond.')

    const lead = await Lead.create({
      firmId: req.siteFirm!.id,
      name: name.trim().slice(0, 150),
      phone: phone?.trim().slice(0, 30) || null,
      email: email?.trim().slice(0, 150) || null,
      message: message?.trim().slice(0, 1000) || null,
    })
    res.status(201).json(lead)
  }),
)
