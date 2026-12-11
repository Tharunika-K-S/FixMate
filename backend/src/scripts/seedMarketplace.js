import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Booking from '../models/Booking.js';
import Category from '../models/Category.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Service from '../models/Service.js';
import User from '../models/User.js';
import { seedAdmin } from '../utils/seedAdmin.js';

const LEGACY_DEMO_EMAILS = [
  'marcus.chen@fixmate.com',
  'elena.rodriguez@fixmate.com',
  'david.okafor@fixmate.com',
  'sophia.patel@fixmate.com',
  'liam.harper@fixmate.com',
  'natalie.brooks@fixmate.com',
];

const LEGACY_CATEGORY_NAMES = [
  'Plumbing & Leak Repair',
  'Electrical & Wiring',
  'Deep Home Cleaning',
  'Carpentry & Woodwork',
  'Interior Painting',
];

const CATEGORIES_DATA = [
  {
    name: 'Plumbing',
    description:
      'Pipe leakage repair, tap repair, bathroom fitting, water tank repair, and drainage cleaning.',
    image:
      'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Electrical',
    description:
      'Fan installation, switch and socket repair, wiring repair, light installation, and troubleshooting.',
    image:
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'AC and Appliance Repair',
    description:
      'AC servicing and installation, refrigerator repair, washing machine repair, and water purifier service.',
    image:
      'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Carpentry',
    description: 'Door repair, furniture repair, shelf installation, and lock installation.',
    image:
      'https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Cleaning',
    description: 'Home deep cleaning, bathroom cleaning, kitchen cleaning, and sofa cleaning.',
    image:
      'https://images.unsplash.com/photo-1581578731548-c6464f333d0c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Painting',
    description: 'Interior painting, exterior painting, and weatherproof wall finishes.',
    image:
      'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Pest Control',
    description: 'Safe cockroach control, anti-termite treatment, and mosquito control.',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Other Home Services',
    description: 'RO service, CCTV installation, home appliance installation, and handyman support.',
    image:
      'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=80',
  },
];

const PROVIDERS_DATA = [
  {
    name: 'Karthikeyan Sundaram',
    email: 'karthikeyan.plumber@fixmate.in',
    phone: '+91 98422 41101',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Coimbatore',
    area: 'RS Puram',
    address: '42 DB Road, RS Puram, Coimbatore, Tamil Nadu',
    profileImage:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
    categoryName: 'Plumbing',
    profile: {
      experience: 10,
      skills: ['Pipe Leakage Repair', 'Tap & Mixer Repair', 'Bathroom Fitting', 'Drainage Cleaning'],
      bio: 'Experienced Coimbatore plumbing specialist handling concealed pipe leaks, overhead water tank valves, bathroom fittings, and blockage clearing.',
      expectedCharges: 299,
      serviceAreas: ['RS Puram', 'Gandhipuram', 'Peelamedu', 'Saibaba Colony', 'Coimbatore'],
      rating: 4.9,
      totalReviews: 22,
      isVerified: true,
    },
    services: [
      {
        categoryName: 'Plumbing',
        title: 'Pipe Leakage & Tap Repair',
        description:
          'Inspection and repair of leaking PVC/CPVC pipes, washbasin taps, angle valves, and shower mixers.',
        price: 299,
        duration: '60 mins',
        image:
          'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=900&q=80',
      },
      {
        categoryName: 'Plumbing',
        title: 'Bathroom Fitting & Drainage Cleaning',
        description:
          'Complete bathroom sanitary fitting installation, flush tank repair, and pressurized drain cleaning.',
        price: 499,
        duration: '90 mins',
        image:
          'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    name: 'Muruganandam Raj',
    email: 'murugan.electrical@fixmate.in',
    phone: '+91 98401 52202',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    area: 'Anna Nagar',
    address: '18 2nd Avenue, Anna Nagar, Chennai, Tamil Nadu',
    profileImage:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    categoryName: 'Electrical',
    profile: {
      experience: 9,
      skills: ['Fan Installation', 'Switch & Socket Repair', 'Wiring Repair', 'Inverter Setup'],
      bio: 'Licensed Tamil Nadu wireman specializing in ceiling fan mounting, modular switchboards, MCB troubleshooting, and LED lighting.',
      expectedCharges: 249,
      serviceAreas: ['Anna Nagar', 'T. Nagar', 'Adyar', 'Velachery', 'Chennai'],
      rating: 4.9,
      totalReviews: 28,
      isVerified: true,
    },
    services: [
      {
        categoryName: 'Electrical',
        title: 'Ceiling Fan & Light Installation',
        description:
          'Safe mounting and balancing of ceiling fans, exhaust fans, tube lights, and decorative LED fixtures.',
        price: 249,
        duration: '45 mins',
        image:
          'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=80',
      },
      {
        categoryName: 'Electrical',
        title: 'Switchboard, Socket & Wiring Repair',
        description:
          'Replacement of burnt switches, power sockets, MCB fault diagnosis, and internal short-circuit repair.',
        price: 349,
        duration: '60 mins',
        image:
          'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    name: 'Senthil Nathan K.',
    email: 'senthil.hvac@fixmate.in',
    phone: '+91 98430 63303',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Coimbatore',
    area: 'Peelamedu',
    address: '115 Avinashi Road, Peelamedu, Coimbatore, Tamil Nadu',
    profileImage:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    categoryName: 'AC and Appliance Repair',
    profile: {
      experience: 11,
      skills: ['Split AC Servicing', 'AC Installation', 'Washing Machine Repair', 'Refrigerator Repair'],
      bio: 'Certified HVAC and home appliance technician serving Coimbatore and Tiruppur with foam-jet AC servicing and PCB diagnostics.',
      expectedCharges: 499,
      serviceAreas: ['Peelamedu', 'Saravanampatti', 'Singanallur', 'Coimbatore', 'Tiruppur'],
      rating: 4.8,
      totalReviews: 19,
      isVerified: true,
    },
    services: [
      {
        categoryName: 'AC and Appliance Repair',
        title: 'Foam-Jet Split AC Servicing',
        description:
          'Deep indoor/outdoor coil wash, filter sanitization, drain pipe cleaning, and cooling pressure check.',
        price: 599,
        duration: '75 mins',
        image:
          'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=900&q=80',
      },
      {
        categoryName: 'AC and Appliance Repair',
        title: 'Washing Machine & Fridge Repair',
        description:
          'Doorstep fault diagnosis for front-load/top-load washing machines and single/double-door refrigerators.',
        price: 449,
        duration: '60 mins',
        image:
          'https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    name: 'Priyadharshini V.',
    email: 'priya.cleaning@fixmate.in',
    phone: '+91 98940 74404',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Madurai',
    area: 'KK Nagar',
    address: '27 80 Feet Road, KK Nagar, Madurai, Tamil Nadu',
    profileImage:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    categoryName: 'Cleaning',
    profile: {
      experience: 7,
      skills: ['Home Deep Cleaning', 'Bathroom Descaling', 'Kitchen Degreasing', 'Sofa Shampooing'],
      bio: 'Leads a trained residential deep-cleaning crew in Madurai using safe, eco-friendly sanitization solutions.',
      expectedCharges: 799,
      serviceAreas: ['KK Nagar', 'Anna Nagar', 'Tallakulam', 'Madurai'],
      rating: 4.9,
      totalReviews: 34,
      isVerified: true,
    },
    services: [
      {
        categoryName: 'Cleaning',
        title: '2BHK Full Home Deep Cleaning',
        description:
          'Floor scrubbing, window track vacuuming, kitchen chimney & tile degreasing, and bathroom sanitization.',
        price: 2499,
        duration: '4 hours',
        image:
          'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=900&q=80',
      },
      {
        categoryName: 'Cleaning',
        title: 'Bathroom & Kitchen Cleaning Combo',
        description:
          'Hard-water stain removal, exhaust cleaning, sink descaling, and cabinet exterior wipe-down.',
        price: 999,
        duration: '2 hours',
        image:
          'https://images.unsplash.com/photo-1581578731548-c6464f333d0c?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    name: 'Aravind Krishnan',
    email: 'aravind.carpentry@fixmate.in',
    phone: '+91 97890 85505',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Trichy',
    area: 'Thillai Nagar',
    address: '9 5th Cross, Thillai Nagar, Trichy, Tamil Nadu',
    profileImage:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80',
    categoryName: 'Carpentry',
    profile: {
      experience: 8,
      skills: ['Door & Hinge Repair', 'Lock Installation', 'Furniture Repair', 'Shelf Mounting'],
      bio: 'Skilled woodworker handling main door lock upgrades, modular kitchen hinges, wardrobe tracks, and wall shelving.',
      expectedCharges: 349,
      serviceAreas: ['Thillai Nagar', 'Cantonment', 'Srirangam', 'Trichy'],
      rating: 4.8,
      totalReviews: 16,
      isVerified: true,
    },
    services: [
      {
        categoryName: 'Carpentry',
        title: 'Door, Lock & Furniture Repair',
        description:
          'Main door alignment, mortise/smart lock fitting, hydraulic hinge replacement, and wooden furniture fixes.',
        price: 399,
        duration: '60 mins',
        image:
          'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    name: 'Divya Bharathi K.',
    email: 'divya.painting@fixmate.in',
    phone: '+91 98410 96606',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Chennai',
    area: 'Adyar',
    address: '64 LB Road, Adyar, Chennai, Tamil Nadu',
    profileImage:
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
    categoryName: 'Painting',
    profile: {
      experience: 6,
      skills: ['Interior Wall Painting', 'Exterior Weatherproof Coat', 'Damp Wall Putty'],
      bio: 'Residential painting team delivering low-odor interior emulsion finishes, putty smoothing, and clean masking.',
      expectedCharges: 1499,
      serviceAreas: ['Adyar', 'Velachery', 'Mylapore', 'OMR / Sholinganallur', 'Chennai'],
      rating: 4.9,
      totalReviews: 14,
      isVerified: true,
    },
    services: [
      {
        categoryName: 'Painting',
        title: 'Single Room Interior Wall Painting',
        description:
          'Wall crack filling, primer touch-up, and 2 coats of low-VOC washable interior emulsion paint.',
        price: 2999,
        duration: '5 hours',
        image:
          'https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    name: 'Vigneshwaran P.',
    email: 'vignesh.pest@fixmate.in',
    phone: '+91 98650 17707',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Salem',
    area: 'Fairlands',
    address: '33 Saradha College Road, Fairlands, Salem, Tamil Nadu',
    profileImage:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80',
    categoryName: 'Pest Control',
    profile: {
      experience: 7,
      skills: ['Cockroach Gel Treatment', 'Anti-Termite Drilling', 'Mosquito Fogging'],
      bio: 'Government-licensed pest management specialist using odorless, child-safe treatments across Salem and Erode.',
      expectedCharges: 699,
      serviceAreas: ['Fairlands', 'Hasthampatti', 'Five Roads', 'Salem', 'Erode'],
      rating: 4.8,
      totalReviews: 13,
      isVerified: true,
    },
    services: [
      {
        categoryName: 'Pest Control',
        title: 'Complete Cockroach & Ant Control',
        description:
          'Odorless gel bait and herbal kitchen/bathroom perimeter spray safe for families and pets.',
        price: 799,
        duration: '60 mins',
        image:
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
  {
    name: 'Subramanian K.',
    email: 'subramanian.home@fixmate.in',
    phone: '+91 98421 28808',
    country: 'India',
    state: 'Tamil Nadu',
    city: 'Coimbatore',
    area: 'Saibaba Colony',
    address: '71 NSR Road, Saibaba Colony, Coimbatore, Tamil Nadu',
    profileImage:
      'https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=600&q=80',
    categoryName: 'Other Home Services',
    profile: {
      experience: 9,
      skills: ['RO Water Purifier Service', 'CCTV Camera Setup', 'TV Wall Mounting', 'Handyman'],
      bio: 'Multi-skill technician for RO filter replacements, home CCTV setup, appliance installation, and general handyman jobs.',
      expectedCharges: 399,
      serviceAreas: ['Saibaba Colony', 'RS Puram', 'Vadavalli', 'Mettupalayam', 'Coimbatore'],
      rating: 4.9,
      totalReviews: 21,
      isVerified: true,
    },
    services: [
      {
        categoryName: 'Other Home Services',
        title: 'RO Water Purifier Service & Filter Check',
        description:
          'TDS calibration, sediment & carbon filter cleaning, and membrane pressure inspection for all RO brands.',
        price: 399,
        duration: '45 mins',
        image:
          'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=80',
      },
      {
        categoryName: 'Other Home Services',
        title: 'Home CCTV & Smart Doorbell Setup',
        description:
          'Mounting and mobile app configuration for indoor/outdoor Wi-Fi cameras and smart doorbells.',
        price: 699,
        duration: '90 mins',
        image:
          'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&w=900&q=80',
      },
    ],
  },
];

const cleanupLegacySeedData = async () => {
  const legacyUsers = await User.find({ email: { $in: LEGACY_DEMO_EMAILS } }).select('_id');
  const legacyIds = legacyUsers.map((u) => u._id);

  if (legacyIds.length > 0) {
    const hasBookings = await Booking.exists({
      $or: [{ provider: { $in: legacyIds } }, { customer: { $in: legacyIds } }],
    });

    if (!hasBookings) {
      await Service.deleteMany({ provider: { $in: legacyIds } });
      await ProviderProfile.deleteMany({ user: { $in: legacyIds } });
      await User.deleteMany({ _id: { $in: legacyIds } });
    }
  }

  for (const oldCatName of LEGACY_CATEGORY_NAMES) {
    const cat = await Category.findOne({ name: oldCatName });
    if (cat) {
      const hasServices = await Service.exists({ category: cat._id });
      if (!hasServices) {
        await cat.deleteOne();
      }
    }
  }
};

const seedMarketplace = async () => {
  await connectDB();
  await seedAdmin();
  await cleanupLegacySeedData();

  const categoryMap = new Map();
  for (const cat of CATEGORIES_DATA) {
    const doc = await Category.findOneAndUpdate(
      { name: cat.name },
      { $setOnInsert: { ...cat, isActive: true } },
      { upsert: true, new: true }
    );
    categoryMap.set(doc.name, doc);
  }

  for (const entry of PROVIDERS_DATA) {
    const catDoc = categoryMap.get(entry.categoryName);
    let providerUser = await User.findOne({ email: entry.email });
    if (!providerUser) {
      providerUser = await User.create({
        name: entry.name,
        email: entry.email,
        phone: entry.phone,
        password: 'Provider@123',
        role: 'provider',
        country: entry.country,
        state: entry.state,
        city: entry.city,
        area: entry.area,
        address: entry.address,
        profileImage: entry.profileImage,
        isActive: true,
        providerApprovalStatus: 'approved',
      });
    }

    await ProviderProfile.findOneAndUpdate(
      { user: providerUser._id },
      {
        $setOnInsert: {
          user: providerUser._id,
          primaryCategory: catDoc?._id || null,
          serviceCategoryName: entry.categoryName,
          country: entry.country,
          state: entry.state,
          city: entry.city,
          area: entry.area,
          ...entry.profile,
        },
      },
      { upsert: true, new: true }
    );

    for (const srv of entry.services) {
      const srvCat = categoryMap.get(srv.categoryName);
      if (!srvCat) continue;
      const existingSrv = await Service.findOne({
        title: srv.title,
        provider: providerUser._id,
      });
      if (!existingSrv) {
        await Service.create({
          title: srv.title,
          description: srv.description,
          category: srvCat._id,
          provider: providerUser._id,
          price: srv.price,
          duration: srv.duration,
          image: srv.image,
          state: entry.state,
          city: entry.city,
          serviceAreas: entry.profile.serviceAreas,
          isActive: true,
        });
      }
    }
  }

  console.log('India & Tamil Nadu marketplace seed complete.');
  await mongoose.connection.close();
};

seedMarketplace()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Marketplace seed error:', err);
    process.exit(1);
  });
