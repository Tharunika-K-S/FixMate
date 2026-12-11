import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Eye,
  IndianRupee,
  LayoutDashboard,
  Pencil,
  Plus,
  Star,
  Trash2,
  User,
  Wrench,
} from 'lucide-react';
import { getProviderBookings, updateBookingStatus } from '../../api/bookingApi';
import { getCategories } from '../../api/categoryApi';
import {
  getMyProviderProfile,
  getMyProviderServices,
  updateMyProviderProfile,
} from '../../api/providerApi';
import { getProviderReviews } from '../../api/reviewApi';
import { createService, deleteService, updateService } from '../../api/serviceApi';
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
import { useAuth } from '../../hooks/useAuth';
import { WORKING_DAYS, formatINR, formatIndianDate } from '../../utils/formatters';

function ProviderDashboard() {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const [jobs, setJobs] = useState([]);
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [ratingStats, setRatingStats] = useState({ rating: 0, totalReviews: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');

  const [detailsBooking, setDetailsBooking] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const [editingServiceId, setEditingServiceId] = useState('');
  const [serviceForm, setServiceForm] = useState({
    title: '',
    category: '',
    price: '',
    duration: '60 mins',
    description: '',
    image: '',
  });
  const [savingService, setSavingService] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    state: user?.state || 'Tamil Nadu',
    city: user?.city || 'Coimbatore',
    area: user?.area || '',
    address: user?.address || '',
    primaryCategory: '',
    experience: '0',
    expectedCharges: '299',
    skills: '',
    serviceAreas: '',
    bio: '',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    startTime: '08:00',
    endTime: '20:00',
    isAvailable: true,
    idProof: '',
    certificate: '',
    experienceProof: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const approvalStatus = user?.providerApprovalStatus || 'pending';
  const isApproved = approvalStatus === 'approved';

  const loadProviderData = useCallback(async () => {
    if (!user?._id) return;
    setLoading(true);
    setError('');
    try {
      const [bookRes, srvRes, catRes, revRes, myProRes] = await Promise.all([
        getProviderBookings({ limit: 50 }),
        getMyProviderServices({ limit: 50 }),
        getCategories(),
        getProviderReviews(user._id, { limit: 30 }),
        getMyProviderProfile(),
      ]);

      const fetchedCats = catRes.data?.categories || [];
      setJobs(bookRes.data?.bookings || []);
      setServices(srvRes.data?.services || []);
      setCategories(fetchedCats);
      setServiceForm((prev) => ({
        ...prev,
        category: prev.category || fetchedCats[0]?._id || '',
      }));

      const revList = revRes.data?.reviews || [];
      setReviews(revList);

      const pro = myProRes.data?.provider;
      if (pro) {
        setRatingStats({
          rating: pro.rating ?? 0,
          totalReviews: pro.totalReviews ?? revList.length,
        });
        setProfileForm({
          name: pro.name || user.name || '',
          phone: pro.phone || user.phone || '',
          state: pro.state || user.state || 'Tamil Nadu',
          city: pro.city || user.city || 'Coimbatore',
          area: pro.area || user.area || '',
          address: pro.address || user.address || '',
          primaryCategory:
            pro.primaryCategory?._id || pro.primaryCategory || fetchedCats[0]?._id || '',
          experience: String(pro.experience ?? 0),
          expectedCharges: String(pro.expectedCharges ?? 0),
          skills: (pro.skills || []).join(', '),
          serviceAreas: (pro.serviceAreas || []).join(', '),
          bio: pro.bio || '',
          days:
            pro.availability?.days?.length > 0
              ? pro.availability.days
              : ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          startTime: pro.availability?.startTime || '08:00',
          endTime: pro.availability?.endTime || '20:00',
          isAvailable: pro.availability?.isAvailable !== false,
          idProof: pro.documents?.idProof || '',
          certificate: pro.documents?.certificate || '',
          experienceProof: pro.documents?.experienceProof || '',
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to load provider workspace.');
    } finally {
      setLoading(false);
    }
  }, [user?._id, user?.name, user?.phone, user?.state, user?.city, user?.area, user?.address]);

  useEffect(() => {
    loadProviderData();
  }, [loadProviderData]);

  const handleJobStatusChange = async (jobId, nextStatus) => {
    setError('');
    setNotice('');
    setBusyId(jobId);
    try {
      await updateBookingStatus(jobId, nextStatus);
      setNotice(`Booking status updated to ${nextStatus.replace('_', ' ')}.`);
      setConfirmAction(null);
      await loadProviderData();
    } catch (err) {
      setError(err.message || 'Unable to update booking status.');
    } finally {
      setBusyId('');
    }
  };

  const startEditService = (srv) => {
    setEditingServiceId(srv._id);
    setServiceForm({
      title: srv.title || '',
      category: srv.category?._id || srv.category || categories[0]?._id || '',
      price: String(srv.price ?? ''),
      duration: srv.duration || '60 mins',
      description: srv.description || '',
      image: srv.image || '',
    });
  };

  const resetServiceForm = () => {
    setEditingServiceId('');
    setServiceForm({
      title: '',
      category: categories[0]?._id || '',
      price: '',
      duration: '60 mins',
      description: '',
      image: '',
    });
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!isApproved) {
      setError('Only approved service providers can publish or modify services.');
      return;
    }

    if (
      !serviceForm.title.trim() ||
      !serviceForm.category ||
      serviceForm.price === '' ||
      !serviceForm.description.trim()
    ) {
      setError('Please complete all required service fields.');
      return;
    }

    setSavingService(true);
    try {
      const payload = {
        title: serviceForm.title.trim(),
        category: serviceForm.category,
        price: Number(serviceForm.price),
        duration: serviceForm.duration.trim() || '60 mins',
        description: serviceForm.description.trim(),
        image: serviceForm.image.trim(),
        state: profileForm.state,
        city: profileForm.city,
        serviceAreas: profileForm.serviceAreas
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      if (editingServiceId) {
        await updateService(editingServiceId, payload);
        setNotice('Service updated successfully.');
      } else {
        await createService(payload);
        setNotice('Service published to the marketplace.');
      }
      resetServiceForm();
      await loadProviderData();
    } catch (err) {
      setError(err.message || 'Failed to save service.');
    } finally {
      setSavingService(false);
    }
  };

  const handleToggleServiceActive = async (srv) => {
    setError('');
    setNotice('');
    setBusyId(srv._id);
    try {
      await updateService(srv._id, { isActive: !srv.isActive });
      setNotice(`Service ${srv.isActive ? 'paused' : 'activated'}.`);
      await loadProviderData();
    } catch (err) {
      setError(err.message || 'Unable to update service.');
    } finally {
      setBusyId('');
    }
  };

  const executeConfirmedAction = async () => {
    if (!confirmAction) return;
    if (confirmAction.type === 'delete_service') {
      setError('');
      setNotice('');
      setBusyId(confirmAction.id);
      try {
        await deleteService(confirmAction.id);
        setNotice('Service deleted.');
        if (editingServiceId === confirmAction.id) resetServiceForm();
        setConfirmAction(null);
        await loadProviderData();
      } catch (err) {
        setError(err.message || 'Unable to delete service.');
      } finally {
        setBusyId('');
      }
    } else if (confirmAction.type === 'booking_status') {
      await handleJobStatusChange(confirmAction.id, confirmAction.nextStatus);
    }
  };

  const toggleWorkingDay = (day) => {
    setProfileForm((prev) => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter((d) => d !== day) : [...prev.days, day],
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSavingProfile(true);
    try {
      await updateMyProviderProfile({
        name: profileForm.name.trim(),
        phone: profileForm.phone.trim(),
        country: 'India',
        state: profileForm.state,
        city: profileForm.city,
        area: profileForm.area,
        address: profileForm.address.trim(),
        primaryCategory: profileForm.primaryCategory || undefined,
        experience: Number(profileForm.experience) || 0,
        expectedCharges: Number(profileForm.expectedCharges) || 0,
        skills: profileForm.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        serviceAreas: profileForm.serviceAreas
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        bio: profileForm.bio.trim(),
        availability: {
          days: profileForm.days,
          startTime: profileForm.startTime,
          endTime: profileForm.endTime,
          isAvailable: profileForm.isAvailable,
        },
        documents: {
          idProof: profileForm.idProof.trim(),
          certificate: profileForm.certificate.trim(),
          experienceProof: profileForm.experienceProof.trim(),
        },
      });
      await refreshUser();
      setNotice('Provider profile and service areas updated successfully.');
      await loadProviderData();
    } catch (err) {
      setError(err.message || 'Unable to update provider profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const stats = useMemo(() => {
    const pending = jobs.filter((j) => j.status === 'pending').length;
    const completedList = jobs.filter((j) => j.status === 'completed');
    const totalEarnings = completedList.reduce((sum, j) => sum + (Number(j.totalPrice) || 0), 0);
    return {
      pending,
      completed: completedList.length,
      totalEarnings,
    };
  }, [jobs]);

  const approvalMessage =
    approvalStatus === 'approved'
      ? 'Your service provider profile is verified by Admin and visible in customer search.'
      : approvalStatus === 'rejected'
        ? 'Your provider verification was rejected. You cannot publish services.'
        : 'Application pending: an Admin is reviewing your profile. Publishing services is locked until approved.';

  const approvalVariant =
    approvalStatus === 'approved' ? 'success' : approvalStatus === 'rejected' ? 'error' : 'warning';

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'jobs', label: 'Booking Requests', icon: Briefcase, badge: stats.pending || null },
    { id: 'services', label: 'My Services', icon: Wrench, badge: services.length || null },
    { id: 'reviews', label: 'Reviews & Ratings', icon: Star, badge: reviews.length || null },
    { id: 'profile', label: 'Profile & Availability', icon: User },
  ];

  const jobsTable = (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <div>
          <h3 className="text-base font-bold text-navy-900">Assigned &amp; Incoming Bookings</h3>
          <p className="text-xs text-slate-500">
            Accept, reject, update progress, or mark customer jobs completed
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 p-5">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-14 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={Briefcase}
            title="No booking requests yet"
            description="Customer bookings for your published services will appear here."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Customer &amp; Address</th>
                <th className="px-5 py-3">Service</th>
                <th className="px-5 py-3">Schedule</th>
                <th className="px-5 py-3">Amount (₹)</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.map((job) => (
                <tr key={job._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-navy-900">
                      {job.customer?.name || 'Customer'}
                    </p>
                    {job.customer?.phone && (
                      <p className="text-xs text-slate-600">{job.customer.phone}</p>
                    )}
                    <p className="text-xs text-slate-500">
                      {job.address}
                      {job.city ? `, ${job.city}` : ''}
                    </p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-xs font-semibold text-navy-900">
                      {job.service?.title || 'Service'}
                    </p>
                    {job.description && (
                      <p className="line-clamp-1 text-[11px] text-slate-500">{job.description}</p>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    <p className="font-medium text-navy-900">
                      {formatIndianDate(job.bookingDate)}
                    </p>
                    <p>{job.bookingTime}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-bold text-navy-900">
                    {formatINR(job.totalPrice)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={job.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDetailsBooking(job)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      {job.status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            isLoading={busyId === job._id}
                            onClick={() => handleJobStatusChange(job._id, 'accepted')}
                          >
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setConfirmAction({
                                type: 'booking_status',
                                id: job._id,
                                nextStatus: 'rejected',
                                title: 'Reject Booking Request',
                                message: `Reject booking from ${job.customer?.name || 'this customer'}?`,
                                confirmLabel: 'Reject Booking',
                              })
                            }
                          >
                            Reject
                          </Button>
                        </>
                      )}
                      {job.status === 'accepted' && (
                        <>
                          <Button
                            size="sm"
                            variant="accent"
                            isLoading={busyId === job._id}
                            onClick={() => handleJobStatusChange(job._id, 'in_progress')}
                          >
                            Start Work
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setConfirmAction({
                                type: 'booking_status',
                                id: job._id,
                                nextStatus: 'cancelled',
                                title: 'Cancel Accepted Booking',
                                message: 'Are you sure you want to cancel this accepted job?',
                                confirmLabel: 'Cancel Job',
                              })
                            }
                          >
                            Cancel
                          </Button>
                        </>
                      )}
                      {job.status === 'in_progress' && (
                        <Button
                          size="sm"
                          variant="navy"
                          isLoading={busyId === job._id}
                          onClick={() => handleJobStatusChange(job._id, 'completed')}
                        >
                          Mark Completed
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return (
    <DashboardLayout
      roleKey="provider"
      portalName="Provider Console"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerAction={<StatusBadge status={approvalStatus} />}
    >
      <div className="mb-5 space-y-3">
        <Alert variant={approvalVariant} message={approvalMessage} />
        {error && <Alert variant="error" message={error} />}
        {notice && <Alert variant="success" message={notice} />}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Earnings"
              value={formatINR(stats.totalEarnings)}
              subtitle="From completed jobs"
              icon={IndianRupee}
              accent="emerald"
            />
            <StatCard
              title="Jobs Completed"
              value={String(stats.completed)}
              subtitle="Verified completions"
              icon={CheckCircle2}
              accent="blue"
            />
            <StatCard
              title="Average Rating"
              value={ratingStats.totalReviews > 0 ? ratingStats.rating.toFixed(1) : 'N/A'}
              subtitle={`${ratingStats.totalReviews} customer review(s)`}
              icon={Star}
              accent="orange"
            />
            <StatCard
              title="Pending Requests"
              value={String(stats.pending)}
              subtitle="Awaiting your response"
              icon={Calendar}
              accent="navy"
            />
          </div>

          {jobsTable}
        </div>
      )}

      {activeTab === 'jobs' && jobsTable}

      {activeTab === 'services' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-navy-900">
                    {editingServiceId ? 'Edit Service' : 'Publish New Service'}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Set your service price in ₹ for {profileForm.city || 'your city'}.
                  </p>
                </div>
                {editingServiceId && (
                  <Button size="sm" variant="ghost" onClick={resetServiceForm}>
                    Cancel Edit
                  </Button>
                )}
              </div>

              {!isApproved ? (
                <div className="mt-4">
                  <Alert
                    variant="warning"
                    message="Service publishing is locked until an Admin approves your provider account."
                  />
                </div>
              ) : (
                <form onSubmit={handleSaveService} className="mt-4 space-y-4">
                  <InputField
                    id="srv-title"
                    name="title"
                    label="Service Title"
                    value={serviceForm.title}
                    onChange={(e) => setServiceForm((p) => ({ ...p, title: e.target.value }))}
                    placeholder="e.g., Pipe Leakage & Tap Repair"
                    required
                  />

                  <div>
                    <label
                      htmlFor="srv-category"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Category <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="srv-category"
                      value={serviceForm.category}
                      onChange={(e) => setServiceForm((p) => ({ ...p, category: e.target.value }))}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
                      required
                    >
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <InputField
                      id="srv-price"
                      name="price"
                      type="number"
                      label="Starting Price (₹)"
                      value={serviceForm.price}
                      onChange={(e) => setServiceForm((p) => ({ ...p, price: e.target.value }))}
                      placeholder="299"
                      required
                    />
                    <InputField
                      id="srv-duration"
                      name="duration"
                      label="Duration"
                      value={serviceForm.duration}
                      onChange={(e) => setServiceForm((p) => ({ ...p, duration: e.target.value }))}
                      placeholder="60 mins"
                      required
                    />
                  </div>

                  <InputField
                    id="srv-image"
                    name="image"
                    label="Image URL (Optional)"
                    value={serviceForm.image}
                    onChange={(e) => setServiceForm((p) => ({ ...p, image: e.target.value }))}
                    placeholder="https://..."
                  />

                  <div>
                    <label
                      htmlFor="srv-desc"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Description <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="srv-desc"
                      rows={3}
                      value={serviceForm.description}
                      onChange={(e) =>
                        setServiceForm((p) => ({ ...p, description: e.target.value }))
                      }
                      placeholder="Describe what is included in this service..."
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
                      required
                    />
                  </div>

                  <Button type="submit" isLoading={savingService} className="w-full">
                    <Plus className="h-4 w-4" />
                    {editingServiceId ? 'Save Service Changes' : 'Publish Service'}
                  </Button>
                </form>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <h2 className="text-lg font-bold text-navy-900">Your Published Services</h2>
              <p className="mt-1 text-xs text-slate-500">
                Add, edit, pause, or delete your service offerings
              </p>

              {services.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    icon={Wrench}
                    title="No services created yet"
                    description="Publish your first service using the form on the left."
                  />
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {services.map((srv) => (
                    <div
                      key={srv._id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-navy-900">{srv.title}</h3>
                          <StatusBadge status={srv.isActive ? 'approved' : 'pending'} />
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {srv.category?.name || 'Category'} &bull; {formatINR(srv.price)} &bull;{' '}
                          {srv.duration} {srv.city ? `• ${srv.city}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => startEditService(srv)}
                          aria-label={`Edit ${srv.title}`}
                        >
                          <Pencil className="h-4 w-4 text-brand-600" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          isLoading={busyId === srv._id}
                          onClick={() => handleToggleServiceActive(srv)}
                        >
                          {srv.isActive ? 'Pause' : 'Activate'}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setConfirmAction({
                              type: 'delete_service',
                              id: srv._id,
                              title: 'Delete Service',
                              message: `Are you sure you want to permanently delete "${srv.title}"?`,
                              confirmLabel: 'Delete Service',
                            })
                          }
                          aria-label={`Delete ${srv.title}`}
                        >
                          <Trash2 className="h-4 w-4 text-rose-600" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title="No customer reviews yet"
              description="Customer ratings and reviews will appear here after completed bookings."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {reviews.map((rev) => (
                <article
                  key={rev._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-navy-900">
                        {rev.customer?.name || 'Customer'}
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
        <div className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-navy-900">
                Provider Profile, Service Areas &amp; Availability
              </h2>
              <p className="text-xs text-slate-500">
                Keep your Tamil Nadu service areas, working days, and expected ₹ charges updated.
              </p>
            </div>
            <StatusBadge status={approvalStatus} />
          </div>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <InputField
                id="pro-name"
                name="name"
                label="Display Name"
                value={profileForm.name}
                onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                required
              />
              <InputField
                id="pro-phone"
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
              required
            />

            <InputField
              id="pro-address"
              name="address"
              label="Full Address"
              value={profileForm.address}
              onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="pro-cat"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Primary Category
                </label>
                <select
                  id="pro-cat"
                  value={profileForm.primaryCategory}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, primaryCategory: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy-900 focus:border-brand-500 focus:outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <InputField
                id="pro-exp"
                name="experience"
                type="number"
                label="Experience (Years)"
                value={profileForm.experience}
                onChange={(e) => setProfileForm((p) => ({ ...p, experience: e.target.value }))}
              />
              <InputField
                id="pro-charges"
                name="expectedCharges"
                type="number"
                label="Expected Charges (₹)"
                value={profileForm.expectedCharges}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, expectedCharges: e.target.value }))
                }
              />
            </div>

            <InputField
              id="pro-skills"
              name="skills"
              label="Skills (comma separated)"
              value={profileForm.skills}
              onChange={(e) => setProfileForm((p) => ({ ...p, skills: e.target.value }))}
              placeholder="Pipe Leakage Repair, Tap Repair, Bathroom Fitting"
            />

            <InputField
              id="pro-areas"
              name="serviceAreas"
              label="Service Areas (comma separated)"
              value={profileForm.serviceAreas}
              onChange={(e) => setProfileForm((p) => ({ ...p, serviceAreas: e.target.value }))}
              placeholder="RS Puram, Gandhipuram, Peelamedu, Coimbatore"
            />

            <div>
              <label htmlFor="pro-bio" className="mb-1.5 block text-sm font-medium text-slate-700">
                Professional Description
              </label>
              <textarea
                id="pro-bio"
                rows={3}
                value={profileForm.bio}
                onChange={(e) => setProfileForm((p) => ({ ...p, bio: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold text-slate-700 uppercase">
                Working Days
              </span>
              <div className="flex flex-wrap gap-2">
                {WORKING_DAYS.map((day) => {
                  const active = profileForm.days.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleWorkingDay(day)}
                      className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'border-brand-600 bg-brand-50 text-brand-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {day.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <InputField
                id="pro-start"
                name="startTime"
                type="time"
                label="Available From"
                value={profileForm.startTime}
                onChange={(e) => setProfileForm((p) => ({ ...p, startTime: e.target.value }))}
              />
              <InputField
                id="pro-end"
                name="endTime"
                type="time"
                label="Available Until"
                value={profileForm.endTime}
                onChange={(e) => setProfileForm((p) => ({ ...p, endTime: e.target.value }))}
              />
            </div>

            <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
              <InputField
                id="edit-doc-id"
                name="idProof"
                label="Aadhaar / ID Proof Ref"
                value={profileForm.idProof}
                onChange={(e) => setProfileForm((p) => ({ ...p, idProof: e.target.value }))}
              />
              <InputField
                id="edit-doc-cert"
                name="certificate"
                label="Certificate Ref"
                value={profileForm.certificate}
                onChange={(e) => setProfileForm((p) => ({ ...p, certificate: e.target.value }))}
              />
              <InputField
                id="edit-doc-exp"
                name="experienceProof"
                label="Experience Proof Ref"
                value={profileForm.experienceProof}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, experienceProof: e.target.value }))
                }
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-navy-900">
              <input
                type="checkbox"
                checked={profileForm.isAvailable}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, isAvailable: e.target.checked }))
                }
                className="h-4 w-4 rounded accent-brand-600"
              />
              Available to receive new customer bookings
            </label>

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
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={executeConfirmedAction}
        title={confirmAction?.title}
        message={confirmAction?.message}
        confirmLabel={confirmAction?.confirmLabel}
        isLoading={busyId === confirmAction?.id}
      />
    </DashboardLayout>
  );
}

export default ProviderDashboard;
