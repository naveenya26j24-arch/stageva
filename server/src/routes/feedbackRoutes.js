import { Router } from 'express';
import {
  deleteFeedback,
  listFeedback,
  submitFeedback,
  updateFeedbackStatus,
} from '../controllers/feedbackController.js';
import { optionalAuth, protect, requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', optionalAuth, submitFeedback);
router.get('/', protect, requireAdmin, listFeedback);
router.patch('/:id', protect, requireAdmin, updateFeedbackStatus);
router.delete('/:id', protect, requireAdmin, deleteFeedback);

export default router;
