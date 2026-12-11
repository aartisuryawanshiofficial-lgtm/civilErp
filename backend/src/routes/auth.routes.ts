import { Router } from 'express'
import bcrypt from 'bcryptjs'
import rateLimit from 'express-rate-limit'
import { User } from '../models'
import { authenticate, signToken } from '../middleware/authenticate'
import { asyncHandler } from '../utils/asyncHandler'
import { badRequest, notFound, unauthorized } from '../utils/httpError'

export const authRouter = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again later.' },
})

function sanitizeUser(user: User) {
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
    firmId: user.firmId,
  }
}

authRouter.post(
  '/login',
  loginLimiter,
  asyncHandler(async (req, res) => {
    const { username, password } = req.body as { username?: string; password?: string }
    if (!username || !password) throw badRequest('username and password are required.')

    const user = await User.findOne({ where: { username: username.trim() } })
    if (!user) throw unauthorized('Invalid username or password.')

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) throw unauthorized('Invalid username or password.')

    const token = signToken({ id: user.id, role: user.role, firmId: user.firmId })
    res.json({ token, user: sanitizeUser(user) })
  }),
)

authRouter.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await User.findByPk(req.user!.id)
    if (!user) throw notFound('User not found.')
    res.json(sanitizeUser(user))
  }),
)
