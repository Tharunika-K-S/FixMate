import Category from '../models/Category.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Review from '../models/Review.js';
import Service from '../models/Service.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { assertValidObjectId, parsePagination } from '../utils/validators.js';

const formatProviderSummary = (userDoc, profileDoc) => ({
  _id: userDoc._id,
  name: userDoc.name,
  profileImage: userDoc.profileImage || '',
  address: userDoc.address || '',
  country: profileDoc?.country || userDoc.country || 'India',
  state: profileDoc?.state || userDoc.state || 'Tamil Nadu',
  city: profileDoc?.city || userDoc.city || '',
  area: profileDoc?.area || userDoc.area || '',
  providerApprovalStatus: userDoc.providerApprovalStatus,
  primaryCategory: profileDoc?.primaryCategory || null,
  serviceCategoryName: profileDoc?.serviceCategoryName || '',
  experience: profileDoc?.experience ?? 0,
  skills: profileDoc?.skills ?? [],
  bio: profileDoc?.bio ?? '',
  expectedCharges: profileDoc?.expectedCharges ?? 0,
  serviceAreas: profileDoc?.serviceAreas ?? [],
  availability: profileDoc?.availability ?? {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    startTime: '08:00',
    endTime: '20:00',
    isAvailable: true,
  },
  rating: profileDoc?.rating ?? 0,
  totalReviews: profileDoc?.totalReviews ?? 0,
  isVerified: profileDoc?.isVerified ?? false,
});

/**
 * Lists approved, active service providers with location, category, skill, and rating filters.
 */
export const getProviders = asyncHandler(async (req, res) => {
  const { search, q, skill, serviceArea, state, city, area, category, minRating } = req.query;
  const { page, limit, skip } = parsePagination(req.query);

  const approvedUsers = await User.find({
    role: 'provider',
    providerApprovalStatus: 'approved',
    isActive: true,
  })
    .select('name profileImage address country state city area providerApprovalStatus createdAt')
    .sort({ createdAt: -1 });

  const userIds = approvedUsers.map((u) => u._id);
  const profiles = await ProviderProfile.find({ user: { $in: userIds } }).populate(
    'primaryCategory',
    'name'
  );
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  let categoryProviderSet = null;
  if (category) {
    assertValidObjectId(category, 'category');
    const matchingServices = await Service.find({
      category,
      isActive: true,
      provider: { $in: userIds },
    }).select('provider');
    categoryProviderSet = new Set(matchingServices.map((s) => s.provider.toString()));
  }

  const keyword = (search || q || '').trim().toLowerCase();
  const stateFilter = (state || '').trim().toLowerCase();
  const cityFilter = (city || serviceArea || '').trim().toLowerCase();
  const areaFilter = (area || '').trim().toLowerCase();
  const skillFilter = (skill || '').trim().toLowerCase();
  const minRatingNum = minRating !== undefined && minRating !== '' ? Number(minRating) : 0;

  if (Number.isNaN(minRatingNum) || minRatingNum < 0 || minRatingNum > 5) {
    throw new ApiError(400, 'minRating must be a number between 0 and 5.');
  }

  let combined = approvedUsers.map((u) =>
    formatProviderSummary(u, profileMap.get(u._id.toString()))
  );

  if (category) {
    combined = combined.filter((p) => {
      const primId = p.primaryCategory?._id?.toString() || p.primaryCategory?.toString();
      return primId === String(category) || categoryProviderSet?.has(p._id.toString());
    });
  }

  if (keyword) {
    combined = combined.filter(
      (p) =>
        p.name.toLowerCase().includes(keyword) ||
        p.bio.toLowerCase().includes(keyword) ||
        p.serviceCategoryName.toLowerCase().includes(keyword) ||
        p.skills.some((s) => s.toLowerCase().includes(keyword))
    );
  }

  if (skillFilter) {
    combined = combined.filter((p) =>
      p.skills.some((s) => s.toLowerCase().includes(skillFilter))
    );
  }

  if (stateFilter) {
    combined = combined.filter((p) => p.state.toLowerCase().includes(stateFilter));
  }

  if (cityFilter) {
    combined = combined.filter(
      (p) =>
        p.city.toLowerCase().includes(cityFilter) ||
        p.address.toLowerCase().includes(cityFilter) ||
        p.serviceAreas.some((a) => a.toLowerCase().includes(cityFilter))
    );
  }

  if (areaFilter) {
    combined = combined.filter(
      (p) =>
        p.area.toLowerCase().includes(areaFilter) ||
        p.address.toLowerCase().includes(areaFilter) ||
        p.serviceAreas.some((a) => a.toLowerCase().includes(areaFilter))
    );
  }

  if (minRatingNum > 0) {
    combined = combined.filter((p) => p.rating >= minRatingNum);
  }

  combined.sort((a, b) => b.rating - a.rating || b.totalReviews - a.totalReviews);

  const total = combined.length;
  const paginated = combined.slice(skip, skip + limit);

  res.status(200).json({
    success: true,
    data: {
      providers: paginated,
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
 * Returns full public profile, active services, and recent reviews for an approved provider.
 */
export const getProviderById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'provider');

  const user = await User.findOne({
    _id: req.params.id,
    role: 'provider',
    isActive: true,
    providerApprovalStatus: 'approved',
  }).select('name profileImage address country state city area providerApprovalStatus createdAt');

  if (!user) {
    throw new ApiError(404, 'Approved service provider not found.');
  }

  const [profile, services, reviews] = await Promise.all([
    ProviderProfile.findOne({ user: user._id }).populate('primaryCategory', 'name'),
    Service.find({ provider: user._id, isActive: true })
      .populate('category', 'name image')
      .sort({ createdAt: -1 }),
    Review.find({ provider: user._id })
      .populate('customer', 'name profileImage')
      .sort({ createdAt: -1 })
      .limit(10),
  ]);

  res.status(200).json({
    success: true,
    data: {
      provider: formatProviderSummary(user, profile),
      services,
      reviews,
    },
  });
});

/**
 * Returns the authenticated provider's full profile including their own verification document refs.
 */
export const getMyProviderProfile = asyncHandler(async (req, res) => {
  const profile = await ProviderProfile.findOne({ user: req.user._id })
    .select('+documents')
    .populate('primaryCategory', 'name');

  res.status(200).json({
    success: true,
    data: {
      provider: {
        ...formatProviderSummary(req.user, profile),
        email: req.user.email,
        phone: req.user.phone,
        documents: profile?.documents || { idProof: '', certificate: '', experienceProof: '' },
      },
    },
  });
});

/**
 * Allows the authenticated provider to update their profile details, location, documents, and availability.
 */
export const updateMyProviderProfile = asyncHandler(async (req, res) => {
  const {
    experience,
    skills,
    bio,
    serviceAreas,
    availability,
    name,
    phone,
    address,
    profileImage,
    country,
    state,
    city,
    area,
    primaryCategory,
    serviceCategoryName,
    expectedCharges,
    documents,
  } = req.body;

  if (experience !== undefined) {
    const expNum = Number(experience);
    if (Number.isNaN(expNum) || expNum < 0 || expNum > 60) {
      throw new ApiError(400, 'Experience must be a number between 0 and 60.');
    }
  }

  if (expectedCharges !== undefined) {
    const chargeNum = Number(expectedCharges);
    if (Number.isNaN(chargeNum) || chargeNum < 0) {
      throw new ApiError(400, 'Expected charges must be a non-negative number.');
    }
  }

  if (skills !== undefined && !Array.isArray(skills)) {
    throw new ApiError(400, 'Skills must be an array of strings.');
  }

  if (serviceAreas !== undefined && !Array.isArray(serviceAreas)) {
    throw new ApiError(400, 'Service areas must be an array of strings.');
  }

  const userUpdates = {};
  if (name !== undefined) {
    if (!String(name).trim()) throw new ApiError(400, 'Name cannot be empty.');
    userUpdates.name = String(name).trim();
  }
  if (phone !== undefined) {
    if (!String(phone).trim()) throw new ApiError(400, 'Phone cannot be empty.');
    userUpdates.phone = String(phone).trim();
  }
  if (address !== undefined) userUpdates.address = String(address).trim();
  if (profileImage !== undefined) userUpdates.profileImage = String(profileImage).trim();
  if (country !== undefined) userUpdates.country = String(country).trim() || 'India';
  if (state !== undefined) userUpdates.state = String(state).trim() || 'Tamil Nadu';
  if (city !== undefined) userUpdates.city = String(city).trim();
  if (area !== undefined) userUpdates.area = String(area).trim();

  let updatedUser = req.user;
  if (Object.keys(userUpdates).length > 0) {
    updatedUser = await User.findByIdAndUpdate(req.user._id, userUpdates, {
      new: true,
      runValidators: true,
    });
  }

  let profile = await ProviderProfile.findOne({ user: req.user._id }).select('+documents');
  if (!profile) {
    profile = new ProviderProfile({ user: req.user._id });
  }

  if (primaryCategory !== undefined) {
    if (primaryCategory === '' || primaryCategory === null) {
      profile.primaryCategory = null;
    } else {
      assertValidObjectId(primaryCategory, 'category');
      const catDoc = await Category.findById(primaryCategory);
      if (!catDoc) throw new ApiError(400, 'Selected service category not found.');
      profile.primaryCategory = catDoc._id;
      if (serviceCategoryName === undefined) {
        profile.serviceCategoryName = catDoc.name;
      }
    }
  }

  if (serviceCategoryName !== undefined) {
    profile.serviceCategoryName = String(serviceCategoryName).trim();
  }
  if (experience !== undefined) profile.experience = Number(experience);
  if (expectedCharges !== undefined) profile.expectedCharges = Number(expectedCharges);
  if (skills !== undefined) profile.skills = skills;
  if (bio !== undefined) profile.bio = String(bio).trim();
  if (country !== undefined) profile.country = String(country).trim() || 'India';
  if (state !== undefined) profile.state = String(state).trim() || 'Tamil Nadu';
  if (city !== undefined) profile.city = String(city).trim();
  if (area !== undefined) profile.area = String(area).trim();
  if (serviceAreas !== undefined) profile.serviceAreas = serviceAreas;

  if (documents && typeof documents === 'object') {
    profile.documents = {
      idProof:
        documents.idProof !== undefined
          ? String(documents.idProof).trim()
          : profile.documents?.idProof || '',
      certificate:
        documents.certificate !== undefined
          ? String(documents.certificate).trim()
          : profile.documents?.certificate || '',
      experienceProof:
        documents.experienceProof !== undefined
          ? String(documents.experienceProof).trim()
          : profile.documents?.experienceProof || '',
    };
  }

  if (availability !== undefined && typeof availability === 'object' && availability !== null) {
    profile.availability = {
      days: Array.isArray(availability.days)
        ? availability.days.map((d) => String(d).trim()).filter(Boolean)
        : profile.availability.days,
      startTime:
        availability.startTime !== undefined
          ? String(availability.startTime).trim()
          : profile.availability.startTime,
      endTime:
        availability.endTime !== undefined
          ? String(availability.endTime).trim()
          : profile.availability.endTime,
      isAvailable:
        availability.isAvailable !== undefined
          ? Boolean(availability.isAvailable)
          : profile.availability.isAvailable,
    };
  }

  await profile.save();

  res.status(200).json({
    success: true,
    message: 'Provider profile updated successfully.',
    data: {
      provider: formatProviderSummary(updatedUser, profile),
    },
  });
});

/**
 * Lists all services (active and inactive) belonging to the authenticated provider.
 */
export const getMyProviderServices = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);

  const [services, total] = await Promise.all([
    Service.find({ provider: req.user._id })
      .populate('category', 'name image isActive')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Service.countDocuments({ provider: req.user._id }),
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
 * Approves or rejects a service provider account (Admin only).
 */
export const updateProviderApproval = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'provider');

  const { status } = req.body;
  const allowedStatuses = ['approved', 'rejected', 'pending'];
  if (!status || !allowedStatuses.includes(status)) {
    throw new ApiError(400, 'Approval status must be approved, rejected, or pending.');
  }

  const providerUser = await User.findOne({ _id: req.params.id, role: 'provider' });
  if (!providerUser) {
    throw new ApiError(404, 'Service provider not found.');
  }

  providerUser.providerApprovalStatus = status;
  await providerUser.save();

  const profile = await ProviderProfile.findOneAndUpdate(
    { user: providerUser._id },
    { isVerified: status === 'approved' },
    { new: true, upsert: true }
  );

  res.status(200).json({
    success: true,
    message: `Provider approval status updated to ${status}.`,
    data: {
      provider: {
        ...providerUser.toJSON(),
        profile,
      },
    },
  });
});
