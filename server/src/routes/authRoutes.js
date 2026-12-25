import { Router } from 'express';
import {
  checkEmailAvailability,
  registerUser,
} from '../controllers/authController.js';

const router = Router();

router.get('/check-email', checkEmailAvailability);
router.post('/register', registerUser);

export default router;
