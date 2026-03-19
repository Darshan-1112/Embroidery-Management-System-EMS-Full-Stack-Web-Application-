import { Router } from 'express';
import orderController from '../controllers/orderController.js';
import authenticate from '../middleware/authenticate.js';

const router = Router();

router.get('/', authenticate, orderController.getAll);
router.get('/:id', authenticate, orderController.getOne);
router.post('/', authenticate, orderController.create);
router.put('/:id', authenticate, orderController.update);
router.delete('/:id', authenticate, orderController.delete);
router.post('/:id/invoice', authenticate, orderController.generateInvoice);

export default router;
