import { Router } from 'express';
import {
  createGuideByAdmin,
  deleteFolkFormByAdmin,
  deleteGuideByAdmin,
  deleteUserByAdmin,
  getAdminAnalytics,
  getAdminOverview,
  listUsers,
  updateUserByAdmin,
} from '../controllers/adminController.js';
import { protect, requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, requireAdmin);

router.get('/overview', getAdminOverview);
router.get('/analytics', getAdminAnalytics);
router.get('/users', listUsers);
router.patch('/users/:id', updateUserByAdmin);
router.delete('/users/:id', deleteUserByAdmin);
router.delete('/folk-forms/:id', deleteFolkFormByAdmin);
router.post('/guides', createGuideByAdmin);
router.delete('/guides/:id', deleteGuideByAdmin);

export default router;
