import { AddressRepository } from "../../repositories/address/address.repository";
import { IAddress } from "../../models/User/user.model";

export class AddressService {

    private addressRepository = new AddressRepository();

    async getAddresses(userId: string) {
        return await this.addressRepository.getAddresses(userId);
    }

    async addAddress(
        userId: string,
        data: {
            addressLine1: string;
            city: string;
            state: string;
            country: string;
            pinCode: string;
        
        }
    ) {
        const { addressLine1, city, state, country, pinCode } = data;

        console.log("Adding address for user", userId, data);

        if(!addressLine1 || !city || !state || !country || !pinCode) {
            throw new Error('All address fields are required');
        }

        const result = await this.addressRepository.addAddress(userId, {
            addressLine1,
            city,
            state,
            country,
            pinCode,
            addressType: 'home',
            isDefault: false,
        } as IAddress);

        return {
            success : true,
            message: 'Address added successfully',
            addressess: result?.addresses || [],
        };
    }

    async updateAddress(
        userId: string,
        addressId: string,
        data: Partial<IAddress>
    ) {
        const result = await this.addressRepository.updateAddress(userId, addressId, data);

        return {
            success : true,
            message: 'Address updated successfully',
            addressess: result?.addresses || [],
        };
    }

    async deleteAddress(userId: string, addressId: string) {
    const result = await this.addressRepository.deleteAddress(userId, addressId);

    return {
      success: true,
      message: 'Address deleted successfully',
      addresses: result?.addresses || [],
    };
  }

}       
