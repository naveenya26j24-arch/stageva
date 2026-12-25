import { Router } from 'express';
import {
  getPlans,
  getPlanById,
  createPlan,
  updatePlan,
  deletePlan,
  addChecklistItem,
  toggleChecklistItem,
  deleteChecklistItem,
  addRehearsalSession,
  deleteRehearsalSession,
} from '../controllers/planController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(optionalAuth);

router.get('/', getPlans);
router.post('/', createPlan);
router.get('/:id', getPlanById);
router.patch('/:id', updatePlan);
router.delete('/:id', deletePlan);

router.post('/:id/checklist', addChecklistItem);
router.patch('/:id/checklist/:itemId', toggleChecklistItem);
router.delete('/:id/checklist/:itemId', deleteChecklistItem);

router.post('/:id/rehearsals', addRehearsalSession);
router.delete('/:id/rehearsals/:sessionId', deleteRehearsalSession);

export default router;
