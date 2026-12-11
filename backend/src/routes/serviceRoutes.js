import { Router } from 'express';
import {
  createService,
  deleteService,
  getServiceById,
  getServices,
  updateService,
} from '../controllers/serviceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

router.get('/', getServices);
router.get('/:id', getServiceById);

router.post('/', protect, authorizeRoles('provider', 'admin'), createService);
router.put('/:id', protect, authorizeRoles('provider', 'admin'), updateService);
router.delete('/:id', protect, authorizeRoles('provider', 'admin'), deleteService);

export default router;
