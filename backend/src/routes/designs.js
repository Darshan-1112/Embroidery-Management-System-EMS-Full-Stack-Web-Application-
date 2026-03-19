import { Router } from 'express';
import designController from '../controllers/designController.js';
import authenticate from '../middleware/authenticate.js';

const router = Router();

router.get('/', authenticate, designController.getAll);
router.get('/:id', authenticate, designController.getOne);
router.post('/', authenticate, designController.create);
router.put('/:id', authenticate, designController.update);
router.delete('/:id', authenticate, designController.delete);

export default router;
