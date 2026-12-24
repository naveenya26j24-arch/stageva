import { Router } from 'express';
import {
  getPlans,
  getPlanById,
  createPlan,
  updatePlan,
  deletePlan,
  addChecklistItem,
  toggleChecklistItem,
  removeChecklistItem,
  addRehearsalSession,
  removeRehearsalSession,
} from '../controllers/planController.js';

const router = Router();

router.route('/').get(getPlans).post(createPlan);
router.route('/:id').get(getPlanById).put(updatePlan).delete(deletePlan);

router.post('/:id/checklist', addChecklistItem);
router.patch('/:id/checklist/:itemId', toggleChecklistItem);
router.delete('/:id/checklist/:itemId', removeChecklistItem);

router.post('/:id/rehearsals', addRehearsalSession);
router.delete('/:id/rehearsals/:sessionId', removeRehearsalSession);

export default router;
