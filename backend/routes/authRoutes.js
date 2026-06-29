import express from 'express';
import {
  login,
  refresh,
  logout,
  getMe,
  updateProfile,
  setupAdmin,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { loginSchema } from '../utils/validations.js';

const router = express.Router();

router.post('/setup-admin', setupAdmin);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

export default router;
