import { Router } from 'express';
import {
  register,
  login,
  me,
  logout,
} from '../controllers/authController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const authRoutes = Router();

authRoutes.post('/register', register);
authRoutes.post('/login', login);
authRoutes.get('/me', authenticateToken, me);
authRoutes.post('/logout', authenticateToken, logout);

export default authRoutes;