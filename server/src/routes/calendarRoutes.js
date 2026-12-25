import { Router } from 'express';
import {
  createCalendarEvent,
  deleteCalendarEvent,
  getCalendarEvents,
  updateCalendarEvent,
} from '../controllers/calendarController.js';
import { optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(optionalAuth);
router.get('/', getCalendarEvents);
router.post('/', createCalendarEvent);
router.patch('/:id', updateCalendarEvent);
router.delete('/:id', deleteCalendarEvent);

export default router;
