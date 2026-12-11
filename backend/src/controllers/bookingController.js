import Booking, { BOOKING_STATUSES } from '../models/Booking.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Service from '../models/Service.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { assertValidObjectId, parsePagination } from '../utils/validators.js';

const PROVIDER_TRANSITIONS = {
  pending: ['accepted', 'rejected'],
  accepted: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
};

const CUSTOMER_CANCELLABLE_STATES = ['pending', 'accepted'];

/**
 * Creates a new service booking for a customer.
 * Provider ID and price are derived strictly from the database service document.
 */
export const createBooking = asyncHandler(async (req, res) => {
  const {
    serviceId,
    service: serviceAlias,
    bookingDate,
    bookingTime,
    address,
    city = '',
    area = '',
    description = '',
  } = req.body;

  const targetServiceId = serviceId || serviceAlias;
  if (!targetServiceId || !bookingDate || !bookingTime?.trim() || !address?.trim()) {
    throw new ApiError(400, 'Service, booking date, booking time, and address are required.');
  }

  assertValidObjectId(targetServiceId, 'service');

  const parsedDate = new Date(bookingDate);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new ApiError(400, 'Invalid booking date format.');
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const bookingIso = parsedDate.toISOString().slice(0, 10);
  if (bookingIso < todayIso) {
    throw new ApiError(400, 'Booking date cannot be in the past.');
  }

  const serviceDoc = await Service.findById(targetServiceId);
  if (!serviceDoc || !serviceDoc.isActive) {
    throw new ApiError(404, 'Requested service was not found or is currently inactive.');
  }

  const providerUser = await User.findById(serviceDoc.provider);
  if (
    !providerUser ||
    providerUser.role !== 'provider' ||
    !providerUser.isActive ||
    providerUser.providerApprovalStatus !== 'approved'
  ) {
    throw new ApiError(
      403,
      'This service cannot be booked because the provider is not approved or active.'
    );
  }

  if (providerUser._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot book your own service.');
  }

  const providerProfile = await ProviderProfile.findOne({ user: providerUser._id });
  if (providerProfile && providerProfile.availability?.isAvailable === false) {
    throw new ApiError(400, 'This service provider is currently unavailable for bookings.');
  }

  const booking = await Booking.create({
    customer: req.user._id,
    provider: providerUser._id,
    service: serviceDoc._id,
    bookingDate: parsedDate,
    bookingTime: bookingTime.trim(),
    address: address.trim(),
    city: typeof city === 'string' && city.trim() ? city.trim() : req.user.city || '',
    area: typeof area === 'string' && area.trim() ? area.trim() : req.user.area || '',
    description: typeof description === 'string' ? description.trim() : '',
    totalPrice: serviceDoc.price,
    status: 'pending',
    paymentStatus: 'pending',
  });

  await booking.populate([
    { path: 'service', select: 'title price duration image' },
    { path: 'provider', select: 'name phone profileImage' },
    { path: 'customer', select: 'name email phone' },
  ]);

  res.status(201).json({
    success: true,
    message: 'Service booking created successfully.',
    data: { booking },
  });
});

/**
 * Lists bookings belonging to the authenticated customer.
 */
export const getMyBookings = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const { page, limit, skip } = parsePagination(req.query);

  const filter = { customer: req.user._id };
  if (status) {
    if (!BOOKING_STATUSES.includes(status)) {
      throw new ApiError(400, 'Invalid booking status filter.');
    }
    filter.status = status;
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('service', 'title price duration image')
      .populate('provider', 'name phone profileImage address')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      bookings,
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
 * Lists bookings assigned to the authenticated service provider.
 */
export const getProviderBookings = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const { page, limit, skip } = parsePagination(req.query);

  const filter = { provider: req.user._id };
  if (status) {
    if (!BOOKING_STATUSES.includes(status)) {
      throw new ApiError(400, 'Invalid booking status filter.');
    }
    filter.status = status;
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('service', 'title price duration image')
      .populate('customer', 'name phone email address profileImage')
      .sort({ bookingDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      bookings,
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
 * Lists all bookings across the platform (Admin only).
 */
export const getAllBookings = asyncHandler(async (req, res) => {
  const { status, provider, customer } = req.query;
  const { page, limit, skip } = parsePagination(req.query);

  const filter = {};
  if (status) {
    if (!BOOKING_STATUSES.includes(status)) {
      throw new ApiError(400, 'Invalid booking status filter.');
    }
    filter.status = status;
  }
  if (provider) {
    assertValidObjectId(provider, 'provider');
    filter.provider = provider;
  }
  if (customer) {
    assertValidObjectId(customer, 'customer');
    filter.customer = customer;
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('service', 'title price duration')
      .populate('customer', 'name email phone')
      .populate('provider', 'name email phone providerApprovalStatus')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: {
      bookings,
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
 * Fetches a single booking. Only the customer, assigned provider, or an admin may view it.
 */
export const getBookingById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'booking');

  const booking = await Booking.findById(req.params.id)
    .populate('service', 'title description price duration image')
    .populate('customer', 'name email phone address profileImage')
    .populate('provider', 'name email phone address profileImage providerApprovalStatus');

  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  const userId = req.user._id.toString();
  const isOwner =
    booking.customer._id.toString() === userId || booking.provider._id.toString() === userId;

  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You do not have permission to view this booking.');
  }

  res.status(200).json({
    success: true,
    data: { booking },
  });
});

/**
 * Updates booking status with strict ownership and state-transition enforcement.
 */
export const updateBookingStatus = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'booking');

  const { status: nextStatus } = req.body;
  if (!nextStatus || !BOOKING_STATUSES.includes(nextStatus)) {
    throw new ApiError(400, `Status must be one of: ${BOOKING_STATUSES.join(', ')}.`);
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  const userId = req.user._id.toString();

  if (req.user.role === 'customer') {
    if (booking.customer.toString() !== userId) {
      throw new ApiError(403, 'You can only update your own bookings.');
    }
    if (nextStatus !== 'cancelled') {
      throw new ApiError(403, 'Customers may only cancel eligible bookings.');
    }
    if (!CUSTOMER_CANCELLABLE_STATES.includes(booking.status)) {
      throw new ApiError(
        400,
        `Cannot cancel a booking that is already ${booking.status.replace('_', ' ')}.`
      );
    }
  } else if (req.user.role === 'provider') {
    if (booking.provider.toString() !== userId) {
      throw new ApiError(403, 'Only the assigned service provider can update this booking.');
    }
    const allowedNext = PROVIDER_TRANSITIONS[booking.status] || [];
    if (!allowedNext.includes(nextStatus)) {
      throw new ApiError(
        400,
        `Invalid status transition from '${booking.status}' to '${nextStatus}'.`
      );
    }
  } else if (req.user.role === 'admin') {
    if (booking.status === nextStatus) {
      throw new ApiError(400, `Booking is already in '${nextStatus}' status.`);
    }
  } else {
    throw new ApiError(403, 'Unauthorized role.');
  }

  booking.status = nextStatus;

  if (nextStatus === 'completed') {
    booking.paymentStatus = 'paid';
  } else if (nextStatus === 'cancelled' && booking.paymentStatus === 'paid') {
    booking.paymentStatus = 'refunded';
  }

  await booking.save();
  await booking.populate([
    { path: 'service', select: 'title price duration' },
    { path: 'customer', select: 'name email phone' },
    { path: 'provider', select: 'name email phone' },
  ]);

  res.status(200).json({
    success: true,
    message: `Booking status updated to ${nextStatus}.`,
    data: { booking },
  });
});
