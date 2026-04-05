import User, { IUser, IAddress } from '../../models/User/user.model';



export class AddressRepository {
    async getAddresses(userId: string): Promise<IAddress[]> {
        const user = await User.findById(userId).select('addresses');

        if(!user) {
            throw new Error('User not found');
        }
        return user.addresses || [];
    }

    async addAddress(userId: string, addressData: IAddress): Promise<IUser | null> {
        return User.findByIdAndUpdate(
            userId,
            { $push: { addresses: addressData } },
            { new: true }
        ).select('addresses');
    }

    async updateAddress(userId: string, addressId: string, addressData: Partial<IAddress>): Promise<IUser | null> {
        const user = await User.findById(userId);

        if (!user) {
            throw new Error('User not found');
        }

        const address = user.addresses?.find(addr => addr._id?.toString() === addressId);

        if(!address) {
            throw new Error('Address not found');
        }

        Object.assign(address, addressData);
        await user.save();

        return user;
    }

    async deleteAddress(userId: string, addressId: string): Promise<IUser | null> {
        const user = await User.findById(userId);
        
        if (!user) {
            throw new Error('User not found');
        }

        const address = user.addresses?.find(addr => addr._id?.toString() === addressId);


        if(!address) {
            throw new Error('Address not found');
        }

        user.addresses = user.addresses?.filter(addr => addr._id?.toString() !== addressId) as IAddress[];
        await user.save();

        return user;
    }

}