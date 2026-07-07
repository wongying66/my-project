import { Router, type Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { authMiddleware } from '../middleware/auth.js';
import * as communityService from '../services/communityService.js';

const router = Router();

router.get('/topics', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const { language } = req.query;
  const topics = communityService.getTopics((language as string) || null);
  res.json({ success: true, data: topics });
});

router.post('/topics', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.userId!;
  const { title, content, language } = req.body;

  if (!title || !content) {
    res.status(400).json({ success: false, error: '请填写标题和内容' });
    return;
  }

  const topicId = communityService.createTopic(userId, title, content, language || 'english');
  res.json({ success: true, data: { id: topicId } });
});

router.post('/checkin', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const userId = req.userId!;
  const result = communityService.checkin(userId);

  if ('error' in result) {
    res.status(400).json({ success: false, error: result.error });
    return;
  }

  res.json({ success: true, data: result });
});

export default router;