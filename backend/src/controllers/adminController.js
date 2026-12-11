import Booking from '../models/Booking.js';
import Category from '../models/Category.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Review from '../models/Review.js';
import Service from '../models/Service.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { assertValidObjectId, parsePagination } from '../utils/validators.js';
import { recalculateProviderRating } from './reviewController.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Lists platform users with role, status, approval, and keyword filtering (Admin only).
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const { role, isActive, providerApprovalStatus, search } = req.query;
  const { page, limit, skip } = parsePagination(req.query);

  const filter = {};
  if (role) filter.role = role;
  if (isActive !== undefined && isActive !== '') filter.isActive = isActive === 'true';
  if (providerApprovalStatus) filter.providerApprovalStatus = providerApprovalStatus;

  if (search?.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
});

/**
 * Activates or deactivates a user account (Admin only).
 */
export const updateUserActiveStatus = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'user');

  const { isActive } = req.body;
  if (typeof isActive !== 'boolean') {
    throw new ApiError(400, 'isActive must be a boolean value.');
  }

  if (req.params.id === req.user._id.toString() && !isActive) {
    throw new ApiError(400, 'Admins cannot deactivate their own account.');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  res.status(200).json({
    success: true,
    message: `User account ${isActive ? 'activated' : 'deactivated'} successfully.`,
    data: { user },
  });
});

/**
 * Lists all service providers regardless of approval status for admin review.
 */
export const getAllProvidersForAdmin = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const { page, limit, skip } = parsePagination(req.query);

  const filter = { role: 'provider' };
  if (status) {
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      throw new ApiError(400, 'Invalid provider approval status filter.');
    }
    filter.providerApprovalStatus = status;
  }

  const [providers, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  const profiles = await ProviderProfile.find({
    user: { $in: providers.map((p) => p._id) },
  })
    .select('+documents')
    .populate('primaryCategory', 'name');
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  const items = providers.map((user) => ({
    ...user.toJSON(),
    profile: profileMap.get(user._id.toString()) || null,
  }));

  res.status(200).json({
    success: true,
    data: {
      providers: items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
});

/**
 * Lists all services across all providers and active states for admin management.
 */
export const getAllServicesForAdmin = asyncHandler(async (req, res) => {
  const { isActive, category } = req.query;
  const { page, limit, skip } = parsePagination(req.query);

  const filter = {};
  if (isActive !== undefined && isActive !== '') filter.isActive = isActive === 'true';
  if (category) {
    assertValidObjectId(category, 'category');
    filter.category = category;
  }

  const [services, total] = await Promise.all([
    Service.find(filter)
      .populate('category', 'name isActive')
      .populate('provider', 'name email providerApprovalStatus isActive')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Service.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      services,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
});

/**
 * Aggregates real-time platform statistics from MongoDB (Admin only).
 */
export const getPlatformStats = asyncHandler(async (_req, res) => {
  const [
    totalCustomers,
    totalProviders,
    pendingProviders,
    approvedProviders,
    rejectedProviders,
    totalCategories,
    activeServices,
    bookingStats,
    revenueStats,
    reviewStats,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'provider' }),
    User.countDocuments({ role: 'provider', providerApprovalStatus: 'pending' }),
    User.countDocuments({ role: 'provider', providerApprovalStatus: 'approved' }),
    User.countDocuments({ role: 'provider', providerApprovalStatus: 'rejected' }),
    Category.countDocuments({ isActive: true }),
    Service.countDocuments({ isActive: true }),
    Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Booking.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalPrice' }, count: { $sum: 1 } } },
    ]),
    Review.aggregate([
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          averageRating: { $avg: '$rating' },
        },
      },
    ]),
  ]);

  const bookingsByStatus = {
    pending: 0,
    accepted: 0,
    rejected: 0,
    in_progress: 0,
    completed: 0,
    cancelled: 0,
  };

  let totalBookings = 0;
  for (const row of bookingStats) {
    bookingsByStatus[row._id] = row.count;
    totalBookings += row.count;
  }

  res.status(200).json({
    success: true,
    data: {
      users: {
        customers: totalCustomers,
        providers: totalProviders,
        providerApprovals: {
          pending: pendingProviders,
          approved: approvedProviders,
          rejected: rejectedProviders,
        },
      },
      catalog: {
        activeCategories: totalCategories,
        activeServices,
      },
      bookings: {
        total: totalBookings,
        byStatus: bookingsByStatus,
      },
      revenue: {
        totalCompletedRevenue: revenueStats[0]?.totalRevenue || 0,
        completedBookingsCount: revenueStats[0]?.count || 0,
      },
      reviews: {
        totalReviews: reviewStats[0]?.totalReviews || 0,
        averageRating: reviewStats[0]
          ? Number(reviewStats[0].averageRating.toFixed(2))
          : 0,
      },
    },
  });
});

/**
 * Lists all customer reviews for platform moderation and monitoring (Admin only).
 */
export const getAllReviewsForAdmin = asyncHandler(async (req, res) => {
  const { rating } = req.query;
  const { page, limit, skip } = parsePagination(req.query);

  const filter = {};
  if (rating !== undefined && rating !== '') {
    const num = Number(rating);
    if (Number.isNaN(num) || num < 1 || num > 5) {
      throw new ApiError(400, 'Rating filter must be between 1 and 5.');
    }
    filter.rating = num;
  }

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('customer', 'name email')
      .populate('provider', 'name email')
      .populate('booking', 'bookingDate totalPrice status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      reviews,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
});

/**
 * Removes an inappropriate review and recalculates provider rating metrics (Admin only).
 */
export const deleteReviewByAdmin = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'review');

  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  const providerId = review.provider;
  await review.deleteOne();
  await recalculateProviderRating(providerId);

  res.status(200).json({
    success: true,
    message: 'Review removed and provider rating updated.',
  });
});
