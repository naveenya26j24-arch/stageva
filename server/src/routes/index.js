import { Router } from 'express';
import mongoose from 'mongoose';
import authRoutes from './authRoutes.js';
import profileRoutes from './profileRoutes.js';
import adminRoutes from './adminRoutes.js';
import folkFormRoutes from './folkFormRoutes.js';
import planRoutes from './planRoutes.js';
import resourceRoutes from './resourceRoutes.js';
import videoRoutes from './videoRoutes.js';
import galleryRoutes from './galleryRoutes.js';
import bookmarkRoutes from './bookmarkRoutes.js';
import quizRoutes from './quizRoutes.js';
import calendarRoutes from './calendarRoutes.js';
import milestoneRoutes from './milestoneRoutes.js';
import feedbackRoutes from './feedbackRoutes.js';
import notificationRoutes from './notificationRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.json({
    success: true,
    service: 'Stageva API',
    database: dbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/admin', adminRoutes);
router.use('/folk-forms', folkFormRoutes);
router.use('/plans', planRoutes);
router.use('/resources', resourceRoutes);
router.use('/videos', videoRoutes);
router.use('/gallery', galleryRoutes);
router.use('/bookmarks', bookmarkRoutes);
router.use('/quiz', quizRoutes);
router.use('/calendar', calendarRoutes);
router.use('/milestones', milestoneRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/notifications', notificationRoutes);

export default router;
