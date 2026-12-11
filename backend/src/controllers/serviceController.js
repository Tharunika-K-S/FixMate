import Category from '../models/Category.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Service from '../models/Service.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { assertValidObjectId, parsePagination } from '../utils/validators.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Public catalog listing of active services from approved providers with location, search, filters, and pagination.
 */
export const getServices = asyncHandler(async (req, res) => {
  const {
    search,
    q,
    category,
    provider,
    minPrice,
    maxPrice,
    minRating,
    location,
    state,
    city,
    area,
    sort = 'newest',
  } = req.query;
  const { page, limit, skip } = parsePagination(req.query);

  const approvedProviders = await User.find({
    role: 'provider',
    providerApprovalStatus: 'approved',
    isActive: true,
  }).select('_id address state city area');

  let eligibleIds = approvedProviders.map((p) => p._id);
  const profiles = await ProviderProfile.find({ user: { $in: eligibleIds } });
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));
  const userMap = new Map(approvedProviders.map((u) => [u._id.toString(), u]));

  if (minRating !== undefined && minRating !== '') {
    const ratingThreshold = Number(minRating);
    if (Number.isNaN(ratingThreshold) || ratingThreshold < 0 || ratingThreshold > 5) {
      throw new ApiError(400, 'Invalid minRating value.');
    }
    if (ratingThreshold > 0) {
      eligibleIds = eligibleIds.filter((id) => {
        const prof = profileMap.get(id.toString());
        return (prof?.rating ?? 0) >= ratingThreshold;
      });
    }
  }

  const filter = {
    isActive: true,
    provider: { $in: eligibleIds },
  };

  if (category) {
    assertValidObjectId(category, 'category');
    filter.category = category;
  }

  if (provider) {
    assertValidObjectId(provider, 'provider');
    const isApproved = eligibleIds.some((id) => id.toString() === String(provider));
    if (!isApproved) {
      return res.status(200).json({
        success: true,
        data: {
          services: [],
          pagination: { total: 0, page, limit, totalPages: 0 },
        },
      });
    }
    filter.provider = provider;
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);
      if (Number.isNaN(min) || min < 0) throw new ApiError(400, 'Invalid minPrice value.');
      filter.price.$gte = min;
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);
      if (Number.isNaN(max) || max < 0) throw new ApiError(400, 'Invalid maxPrice value.');
      filter.price.$lte = max;
    }
  }

  const keyword = (search || q || '').trim();
  if (keyword) {
    const regex = new RegExp(escapeRegex(keyword), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const sortMap = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    newest: { createdAt: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;

  const stateFilter = (state || '').trim().toLowerCase();
  const cityFilter = (city || location || '').trim().toLowerCase();
  const areaFilter = (area || '').trim().toLowerCase();
  const needsInMemoryFilter = Boolean(stateFilter || cityFilter || areaFilter || sort === 'rating');

  let services;
  let total;

  if (needsInMemoryFilter) {
    let matched = await Service.find(filter)
      .populate('category', 'name description image')
      .populate('provider', 'name profileImage address state city area providerApprovalStatus')
      .sort(sort === 'rating' ? { createdAt: -1 } : sortOrder);

    if (stateFilter) {
      matched = matched.filter((srv) => {
        const u = userMap.get(srv.provider?._id?.toString());
        const prof = profileMap.get(srv.provider?._id?.toString());
        const srvState = (srv.state || prof?.state || u?.state || '').toLowerCase();
        return srvState.includes(stateFilter);
      });
    }

    if (cityFilter) {
      matched = matched.filter((srv) => {
        const u = userMap.get(srv.provider?._id?.toString());
        const prof = profileMap.get(srv.provider?._id?.toString());
        const candidates = [
          srv.city || '',
          ...(srv.serviceAreas || []),
          u?.city || '',
          u?.address || '',
          prof?.city || '',
          ...(prof?.serviceAreas || []),
        ];
        return candidates.some((c) => c.toLowerCase().includes(cityFilter));
      });
    }

    if (areaFilter) {
      matched = matched.filter((srv) => {
        const u = userMap.get(srv.provider?._id?.toString());
        const prof = profileMap.get(srv.provider?._id?.toString());
        const candidates = [
          ...(srv.serviceAreas || []),
          u?.area || '',
          u?.address || '',
          prof?.area || '',
          ...(prof?.serviceAreas || []),
        ];
        return candidates.some((c) => c.toLowerCase().includes(areaFilter));
      });
    }

    if (sort === 'rating') {
      matched.sort((a, b) => {
        const rA = profileMap.get(a.provider?._id?.toString())?.rating ?? 0;
        const rB = profileMap.get(b.provider?._id?.toString())?.rating ?? 0;
        return rB - rA;
      });
    }

    total = matched.length;
    services = matched.slice(skip, skip + limit);
  } else {
    [services, total] = await Promise.all([
      Service.find(filter)
        .populate('category', 'name description image')
        .populate('provider', 'name profileImage address state city area providerApprovalStatus')
        .sort(sortOrder)
        .skip(skip)
        .limit(limit),
      Service.countDocuments(filter),
    ]);
  }

  const enrichedServices = services.map((srv) => {
    const obj = srv.toJSON();
    const prof = profileMap.get(srv.provider?._id?.toString());
    obj.providerProfile = {
      rating: prof?.rating ?? 0,
      totalReviews: prof?.totalReviews ?? 0,
      experience: prof?.experience ?? 0,
      isVerified: prof?.isVerified ?? false,
      state: prof?.state || srv.state || 'Tamil Nadu',
      city: prof?.city || srv.city || '',
      area: prof?.area || '',
      serviceAreas: prof?.serviceAreas ?? [],
    };
    return obj;
  });

  res.status(200).json({
    success: true,
    data: {
      services: enrichedServices,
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
 * Returns a single active service from an approved provider.
 */
export const getServiceById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'service');

  const service = await Service.findById(req.params.id)
    .populate('category', 'name description image isActive')
    .populate(
      'provider',
      'name profileImage address state city area providerApprovalStatus isActive'
    );

  if (
    !service ||
    !service.isActive ||
    !service.provider ||
    !service.provider.isActive ||
    service.provider.providerApprovalStatus !== 'approved'
  ) {
    throw new ApiError(404, 'Service not found or currently unavailable.');
  }

  res.status(200).json({
    success: true,
    data: { service },
  });
});

/**
 * Publishes a new service. Only approved providers (or admins assigning to an approved provider) can create.
 */
export const createService = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    price,
    duration,
    image = '',
    isActive = true,
    provider,
    state,
    city,
    serviceAreas,
  } = req.body;

  if (
    !title?.trim() ||
    !description?.trim() ||
    !category ||
    price === undefined ||
    !duration?.trim()
  ) {
    throw new ApiError(400, 'Title, description, category, price, and duration are required.');
  }

  const numericPrice = Number(price);
  if (Number.isNaN(numericPrice) || numericPrice < 0) {
    throw new ApiError(400, 'Price must be a valid non-negative number.');
  }

  assertValidObjectId(category, 'category');
  const categoryDoc = await Category.findById(category);
  if (!categoryDoc || !categoryDoc.isActive) {
    throw new ApiError(400, 'Selected category does not exist or is inactive.');
  }

  let providerUser = req.user;
  if (req.user.role === 'provider') {
    if (req.user.providerApprovalStatus !== 'approved') {
      throw new ApiError(403, 'Only approved service providers can publish services.');
    }
  } else if (req.user.role === 'admin') {
    if (!provider) {
      throw new ApiError(
        400,
        'Admin must specify an approved provider ID when creating a service.'
      );
    }
    assertValidObjectId(provider, 'provider');
    const targetProvider = await User.findById(provider);
    if (
      !targetProvider ||
      targetProvider.role !== 'provider' ||
      targetProvider.providerApprovalStatus !== 'approved' ||
      !targetProvider.isActive
    ) {
      throw new ApiError(400, 'Specified provider must be an active, approved service provider.');
    }
    providerUser = targetProvider;
  }

  const profile = await ProviderProfile.findOne({ user: providerUser._id });
  const resolvedState = state?.trim() || profile?.state || providerUser.state || 'Tamil Nadu';
  const resolvedCity = city?.trim() || profile?.city || providerUser.city || '';
  const resolvedAreas =
    Array.isArray(serviceAreas) && serviceAreas.length > 0
      ? serviceAreas
      : profile?.serviceAreas?.length > 0
        ? profile.serviceAreas
        : resolvedCity
          ? [resolvedCity]
          : [];

  const service = await Service.create({
    title: title.trim(),
    description: description.trim(),
    category: categoryDoc._id,
    provider: providerUser._id,
    price: numericPrice,
    duration: duration.trim(),
    image: typeof image === 'string' ? image.trim() : '',
    state: resolvedState,
    city: resolvedCity,
    serviceAreas: resolvedAreas,
    isActive: Boolean(isActive),
  });

  await service.populate([
    { path: 'category', select: 'name image' },
    { path: 'provider', select: 'name profileImage city area providerApprovalStatus' },
  ]);

  res.status(201).json({
    success: true,
    message: 'Service published successfully.',
    data: { service },
  });
});

/**
 * Updates an existing service. Providers may only update their own services; admins may update any.
 */
export const updateService = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'service');

  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new ApiError(404, 'Service not found.');
  }

  if (req.user.role === 'provider') {
    if (service.provider.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'You can only update your own services.');
    }
    if (req.user.providerApprovalStatus !== 'approved') {
      throw new ApiError(403, 'Only approved providers can modify services.');
    }
  }

  const {
    title,
    description,
    category,
    price,
    duration,
    image,
    isActive,
    state,
    city,
    serviceAreas,
  } = req.body;

  if (title !== undefined) {
    if (!String(title).trim()) throw new ApiError(400, 'Title cannot be empty.');
    service.title = String(title).trim();
  }
  if (description !== undefined) {
    if (!String(description).trim()) throw new ApiError(400, 'Description cannot be empty.');
    service.description = String(description).trim();
  }
  if (category !== undefined) {
    assertValidObjectId(category, 'category');
    const categoryDoc = await Category.findById(category);
    if (!categoryDoc || !categoryDoc.isActive) {
      throw new ApiError(400, 'Selected category does not exist or is inactive.');
    }
    service.category = categoryDoc._id;
  }
  if (price !== undefined) {
    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      throw new ApiError(400, 'Price must be a valid non-negative number.');
    }
    service.price = numericPrice;
  }
  if (duration !== undefined) {
    if (!String(duration).trim()) throw new ApiError(400, 'Duration cannot be empty.');
    service.duration = String(duration).trim();
  }
  if (image !== undefined) service.image = String(image).trim();
  if (state !== undefined) service.state = String(state).trim();
  if (city !== undefined) service.city = String(city).trim();
  if (Array.isArray(serviceAreas)) service.serviceAreas = serviceAreas;
  if (isActive !== undefined) service.isActive = Boolean(isActive);

  await service.save();
  await service.populate([
    { path: 'category', select: 'name image' },
    { path: 'provider', select: 'name profileImage city area providerApprovalStatus' },
  ]);

  res.status(200).json({
    success: true,
    message: 'Service updated successfully.',
    data: { service },
  });
});

/**
 * Deletes a service. Providers may only delete their own services; admins may delete any.
 */
export const deleteService = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'service');

  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new ApiError(404, 'Service not found.');
  }

  if (req.user.role === 'provider' && service.provider.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only delete your own services.');
  }

  await service.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Service deleted successfully.',
  });
});
