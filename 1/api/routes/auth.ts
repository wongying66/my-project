/**
 * 用户认证路由
 */
import { Router, type Request, type Response } from 'express'
import * as authService from '../services/authService.js'

const router = Router()

/**
 * 用户注册
 * POST /api/auth/register
 */
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  const { email, password, nickname, targetLanguage } = req.body

  if (!email || !password || !nickname) {
    res.status(400).json({ success: false, error: '请填写所有必填字段' })
    return
  }

  const result = authService.register(email, password, nickname, targetLanguage || 'english')
  if ('error' in result) {
    res.status(400).json({ success: false, error: result.error })
    return
  }

  res.json({ success: true, data: result })
})

/**
 * 用户登录
 * POST /api/auth/login
 */
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body

  if (!email || !password) {
    res.status(400).json({ success: false, error: '请输入邮箱和密码' })
    return
  }

  const result = authService.login(email, password)
  if ('error' in result) {
    res.status(401).json({ success: false, error: result.error })
    return
  }

  res.json({ success: true, data: result })
})

export default router