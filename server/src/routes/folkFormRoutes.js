import { Router } from 'express';
import {
  getFolkForms,
  getFolkFormByIdOrSlug,
  getFolkFormCategories,
  getFolkFormSuggestions,
  createFolkForm,
} from '../controllers/folkFormController.js';

const router = Router();

router.get('/', getFolkForms);
router.get('/categories', getFolkFormCategories);
router.get('/suggestions', getFolkFormSuggestions);
router.get('/:identifier', getFolkFormByIdOrSlug);
router.post('/', createFolkForm);

export default router;
