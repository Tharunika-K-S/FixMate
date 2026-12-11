import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

router.get('/customer', protect, authorizeRoles('customer'), (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Customer dashboard access granted.',
    data: {
      role: req.user.role,
      userId: req.user._id,
    },
  });
});

router.get('/provider', protect, authorizeRoles('provider'), (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Service provider dashboard access granted.',
    data: {
      role: req.user.role,
      providerApprovalStatus: req.user.providerApprovalStatus,
      userId: req.user._id,
    },
  });
});

router.get('/admin', protect, authorizeRoles('admin'), (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Admin dashboard access granted.',
    data: {
      role: req.user.role,
      userId: req.user._id,
    },
  });
});

export default router;
