import { Router } from 'express';
import {
  createBooking,
  getAllBookings,
  getBookingById,
  getMyBookings,
  getProviderBookings,
  updateBookingStatus,
} from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

router.post('/', protect, authorizeRoles('customer'), createBooking);
router.get('/my', protect, authorizeRoles('customer'), getMyBookings);
router.get('/provider', protect, authorizeRoles('provider'), getProviderBookings);
router.get('/', protect, authorizeRoles('admin'), getAllBookings);
router.get('/:id', protect, getBookingById);
router.patch('/:id/status', protect, updateBookingStatus);

export default router;
