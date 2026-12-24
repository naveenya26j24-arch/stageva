import { Router } from 'express';
import folkFormRoutes from './folkFormRoutes.js';
import planRoutes from './planRoutes.js';
import resourceRoutes from './resourceRoutes.js';
import { getOverviewStats } from '../controllers/resourceController.js';
import { isDatabaseConnected } from '../config/db.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({
    success: true,
    service: 'Stageva API',
    database: isDatabaseConnected() ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

router.get('/overview', getOverviewStats);
router.use('/folk-forms', folkFormRoutes);
router.use('/plans', planRoutes);
router.use('/resources', resourceRoutes);

export default router;
