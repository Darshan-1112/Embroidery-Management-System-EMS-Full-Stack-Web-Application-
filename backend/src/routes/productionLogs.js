import { Router } from 'express';
import productionLogController from '../controllers/productionLogController.js';
import authenticate from '../middleware/authenticate.js';

const router = Router();

router.get('/', authenticate, productionLogController.getAll);
router.get('/:id', authenticate, productionLogController.getOne);
router.post('/', authenticate, productionLogController.create);
router.put('/:id', authenticate, productionLogController.update);
router.delete('/:id', authenticate, productionLogController.delete);

export default router;
