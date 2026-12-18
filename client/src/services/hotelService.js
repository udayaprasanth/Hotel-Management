import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const apiClient = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: 15000,
});

/**
 * Resolve stored image path to an absolute or proxied URL.
 * @param {string} imagePath
 * @returns {string}
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  return `${API_BASE_URL}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
};

/**
 * Extract a user-friendly error message from an Axios error.
 */
export const extractApiError = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection and try again.';
  }
  if (!error.response) {
    return 'Unable to reach the server. Please verify the backend server is running.';
  }
  return fallback;
};

const hotelService = {
  /**
   * Fetch paginated hotels with optional search and price range filters.
   */
  async getHotels({ search = '', minPrice = '', maxPrice = '', limit = 6, offset = 0 } = {}) {
    const params = { limit, offset };
    if (search.trim()) params.search = search.trim();
    if (minPrice !== '' && minPrice !== null && minPrice !== undefined) params.minPrice = minPrice;
    if (maxPrice !== '' && maxPrice !== null && maxPrice !== undefined) params.maxPrice = maxPrice;

    const response = await apiClient.get('/api/hotels', { params });
    return response.data;
  },

  /**
   * Fetch a single hotel by ID.
   */
  async getHotelById(id) {
    const response = await apiClient.get(`/api/hotels/${id}`);
    return response.data;
  },

  /**
   * Create a new hotel using multipart/form-data.
   * @param {FormData} formData
   */
  async createHotel(formData) {
    const response = await apiClient.post('/api/hotels', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  /**
   * Update an existing hotel using multipart/form-data.
   * @param {number|string} id
   * @param {FormData} formData
   */
  async updateHotel(id, formData) {
    const response = await apiClient.put(`/api/hotels/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  /**
   * Delete a hotel by ID.
   * @param {number|string} id
   */
  async deleteHotel(id) {
    const response = await apiClient.delete(`/api/hotels/${id}`);
    return response.data;
  },
};

export default hotelService;
