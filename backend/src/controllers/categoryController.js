import Category from '../models/Category.js';
import Service from '../models/Service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { assertValidObjectId } from '../utils/validators.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Lists categories. Public requests receive active categories unless includeInactive=true.
 */
export const getCategories = asyncHandler(async (req, res) => {
  const includeInactive = req.query.includeInactive === 'true';
  const filter = includeInactive ? {} : { isActive: true };

  const categories = await Category.find(filter).sort({ name: 1 });

  res.status(200).json({
    success: true,
    count: categories.length,
    data: { categories },
  });
});

/**
 * Fetches a single category by ID.
 */
export const getCategoryById = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'category');

  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  res.status(200).json({
    success: true,
    data: { category },
  });
});

/**
 * Creates a new service category (Admin only).
 */
export const createCategory = asyncHandler(async (req, res) => {
  const { name, description = '', image = '', isActive = true } = req.body;

  if (!name || !String(name).trim()) {
    throw new ApiError(400, 'Category name is required.');
  }

  const cleanName = String(name).trim();
  const duplicate = await Category.findOne({
    name: { $regex: new RegExp(`^${escapeRegex(cleanName)}$`, 'i') },
  });
  if (duplicate) {
    throw new ApiError(409, 'A category with this name already exists.');
  }

  const category = await Category.create({
    name: cleanName,
    description: typeof description === 'string' ? description.trim() : '',
    image: typeof image === 'string' ? image.trim() : '',
    isActive: Boolean(isActive),
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    data: { category },
  });
});

/**
 * Updates an existing category (Admin only).
 */
export const updateCategory = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'category');

  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const { name, description, image, isActive } = req.body;

  if (name !== undefined) {
    const cleanName = String(name).trim();
    if (!cleanName) {
      throw new ApiError(400, 'Category name cannot be empty.');
    }
    const duplicate = await Category.findOne({
      _id: { $ne: category._id },
      name: { $regex: new RegExp(`^${escapeRegex(cleanName)}$`, 'i') },
    });
    if (duplicate) {
      throw new ApiError(409, 'Another category with this name already exists.');
    }
    category.name = cleanName;
  }

  if (description !== undefined) {
    category.description = String(description).trim();
  }
  if (image !== undefined) {
    category.image = String(image).trim();
  }
  if (isActive !== undefined) {
    category.isActive = Boolean(isActive);
  }

  await category.save();

  res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    data: { category },
  });
});

/**
 * Deletes a category if no services reference it (Admin only).
 */
export const deleteCategory = asyncHandler(async (req, res) => {
  assertValidObjectId(req.params.id, 'category');

  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const linkedService = await Service.exists({ category: category._id });
  if (linkedService) {
    throw new ApiError(400, 'Cannot delete category while services are assigned to it.');
  }

  await category.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully.',
  });
});
