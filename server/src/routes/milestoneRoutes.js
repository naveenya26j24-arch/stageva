import { Router } from 'express';
import {
  createMilestone,
  deleteMilestone,
  getProgressDashboard,
  updateMilestone,
} from '../controllers/milestoneController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(optionalAuth);
router.get('/dashboard', getProgressDashboard);
router.post('/', createMilestone);
router.patch('/:id', updateMilestone);
router.delete('/:id', deleteMilestone);

export default router;
