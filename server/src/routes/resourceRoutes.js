import { Router } from 'express';
import { getResources, createResource } from '../controllers/resourceController.js';

const router = Router();

router.route('/').get(getResources).post(createResource);

export default router;
