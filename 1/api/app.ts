/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import courseRoutes from './controllers/courseController.js'
import learnRoutes from './controllers/learnController.js'
import progressRoutes from './controllers/progressController.js'
import communityRoutes from './controllers/communityController.js'
import achievementRoutes from './controllers/achievementController.js'
import { seedDatabase } from './seed.js'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env
dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// 初始化数据库并插入种子数据
seedDatabase()

/**
 * API Routes
 */
app.use('/api/auth', authRoutes)
app.use('/api/courses', courseRoutes)
app.use('/api/learn', learnRoutes)
app.use('/api/progress', progressRoutes)
app.use('/api/community', communityRoutes)
app.use('/api/achievements', achievementRoutes)

/**
 * health
 */
app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({
      success: true,
      message: 'ok',
    })
  },
)

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Server error:', error.message)
  res.status(500).json({
    success: false,
    error: 'Server internal error',
  })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app