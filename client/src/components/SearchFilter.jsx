import { useEffect, useState } from 'react';

export default function SearchFilter({ filters, onFilterChange, onReset }) {
  const [searchInput, setSearchInput] = useState(filters.search);
  const [minInput, setMinInput] = useState(filters.minPrice);
  const [maxInput, setMaxInput] = useState(filters.maxPrice);
  const [priceError, setPriceError] = useState('');

  // Keep local inputs synchronized when filters are reset externally
  useEffect(() => {
    setSearchInput(filters.search);
    setMinInput(filters.minPrice);
    setMaxInput(filters.maxPrice);
    setPriceError('');
  }, [filters.search, filters.minPrice, filters.maxPrice]);

  const validatePriceRange = (minRaw, maxRaw) => {
    const minVal = minRaw === '' ? null : Number(minRaw);
    const maxVal = maxRaw === '' ? null : Number(maxRaw);

    if (minVal !== null && (Number.isNaN(minVal) || minVal < 0)) {
      return 'Minimum price must be 0 or greater.';
    }
    if (maxVal !== null && (Number.isNaN(maxVal) || maxVal < 0)) {
      return 'Maximum price must be 0 or greater.';
    }
    if (minVal !== null && maxVal !== null && minVal > maxVal) {
      return 'Minimum price cannot exceed maximum price.';
    }
    return '';
  };

  // Debounce live search by title
  useEffect(() => {
    if (searchInput === filters.search) return undefined;
    const validationError = validatePriceRange(minInput, maxInput);
    if (validationError) return undefined;

    const timer = setTimeout(() => {
      onFilterChange({
        search: searchInput,
        minPrice: minInput,
        maxPrice: maxInput,
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, minInput, maxInput, filters.search, onFilterChange]);

  const handleApply = (event) => {
    event.preventDefault();
    const validationError = validatePriceRange(minInput, maxInput);
    setPriceError(validationError);
    if (validationError) return;

    onFilterChange({
      search: searchInput,
      minPrice: minInput,
      maxPrice: maxInput,
    });
  };

  const handleReset = () => {
    setSearchInput('');
    setMinInput('');
    setMaxInput('');
    setPriceError('');
    onReset();
  };

  const hasActiveFilters = Boolean(
    searchInput ||
      minInput !== '' ||
      maxInput !== '' ||
      filters.search ||
      filters.minPrice !== '' ||
      filters.maxPrice !== ''
  );

  return (
    <aside className="filter-panel" aria-label="Search and filter hotels">
      <div className="filter-panel-header">
        <h2 className="filter-panel-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          Filter Properties
        </h2>
      </div>

      <form onSubmit={handleApply} noValidate>
        <div className="filter-group">
          <label htmlFor="hotel-search" className="filter-label">
            Search by Title
          </label>
          <div className="search-input-wrap">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              className="search-icon"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              id="hotel-search"
              type="text"
              className="filter-input with-icon"
              placeholder="e.g. Grand Horizon..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            {searchInput && (
              <button
                type="button"
                className="search-clear-btn"
                aria-label="Clear search query"
                onClick={() => setSearchInput('')}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-label">Nightly Rate (₹ INR)</span>
          <div className="price-range-grid">
            <div>
              <label htmlFor="min-price" className="sr-only">
                Minimum price in INR
              </label>
              <input
                id="min-price"
                type="number"
                min="0"
                step="1"
                className="filter-input"
                placeholder="Min ₹"
                value={minInput}
                onChange={(e) => {
                  const next = e.target.value;
                  setMinInput(next);
                  setPriceError(validatePriceRange(next, maxInput));
                }}
                aria-invalid={Boolean(priceError)}
              />
            </div>
            <div>
              <label htmlFor="max-price" className="sr-only">
                Maximum price in INR
              </label>
              <input
                id="max-price"
                type="number"
                min="0"
                step="1"
                className="filter-input"
                placeholder="Max ₹"
                value={maxInput}
                onChange={(e) => {
                  const next = e.target.value;
                  setMaxInput(next);
                  setPriceError(validatePriceRange(minInput, next));
                }}
                aria-invalid={Boolean(priceError)}
              />
            </div>
          </div>
          {priceError && (
            <p className="filter-error" role="alert">
              {priceError}
            </p>
          )}
        </div>

        <div className="filter-actions">
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={Boolean(priceError)}
          >
            Apply Filters
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleReset}
            disabled={!hasActiveFilters}
          >
            Reset
          </button>
        </div>
      </form>
    </aside>
  );
}
