import { Router } from 'express';
import {
  createBookmark,
  getBookmarks,
  removeBookmarkById,
  removeBookmarkByTarget,
} from '../controllers/bookmarkController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/', getBookmarks);
router.post('/', createBookmark);
router.delete('/:id', removeBookmarkById);
router.delete('/target/:itemType/:itemId', removeBookmarkByTarget);

export default router;
