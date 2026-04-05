import { Request, Response } from "express";
import { AddressService } from "../../services/address/address.service";

const addressService = new AddressService();

export class AddressController {
    async getAddress(req: Request, res: Response) {
        try {
            const userId = (req as any).user.id;
            console.log(userId, "fetching addresses for user");
            const addresses = await addressService.getAddresses(userId);

            return res.status(200).json({
                success: true,
                addresses,
            });
        }catch (error: any) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }

    async addAddress(req: Request, res: Response) {
        try {
            const userId = (req as any).user.id;
            console.log("User ID from token:", userId);

            if(!userId)  {
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized',
                });
            }
            const result = await addressService.addAddress(userId, req.body);

            return res.status(201).json(result);
        }catch (error: any) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }

    async updateAddress(req: Request, res: Response) {
        try {
            const userId = (req as any).user.id;
            console.log("User ID from token:", userId);
            if(!userId)  { 
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized',
                });
            }
            const addressId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            console.log("Address ID:", addressId);
            if (!addressId) {
                return res.status(400).json({
                    success: false,
                    message: "Address ID is required",
                });
            }
            
            const result = await addressService.updateAddress(userId, addressId, req.body);

            return res.status(200).json(result);
        }catch (error: any) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }

    async deleteAddress(req: Request, res: Response) {
        try {
            const userId = (req as any).user.id;
            const addressId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            
            if(!userId){
                return res.status(401).json({
                    success: false,
                    message: 'Unauthorized',
                });
            }
            if (!addressId) {
                return res.status(400).json({
                    success: false,
                    message: "Address ID is required",
                });
            }
            
            const result = await addressService.deleteAddress(userId, addressId);

            return res.status(200).json(result);
        }catch (error: any) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
    }
}