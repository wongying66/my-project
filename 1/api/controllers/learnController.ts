import { Router, type Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { authMiddleware } from '../middleware/auth.js';
import * as learnService from '../services/learnService.js';
import * as courseService from '../services/courseService.js';

const router = Router();

router.get('/:unitId', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const unitId = parseInt(req.params.unitId);
  const content = courseService.getUnitContent(unitId);

  if (!content) {
    res.status(404).json({ success: false, error: '单元不存在' });
    return;
  }

  res.json({ success: true, data: content });
});

router.post('/:unitId/complete', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const unitId = parseInt(req.params.unitId);
  const userId = req.userId!;
  const { score, timeSpent, courseId } = req.body;

  if (unitId <= 0) {
    res.status(400).json({ success: false, error: '无效的单元ID' });
    return;
  }

  const result = learnService.completeUnit(userId, unitId, courseId, score || 0, timeSpent || 0);
  if ('error' in result) {
    res.status(400).json({ success: false, error: result.error });
    return;
  }

  res.json({ success: true, data: result });
});

export default router;