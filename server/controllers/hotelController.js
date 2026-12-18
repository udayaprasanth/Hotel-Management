const fs = require('fs');
const path = require('path');
const { query } = require('../config/db');
const { uploadsDir } = require('../middleware/upload');

/**
 * Remove an uploaded image file safely without throwing if it does not exist.
 */
const removeImageFile = async (imagePath) => {
  if (!imagePath) return;
  const filename = path.basename(imagePath);
  const fullPath = path.join(uploadsDir, filename);
  try {
    await fs.promises.unlink(fullPath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.warn('Could not delete image file:', filename, err.message);
    }
  }
};

/**
 * Normalize database row values into clean JSON types.
 */
const formatHotel = (row) => ({
  id: Number(row.id),
  title: row.title,
  description: row.description,
  address: row.address || '',
  latitude: Number(row.latitude),
  longitude: Number(row.longitude),
  price: Number(row.price),
  image: row.image,
  created_at: row.created_at,
  updated_at: row.updated_at,
});

const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_ADDRESS_LENGTH = 500;

/**
 * Validate hotel payload fields for create and update operations.
 */
const validateHotelFields = (body) => {
  const errors = {};

  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const address = typeof body.address === 'string' ? body.address.trim() : '';
  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);
  const price = Number(body.price);

  if (!title) {
    errors.title = 'Hotel title is required.';
  } else if (title.length > 255) {
    errors.title = 'Hotel title must be 255 characters or fewer.';
  }

  if (!description) {
    errors.description = 'Hotel description is required.';
  } else if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Hotel description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  if (!address) {
    errors.address = 'Hotel address is required.';
  } else if (address.length > MAX_ADDRESS_LENGTH) {
    errors.address = `Hotel address must be ${MAX_ADDRESS_LENGTH} characters or fewer.`;
  }

  if (
    body.latitude === undefined ||
    body.latitude === '' ||
    Number.isNaN(latitude) ||
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90
  ) {
    errors.latitude = 'Latitude must be a valid number between -90 and 90.';
  }

  if (
    body.longitude === undefined ||
    body.longitude === '' ||
    Number.isNaN(longitude) ||
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    errors.longitude = 'Longitude must be a valid number between -180 and 180.';
  }

  if (
    body.price === undefined ||
    body.price === '' ||
    Number.isNaN(price) ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    errors.price = 'Price must be a positive number greater than 0.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    data: { title, description, address, latitude, longitude, price },
  };
};

/**
 * Parse and validate a positive integer ID parameter.
 */
const parseHotelId = (rawId) => {
  if (!/^\d+$/.test(String(rawId))) {
    return null;
  }
  const id = Number(rawId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
};

/**
 * POST /api/hotels
 * Create a new hotel with an uploaded image.
 */
const createHotel = async (req, res, next) => {
  const uploadedPath = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const { isValid, errors, data } = validateHotelFields(req.body);

    if (!req.file) {
      errors.image = 'Hotel image is required.';
    }

    if (!isValid || !req.file) {
      await removeImageFile(uploadedPath);
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check the submitted fields.',
        errors,
      });
    }

    const sql = `
      INSERT INTO hotels (title, description, address, latitude, longitude, price, image)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, title, description, address, latitude, longitude, price, image, created_at, updated_at
    `;
    const params = [
      data.title,
      data.description,
      data.address,
      data.latitude,
      data.longitude,
      data.price,
      uploadedPath,
    ];

    const result = await query(sql, params);
    return res.status(201).json({
      success: true,
      message: 'Hotel created successfully.',
      data: formatHotel(result.rows[0]),
    });
  } catch (err) {
    await removeImageFile(uploadedPath);
    return next(err);
  }
};

/**
 * GET /api/hotels
 * Fetch paginated hotels with optional title search and price range filtering.
 */
const getHotels = async (req, res, next) => {
  try {
    const { search = '', minPrice, maxPrice } = req.query;

    const rawLimit = req.query.limit !== undefined ? Number(req.query.limit) : 6;
    const rawOffset = req.query.offset !== undefined ? Number(req.query.offset) : 0;

    if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > 50) {
      return res.status(400).json({
        success: false,
        message: 'Limit must be an integer between 1 and 50.',
      });
    }

    if (!Number.isInteger(rawOffset) || rawOffset < 0) {
      return res.status(400).json({
        success: false,
        message: 'Offset must be a non-negative integer.',
      });
    }

    const conditions = [];
    const params = [];

    const trimmedSearch = typeof search === 'string' ? search.trim() : '';
    if (trimmedSearch) {
      params.push(`%${trimmedSearch}%`);
      conditions.push(`title ILIKE $${params.length}`);
    }

    let parsedMin = null;
    if (minPrice !== undefined && minPrice !== '') {
      parsedMin = Number(minPrice);
      if (Number.isNaN(parsedMin) || !Number.isFinite(parsedMin) || parsedMin < 0) {
        return res.status(400).json({
          success: false,
          message: 'Minimum price must be a non-negative number.',
        });
      }
      params.push(parsedMin);
      conditions.push(`price >= $${params.length}`);
    }

    let parsedMax = null;
    if (maxPrice !== undefined && maxPrice !== '') {
      parsedMax = Number(maxPrice);
      if (Number.isNaN(parsedMax) || !Number.isFinite(parsedMax) || parsedMax < 0) {
        return res.status(400).json({
          success: false,
          message: 'Maximum price must be a non-negative number.',
        });
      }
      params.push(parsedMax);
      conditions.push(`price <= $${params.length}`);
    }

    if (parsedMin !== null && parsedMax !== null && parsedMin > parsedMax) {
      return res.status(400).json({
        success: false,
        message: 'Minimum price cannot exceed maximum price.',
      });
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const statsSql = `
      SELECT
        COUNT(*)::INTEGER AS total,
        COALESCE(ROUND(AVG(price)), 0)::NUMERIC AS average_price,
        COALESCE(MIN(price), 0)::NUMERIC AS min_price,
        COALESCE(MAX(price), 0)::NUMERIC AS max_price
      FROM hotels
      ${whereClause}
    `;
    const statsResult = await query(statsSql, params);
    const statsRow = statsResult.rows[0] || {};
    const total = Number(statsRow.total) || 0;

    const listParams = [...params, rawLimit, rawOffset];
    const listSql = `
      SELECT id, title, description, address, latitude, longitude, price, image, created_at, updated_at
      FROM hotels
      ${whereClause}
      ORDER BY created_at DESC, id DESC
      LIMIT $${listParams.length - 1}
      OFFSET $${listParams.length}
    `;

    const listResult = await query(listSql, listParams);
    const hotels = listResult.rows.map(formatHotel);
    const totalPages = total === 0 ? 1 : Math.ceil(total / rawLimit);
    const currentPage = Math.floor(rawOffset / rawLimit) + 1;

    return res.status(200).json({
      success: true,
      data: hotels,
      summary: {
        total,
        averagePrice: Number(statsRow.average_price) || 0,
        minPrice: Number(statsRow.min_price) || 0,
        maxPrice: Number(statsRow.max_price) || 0,
      },
      pagination: {
        total,
        limit: rawLimit,
        offset: rawOffset,
        page: currentPage,
        totalPages,
      },
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * GET /api/hotels/:id
 * Fetch a single hotel by ID.
 */
const getHotelById = async (req, res, next) => {
  try {
    const id = parseHotelId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid hotel ID.',
      });
    }

    const sql = `
      SELECT id, title, description, address, latitude, longitude, price, image, created_at, updated_at
      FROM hotels
      WHERE id = $1
    `;
    const result = await query(sql, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: formatHotel(result.rows[0]),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PUT /api/hotels/:id
 * Update an existing hotel, optionally replacing its image.
 */
const updateHotel = async (req, res, next) => {
  const newUploadedPath = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    const id = parseHotelId(req.params.id);
    if (!id) {
      await removeImageFile(newUploadedPath);
      return res.status(400).json({
        success: false,
        message: 'Invalid hotel ID.',
      });
    }

    const existingResult = await query('SELECT * FROM hotels WHERE id = $1', [id]);
    if (existingResult.rows.length === 0) {
      await removeImageFile(newUploadedPath);
      return res.status(404).json({
        success: false,
        message: 'Hotel not found.',
      });
    }

    const existingHotel = existingResult.rows[0];
    const { isValid, errors, data } = validateHotelFields(req.body);

    if (!isValid) {
      await removeImageFile(newUploadedPath);
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please check the submitted fields.',
        errors,
      });
    }

    const finalImagePath = newUploadedPath || existingHotel.image;

    const updateSql = `
      UPDATE hotels
      SET title = $1,
          description = $2,
          address = $3,
          latitude = $4,
          longitude = $5,
          price = $6,
          image = $7,
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $8
      RETURNING id, title, description, address, latitude, longitude, price, image, created_at, updated_at
    `;

    const params = [
      data.title,
      data.description,
      data.address,
      data.latitude,
      data.longitude,
      data.price,
      finalImagePath,
      id,
    ];

    const updatedResult = await query(updateSql, params);

    if (newUploadedPath && existingHotel.image && existingHotel.image !== newUploadedPath) {
      await removeImageFile(existingHotel.image);
    }

    return res.status(200).json({
      success: true,
      message: 'Hotel updated successfully.',
      data: formatHotel(updatedResult.rows[0]),
    });
  } catch (err) {
    await removeImageFile(newUploadedPath);
    return next(err);
  }
};

/**
 * DELETE /api/hotels/:id
 * Delete a hotel and its associated image file.
 */
const deleteHotel = async (req, res, next) => {
  try {
    const id = parseHotelId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Invalid hotel ID.',
      });
    }

    const result = await query('DELETE FROM hotels WHERE id = $1 RETURNING id, image', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found.',
      });
    }

    const deleted = result.rows[0];
    await removeImageFile(deleted.image);

    return res.status(200).json({
      success: true,
      message: 'Hotel deleted successfully.',
      data: { id: Number(deleted.id) },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  createHotel,
  getHotels,
  getHotelById,
  updateHotel,
  deleteHotel,
};
