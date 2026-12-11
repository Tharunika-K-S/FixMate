import { Router } from 'express';
import {
  createReview,
  getMyReviews,
  getProviderReviews,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

router.post('/', protect, authorizeRoles('customer'), createReview);
router.get('/my', protect, authorizeRoles('customer'), getMyReviews);
router.get('/provider/:providerId', getProviderReviews);

export default router;
