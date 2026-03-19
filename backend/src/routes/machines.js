import { Router } from 'express';
import machineController from '../controllers/machineController.js';
import authenticate from '../middleware/authenticate.js';

const router = Router();

router.get('/', authenticate, machineController.getAll);
router.get('/:id', authenticate, machineController.getOne);
router.post('/', authenticate, machineController.create);
router.put('/:id', authenticate, machineController.update);
router.put('/:id/status', authenticate, machineController.updateStatus);
router.delete('/:id', authenticate, machineController.delete);

export default router;
