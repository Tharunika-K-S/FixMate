import { useCallback, useEffect, useState } from 'react';
import {
  CalendarCheck2,
  Eye,
  FileCheck2,
  IndianRupee,
  Layers,
  LayoutDashboard,
  Pencil,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import {
  createAdminCategory,
  deleteAdminCategory,
  deleteAdminReview,
  deleteAdminService,
  getAdminBookings,
  getAdminCategories,
  getAdminProviders,
  getAdminReviews,
  getAdminServices,
  getAdminUsers,
  getPlatformStats,
  updateAdminBookingStatus,
  updateAdminCategory,
  updateAdminService,
  updateProviderApproval,
  updateUserActiveStatus,
} from '../../api/adminApi';
import Alert from '../../components/common/Alert';
import Badge, { StatusBadge } from '../../components/common/Badge';
import Button from '../../components/common/Button';
import ConfirmModal from '../../components/common/ConfirmModal';
import EmptyState from '../../components/common/EmptyState';
import InputField from '../../components/common/InputField';
import RatingStars from '../../components/common/RatingStars';
import StatCard from '../../components/dashboard/StatCard';
import DashboardLayout from '../../components/layout/DashboardLayout';
import BookingDetailsModal from '../../components/services/BookingDetailsModal';
import { formatINR, formatIndianDate } from '../../utils/formatters';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [providers, setProviders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState('');

  const [categoryForm, setCategoryForm] = useState({ name: '', description: '', image: '' });
  const [creatingCat, setCreatingCat] = useState(false);

  const [editingPriceId, setEditingPriceId] = useState('');
  const [editingPriceValue, setEditingPriceValue] = useState('');

  const [detailsBooking, setDetailsBooking] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [statsRes, usersRes, prosRes, catsRes, srvsRes, bookRes, revRes] = await Promise.all([
        getPlatformStats(),
        getAdminUsers({ limit: 50 }),
        getAdminProviders({ limit: 50 }),
        getAdminCategories(),
        getAdminServices({ limit: 50 }),
        getAdminBookings({ limit: 50 }),
        getAdminReviews({ limit: 50 }),
      ]);
      setStats(statsRes.data || null);
      setUsers(usersRes.data?.users || []);
      setProviders(prosRes.data?.providers || []);
      setCategories(catsRes.data?.categories || []);
      setServices(srvsRes.data?.services || []);
      setBookings(bookRes.data?.bookings || []);
      setReviews(revRes.data?.reviews || []);
    } catch (err) {
      setError(err.message || 'Unable to load admin operations data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleProviderApproval = async (providerId, status) => {
    setError('');
    setNotice('');
    setBusyId(providerId);
    try {
      await updateProviderApproval(providerId, status);
      setNotice(`Provider status updated to ${status}.`);
      setConfirmAction(null);
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Unable to update provider approval.');
    } finally {
      setBusyId('');
    }
  };

  const handleToggleUserStatus = async (userItem) => {
    setError('');
    setNotice('');
    setBusyId(userItem._id);
    try {
      await updateUserActiveStatus(userItem._id, !userItem.isActive);
      setNotice(
        `User ${userItem.name} ${userItem.isActive ? 'deactivated' : 'activated'} successfully.`
      );
      setConfirmAction(null);
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Unable to update user status.');
    } finally {
      setBusyId('');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!categoryForm.name.trim()) {
      setError('Category name is required.');
      return;
    }
    setCreatingCat(true);
    try {
      await createAdminCategory({
        name: categoryForm.name.trim(),
        description: categoryForm.description.trim(),
        image: categoryForm.image.trim(),
      });
      setCategoryForm({ name: '', description: '', image: '' });
      setNotice('Category created successfully.');
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Failed to create category.');
    } finally {
      setCreatingCat(false);
    }
  };

  const handleToggleCategory = async (cat) => {
    setError('');
    setNotice('');
    setBusyId(cat._id);
    try {
      await updateAdminCategory(cat._id, { isActive: !cat.isActive });
      setNotice(`Category ${cat.name} ${cat.isActive ? 'deactivated' : 'activated'}.`);
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Failed to update category.');
    } finally {
      setBusyId('');
    }
  };

  const handleSaveServicePrice = async (srvId) => {
    const numericPrice = Number(editingPriceValue);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setError('Please enter a valid non-negative price in ₹.');
      return;
    }
    setError('');
    setNotice('');
    setBusyId(srvId);
    try {
      await updateAdminService(srvId, { price: numericPrice });
      setEditingPriceId('');
      setNotice(`Service price updated to ${formatINR(numericPrice)}.`);
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Unable to update service price.');
    } finally {
      setBusyId('');
    }
  };

  const handleToggleService = async (srv) => {
    setError('');
    setNotice('');
    setBusyId(srv._id);
    try {
      await updateAdminService(srv._id, { isActive: !srv.isActive });
      setNotice(`Service ${srv.title} ${srv.isActive ? 'deactivated' : 'activated'}.`);
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Unable to update service.');
    } finally {
      setBusyId('');
    }
  };

  const handleBookingStatusChange = async (bookingId, status) => {
    setError('');
    setNotice('');
    setBusyId(bookingId);
    try {
      await updateAdminBookingStatus(bookingId, status);
      setNotice(`Booking updated to ${status}.`);
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Unable to update booking status.');
    } finally {
      setBusyId('');
    }
  };

  const executeConfirmedAction = async () => {
    if (!confirmAction) return;
    setError('');
    setNotice('');
    setBusyId(confirmAction.id);
    try {
      if (confirmAction.type === 'reject_provider') {
        await updateProviderApproval(confirmAction.id, 'rejected');
        setNotice('Provider application rejected.');
      } else if (confirmAction.type === 'deactivate_user') {
        await updateUserActiveStatus(confirmAction.id, false);
        setNotice('User account deactivated.');
      } else if (confirmAction.type === 'delete_category') {
        await deleteAdminCategory(confirmAction.id);
        setNotice('Category deleted.');
      } else if (confirmAction.type === 'delete_service') {
        await deleteAdminService(confirmAction.id);
        setNotice('Service deleted.');
      } else if (confirmAction.type === 'delete_review') {
        await deleteAdminReview(confirmAction.id);
        setNotice('Review removed and provider rating recalculated.');
      }
      setConfirmAction(null);
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Unable to complete action.');
    } finally {
      setBusyId('');
    }
  };

  const pendingApprovalsCount = stats?.users?.providerApprovals?.pending ?? 0;

  const navItems = [
    { id: 'overview', label: 'Platform Overview', icon: LayoutDashboard },
    {
      id: 'providers',
      label: 'Provider Applications',
      icon: UserCheck,
      badge: pendingApprovalsCount || null,
    },
    { id: 'users', label: 'Customers & Users', icon: Users },
    { id: 'categories', label: 'Categories', icon: Layers },
    { id: 'services', label: 'Services & Pricing', icon: Wrench },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck2 },
    { id: 'reviews', label: 'Reviews Monitoring', icon: Star, badge: reviews.length || null },
  ];

  const providersTable = (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="border-b border-slate-100 px-5 py-4">
        <h3 className="text-base font-bold text-navy-900">
          Service Provider Applications &amp; Verification
        </h3>
        <p className="text-xs text-slate-500">
          Review credentials, Tamil Nadu service areas, and confidential document references before
          approval
        </p>
      </div>
      {providers.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={UserCheck}
            title="No registered service providers"
            description="Provider applications will appear here when technicians register."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Applicant</th>
                <th className="px-5 py-3">Category &amp; Location</th>
                <th className="px-5 py-3">Exp &amp; Expected ₹</th>
                <th className="px-5 py-3">Protected Documents</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {providers.map((pro) => {
                const docs = pro.profile?.documents || {};
                const hasDocs = docs.idProof || docs.certificate || docs.experienceProof;
                return (
                  <tr key={pro._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-navy-900">{pro.name}</p>
                      <p className="text-xs text-slate-500">{pro.email}</p>
                      <p className="text-xs text-slate-500">{pro.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <p className="font-semibold text-navy-900">
                        {pro.profile?.primaryCategory?.name ||
                          pro.profile?.serviceCategoryName ||
                          'General'}
                      </p>
                      <p className="text-slate-600">
                        {[pro.area || pro.profile?.area, pro.city || pro.profile?.city]
                          .filter(Boolean)
                          .join(', ') || pro.address || 'N/A'}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <p className="font-semibold text-navy-900">
                        {pro.profile?.experience ?? 0} yrs
                      </p>
                      <p className="text-slate-600">
                        {pro.profile?.expectedCharges
                          ? formatINR(pro.profile.expectedCharges)
                          : 'Flexible'}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-[11px] text-slate-600">
                      {hasDocs ? (
                        <div className="space-y-0.5">
                          {docs.idProof && (
                            <p className="flex items-center gap-1">
                              <FileCheck2 className="h-3 w-3 text-brand-600" />
                              ID: {docs.idProof}
                            </p>
                          )}
                          {docs.certificate && <p>Cert: {docs.certificate}</p>}
                          {docs.experienceProof && <p>Exp: {docs.experienceProof}</p>}
                        </div>
                      ) : (
                        <span className="text-slate-400">None submitted</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={pro.providerApprovalStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-2">
                        {pro.providerApprovalStatus !== 'approved' && (
                          <Button
                            size="sm"
                            isLoading={busyId === pro._id}
                            onClick={() => handleProviderApproval(pro._id, 'approved')}
                          >
                            Approve
                          </Button>
                        )}
                        {pro.providerApprovalStatus !== 'rejected' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setConfirmAction({
                                type: 'reject_provider',
                                id: pro._id,
                                title: 'Reject Service Provider',
                                message: `Reject ${pro.name}'s provider application? They will be unable to publish services or appear in search.`,
                                confirmLabel: 'Reject Provider',
                              })
                            }
                          >
                            Reject
                          </Button>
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
      roleKey="admin"
      portalName="Admin Operations"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {error && <Alert variant="error" message={error} className="mb-4" />}
      {notice && <Alert variant="success" message={notice} className="mb-4" />}

      {loading && !stats ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-32 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="Completed Revenue"
                  value={formatINR(stats?.revenue?.totalCompletedRevenue ?? 0)}
                  subtitle={`From ${stats?.revenue?.completedBookingsCount ?? 0} completed bookings`}
                  icon={IndianRupee}
                  accent="emerald"
                />
                <StatCard
                  title="Total Bookings"
                  value={String(stats?.bookings?.total ?? 0)}
                  subtitle={`${stats?.bookings?.byStatus?.completed ?? 0} completed • ${stats?.bookings?.byStatus?.cancelled ?? 0} cancelled`}
                  icon={CalendarCheck2}
                  accent="blue"
                />
                <StatCard
                  title="Service Providers"
                  value={String(stats?.users?.providers ?? 0)}
                  subtitle={`${stats?.users?.providerApprovals?.approved ?? 0} approved • ${stats?.users?.providerApprovals?.rejected ?? 0} rejected`}
                  icon={Users}
                  accent="navy"
                />
                <StatCard
                  title="Pending Approvals"
                  value={String(pendingApprovalsCount)}
                  subtitle="Awaiting Admin review"
                  icon={ShieldCheck}
                  accent="orange"
                />
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <h3 className="text-base font-bold text-navy-900">Booking Status Overview</h3>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {Object.entries(stats?.bookings?.byStatus || {}).map(([key, count]) => (
                      <div key={key} className="rounded-xl bg-slate-50 p-3">
                        <StatusBadge status={key} />
                        <p className="mt-2 font-display text-xl font-extrabold text-navy-900">
                          {count}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <h3 className="text-base font-bold text-navy-900">Platform Overview</h3>
                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between rounded-xl bg-slate-50 px-4 py-3">
                      <span className="text-slate-600">Total Customers</span>
                      <span className="font-bold text-navy-900">
                        {stats?.users?.customers ?? 0}
                      </span>
                    </div>
                    <div className="flex justify-between rounded-xl bg-slate-50 px-4 py-3">
                      <span className="text-slate-600">Active Categories</span>
                      <span className="font-bold text-navy-900">
                        {stats?.catalog?.activeCategories ?? 0}
                      </span>
                    </div>
                    <div className="flex justify-between rounded-xl bg-slate-50 px-4 py-3">
                      <span className="text-slate-600">Published Services</span>
                      <span className="font-bold text-navy-900">
                        {stats?.catalog?.activeServices ?? 0}
                      </span>
                    </div>
                    <div className="flex justify-between rounded-xl bg-accent-50 px-4 py-3 text-accent-600">
                      <span className="font-medium">Customer Reviews</span>
                      <span className="font-bold">
                        {stats?.reviews?.averageRating || 0} avg ({stats?.reviews?.totalReviews || 0}{' '}
                        total)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {providersTable}
            </div>
          )}

          {activeTab === 'providers' && providersTable}

          {activeTab === 'users' && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="border-b border-slate-100 px-5 py-4">
                <h3 className="text-base font-bold text-navy-900">Customers &amp; Platform Users</h3>
                <p className="text-xs text-slate-500">Activate or deactivate user accounts</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                    <tr>
                      <th className="px-5 py-3">User</th>
                      <th className="px-5 py-3">Mobile &amp; City</th>
                      <th className="px-5 py-3">Role</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-navy-900">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          <p>{u.phone}</p>
                          <p className="text-slate-500">
                            {[u.city, u.state].filter(Boolean).join(', ') || 'India'}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <Badge variant="navy">{u.role}</Badge>
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={u.isActive ? 'approved' : 'rejected'} />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {u.role !== 'admin' &&
                            (u.isActive ? (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  setConfirmAction({
                                    type: 'deactivate_user',
                                    id: u._id,
                                    title: 'Deactivate User Account',
                                    message: `Deactivate ${u.name} (${u.email})? They will be blocked from signing in until reactivated.`,
                                    confirmLabel: 'Deactivate',
                                  })
                                }
                              >
                                Deactivate
                              </Button>
                            ) : (
                              <Button
                                size="sm"
                                isLoading={busyId === u._id}
                                onClick={() => handleToggleUserStatus(u)}
                              >
                                Activate
                              </Button>
                            ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <h3 className="text-base font-bold text-navy-900">Add Service Category</h3>
                  <form onSubmit={handleCreateCategory} className="mt-4 space-y-4">
                    <InputField
                      id="cat-name"
                      name="name"
                      label="Category Name"
                      value={categoryForm.name}
                      onChange={(e) => setCategoryForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g., Inverter & Solar Service"
                      required
                    />
                    <InputField
                      id="cat-image"
                      name="image"
                      label="Image URL"
                      value={categoryForm.image}
                      onChange={(e) => setCategoryForm((p) => ({ ...p, image: e.target.value }))}
                      placeholder="https://..."
                    />
                    <div>
                      <label
                        htmlFor="cat-desc"
                        className="mb-1.5 block text-sm font-medium text-slate-700"
                      >
                        Description
                      </label>
                      <textarea
                        id="cat-desc"
                        rows={3}
                        value={categoryForm.description}
                        onChange={(e) =>
                          setCategoryForm((p) => ({ ...p, description: e.target.value }))
                        }
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none"
                      />
                    </div>
                    <Button type="submit" isLoading={creatingCat} className="w-full">
                      <Plus className="h-4 w-4" />
                      Create Category
                    </Button>
                  </form>
                </div>
              </div>

              <div className="lg:col-span-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  {categories.map((cat) => (
                    <div
                      key={cat._id}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-navy-900">{cat.name}</h3>
                          <StatusBadge status={cat.isActive ? 'approved' : 'pending'} />
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {cat.description || 'No description'}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-3">
                        <Button
                          size="sm"
                          variant="outline"
                          isLoading={busyId === cat._id}
                          onClick={() => handleToggleCategory(cat)}
                        >
                          {cat.isActive ? 'Disable' : 'Enable'}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            setConfirmAction({
                              type: 'delete_category',
                              id: cat._id,
                              title: 'Delete Category',
                              message: `Delete category "${cat.name}"? (Blocked if active services still use it.)`,
                              confirmLabel: 'Delete Category',
                            })
                          }
                        >
                          <Trash2 className="h-4 w-4 text-rose-600" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'services' && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="border-b border-slate-100 px-5 py-4">
                <h3 className="text-base font-bold text-navy-900">
                  Manage Services &amp; Configurable ₹ Pricing
                </h3>
                <p className="text-xs text-slate-500">
                  Admins can edit service pricing in Indian Rupees (₹), pause listings, or delete
                  services
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                    <tr>
                      <th className="px-5 py-3">Service</th>
                      <th className="px-5 py-3">Category &amp; City</th>
                      <th className="px-5 py-3">Provider</th>
                      <th className="px-5 py-3">Price (₹)</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {services.map((srv) => {
                      const isEditing = editingPriceId === srv._id;
                      return (
                        <tr key={srv._id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5 font-semibold text-navy-900">{srv.title}</td>
                          <td className="px-5 py-3.5 text-xs text-slate-600">
                            <p>{srv.category?.name || 'N/A'}</p>
                            <p className="text-slate-400">{srv.city || 'Tamil Nadu'}</p>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-700">
                            {srv.provider?.name || 'Provider'}
                          </td>
                          <td className="px-5 py-3.5 text-xs font-bold text-navy-900">
                            {isEditing ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  value={editingPriceValue}
                                  onChange={(e) => setEditingPriceValue(e.target.value)}
                                  className="w-24 rounded-lg border border-brand-500 px-2 py-1 text-xs font-semibold text-navy-900 focus:outline-none"
                                />
                                <Button
                                  size="sm"
                                  isLoading={busyId === srv._id}
                                  onClick={() => handleSaveServicePrice(srv._id)}
                                >
                                  Save
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => setEditingPriceId('')}
                                >
                                  Cancel
                                </Button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5">
                                <span>{formatINR(srv.price)}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingPriceId(srv._id);
                                    setEditingPriceValue(String(srv.price));
                                  }}
                                  aria-label={`Edit price for ${srv.title}`}
                                  className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-brand-600"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                          <td className="px-5 py-3.5">
                            <StatusBadge status={srv.isActive ? 'approved' : 'pending'} />
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                isLoading={busyId === srv._id}
                                onClick={() => handleToggleService(srv)}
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
                                    message: `Permanently delete service "${srv.title}"?`,
                                    confirmLabel: 'Delete Service',
                                  })
                                }
                              >
                                <Trash2 className="h-4 w-4 text-rose-600" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="border-b border-slate-100 px-5 py-4">
                <h3 className="text-base font-bold text-navy-900">All Platform Bookings</h3>
              </div>
              {bookings.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    icon={CalendarCheck2}
                    title="No bookings recorded yet"
                    description="Platform bookings will appear here as customers schedule services."
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                      <tr>
                        <th className="px-5 py-3">Service</th>
                        <th className="px-5 py-3">Customer</th>
                        <th className="px-5 py-3">Provider</th>
                        <th className="px-5 py-3">Schedule</th>
                        <th className="px-5 py-3">Amount (₹)</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {bookings.map((b) => (
                        <tr key={b._id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5 font-semibold text-navy-900">
                            {b.service?.title || 'Service'}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-700">
                            {b.customer?.name || 'Customer'}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-700">
                            {b.provider?.name || 'Provider'}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-600">
                            {formatIndianDate(b.bookingDate)} &bull; {b.bookingTime}
                          </td>
                          <td className="px-5 py-3.5 text-xs font-bold text-navy-900">
                            {formatINR(b.totalPrice)}
                          </td>
                          <td className="px-5 py-3.5">
                            <StatusBadge status={b.status} />
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setDetailsBooking(b)}
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </Button>
                              <select
                                aria-label="Update booking status"
                                disabled={busyId === b._id}
                                value={b.status}
                                onChange={(e) => handleBookingStatusChange(b._id, e.target.value)}
                                className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-navy-900"
                              >
                                <option value="pending">Pending</option>
                                <option value="accepted">Accepted</option>
                                <option value="in_progress">In Progress</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                                <option value="rejected">Rejected</option>
                              </select>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="border-b border-slate-100 px-5 py-4">
                <h3 className="text-base font-bold text-navy-900">Platform Reviews Monitoring</h3>
                <p className="text-xs text-slate-500">
                  Audit customer ratings and remove abusive or invalid reviews
                </p>
              </div>
              {reviews.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    icon={Star}
                    title="No customer reviews yet"
                    description="Verified customer reviews submitted after completed bookings will appear here."
                  />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                      <tr>
                        <th className="px-5 py-3">Customer</th>
                        <th className="px-5 py-3">Provider</th>
                        <th className="px-5 py-3">Rating</th>
                        <th className="px-5 py-3">Comment</th>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-5 py-3 text-right">Moderation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {reviews.map((rev) => (
                        <tr key={rev._id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5 text-xs font-semibold text-navy-900">
                            {rev.customer?.name || 'Customer'}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-700">
                            {rev.provider?.name || 'Provider'}
                          </td>
                          <td className="px-5 py-3.5">
                            <RatingStars rating={rev.rating} showCount={false} />
                          </td>
                          <td className="max-w-xs px-5 py-3.5 text-xs text-slate-600">
                            <p className="line-clamp-2">{rev.comment || 'No comment provided'}</p>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-500">
                            {formatIndianDate(rev.createdAt)}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                setConfirmAction({
                                  type: 'delete_review',
                                  id: rev._id,
                                  title: 'Remove Review',
                                  message:
                                    "Remove this review and recalculate the provider's average rating?",
                                  confirmLabel: 'Remove Review',
                                })
                              }
                            >
                              <Trash2 className="h-4 w-4 text-rose-600" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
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

export default AdminDashboard;
