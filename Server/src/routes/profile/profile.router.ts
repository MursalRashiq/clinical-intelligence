import {ProfileController} from "../../controller/profile/profile.controller";
import { Router } from 'express';
import { protect } from '../../middlewares/auth/auth.middleware';
import upload from "../../middlewares/multer/multer.middleware";


const router = Router();

const profileController = new ProfileController();

router.get('/me', protect, profileController.getMyProfile);
router.put('/me/image', protect, upload.single('image'), profileController.uploadProfileImage);
router.patch("/me", protect, profileController.updateProfile.bind(profileController));

export default router;