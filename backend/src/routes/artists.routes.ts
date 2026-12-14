import { Router } from 'express'
import { Artist, ArtistRating, ArtistArea, Customer } from '../models'
import { sequelize } from '../config/database'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { requireFeature } from '../middleware/requireFeature'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, notFound } from '../utils/httpError'

// Mounted at /api/v1/artists. Admin-only directory of artists/vendors the
// firm works with — no login of their own, see models/Artist.ts.
export const artistsRouter = Router()
artistsRouter.use(authenticate, requireRole('admin', 'super_admin'), requireFeature('artists'))

function withRatingSummary(artist: Artist) {
  const plain = artist.get({ plain: true }) as Artist & { ratingRows?: { rating: number }[]; areaRows?: { area: string }[] }
  const ratings = plain.ratingRows ?? []
  const avgRating = ratings.length ? ratings.reduce((s, r) => s + r.rating, 0) / ratings.length : null
  return {
    ...plain,
    avgRating,
    ratingCount: ratings.length,
    areas: plain.areaRows?.map((r) => r.area) ?? [],
    ratingRows: undefined,
    areaRows: undefined,
  }
}

const artistInclude = [
  { model: ArtistRating, as: 'ratingRows', attributes: ['rating'] },
  { model: ArtistArea, as: 'areaRows', attributes: ['area'] },
]

// Suggested expertise values grown from everyone's actual usage at this
// firm — same reasoning as Expense.category. Must come before GET /:id so
// it isn't swallowed by that route.
artistsRouter.get(
  '/expertise-names',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const rows = (await Artist.aggregate('expertise', 'DISTINCT', { plain: false, where: { firmId } })) as {
      DISTINCT: string | null
    }[]
    res.json(
      rows
        .map((row) => row.DISTINCT)
        .filter((v): v is string => !!v)
        .sort((a, b) => a.localeCompare(b)),
    )
  }),
)

artistsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const area = typeof req.query.area === 'string' ? req.query.area : undefined
    const artists = await Artist.findAll({
      where: { firmId },
      include: artistInclude,
      order: [['name', 'ASC']],
    })
    const mapped = artists.map(withRatingSummary)
    // Lets the customer page suggest artists already active in that area,
    // sorted so the best-rated match floats to the top.
    const filtered = area ? mapped.filter((a) => a.areas.includes(area)) : mapped
    if (area) filtered.sort((a, b) => (b.avgRating ?? 0) - (a.avgRating ?? 0))
    res.json(filtered)
  }),
)

artistsRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const body = req.body as {
      name?: string
      phone?: string
      address?: string
      experienceYears?: number
      expertise?: string
      areas?: string[]
    }
    if (!body.name || !body.phone) throw badRequest('name and phone are required.')

    const artist = await sequelize.transaction(async (t) => {
      const created = await Artist.create(
        {
          firmId,
          name: body.name!,
          phone: body.phone!,
          address: body.address ?? null,
          experienceYears: body.experienceYears ?? null,
          expertise: body.expertise ?? null,
        },
        { transaction: t },
      )
      if (body.areas?.length) {
        await ArtistArea.bulkCreate(
          body.areas.map((area) => ({ artistId: created.id, area })),
          { transaction: t },
        )
      }
      return created
    })

    const full = await Artist.findByPk(artist.id, { include: artistInclude })
    res.status(201).json(withRatingSummary(full!))
  }),
)

artistsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const artist = await Artist.findOne({
      where: { id: req.params.id, firmId },
      include: [
        {
          model: ArtistRating,
          as: 'ratingRows',
          include: [{ model: Customer, attributes: ['id', 'name'] }],
          order: [['createdAt', 'DESC']],
        },
        { model: ArtistArea, as: 'areaRows', attributes: ['area'] },
      ],
    })
    if (!artist) throw notFound('Artist not found.')
    const plain = artist.get({ plain: true }) as Artist & {
      ratingRows?: { id: string; rating: number; review: string | null; ratedBy: string; createdAt: Date; Customer?: { id: string; name: string } }[]
      areaRows?: { area: string }[]
    }
    const ratings = plain.ratingRows ?? []
    const avgRating = ratings.length ? ratings.reduce((s, r) => s + r.rating, 0) / ratings.length : null
    res.json({
      ...plain,
      avgRating,
      ratingCount: ratings.length,
      ratings,
      areas: plain.areaRows?.map((r) => r.area) ?? [],
      ratingRows: undefined,
      areaRows: undefined,
    })
  }),
)

artistsRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const artist = await Artist.findOne({ where: { id: req.params.id, firmId } })
    if (!artist) throw notFound('Artist not found.')

    const body = req.body as Partial<{
      name: string
      phone: string
      address: string | null
      experienceYears: number | null
      expertise: string | null
      areas: string[]
    }>
    const patch: Record<string, unknown> = {}
    if (body.name !== undefined) patch.name = body.name
    if (body.phone !== undefined) patch.phone = body.phone
    if (body.address !== undefined) patch.address = body.address || null
    if (body.experienceYears !== undefined) patch.experienceYears = body.experienceYears
    if (body.expertise !== undefined) patch.expertise = body.expertise || null

    await sequelize.transaction(async (t) => {
      await artist.update(patch, { transaction: t })
      if (body.areas) {
        await ArtistArea.destroy({ where: { artistId: artist.id }, transaction: t })
        if (body.areas.length) {
          await ArtistArea.bulkCreate(
            body.areas.map((area) => ({ artistId: artist.id, area })),
            { transaction: t },
          )
        }
      }
    })

    const full = await Artist.findByPk(artist.id, { include: artistInclude })
    res.json(withRatingSummary(full!))
  }),
)

artistsRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const artist = await Artist.findOne({ where: { id: req.params.id, firmId } })
    if (!artist) throw notFound('Artist not found.')
    await artist.destroy()
    res.status(204).send()
  }),
)

artistsRouter.post(
  '/:id/ratings',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const artist = await Artist.findOne({ where: { id: req.params.id, firmId } })
    if (!artist) throw notFound('Artist not found.')

    const body = req.body as { customerId?: string; rating?: number; review?: string; ratedBy?: string }
    if (!body.rating || body.rating < 1 || body.rating > 5) throw badRequest('rating must be between 1 and 5.')
    if (!body.ratedBy) throw badRequest('ratedBy is required.')

    const rating = await ArtistRating.create({
      firmId,
      artistId: artist.id,
      customerId: body.customerId || null,
      rating: body.rating,
      review: body.review || null,
      ratedBy: body.ratedBy,
    })
    res.status(201).json(rating)
  }),
)
