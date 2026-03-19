import { Router } from 'express';
import authController from '../controllers/authController.js';
import validate from '../middleware/validate.js';

const router = Router();

// POST /api/auth/login
router.post('/login', validate(['email', 'password']), authController.login);

// POST /api/auth/hash-password
router.post('/hash-password', authController.hashPassword);

export default router;
