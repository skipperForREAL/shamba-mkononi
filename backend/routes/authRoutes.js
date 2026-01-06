import express from 'express';
import { register, login, getMe, updateProfileImage } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, getMe);
router.put('/profile-image', authenticate, upload.single('profile_image'), updateProfileImage);

export default router;
