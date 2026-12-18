import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import hotelService, { extractApiError } from '../services/hotelService';

export const PAGE_SIZE = 6;

export const fetchHotels = createAsyncThunk(
  'hotels/fetchHotels',
  async (params = {}, { rejectWithValue }) => {
    try {
      return await hotelService.getHotels(params);
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'Failed to load hotels.'));
    }
  }
);

export const fetchHotelById = createAsyncThunk(
  'hotels/fetchHotelById',
  async (id, { rejectWithValue }) => {
    try {
      return await hotelService.getHotelById(id);
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'Failed to load hotel details.'));
    }
  }
);

export const createHotel = createAsyncThunk(
  'hotels/createHotel',
  async (formData, { rejectWithValue }) => {
    try {
      return await hotelService.createHotel(formData);
    } catch (error) {
      return rejectWithValue({
        message: extractApiError(error, 'Failed to create hotel.'),
        fieldErrors: error.response?.data?.errors || null,
      });
    }
  }
);

export const updateHotel = createAsyncThunk(
  'hotels/updateHotel',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      return await hotelService.updateHotel(id, formData);
    } catch (error) {
      return rejectWithValue({
        message: extractApiError(error, 'Failed to update hotel.'),
        fieldErrors: error.response?.data?.errors || null,
      });
    }
  }
);

export const deleteHotel = createAsyncThunk(
  'hotels/deleteHotel',
  async (id, { rejectWithValue }) => {
    try {
      return await hotelService.deleteHotel(id);
    } catch (error) {
      return rejectWithValue(extractApiError(error, 'Failed to delete hotel.'));
    }
  }
);

const initialState = {
  items: [],
  summary: {
    total: 0,
    averagePrice: 0,
    minPrice: 0,
    maxPrice: 0,
  },
  selectedHotel: null,
  pagination: {
    total: 0,
    limit: PAGE_SIZE,
    offset: 0,
    page: 1,
    totalPages: 1,
  },
  filters: {
    search: '',
    minPrice: '',
    maxPrice: '',
    page: 1,
  },
  loading: false,
  detailsLoading: false,
  submitting: false,
  deletingId: null,
  error: null,
  detailsError: null,
  notification: null,
};

const hotelSlice = createSlice({
  name: 'hotels',
  initialState,
  reducers: {
    setFilters(state, action) {
      const next = { ...state.filters, ...action.payload };
      // Reset to page 1 whenever search or price filters change unless page is explicitly provided
      if (action.payload.page === undefined) {
        next.page = 1;
      }
      state.filters = next;
    },
    setPage(state, action) {
      state.filters.page = Math.max(1, action.payload);
    },
    resetFilters(state) {
      state.filters = {
        search: '',
        minPrice: '',
        maxPrice: '',
        page: 1,
      };
    },
    clearSelectedHotel(state) {
      state.selectedHotel = null;
      state.detailsError = null;
    },
    showNotification(state, action) {
      state.notification = {
        id: Date.now(),
        type: action.payload.type || 'info',
        message: action.payload.message,
      };
    },
    clearNotification(state) {
      state.notification = null;
    },
    clearError(state) {
      state.error = null;
      state.detailsError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch hotel list
      .addCase(fetchHotels.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.data || [];
        state.summary = action.payload.summary || initialState.summary;
        state.pagination = action.payload.pagination || initialState.pagination;
      })
      .addCase(fetchHotels.rejected, (state, action) => {
        state.loading = false;
        state.summary = initialState.summary;
        state.error = action.payload || 'Unable to load hotels.';
      })

      // Fetch hotel details
      .addCase(fetchHotelById.pending, (state) => {
        state.detailsLoading = true;
        state.detailsError = null;
      })
      .addCase(fetchHotelById.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.selectedHotel = action.payload.data;
      })
      .addCase(fetchHotelById.rejected, (state, action) => {
        state.detailsLoading = false;
        state.selectedHotel = null;
        state.detailsError = action.payload || 'Unable to load hotel details.';
      })

      // Create hotel
      .addCase(createHotel.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(createHotel.fulfilled, (state, action) => {
        state.submitting = false;
        const created = action.payload.data;
        if (created) {
          state.items = [created, ...state.items].slice(0, state.pagination.limit);
          state.pagination.total += 1;
        }
        state.notification = {
          id: Date.now(),
          type: 'success',
          message: action.payload.message || 'Hotel added successfully.',
        };
      })
      .addCase(createHotel.rejected, (state, action) => {
        state.submitting = false;
        const message = action.payload?.message || 'Failed to add hotel.';
        state.notification = {
          id: Date.now(),
          type: 'error',
          message,
        };
      })

      // Update hotel
      .addCase(updateHotel.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(updateHotel.fulfilled, (state, action) => {
        state.submitting = false;
        const updated = action.payload.data;
        if (updated) {
          state.items = state.items.map((item) => (item.id === updated.id ? updated : item));
          if (state.selectedHotel?.id === updated.id) {
            state.selectedHotel = updated;
          }
        }
        state.notification = {
          id: Date.now(),
          type: 'success',
          message: action.payload.message || 'Hotel updated successfully.',
        };
      })
      .addCase(updateHotel.rejected, (state, action) => {
        state.submitting = false;
        const message = action.payload?.message || 'Failed to update hotel.';
        state.notification = {
          id: Date.now(),
          type: 'error',
          message,
        };
      })

      // Delete hotel
      .addCase(deleteHotel.pending, (state, action) => {
        state.deletingId = action.meta.arg;
      })
      .addCase(deleteHotel.fulfilled, (state, action) => {
        state.deletingId = null;
        const deletedId = action.payload?.data?.id ?? action.meta.arg;
        state.items = state.items.filter((item) => item.id !== deletedId);
        if (state.selectedHotel?.id === deletedId) {
          state.selectedHotel = null;
        }
        state.pagination.total = Math.max(0, state.pagination.total - 1);
        state.notification = {
          id: Date.now(),
          type: 'success',
          message: action.payload?.message || 'Hotel deleted successfully.',
        };
      })
      .addCase(deleteHotel.rejected, (state, action) => {
        state.deletingId = null;
        state.notification = {
          id: Date.now(),
          type: 'error',
          message: action.payload || 'Failed to delete hotel.',
        };
      });
  },
});

export const {
  setFilters,
  setPage,
  resetFilters,
  clearSelectedHotel,
  showNotification,
  clearNotification,
  clearError,
} = hotelSlice.actions;

// Reusable selectors
export const selectHotels = (state) => state.hotels.items;
export const selectHotelSummary = (state) => state.hotels.summary;
export const selectPagination = (state) => state.hotels.pagination;
export const selectFilters = (state) => state.hotels.filters;
export const selectSelectedHotel = (state) => state.hotels.selectedHotel;
export const selectHotelsLoading = (state) => state.hotels.loading;
export const selectDetailsLoading = (state) => state.hotels.detailsLoading;
export const selectSubmitting = (state) => state.hotels.submitting;
export const selectDeletingId = (state) => state.hotels.deletingId;
export const selectHotelsError = (state) => state.hotels.error;
export const selectDetailsError = (state) => state.hotels.detailsError;
export const selectNotification = (state) => state.hotels.notification;

export default hotelSlice.reducer;
