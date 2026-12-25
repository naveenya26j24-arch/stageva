import { Router } from 'express';
import {
  getFolkForms,
  getFolkFormByIdOrSlug,
  getFolkFormCategories,
  createFolkForm,
} from '../controllers/folkFormController.js';

const router = Router();

router.get('/', getFolkForms);
router.get('/categories', getFolkFormCategories);
router.get('/:identifier', getFolkFormByIdOrSlug);
router.post('/', createFolkForm);

export default router;
