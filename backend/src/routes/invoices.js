import { Router } from 'express';
import invoiceController from '../controllers/invoiceController.js';
import authenticate from '../middleware/authenticate.js';

const router = Router();

router.get('/', authenticate, invoiceController.getAll);
router.get('/:id', authenticate, invoiceController.getOne);
router.put('/:id/paid', authenticate, invoiceController.markAsPaid);

// Public — no auth (mirrors [AllowAnonymous] in .NET)
router.get('/:id/pdf', invoiceController.downloadPdf);

export default router;
