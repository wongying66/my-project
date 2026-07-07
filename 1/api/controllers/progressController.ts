import { Router, type Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { authMiddleware } from '../middleware/auth.js';
import * as progressService from '../services/progressService.js';

const router = Router();

router.get('/', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.userId!;
  const progress = progressService.getProgress(userId);
  res.json({ success: true, data: progress });
});

export default router;