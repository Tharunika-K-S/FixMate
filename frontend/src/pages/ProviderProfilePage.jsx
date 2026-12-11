import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getProviderById } from '../api/providerApi';
import { getProviderReviews } from '../api/reviewApi';
import Alert from '../components/common/Alert';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import RatingStars from '../components/common/RatingStars';
import SafeImage from '../components/common/SafeImage';
import BookingModal from '../components/services/BookingModal';
import { formatINR, formatIndianDate } from '../utils/formatters';

const DEFAULT_COVER =
  'https://images.unsplash.com/photo-1581578731548-c6464f333d0c?auto=format&fit=crop&w=1200&q=80';

function ProviderProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadProvider = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [proRes, revRes] = await Promise.all([
        getProviderById(id),
        getProviderReviews(id, { limit: 20 }),
      ]);
      const proData = proRes.data?.provider || null;
      const srvList = proRes.data?.services || [];
      setProvider(proData);
      setServices(srvList);
      setSelectedService((prev) => prev || srvList[0] || null);
      setReviews(revRes.data?.reviews || proRes.data?.reviews || []);
    } catch (err) {
      setError(err.message || 'Unable to load provider profile.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadProvider();
  }, [loadProvider]);

  const ratingBars = useMemo(() => {
    const total = reviews.length || 0;
    return [5, 4, 3, 2, 1].map((stars) => {
      const count = reviews.filter((r) => Math.round(r.rating) === stars).length;
      const percent = total > 0 ? Math.round((count / total) * 100) : 0;
      return { stars, percent };
    });
  }, [reviews]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-8" />
          <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        {error && <Alert variant="error" message={error} className="mb-6" />}
        <EmptyState
          icon={Briefcase}
          title="Service Professional Not Found"
          description="This provider profile could not be found, is pending approval, or is no longer active."
          actionLabel="Browse All Professionals"
          onAction={() => navigate('/services')}
        />
      </div>
    );
  }

  const activeService = selectedService || services[0] || null;
  const skills = Array.isArray(provider.skills) ? provider.skills : [];
  const serviceAreas = Array.isArray(provider.serviceAreas) ? provider.serviceAreas : [];
  const workingDays = Array.isArray(provider.availability?.days)
    ? provider.availability.days
    : ['Mon-Sat'];
  const isAvailable = provider.availability?.isAvailable !== false;

  const modalService = activeService
    ? {
        ...activeService,
        provider: {
          _id: provider._id,
          name: provider.name,
          city: provider.city,
          area: provider.area,
        },
      }
    : null;

  return (
    <div className="bg-slate-50 pb-16">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Services &amp; Professionals
          </Link>
          <Badge variant={isAvailable ? 'success' : 'warning'}>
            {isAvailable ? 'Available for Booking' : 'Currently Unavailable'}
          </Badge>
        </div>
      </div>

      <div className="mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="relative h-44 w-full bg-navy-900 sm:h-52">
            <SafeImage
              src={services[0]?.image || DEFAULT_COVER}
              alt={provider.name}
              className="h-full w-full opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/30 to-transparent" />
          </div>

          <div className="relative px-6 pb-6 sm:px-8">
            <div className="-mt-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                <SafeImage
                  src={provider.profileImage}
                  alt={provider.name}
                  className="h-24 w-24 shrink-0 rounded-2xl border-4 border-white shadow-md sm:h-28 sm:w-28"
                />
                <div className="pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-navy-900">{provider.name}</h1>
                    {provider.isVerified && (
                      <Badge variant="blue">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        Verified Pro
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-slate-600">
                    {provider.serviceCategoryName || skills[0] || 'Home Maintenance Specialist'}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                    {provider.totalReviews > 0 ? (
                      <RatingStars rating={provider.rating} reviewCount={provider.totalReviews} />
                    ) : (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                        No reviews yet
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-accent-500" />
                      {[provider.area, provider.city, provider.state].filter(Boolean).join(', ') ||
                        'Tamil Nadu'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-navy-700" />
                      {provider.experience ?? 0}+ yrs experience
                    </span>
                  </div>
                </div>
              </div>

              {activeService && (
                <div className="flex items-center gap-3">
                  <Button size="lg" disabled={!isAvailable} onClick={() => setModalOpen(true)}>
                    Book {provider.name.split(' ')[0]}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-navy-900">About &amp; Experience</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {provider.bio ||
                  'Admin-approved FixMate technician dedicated to reliable, upfront-priced home maintenance.'}
              </p>

              <div className="mt-6 grid gap-6 border-t border-slate-100 pt-5 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-bold tracking-wide text-navy-900 uppercase">
                    Skills &amp; Specializations
                  </h3>
                  {skills.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">No skills listed yet.</p>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-900"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-bold tracking-wide text-navy-900 uppercase">
                    Availability &amp; Service Areas
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs font-medium text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      Admin-Verified Specialist (Documents Checked)
                    </li>
                    <li className="flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0 text-brand-600" />
                      Hours: {provider.availability?.startTime || '08:00'} –{' '}
                      {provider.availability?.endTime || '20:00'} ({workingDays.map((d) => d.slice(0, 3)).join(', ')})
                    </li>
                    {serviceAreas.length > 0 && (
                      <li className="flex items-start gap-2">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                        <span>Covers: {serviceAreas.join(', ')}</span>
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-navy-900">Available Services</h2>
                <span className="text-xs font-medium text-slate-500">
                  {services.length} published
                </span>
              </div>

              {services.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    icon={Briefcase}
                    title="No services published yet"
                    description="This provider has not published bookable services yet."
                  />
                </div>
              ) : (
                <div className="mt-4 divide-y divide-slate-100">
                  {services.map((srv) => {
                    const isActive = activeService?._id === srv._id;
                    return (
                      <div
                        key={srv._id}
                        onClick={() => setSelectedService(srv)}
                        className={`flex cursor-pointer flex-col justify-between gap-3 rounded-xl p-4 transition sm:flex-row sm:items-center ${
                          isActive ? 'bg-brand-50/70 ring-1 ring-brand-200' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-navy-900">{srv.title}</h3>
                            {srv.category?.name && (
                              <Badge variant="neutral">{srv.category.name}</Badge>
                            )}
                            {isActive && <Badge variant="orange">Selected</Badge>}
                          </div>
                          <p className="mt-1 text-xs text-slate-600">{srv.description}</p>
                          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                            <Clock className="h-3.5 w-3.5" />
                            Estimated duration: {srv.duration}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-4">
                          <span className="text-lg font-bold text-navy-900">
                            {formatINR(srv.price)}
                          </span>
                          <Button
                            size="sm"
                            disabled={!isAvailable}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedService(srv);
                              setModalOpen(true);
                            }}
                          >
                            Book
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-navy-900">Ratings &amp; Customer Reviews</h2>

              <div className="mt-5 grid gap-6 rounded-xl border border-slate-100 bg-slate-50 p-5 sm:grid-cols-12">
                <div className="flex flex-col justify-center sm:col-span-4">
                  <p className="font-display text-4xl font-extrabold text-navy-900">
                    {Number(provider.rating || 0).toFixed(1)}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.round(provider.rating || 0)
                            ? 'fill-accent-500 text-accent-500'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Based on {provider.totalReviews || reviews.length} verified review(s)
                  </p>
                </div>

                <div className="space-y-1.5 sm:col-span-8">
                  {ratingBars.map((bar) => (
                    <div key={bar.stars} className="flex items-center gap-3 text-xs">
                      <span className="w-10 font-semibold text-slate-600">{bar.stars} star</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-accent-500"
                          style={{ width: `${bar.percent}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-slate-500">{bar.percent}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {reviews.length === 0 ? (
                <p className="mt-6 text-sm text-slate-500">
                  No customer reviews yet. Reviews appear here after completed bookings.
                </p>
              ) : (
                <div className="mt-6 space-y-4">
                  {reviews.map((rev) => (
                    <article key={rev._id} className="rounded-xl border border-slate-200 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-navy-900">
                            {rev.customer?.name || 'Verified Customer'}
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatIndianDate(rev.createdAt)}
                          </p>
                        </div>
                        <RatingStars rating={rev.rating} showCount={false} />
                      </div>
                      {rev.comment && (
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                          {rev.comment}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-22 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              {activeService ? (
                <>
                  <span className="text-xs font-bold tracking-wide text-accent-600 uppercase">
                    Selected Service
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-navy-900">{activeService.title}</h3>

                  <div className="mt-4 flex items-baseline justify-between border-y border-slate-100 py-4">
                    <div>
                      <span className="text-xs text-slate-500">Starting Price</span>
                      <p className="font-display text-3xl font-extrabold text-navy-900">
                        {formatINR(activeService.price)}
                      </p>
                    </div>
                    <div className="text-right text-xs text-slate-500">
                      <p className="font-semibold text-navy-900">{activeService.duration}</p>
                      <p>Est. completion</p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-brand-600" />
                      <span>
                        {isAvailable
                          ? 'Available for scheduled slots'
                          : 'Provider is currently offline'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      <span>Protected by FixMate 30-day warranty</span>
                    </div>
                  </div>

                  <Button
                    size="lg"
                    className="mt-6 w-full"
                    disabled={!isAvailable}
                    onClick={() => setModalOpen(true)}
                  >
                    {isAvailable ? 'Book Service Now' : 'Currently Unavailable'}
                  </Button>
                </>
              ) : (
                <div className="text-center text-sm text-slate-600">
                  <p className="font-semibold text-navy-900">No Bookable Services</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Check back soon or browse other specialists.
                  </p>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      <BookingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        service={modalService}
      />
    </div>
  );
}

export default ProviderProfilePage;
