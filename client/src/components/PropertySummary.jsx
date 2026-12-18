import { formatPrice } from '../utils/formatPrice';

export default function PropertySummary({ summary, loading, hasError }) {
  const hasRecords = !hasError && summary.total > 0;

  const cards = [
    {
      label: 'Total Properties',
      value: hasError ? '—' : String(summary.total ?? 0),
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 21h18" />
          <path d="M5 21V7l8-4v18" />
          <path d="M19 21V11l-6-4" />
        </svg>
      ),
    },
    {
      label: 'Average Nightly Rate',
      value: hasRecords ? formatPrice(summary.averagePrice) : '—',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="12" y1="20" x2="12" y2="10" />
          <line x1="18" y1="20" x2="18" y2="4" />
          <line x1="6" y1="20" x2="6" y2="16" />
        </svg>
      ),
    },
    {
      label: 'Lowest Nightly Rate',
      value: hasRecords ? formatPrice(summary.minPrice) : '—',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
          <polyline points="17 18 23 18 23 12" />
        </svg>
      ),
    },
    {
      label: 'Highest Nightly Rate',
      value: hasRecords ? formatPrice(summary.maxPrice) : '—',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
          <polyline points="17 6 23 6 23 12" />
        </svg>
      ),
    },
  ];

  return (
    <section className="summary-grid" aria-label="Property portfolio summary">
      {cards.map((card) => (
        <div className="summary-card" key={card.label}>
          <div className="summary-card-top">
            <span className="summary-label">{card.label}</span>
            <span className="summary-icon" aria-hidden="true">
              {card.icon}
            </span>
          </div>
          {loading ? (
            <div className="skeleton-box summary-skeleton" aria-hidden="true" />
          ) : (
            <div className="summary-value">{card.value}</div>
          )}
        </div>
      ))}
    </section>
  );
}
