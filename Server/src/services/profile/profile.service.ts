import cloudinary from "../../config/cloudinary/cloudinary";
import User from "../../models/User/user.model";
import fs from 'fs';


interface UpdateProfilePayload {
    FName?: string;
    LName?: string;
    DateOfBirth?: string;
    PhoneNo?: string;
    BloodGroup?: string;
    Gender?: string;
    Email?: string;
}


export class ProfileService {
    async getMyProfile(userId: string) {
        const user = await User.findById(userId).select('-password -resetPasswordOtp -resetPasswordOtpExpiresAt');

        if(!user){
            throw new Error("User not found")
        }
        return user;
    }


    async uploadProfileImage(userId: string, imagePath: string) {
        const user = await User.findById(userId);

        if(!user){
            throw new Error("User not found");
        }

        if(user.PImage){
            await cloudinary.uploader.destroy(user.PImage);
        }

        const uploaded = await cloudinary.uploader.upload(imagePath, {
            folder: "profile-image"
        });

        user.PImage = uploaded.secure_url;
        user.PImagePublicId = uploaded.public_id;
        await user.save();

        fs.unlinkSync(imagePath);

        return user;
    }

    async updateProfile(userId: string, data: UpdateProfilePayload) {
        const allowedFields: (keyof UpdateProfilePayload)[] = [
            'FName',
            'LName',
            'DateOfBirth',
            'PhoneNo',
            'BloodGroup',
            'Gender',
            'Email',
        ];

        const updateData: Partial<UpdateProfilePayload> = {};

        for (const field of allowedFields) {
            if (data[field]) {
                updateData[field] = data[field];
            }
        }

        if(Object.keys(updateData).length === 0){
            throw new Error("No valid fields provided for update");
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select('-password -resetPasswordOtp -resetPasswordOtpExpiresAt');

        if(!updatedUser){
            throw new Error("User not found");
        }

        return updatedUser;

    }

}
