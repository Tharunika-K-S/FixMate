import { Router } from 'express';
import {
  deleteReviewByAdmin,
  getAllProvidersForAdmin,
  getAllReviewsForAdmin,
  getAllServicesForAdmin,
  getAllUsers,
  getPlatformStats,
  updateUserActiveStatus,
} from '../controllers/adminController.js';
import { getAllBookings, updateBookingStatus } from '../controllers/bookingController.js';
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '../controllers/categoryController.js';
import { updateProviderApproval } from '../controllers/providerController.js';
import { deleteService, updateService } from '../controllers/serviceController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(protect, authorizeRoles('admin'));

// Platform Statistics
router.get('/stats', getPlatformStats);

// User Management
router.get('/users', getAllUsers);
router.patch('/users/:id/status', updateUserActiveStatus);

// Provider Approval Management
router.get('/providers', getAllProvidersForAdmin);
router.patch('/providers/:id/approval', updateProviderApproval);

// Category Management
router.get('/categories', getCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// Service Management
router.get('/services', getAllServicesForAdmin);
router.put('/services/:id', updateService);
router.delete('/services/:id', deleteService);

// Booking Management
router.get('/bookings', getAllBookings);
router.patch('/bookings/:id/status', updateBookingStatus);

// Reviews Monitoring
router.get('/reviews', getAllReviewsForAdmin);
router.delete('/reviews/:id', deleteReviewByAdmin);

export default router;
