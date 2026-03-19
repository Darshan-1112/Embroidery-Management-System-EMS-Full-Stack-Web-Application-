import { Router } from 'express';
import threadController from '../controllers/threadController.js';
import authenticate from '../middleware/authenticate.js';

const router = Router();

router.get('/', authenticate, threadController.getAll);
router.get('/:id', authenticate, threadController.getOne);
router.post('/', authenticate, threadController.create);
router.put('/:id', authenticate, threadController.update);
router.post('/:id/adjust', authenticate, threadController.adjustStock);
router.delete('/:id', authenticate, threadController.delete);

export default router;
