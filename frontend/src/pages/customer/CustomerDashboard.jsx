import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarCheck2,
  CheckCircle2,
  Eye,
  IndianRupee,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Search,
  Star,
  User,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { updateMyProfile } from '../../api/authApi';
import { getMyBookings, updateBookingStatus } from '../../api/bookingApi';
import { getMyReviews } from '../../api/reviewApi';
import Alert from '../../components/common/Alert';
import { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import InputField from '../../components/common/InputField';
import LocationSelector from '../../components/common/LocationSelector';
import RatingStars from '../../components/common/RatingStars';
import StatCard from '../../components/dashboard/StatCard';
import DashboardLayout from '../../components/layout/DashboardLayout';
import BookingDetailsModal from '../../components/services/BookingDetailsModal';
import ReviewModal from '../../components/services/ReviewModal';
import { useAuth } from '../../hooks/useAuth';
import { formatINR, formatIndianDate } from '../../utils/formatters';

function CustomerDashboard() {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [updatingId, setUpdatingId] = useState('');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [detailsBooking, setDetailsBooking] = useState(null);
  const [cancelConfirmBooking, setCancelConfirmBooking] = useState(null);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    state: user?.state || 'Tamil Nadu',
    city: user?.city || 'Coimbatore',
    area: user?.area || '',
    address: user?.address || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
        state: user.state || 'Tamil Nadu',
        city: user.city || 'Coimbatore',
        area: user.area || '',
        address: user.address || '',
      });
    }
  }, [user]);

  const loadCustomerData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [bookRes, revRes] = await Promise.all([
        getMyBookings({ limit: 50 }),
        getMyReviews({ limit: 50 }),
      ]);
      setBookings(bookRes.data?.bookings || []);
      setReviews(revRes.data?.reviews || []);
    } catch (err) {
      setError(err.message || 'Unable to load your bookings and reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomerData();
  }, [loadCustomerData]);

  const reviewedBookingMap = useMemo(() => {
    const map = new Map();
    for (const rev of reviews) {
      const bookingId = rev.booking?._id || rev.booking;
      if (bookingId) map.set(String(bookingId), rev);
    }
    return map;
  }, [reviews]);

  const confirmCancelBooking = async () => {
    if (!cancelConfirmBooking) return;
    setError('');
    setActionNotice('');
    setUpdatingId(cancelConfirmBooking._id);
    try {
      await updateBookingStatus(cancelConfirmBooking._id, 'cancelled');
      setActionNotice('Booking cancelled successfully.');
      setCancelConfirmBooking(null);
      await loadCustomerData();
    } catch (err) {
      setError(err.message || 'Failed to cancel booking.');
    } finally {
      setUpdatingId('');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setActionNotice('');
    if (!profileForm.name.trim() || !profileForm.phone.trim()) {
      setError('Name and mobile number are required.');
      return;
    }
    setSavingProfile(true);
    try {
      await updateMyProfile({
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
        country: 'India',
        state: profileForm.state,
        city: profileForm.city,
        area: profileForm.area,
        address: profileForm.address.trim(),
      });
      await refreshUser();
      setActionNotice('Profile and address updated successfully.');
    } catch (err) {
      setError(err.message || 'Unable to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const stats = useMemo(() => {
    const upcoming = bookings.filter((b) =>
      ['pending', 'accepted', 'in_progress'].includes(b.status)
    ).length;
    const completedList = bookings.filter((b) => b.status === 'completed');
    const cancelled = bookings.filter((b) => ['cancelled', 'rejected'].includes(b.status)).length;
    const totalSpend = completedList.reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
    return {
      upcoming,
      completed: completedList.length,
      cancelled,
      totalSpend,
      reviewsCount: reviews.length,
    };
  }, [bookings, reviews]);

  const filteredBookings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter === 'upcoming') {
        if (!['pending', 'accepted', 'in_progress'].includes(b.status)) return false;
      } else if (statusFilter !== 'all' && b.status !== statusFilter) {
        return false;
      }
      if (
        q &&
        !(b.service?.title || '').toLowerCase().includes(q) &&
        !(b.provider?.name || '').toLowerCase().includes(q) &&
        !(b.address || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, statusFilter, searchTerm]);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'My Bookings', icon: CalendarCheck2, badge: bookings.length || null },
    { id: 'reviews', label: 'Reviews & Ratings', icon: Star, badge: reviews.length || null },
    { id: 'profile', label: 'Profile & Address', icon: User },
  ];

  const bookingsTable = (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-bold text-navy-900">Service Bookings</h3>
          <p className="text-xs text-slate-500">
            Track status, inspect details, cancel eligible slots, or submit reviews
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search booking..."
              className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-navy-900 focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter booking status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-navy-900 focus:outline-none"
          >
            <option value="all">All Bookings</option>
            <option value="upcoming">Upcoming / Active</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 p-5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-14 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={CalendarCheck2}
            title="No bookings found"
            description={
              bookings.length === 0
                ? 'You have not booked a service yet. Browse verified Tamil Nadu pros to get started.'
                : 'Adjust your search or status filter to view more bookings.'
            }
            actionLabel={bookings.length === 0 ? 'Browse Services' : 'Reset Filters'}
            onAction={() => {
              if (bookings.length > 0) {
                setSearchTerm('');
                setStatusFilter('all');
              }
            }}
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Service &amp; Address</th>
                <th className="px-5 py-3">Professional</th>
                <th className="px-5 py-3">Schedule</th>
                <th className="px-5 py-3">Total (₹)</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBookings.map((booking) => {
                const canCancel = ['pending', 'accepted'].includes(booking.status);
                const existingReview = reviewedBookingMap.get(String(booking._id));
                const canReview = booking.status === 'completed' && !existingReview;

                return (
                  <tr key={booking._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">
                        {booking.service?.title || 'Home Service'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {booking.address}
                        {booking.city ? `, ${booking.city}` : ''}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <p className="font-semibold text-navy-900">
                        {booking.provider?.name || 'Assigned Pro'}
                      </p>
                      {booking.provider?.phone && (
                        <p className="text-slate-500">{booking.provider.phone}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      <p className="font-medium text-navy-900">
                        {formatIndianDate(booking.bookingDate)}
                      </p>
                      <p>{booking.bookingTime}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-navy-900">
                      {formatINR(booking.totalPrice)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDetailsBooking(booking)}
                          aria-label="View booking details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </Button>
                        {canCancel && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setCancelConfirmBooking(booking)}
                          >
                            Cancel
                          </Button>
                        )}
                        {canReview && (
                          <Button
                            size="sm"
                            variant="accent"
                            onClick={() => setReviewTarget(booking)}
                          >
                            Leave Review
                          </Button>
                        )}
                        {existingReview && (
                          <RatingStars rating={existingReview.rating} showCount={false} />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <DashboardLayout
      roleKey="customer"
      portalName="Customer Portal"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerAction={
        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          Book Service
        </Link>
      }
    >
      {error && <Alert variant="error" message={error} className="mb-4" />}
      {actionNotice && <Alert variant="success" message={actionNotice} className="mb-4" />}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Upcoming Services"
              value={String(stats.upcoming)}
              subtitle="Pending, accepted, or active"
              icon={CalendarCheck2}
              accent="blue"
            />
            <StatCard
              title="Completed Services"
              value={String(stats.completed)}
              subtitle={`${stats.cancelled} cancelled / rejected`}
              icon={CheckCircle2}
              accent="emerald"
            />
            <StatCard
              title="Completed Spend"
              value={formatINR(stats.totalSpend)}
              subtitle="Total paid bookings"
              icon={IndianRupee}
              accent="navy"
            />
            <StatCard
              title="Reviews Given"
              value={String(stats.reviewsCount)}
              subtitle="Verified feedback"
              icon={MessageSquare}
              accent="orange"
            />
          </div>

          {bookingsTable}
        </div>
      )}

      {activeTab === 'bookings' && bookingsTable}

      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title="No reviews submitted yet"
              description="Once a service booking is marked completed, you can rate your provider from My Bookings."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {reviews.map((rev) => (
                <article
                  key={rev._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-navy-900">
                        {rev.provider?.name || 'Service Provider'}
                      </p>
                      <p className="text-xs text-slate-500">{formatIndianDate(rev.createdAt)}</p>
                    </div>
                    <RatingStars rating={rev.rating} showCount={false} />
                  </div>
                  {rev.comment && (
                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{rev.comment}</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-navy-900">Update Profile &amp; Address</h2>
          <p className="mt-1 text-xs text-slate-500">
            Account email: <span className="font-semibold text-navy-900">{user?.email}</span>
          </p>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField
                id="cust-name"
                name="name"
                label="Full Name"
                value={profileForm.name}
                onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
              <InputField
                id="cust-phone"
                name="phone"
                label="Mobile Number (+91)"
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                required
              />
            </div>

            <LocationSelector
              showCountry
              stateValue={profileForm.state}
              cityValue={profileForm.city}
              areaValue={profileForm.area}
              onChange={({ state, city, area }) =>
                setProfileForm((p) => ({ ...p, state, city, area }))
              }
            />

            <InputField
              id="cust-address"
              name="address"
              label="Door No., Street & Landmark"
              value={profileForm.address}
              onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
              placeholder="e.g., 42 DB Road, RS Puram"
            />

            <Button type="submit" isLoading={savingProfile}>
              Save Profile Changes
            </Button>
          </form>
        </div>
      )}

      <BookingDetailsModal
        isOpen={Boolean(detailsBooking)}
        onClose={() => setDetailsBooking(null)}
        booking={detailsBooking}
      />

      <ConfirmModal
        isOpen={Boolean(cancelConfirmBooking)}
        onClose={() => setCancelConfirmBooking(null)}
        onConfirm={confirmCancelBooking}
        title="Cancel Booking"
        message={`Are you sure you want to cancel your booking for "${cancelConfirmBooking?.service?.title || 'this service'}"?`}
        confirmLabel="Yes, Cancel Booking"
        isLoading={updatingId === cancelConfirmBooking?._id}
      />

      <ReviewModal
        isOpen={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        booking={reviewTarget}
        onReviewSubmitted={() => {
          setActionNotice('Thank you! Your review has been published.');
          loadCustomerData();
        }}
      />
    </DashboardLayout>
  );
}

export default CustomerDashboard;
