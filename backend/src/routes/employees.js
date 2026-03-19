import { Router } from 'express';
import employeeController from '../controllers/employeeController.js';
import authenticate from '../middleware/authenticate.js';

const router = Router();

// Public route — no auth required
router.post('/register', employeeController.register);

// Protected routes
router.get('/', authenticate, employeeController.getAll);
router.get('/:id', authenticate, employeeController.getOne);
router.get('/:id/dashboard', authenticate, employeeController.getDashboard);
router.get('/:id/logs', authenticate, employeeController.getLogs);
router.post('/', authenticate, employeeController.create);
router.put('/:id', authenticate, employeeController.update);
router.delete('/:id', authenticate, employeeController.delete);

export default router;
