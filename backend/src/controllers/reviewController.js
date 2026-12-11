import Booking from '../models/Booking.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Review from '../models/Review.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { assertValidObjectId, parsePagination } from '../utils/validators.js';

/**
 * Recalculates and persists a provider's average rating and total review count.
 */
export const recalculateProviderRating = async (providerId) => {
  const stats = await Review.aggregate([
    { $match: { provider: providerId } },
    {
      $group: {
        _id: '$provider',
        avgRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  const rating = stats.length > 0 ? Number(stats[0].avgRating.toFixed(2)) : 0;
  const totalReviews = stats.length > 0 ? stats[0].totalReviews : 0;

  await ProviderProfile.findOneAndUpdate(
    { user: providerId },
    { rating, totalReviews },
    { upsert: true, new: true }
  );

  return { rating, totalReviews };
};

/**
 * Submits a customer review for a completed booking and updates provider rating metrics.
 */
export const createReview = asyncHandler(async (req, res) => {
  const { bookingId, booking: bookingAlias, rating, comment = '' } = req.body;
  const targetBookingId = bookingId || bookingAlias;

  if (!targetBookingId || rating === undefined) {
    throw new ApiError(400, 'Booking ID and rating are required.');
  }

  assertValidObjectId(targetBookingId, 'booking');

  const numericRating = Number(rating);
  if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    throw new ApiError(400, 'Rating must be a number between 1 and 5.');
  }

  const booking = await Booking.findById(targetBookingId);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  if (booking.customer.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only submit reviews for your own bookings.');
  }

  if (booking.status !== 'completed') {
    throw new ApiError(400, 'Reviews can only be submitted after the booking is completed.');
  }

  const existingReview = await Review.findOne({ booking: booking._id });
  if (existingReview) {
    throw new ApiError(409, 'A review has already been submitted for this booking.');
  }

  const review = await Review.create({
    customer: req.user._id,
    provider: booking.provider,
    booking: booking._id,
    rating: numericRating,
    comment: typeof comment === 'string' ? comment.trim() : '',
  });

  const providerRating = await recalculateProviderRating(booking.provider);

  await review.populate([
    { path: 'customer', select: 'name profileImage' },
    { path: 'provider', select: 'name profileImage' },
  ]);

  res.status(201).json({
    success: true,
    message: 'Review submitted successfully.',
    data: {
      review,
      providerRating,
    },
  });
});

/**
 * Lists paginated reviews for a specific service provider.
 */
export const getProviderReviews = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.providerId, 'provider');
  const { page, limit, skip } = parsePagination(req.query);

  const filter = { provider: req.params.providerId };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('customer', 'name profileImage')
      .populate('booking', 'bookingDate service')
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
 * Lists reviews submitted by the authenticated customer.
 */
export const getMyReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);

  const filter = { customer: req.user._id };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('provider', 'name profileImage')
      .populate('booking', 'bookingDate service totalPrice')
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
