import api from './axios';

export const createBooking = async (payload) => {
  const { data } = await api.post('/bookings', payload);
  return data;
};

export const getMyBookings = async (params = {}) => {
  const { data } = await api.get('/bookings/my', { params });
  return data;
};

export const getProviderBookings = async (params = {}) => {
  const { data } = await api.get('/bookings/provider', { params });
  return data;
};

export const getBookingById = async (id) => {
  const { data } = await api.get(`/bookings/${id}`);
  return data;
};

export const updateBookingStatus = async (id, status) => {
  const { data } = await api.patch(`/bookings/${id}/status`, { status });
  return data;
};
