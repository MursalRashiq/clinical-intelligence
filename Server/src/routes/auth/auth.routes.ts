import { Router } from 'express';
import { AuthController } from '../../controller/auth/auth.controller';
import { protect } from '../../middlewares/auth/auth.middleware';

const router = Router();
const authController = new AuthController();

router.post('/register', authController.register);
router.post('/verify-otp', authController.verifyOtp);
router.post('/login', authController.login);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.post("/logout", protect, authController.logout);

export default router;