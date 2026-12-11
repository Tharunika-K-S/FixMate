import mongoose from 'mongoose';

const availabilitySchema = new mongoose.Schema(
  {
    days: {
      type: [String],
      default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    },
    startTime: {
      type: String,
      trim: true,
      default: '08:00',
    },
    endTime: {
      type: String,
      trim: true,
      default: '20:00',
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const documentsSchema = new mongoose.Schema(
  {
    idProof: {
      type: String,
      trim: true,
      default: '',
    },
    certificate: {
      type: String,
      trim: true,
      default: '',
    },
    experienceProof: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { _id: false }
);

const providerProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Provider user reference is required'],
      unique: true,
    },
    primaryCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    serviceCategoryName: {
      type: String,
      trim: true,
      default: '',
    },
    experience: {
      type: Number,
      default: 0,
      min: [0, 'Experience cannot be negative'],
      max: [60, 'Experience cannot exceed 60 years'],
    },
    skills: {
      type: [String],
      default: [],
      set: (items) =>
        Array.isArray(items) ? items.map((s) => String(s).trim()).filter(Boolean) : [],
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1000, 'Bio cannot exceed 1000 characters'],
      default: '',
    },
    expectedCharges: {
      type: Number,
      default: 0,
      min: [0, 'Expected charges cannot be negative'],
    },
    country: {
      type: String,
      trim: true,
      default: 'India',
    },
    state: {
      type: String,
      trim: true,
      default: 'Tamil Nadu',
    },
    city: {
      type: String,
      trim: true,
      default: '',
    },
    area: {
      type: String,
      trim: true,
      default: '',
    },
    serviceAreas: {
      type: [String],
      default: [],
      set: (items) =>
        Array.isArray(items) ? items.map((s) => String(s).trim()).filter(Boolean) : [],
    },
    availability: {
      type: availabilitySchema,
      default: () => ({}),
    },
    documents: {
      type: documentsSchema,
      select: false,
      default: () => ({}),
    },
    rating: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be below 0'],
      max: [5, 'Rating cannot exceed 5'],
    },
    totalReviews: {
      type: Number,
      default: 0,
      min: [0, 'Total reviews cannot be negative'],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

providerProfileSchema.index({ isVerified: 1, rating: -1 });
providerProfileSchema.index({ city: 1, area: 1 });
providerProfileSchema.index({ serviceAreas: 1 });

const ProviderProfile = mongoose.model('ProviderProfile', providerProfileSchema);

export default ProviderProfile;
