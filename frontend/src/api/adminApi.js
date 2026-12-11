import api from './axios';

export const getPlatformStats = async () => {
  const { data } = await api.get('/admin/stats');
  return data;
};

export const getAdminUsers = async (params = {}) => {
  const { data } = await api.get('/admin/users', { params });
  return data;
};

export const updateUserActiveStatus = async (userId, isActive) => {
  const { data } = await api.patch(`/admin/users/${userId}/status`, { isActive });
  return data;
};

export const getAdminProviders = async (params = {}) => {
  const { data } = await api.get('/admin/providers', { params });
  return data;
};

export const updateProviderApproval = async (providerId, status) => {
  const { data } = await api.patch(`/admin/providers/${providerId}/approval`, { status });
  return data;
};

export const getAdminCategories = async () => {
  const { data } = await api.get('/admin/categories', { params: { includeInactive: true } });
  return data;
};

export const createAdminCategory = async (payload) => {
  const { data } = await api.post('/admin/categories', payload);
  return data;
};

export const updateAdminCategory = async (id, payload) => {
  const { data } = await api.put(`/admin/categories/${id}`, payload);
  return data;
};

export const deleteAdminCategory = async (id) => {
  const { data } = await api.delete(`/admin/categories/${id}`);
  return data;
};

export const getAdminServices = async (params = {}) => {
  const { data } = await api.get('/admin/services', { params });
  return data;
};

export const updateAdminService = async (id, payload) => {
  const { data } = await api.put(`/admin/services/${id}`, payload);
  return data;
};

export const deleteAdminService = async (id) => {
  const { data } = await api.delete(`/admin/services/${id}`);
  return data;
};

export const getAdminBookings = async (params = {}) => {
  const { data } = await api.get('/admin/bookings', { params });
  return data;
};

export const updateAdminBookingStatus = async (id, status) => {
  const { data } = await api.patch(`/admin/bookings/${id}/status`, { status });
  return data;
};

export const getAdminReviews = async (params = {}) => {
  const { data } = await api.get('/admin/reviews', { params });
  return data;
};

export const deleteAdminReview = async (id) => {
  const { data } = await api.delete(`/admin/reviews/${id}`);
  return data;
};
