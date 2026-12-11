import api from './axios';

export const getProviders = async (params = {}) => {
  const { data } = await api.get('/providers', { params });
  return data;
};

export const getProviderById = async (id) => {
  const { data } = await api.get(`/providers/${id}`);
  return data;
};

export const getMyProviderProfile = async () => {
  const { data } = await api.get('/providers/me/profile');
  return data;
};

export const updateMyProviderProfile = async (payload) => {
  const { data } = await api.put('/providers/profile', payload);
  return data;
};

export const getMyProviderServices = async (params = {}) => {
  const { data } = await api.get('/providers/me/services', { params });
  return data;
};
