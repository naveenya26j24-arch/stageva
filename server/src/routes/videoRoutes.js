import { Router } from 'express';
import { getVideoByIdOrSlug, getVideos } from '../controllers/videoController.js';

const router = Router();

router.get('/', getVideos);
router.get('/:identifier', getVideoByIdOrSlug);

export default router;
