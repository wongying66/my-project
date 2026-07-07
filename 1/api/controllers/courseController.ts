import { Router, type Response } from 'express';
import type { AuthRequest } from '../middleware/auth.js';
import { authMiddleware } from '../middleware/auth.js';
import * as courseService from '../services/courseService.js';

const router = Router();

router.get('/languages', async (_req: AuthRequest, res: Response): Promise<void> => {
  const languages = courseService.getLanguages();
  res.json({ success: true, data: languages });
});

router.get('/', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const { language, level } = req.query;
  const userId = req.userId!;

  const languageCode = (language as string) || 'english';
  const courses = courseService.getCourses(languageCode, (level as string) || null, userId);
  res.json({ success: true, data: courses });
});

router.get('/:id', authMiddleware, async (req: AuthRequest, res: Response): Promise<void> => {
  const courseId = parseInt(req.params.id);
  const userId = req.userId!;

  const detail = courseService.getCourseDetail(courseId, userId);
  if (!detail) {
    res.status(404).json({ success: false, error: '课程不存在' });
    return;
  }

  res.json({ success: true, data: detail });
});

export default router;