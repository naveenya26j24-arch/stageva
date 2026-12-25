import { Router } from 'express';
import multer from 'multer';
import {
  changePassword,
  getProfile,
  updateProfile,
  uploadAvatar,
} from '../controllers/profileController.js';
import { protect } from '../middleware/authMiddleware.js';
import { createHttpError } from '../middleware/validateRequest.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype || !file.mimetype.startsWith('image/')) {
      cb(createHttpError(400, 'Only image files (PNG, JPG, WebP) are allowed'));
      return;
    }
    cb(null, true);
  },
});

const router = Router();

router.use(protect);
router.get('/', getProfile);
router.put('/', updateProfile);
router.put('/password', changePassword);
router.post('/avatar', upload.single('avatar'), uploadAvatar);

export default router;
