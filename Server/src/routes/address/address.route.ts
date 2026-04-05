import { Router } from 'express';
import { AddressController } from '../../controller/address/address.controller';
import { protect } from '../../middlewares/auth/auth.middleware';

const router = Router();
const addressController = new AddressController();


router.get('/', protect,addressController.getAddress);
router.post('/', protect,addressController.addAddress);
router.put('/:id', protect,addressController.updateAddress);
router.delete('/:id', protect,addressController.deleteAddress);

export default router;