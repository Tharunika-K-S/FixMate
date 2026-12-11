import api from './axios';

export const getLocations = async (params = {}) => {
  const { data } = await api.get('/locations', { params });
  return data;
};
