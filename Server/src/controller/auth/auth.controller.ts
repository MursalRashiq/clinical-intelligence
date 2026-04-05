import { Request, Response } from 'express';
import {AuthService} from '../../services/auth/auth.service';

const authService = new AuthService();

export class AuthController {
    async register(req: Request, res: Response) {
        try {
            const result = await authService.register(req.body);
            res.status(201).json(result);
        }catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
            })
        }
    }

    async verifyOtp(req: Request, res: Response) {
        try {
            const result = await authService.verifyOtp(req.body);
            res.status(200).json(result);
        }catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
            })
        }
    }

    async login(req: Request, res: Response) {
        try {
            const result = await authService.login(req.body);
            res.status(200).json(result);
        }catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
            })
        }
    }

    async forgotPassword(req: Request, res: Response) {
        try {
            const result = await authService.forgotPassword(req.body);
            res.status(200).json(result);
        }catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
            })
        }
    }

    async resetPassword(req: Request, res: Response) {
        try {
            const result = await authService.resetPassword(req.body);
            res.status(200).json(result);
        }catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
            })
        }
    }

    async logout(req: Request, res: Response) {
        try {
            res.clearCookie("accessToken", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "strict",
            });
            res.status(200).json({
                success: true,
                message: "Logged out successfully"
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
}