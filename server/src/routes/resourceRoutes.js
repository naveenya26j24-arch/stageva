import { Router } from 'express';
import {
  getDashboardData,
  getGuideByIdOrSlug,
  getGuides,
  getPlatformStats,
} from '../controllers/resourceController.js';

const router = Router();

router.get('/guides', getGuides);
router.get('/guides/:identifier', getGuideByIdOrSlug);
router.get('/stats', getPlatformStats);
router.get('/dashboard', getDashboardData);

export default router;
