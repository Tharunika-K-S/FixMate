import { Router } from 'express';
import {
  getMyProviderProfile,
  getMyProviderServices,
  getProviderById,
  getProviders,
  updateMyProviderProfile,
  updateProviderApproval,
} from '../controllers/providerController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

router.get('/', getProviders);
router.get('/me/profile', protect, authorizeRoles('provider'), getMyProviderProfile);
router.get('/me/services', protect, authorizeRoles('provider'), getMyProviderServices);
router.put('/profile', protect, authorizeRoles('provider'), updateMyProviderProfile);
router.patch('/:id/approval', protect, authorizeRoles('admin'), updateProviderApproval);
router.get('/:id', getProviderById);

export default router;
