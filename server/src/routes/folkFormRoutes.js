import { Router } from 'express';
import {
  getFolkForms,
  getFolkFormBySlugOrId,
  createFolkForm,
  updateFolkForm,
  deleteFolkForm,
} from '../controllers/folkFormController.js';

const router = Router();

router.route('/').get(getFolkForms).post(createFolkForm);
router.route('/:identifier').get(getFolkFormBySlugOrId);
router.route('/:id').put(updateFolkForm).delete(deleteFolkForm);

export default router;
