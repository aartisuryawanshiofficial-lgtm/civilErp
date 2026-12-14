import { Router } from 'express'
import { SavedPrompt } from '../models'
import { authenticate } from '../middleware/authenticate'
import { requireRole, resolveFirmId } from '../middleware/requireRole'
import { requireFeature } from '../middleware/requireFeature'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, notFound } from '../utils/httpError'

export const promptsRouter = Router()
// Matches frontend App.tsx: /admin/prompt-library is admin-only.
promptsRouter.use(authenticate, requireRole('admin', 'super_admin'), requireFeature('promptLibrary'))

promptsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const prompts = await SavedPrompt.findAll({ where: { firmId }, order: [['createdAt', 'DESC']] })
    res.json(prompts)
  }),
)

promptsRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const body = req.body as Record<string, string>
    if (!body.title || !body.promptText || !body.tool) throw badRequest('title, promptText and tool are required.')

    const prompt = await SavedPrompt.create({
      firmId,
      title: body.title,
      promptText: body.promptText,
      tool: body.tool as SavedPrompt['tool'],
      workType: body.workType || null,
      bhk: body.bhk || null,
      plotType: body.plotType || null,
      plotSize: body.plotSize || null,
      structureType: body.structureType || null,
      usageType: body.usageType || null,
      style: body.style || null,
      lighting: body.lighting || null,
      favorite: false,
    })
    res.status(201).json(prompt)
  }),
)

promptsRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const prompt = await SavedPrompt.findOne({ where: { id: req.params.id, firmId } })
    if (!prompt) throw notFound('Saved prompt not found.')
    const { title, favorite } = req.body as { title?: string; favorite?: boolean }
    await prompt.update({ title, favorite })
    res.json(prompt)
  }),
)

promptsRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const firmId = resolveFirmId(req)
    const prompt = await SavedPrompt.findOne({ where: { id: req.params.id, firmId } })
    if (!prompt) throw notFound('Saved prompt not found.')
    await prompt.destroy()
    res.status(204).send()
  }),
)
