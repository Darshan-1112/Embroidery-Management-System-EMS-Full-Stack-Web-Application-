import { Router } from 'express';
import dashboardController from '../controllers/dashboardController.js';
import authenticate from '../middleware/authenticate.js';

const router = Router();

router.get('/stats', authenticate, dashboardController.getStats);

export default router;
