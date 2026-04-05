import { Request, Response } from 'express';
import { ProfileService } from '../../services/profile/profile.service';

const profileService = new ProfileService();

export class ProfileController {
  async getMyProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const user = await profileService.getMyProfile(userId);

      return res.status(200).json({
        success: true,
        message: 'Profile fetched successfully',
        user,
      });
    } catch (error: any) {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  }

  async uploadProfileImage(req: Request, res: Response) {
    try {
        const userId = (req as any).user.id;
        console.log("User ID from token:", userId);

        if(!userId){
            return res.status(401).json({
                success: false,
                message: "Unauthorized"
            })
        }

        if(!(req as any).file){
            return res.status(400).json({
                success: false,
                message: "Image file is required"
            })
        }

        const result = await profileService.uploadProfileImage(userId, (req as any).file.path);

        return res.status(200).json({
            success: true,
            message: "Profile image uploaded successfully",
            user: result,
        });
    } catch (error: any){
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }
  }

  async updateProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).user.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized',
        });
      }

      const updatedUser = await profileService.updateProfile(userId, req.body);

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        user: updatedUser,
      });
    } catch (error: any) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
}