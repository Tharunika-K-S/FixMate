import api from './axios';

export const getCategories = async (params = {}) => {
  const { data } = await api.get('/categories', { params });
  return data;
};

export const getCategoryById = async (id) => {
  const { data } = await api.get(`/categories/${id}`);
  return data;
};
