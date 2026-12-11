import api from './axios';

export const createReview = async (payload) => {
  const { data } = await api.post('/reviews', payload);
  return data;
};

export const getProviderReviews = async (providerId, params = {}) => {
  const { data } = await api.get(`/reviews/provider/${providerId}`, { params });
  return data;
};

export const getMyReviews = async (params = {}) => {
  const { data } = await api.get('/reviews/my', { params });
  return data;
};
