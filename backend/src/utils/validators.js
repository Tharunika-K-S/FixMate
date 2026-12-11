import mongoose from 'mongoose';
import { ApiError } from './ApiError.js';

/**
 * Validates that a string is a valid MongoDB ObjectId and throws a 400 ApiError if not.
 */
export const assertValidObjectId = (id, label = 'Resource') => {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} ID.`);
  }
};

/**
 * Parses page and limit query parameters with safe upper bounds.
 */
export const parsePagination = (query = {}) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};
