export default function Loading({ message = 'Loading...', variant = 'spinner', count = 6 }) {
  if (variant === 'cards') {
    return (
      <div className="hotel-grid" aria-busy="true" aria-label="Loading hotels">
        {Array.from({ length: count }).map((_, idx) => (
          <div className="skeleton-card" key={idx}>
            <div className="skeleton-box skeleton-image" />
            <div className="skeleton-body">
              <div className="skeleton-box skeleton-line" style={{ width: '72%', height: '18px' }} />
              <div className="skeleton-box skeleton-line" style={{ width: '48%' }} />
              <div className="skeleton-box skeleton-line" style={{ width: '100%' }} />
              <div className="skeleton-box skeleton-line" style={{ width: '85%' }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="loading-center" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
