import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  CalendarCheck2,
  ChevronDown,
  Clock,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Wrench,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getCategories } from '../api/categoryApi';
import { getProviders } from '../api/providerApi';
import { getServices } from '../api/serviceApi';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import SafeImage from '../components/common/SafeImage';
import SectionHeader from '../components/common/SectionHeader';
import BookingModal from '../components/services/BookingModal';
import ProviderCard from '../components/services/ProviderCard';
import ServiceCard from '../components/services/ServiceCard';
import { TESTIMONIALS } from '../data/marketplaceData';
import { useLocationSelection } from '../hooks/useLocationSelection';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85';

function HomePage() {
  const navigate = useNavigate();
  const { location, setLocation, locationsTree, citiesForState, areasForCity } =
    useLocationSelection();

  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');

  const [categories, setCategories] = useState([]);
  const [featuredServices, setFeaturedServices] = useState([]);
  const [featuredProviders, setFeaturedProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingService, setBookingService] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const faqs = [
    {
      q: 'How does FixMate verify plumbers, electricians, and technicians?',
      a: 'Every service provider registers with their trade skills, Tamil Nadu service areas, and optional Aadhaar/trade certificate references. Our Admin team reviews and approves each provider before their profile or services appear to customers.',
    },
    {
      q: 'Which cities and towns in Tamil Nadu are supported?',
      a: 'FixMate supports Coimbatore, Chennai, Madurai, Tiruppur, Salem, Erode, Trichy, Tirunelveli, Thanjavur, Vellore, Dindigul, Karur, Pollachi, Mettupalayam, Ooty, Hosur, Kanchipuram, and Nagercoil, along with other major Indian cities.',
    },
    {
      q: 'Are service prices fixed upfront in Indian Rupees (₹)?',
      a: 'Yes. Every listed service displays its starting rate in ₹ before you confirm your booking, and final booking totals are validated securely by the backend server.',
    },
    {
      q: 'Can I cancel a booking or leave a review after service completion?',
      a: 'Customers can cancel bookings from their Customer Dashboard while the booking is pending or accepted, and can submit a verified 1–5 star review once the provider marks the job completed.',
    },
  ];

  const loadHomepageData = async () => {
    setLoading(true);
    setError('');
    try {
      const srvParams = { limit: 4 };
      const proParams = { limit: 3 };
      if (location.city) {
        srvParams.city = location.city;
        proParams.city = location.city;
      }
      if (location.area) {
        srvParams.area = location.area;
        proParams.area = location.area;
      }

      const [catRes, srvRes, proRes] = await Promise.all([
        getCategories(),
        getServices(srvParams),
        getProviders(proParams),
      ]);
      setCategories(catRes.data?.categories || []);
      setFeaturedServices(srvRes.data?.services || []);
      setFeaturedProviders(proRes.data?.providers || []);
    } catch (err) {
      setError(err.message || 'Unable to load marketplace data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomepageData();
  }, [location.city, location.area]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location.state) params.set('state', location.state);
    if (location.city) params.set('city', location.city);
    if (location.area) params.set('area', location.area);
    if (category) params.set('category', category);
    if (query.trim()) params.set('q', query.trim());
    navigate(`/services?${params.toString()}`);
  };

  const whyChooseItems = [
    {
      icon: UserCheck,
      title: 'Background-Verified Pros',
      description:
        'Every technician completes identity, trade credential, and Admin verification before receiving bookings.',
    },
    {
      icon: ShieldCheck,
      title: '30-Day Service Warranty',
      description:
        'If an issue returns within 30 days of service completion, we arrange a follow-up visit at zero extra charge.',
    },
    {
      icon: BadgeCheck,
      title: 'Transparent ₹ Pricing',
      description:
        'Clear starting rates in Indian Rupees before you book. No surprise inspection fees or hidden charges.',
    },
    {
      icon: Clock,
      title: 'On-Time Arrival Promise',
      description:
        'Real-time booking status updates and punctual arrival slots across 18+ Tamil Nadu cities and towns.',
    },
  ];

  const howItWorksSteps = [
    {
      step: '01',
      icon: Search,
      title: 'Select City & Service',
      description:
        'Choose your city and locality in Tamil Nadu or India, then pick from Plumbing, Electrical, AC, Cleaning, and more.',
    },
    {
      step: '02',
      icon: CalendarCheck2,
      title: 'Pick a Time & Verified Pro',
      description:
        'Compare experienced local technicians by rating, service areas, and ₹ pricing, then confirm your slot.',
    },
    {
      step: '03',
      icon: Award,
      title: 'Track Work & Rate',
      description:
        'Track acceptance, job progress, and completion from your dashboard and leave a verified review.',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy-950">
        <div className="absolute inset-0">
          <SafeImage
            src={HERO_IMAGE}
            alt="Modern Indian home interior"
            className="h-full w-full opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-900/90 to-navy-900/70" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-accent-100 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-accent-500" />
              Trusted Home Maintenance Across Tamil Nadu &amp; India
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your Home, <span className="text-accent-500">Our Responsibility.</span>
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Book verified plumbers, electricians, AC mechanics, carpenters, and deep cleaning
              experts in Coimbatore, Chennai, Madurai, Trichy, Salem, and across India — starting at
              ₹249.
            </p>

            {/* Find Services Near You Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 rounded-2xl border border-white/15 bg-white p-3 shadow-xl sm:p-4"
            >
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-navy-900 uppercase">
                  <MapPin className="h-3.5 w-3.5 text-accent-500" />
                  Find Services Near You ({location.state}, India)
                </span>
                {location.city && (
                  <button
                    type="button"
                    onClick={() => setLocation({ city: '', area: '' })}
                    className="cursor-pointer text-xs font-semibold text-brand-600 hover:underline"
                  >
                    Show all cities
                  </button>
                )}
              </div>

              <div className="grid gap-2.5 md:grid-cols-12">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 md:col-span-2">
                  <select
                    aria-label="Select State"
                    value={location.state}
                    onChange={(e) => setLocation({ state: e.target.value, city: '', area: '' })}
                    className="w-full cursor-pointer bg-transparent text-xs font-semibold text-navy-900 focus:outline-none"
                  >
                    {locationsTree.map((s) => (
                      <option key={s.state} value={s.state}>
                        {s.state}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 md:col-span-3">
                  <MapPin className="h-4 w-4 shrink-0 text-accent-500" />
                  <select
                    aria-label="Service city"
                    value={location.city}
                    onChange={(e) => setLocation({ city: e.target.value, area: '' })}
                    className="w-full cursor-pointer bg-transparent text-sm font-medium text-navy-900 focus:outline-none"
                  >
                    <option value="">All {location.state} Cities</option>
                    {citiesForState.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 md:col-span-2">
                  <select
                    aria-label="Service area"
                    disabled={!location.city}
                    value={location.area}
                    onChange={(e) => setLocation({ area: e.target.value })}
                    className="w-full cursor-pointer bg-transparent text-xs font-medium text-navy-900 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">{location.city ? 'All Areas' : 'Area'}</option>
                    {areasForCity.map((areaName) => (
                      <option key={areaName} value={areaName}>
                        {areaName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 md:col-span-2">
                  <Wrench className="h-4 w-4 shrink-0 text-brand-600" />
                  <select
                    aria-label="Service category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full cursor-pointer bg-transparent text-xs font-medium text-navy-900 focus:outline-none"
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 md:col-span-3">
                  <Search className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Plumber, AC, Fan..."
                    className="w-full bg-transparent text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {['Coimbatore', 'Chennai', 'Madurai', 'Trichy', 'Salem'].map((quickCity) => (
                    <button
                      key={quickCity}
                      type="button"
                      onClick={() => setLocation({ state: 'Tamil Nadu', city: quickCity, area: '' })}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                        location.city === quickCity
                          ? 'bg-accent-500 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {quickCity}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    to="/become-provider"
                    className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-navy-900 transition hover:bg-slate-50 sm:text-sm"
                  >
                    Become a Service Provider
                  </Link>
                  <Button type="submit">Book a Service</Button>
                </div>
              </div>
            </form>

            {/* Trust Stats Strip */}
            <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/15 pt-6 sm:grid-cols-4">
              <div>
                <p className="text-2xl font-extrabold text-white">18+ Cities</p>
                <p className="text-xs text-slate-300">Across Tamil Nadu</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">Verified</p>
                <p className="text-xs text-slate-300">Admin-Approved Pros</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">30 Days</p>
                <p className="text-xs text-slate-300">Workmanship Warranty</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white">From ₹249</p>
                <p className="text-xs text-slate-300">Upfront Fixed Pricing</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3">
            <Alert variant="error" message={error} className="border-0 bg-transparent p-0" />
            <Button size="sm" variant="outline" onClick={loadHomepageData}>
              Retry
            </Button>
          </div>
        </div>
      )}

      {/* Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="8 Complete Home Categories"
          title="Expert care for every corner of your home"
          subtitle="Select a service category to view verified local technicians and upfront ₹ pricing."
          action={
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              View all services
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />

        {loading ? (
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-60 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={Wrench}
              title="No active categories available yet"
              description="Categories published by the FixMate admin will appear here automatically."
            />
          </div>
        ) : (
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/services?category=${cat._id}${location.city ? `&city=${encodeURIComponent(location.city)}` : ''}`}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden">
                  <SafeImage
                    src={cat.image}
                    alt={cat.name}
                    className="h-full w-full transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-base font-bold text-navy-900 transition group-hover:text-brand-600">
                    {cat.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                    {cat.description || 'Verified professionals ready to assist.'}
                  </p>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-brand-600">
                    <span>Explore Services</span>
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Services */}
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Book Instantly"
            title={
              location.city
                ? `Popular services in ${location.city}`
                : 'Featured home maintenance services'
            }
            subtitle="Transparent, upfront service rates in ₹ published by Admin-approved professionals."
            action={
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                Browse full catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />

          {loading ? (
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
                />
              ))}
            </div>
          ) : featuredServices.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                icon={Wrench}
                title={
                  location.city
                    ? `No services listed yet in ${location.city}`
                    : 'No services published yet'
                }
                description="Try clearing the city filter to view all Tamil Nadu services."
                actionLabel={location.city ? 'View All Cities' : undefined}
                onAction={location.city ? () => setLocation({ city: '', area: '' }) : undefined}
              />
            </div>
          ) : (
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredServices.map((srv) => (
                <ServiceCard key={srv._id} service={srv} onBook={setBookingService} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose FixMate */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader
          align="center"
          eyebrow="The FixMate Standard"
          title="Why Indian families trust FixMate"
          subtitle="We replace unverified contacts and unpredictable charges with vetted technicians and transparent ₹ pricing."
        />

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {whyChooseItems.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-brand-200 hover:shadow-sm"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-accent-500">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-navy-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            align="center"
            eyebrow="Simple 3-Step Process"
            title="Book a verified pro in minutes"
            subtitle="From urgent pipe leaks to scheduled AC servicing, FixMate keeps every booking simple."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {howItWorksSteps.map(({ step, icon: Icon, title, description }) => (
              <div
                key={step}
                className="relative rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-slate-300">{step}</span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-navy-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Service Professionals */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Verified Tamil Nadu Pros"
          title={
            location.city
              ? `Featured specialists in ${location.city}`
              : 'Featured service professionals'
          }
          subtitle="Inspect experience, service areas, verified customer reviews, and book directly."
          action={
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Explore all professionals
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />

        {loading ? (
          <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white"
              />
            ))}
          </div>
        ) : featuredProviders.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={UserCheck}
              title="No approved professionals found for this location"
              description="Try selecting All Tamil Nadu Cities or apply to join as a Service Provider."
            />
          </div>
        ) : (
          <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredProviders.map((provider) => (
              <ProviderCard key={provider._id} provider={provider} />
            ))}
          </div>
        )}
      </section>

      {/* Customer Testimonials */}
      <section className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            align="center"
            eyebrow="Homeowner Stories"
            title="Loved by households across Tamil Nadu"
            subtitle="Feedback from families in Coimbatore, Chennai, and Madurai who trust FixMate."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <article
                key={item.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/60 p-6 shadow-xs"
              >
                <div className="flex items-center gap-1 text-accent-500">
                  {Array.from({ length: item.rating }).map((_, idx) => (
                    <Star key={idx} className="h-4 w-4 fill-accent-500" />
                  ))}
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <div className="mt-6 flex items-center gap-3 border-t border-slate-200/80 pt-4">
                  <SafeImage
                    src={item.avatar}
                    alt={item.name}
                    className="h-10 w-10 shrink-0 rounded-full"
                  />
                  <div>
                    <p className="text-sm font-bold text-navy-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.service} &bull; {item.city}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader
          align="center"
          eyebrow="FAQ"
          title="Frequently asked questions"
          subtitle="Clear answers on technician verification, ₹ pricing, and bookings."
        />

        <div className="mt-8 space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-sm font-bold text-navy-900 sm:text-base">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                      isOpen ? 'rotate-180 text-accent-500' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Trust & Safety + Become a Provider Banner */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-navy-900 px-6 py-10 text-white shadow-lg sm:px-10 lg:px-14 lg:py-12">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-accent-100">
                <Lock className="h-3.5 w-3.5 text-accent-500" />
                FixMate Shield &amp; Technician Partner Network
              </div>
              <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Need a reliable technician — or ready to grow your trade business?
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Every FixMate professional undergoes document &amp; skill verification by our Admin
                team before accepting customer bookings across Tamil Nadu.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
              <Link
                to="/services"
                className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Book a Trusted Pro
              </Link>
              <Link
                to="/become-provider"
                className="rounded-xl bg-accent-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-600"
              >
                Become a Service Provider
              </Link>
            </div>
          </div>
        </div>
      </section>

      <BookingModal
        isOpen={Boolean(bookingService)}
        onClose={() => setBookingService(null)}
        service={bookingService}
      />
    </div>
  );
}

export default HomePage;
