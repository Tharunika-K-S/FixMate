import Category from '../models/Category.js';
import ProviderProfile from '../models/ProviderProfile.js';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateToken } from '../utils/tokenUtils.js';
import { assertValidObjectId } from '../utils/validators.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PUBLIC_ROLES = ['customer', 'provider'];

/**
 * Registers a new customer or service provider account.
 * Public registration as admin is strictly prohibited.
 */
export const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    phone,
    password,
    role = 'customer',
    address = '',
    profileImage = '',
    country = 'India',
    state = 'Tamil Nadu',
    city = '',
    area = '',
    primaryCategory,
    serviceCategoryName = '',
    skills,
    experience = 0,
    bio = '',
    expectedCharges = 0,
    serviceAreas,
    availability,
    documents,
  } = req.body;

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof phone !== 'string' ||
    typeof password !== 'string' ||
    !name.trim() ||
    !email.trim() ||
    !phone.trim() ||
    !password
  ) {
    throw new ApiError(400, 'Name, email, phone, and password are required.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new ApiError(400, 'Please provide a valid email address.');
  }

  if (typeof password !== 'string' || password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters long.');
  }

  const requestedRole = String(role).trim().toLowerCase();
  if (requestedRole === 'admin') {
    throw new ApiError(403, 'Public registration as admin is not allowed.');
  }

  if (!PUBLIC_ROLES.includes(requestedRole)) {
    throw new ApiError(400, 'Role must be either customer or provider.');
  }

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const cleanCity = typeof city === 'string' ? city.trim() : '';
  const cleanArea = typeof area === 'string' ? area.trim() : '';
  const cleanState = typeof state === 'string' && state.trim() ? state.trim() : 'Tamil Nadu';
  const cleanCountry = typeof country === 'string' && country.trim() ? country.trim() : 'India';

  let resolvedCategoryId = null;
  let resolvedCategoryName = typeof serviceCategoryName === 'string' ? serviceCategoryName.trim() : '';

  if (requestedRole === 'provider' && primaryCategory) {
    assertValidObjectId(primaryCategory, 'category');
    const catDoc = await Category.findById(primaryCategory);
    if (!catDoc) {
      throw new ApiError(400, 'Selected service category does not exist.');
    }
    resolvedCategoryId = catDoc._id;
    if (!resolvedCategoryName) resolvedCategoryName = catDoc.name;
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    password,
    role: requestedRole,
    address: typeof address === 'string' ? address.trim() : '',
    profileImage: typeof profileImage === 'string' ? profileImage.trim() : '',
    country: cleanCountry,
    state: cleanState,
    city: cleanCity,
    area: cleanArea,
    providerApprovalStatus: requestedRole === 'provider' ? 'pending' : 'approved',
  });

  if (requestedRole === 'provider') {
    const normalizedSkills = Array.isArray(skills)
      ? skills
      : typeof skills === 'string'
        ? skills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [];

    const normalizedAreas = Array.isArray(serviceAreas) && serviceAreas.length > 0
      ? serviceAreas
      : [cleanArea && cleanCity ? `${cleanArea}, ${cleanCity}` : '', cleanCity]
          .filter(Boolean);

    const safeDocs =
      documents && typeof documents === 'object'
        ? {
            idProof: typeof documents.idProof === 'string' ? documents.idProof.trim() : '',
            certificate:
              typeof documents.certificate === 'string' ? documents.certificate.trim() : '',
            experienceProof:
              typeof documents.experienceProof === 'string' ? documents.experienceProof.trim() : '',
          }
        : {};

    const safeAvailability =
      availability && typeof availability === 'object'
        ? {
            days: Array.isArray(availability.days) && availability.days.length > 0
              ? availability.days
              : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
            startTime: availability.startTime || '08:00',
            endTime: availability.endTime || '20:00',
            isAvailable:
              availability.isAvailable !== undefined ? Boolean(availability.isAvailable) : true,
          }
        : undefined;

    await ProviderProfile.create({
      user: user._id,
      primaryCategory: resolvedCategoryId,
      serviceCategoryName: resolvedCategoryName,
      experience: Math.max(Number(experience) || 0, 0),
      skills: normalizedSkills,
      bio: typeof bio === 'string' ? bio.trim() : '',
      expectedCharges: Math.max(Number(expectedCharges) || 0, 0),
      country: cleanCountry,
      state: cleanState,
      city: cleanCity,
      area: cleanArea,
      serviceAreas: normalizedAreas,
      ...(safeAvailability ? { availability: safeAvailability } : {}),
      documents: safeDocs,
      isVerified: false,
    });
  }

  const token = generateToken(user);

  res.status(201).json({
    success: true,
    message:
      requestedRole === 'provider'
        ? 'Provider application submitted successfully and is pending admin approval.'
        : 'Customer account registered successfully.',
    data: {
      user,
      token,
    },
  });
});

/**
 * Authenticates an existing user and returns a signed JWT.
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    !password
  ) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new ApiError(400, 'Please provide a valid email address.');
  }

  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact support.');
  }

  const token = generateToken(user);

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: {
      user: user.toJSON(),
      token,
    },
  });
});

/**
 * Returns the currently authenticated user's profile.
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
});

/**
 * Stateless JWT logout acknowledgement endpoint.
 */
export const logout = asyncHandler(async (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

/**
 * Allows the authenticated user to update their personal profile and Indian address details.
 */
export const updateMyProfile = asyncHandler(async (req, res) => {
  const { name, phone, country, state, city, area, address, profileImage } = req.body;

  const updates = {};
  if (name !== undefined) {
    if (!String(name).trim() || String(name).trim().length < 2) {
      throw new ApiError(400, 'Name must be at least 2 characters.');
    }
    updates.name = String(name).trim();
  }
  if (phone !== undefined) {
    if (!String(phone).trim()) {
      throw new ApiError(400, 'Phone number cannot be empty.');
    }
    updates.phone = String(phone).trim();
  }
  if (country !== undefined) updates.country = String(country).trim() || 'India';
  if (state !== undefined) updates.state = String(state).trim() || 'Tamil Nadu';
  if (city !== undefined) updates.city = String(city).trim();
  if (area !== undefined) updates.area = String(area).trim();
  if (address !== undefined) updates.address = String(address).trim();
  if (profileImage !== undefined) updates.profileImage = String(profileImage).trim();

  const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user: updatedUser },
  });
});
