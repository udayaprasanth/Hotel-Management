import { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import ConfirmModal from '../components/ConfirmModal';
import HotelCard from '../components/HotelCard';
import Loading from '../components/Loading';
import Pagination from '../components/Pagination';
import PropertySummary from '../components/PropertySummary';
import SearchFilter from '../components/SearchFilter';
import {
  PAGE_SIZE,
  deleteHotel,
  fetchHotels,
  resetFilters,
  selectDeletingId,
  selectFilters,
  selectHotelSummary,
  selectHotels,
  selectHotelsError,
  selectHotelsLoading,
  selectPagination,
  setFilters,
  setPage,
} from '../redux/hotelSlice';

export default function HotelList() {
  const dispatch = useDispatch();
  const items = useSelector(selectHotels);
  const summary = useSelector(selectHotelSummary);
  const pagination = useSelector(selectPagination);
  const filters = useSelector(selectFilters);
  const loading = useSelector(selectHotelsLoading);
  const deletingId = useSelector(selectDeletingId);
  const error = useSelector(selectHotelsError);

  const [hotelToDelete, setHotelToDelete] = useState(null);

  const loadHotels = useCallback(() => {
    const offset = (filters.page - 1) * PAGE_SIZE;
    dispatch(
      fetchHotels({
        search: filters.search,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        limit: PAGE_SIZE,
        offset,
      })
    );
  }, [dispatch, filters.search, filters.minPrice, filters.maxPrice, filters.page]);

  useEffect(() => {
    loadHotels();
  }, [loadHotels]);

  const handleFilterChange = useCallback(
    (nextFilters) => {
      dispatch(setFilters(nextFilters));
    },
    [dispatch]
  );

  const handleResetFilters = useCallback(() => {
    dispatch(resetFilters());
  }, [dispatch]);

  const handlePageChange = useCallback(
    (nextPage) => {
      dispatch(setPage(nextPage));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [dispatch]
  );

  const handleConfirmDelete = async () => {
    if (!hotelToDelete) return;
    const result = await dispatch(deleteHotel(hotelToDelete.id));
    setHotelToDelete(null);

    if (deleteHotel.fulfilled.match(result)) {
      if (items.length === 1 && filters.page > 1) {
        dispatch(setPage(filters.page - 1));
      } else {
        loadHotels();
      }
    }
  };

  const hasActiveFilters = Boolean(
    filters.search || filters.minPrice !== '' || filters.maxPrice !== ''
  );

  return (
    <>
      <Helmet>
        <title>Hotel — SKYHIGH</title>
        <meta
          name="description"
          content="Browse, search, filter, and manage hotel properties, rates, and geolocation records in SKYHIGH."
        />
      </Helmet>

      <section aria-labelledby="portfolio-heading">
        <div className="page-header">
          <div>
            <h1 id="portfolio-heading" className="page-title">
              Hotel
            </h1>
          </div>
        </div>

        <PropertySummary summary={summary} loading={loading} hasError={Boolean(error)} />

        <div className="catalog-layout">
          <SearchFilter
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={handleResetFilters}
          />

          <div>
            <div className="results-toolbar">
              <p className="results-summary">
                {loading ? (
                  'Updating property list...'
                ) : error ? (
                  'Property list unavailable'
                ) : (
                  <>
                    <strong>{pagination.total}</strong>{' '}
                    {pagination.total === 1 ? 'property' : 'properties'} found
                  </>
                )}
              </p>
            </div>

            {loading ? (
              <Loading variant="cards" count={PAGE_SIZE} />
            ) : error ? (
              <div className="state-card" role="alert">
                <div className="state-icon state-icon-error" aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <h2 className="state-title">Unable to load properties</h2>
                <p className="state-desc">{error}</p>
                <button type="button" className="btn btn-primary" onClick={loadHotels}>
                  Retry Request
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="state-card">
                <div className="state-icon" aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 21h18" />
                    <path d="M5 21V7l8-4v18" />
                    <path d="M19 21V11l-6-4" />
                  </svg>
                </div>
                <h2 className="state-title">
                  {hasActiveFilters ? 'No matching properties found' : 'No hotels registered yet'}
                </h2>
                <p className="state-desc">
                  {hasActiveFilters
                    ? 'Try adjusting your search query or price range filters to see more properties.'
                    : 'Get started by adding your first hotel property with imagery, pricing, and coordinates.'}
                </p>
                {hasActiveFilters ? (
                  <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
                    Reset Filters
                  </button>
                ) : (
                  <Link to="/hotels/new" className="btn btn-primary">
                    Add First Hotel
                  </Link>
                )}
              </div>
            ) : (
              <>
                <div className="hotel-grid">
                  {items.map((hotel) => (
                    <HotelCard
                      key={hotel.id}
                      hotel={hotel}
                      onDeleteClick={setHotelToDelete}
                      isDeleting={deletingId === hotel.id}
                    />
                  ))}
                </div>

                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  total={pagination.total}
                  limit={pagination.limit}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </div>
        </div>
      </section>

      <ConfirmModal
        isOpen={Boolean(hotelToDelete)}
        title="Delete Hotel Property"
        message={
          hotelToDelete
            ? `Are you sure you want to permanently delete "${hotelToDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Hotel"
        isProcessing={Boolean(hotelToDelete && deletingId === hotelToDelete.id)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setHotelToDelete(null)}
      />
    </>
  );
}
