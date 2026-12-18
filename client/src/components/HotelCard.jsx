import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../services/hotelService';
import { formatPrice } from '../utils/formatPrice';

const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='400' viewBox='0 0 640 400'%3E%3Crect width='640' height='400' fill='%23f1f5f9'/%3E%3Cpath d='M260 245l45-55 38 44 26-30 51 61H260z' fill='%23cbd5e1'/%3E%3Ccircle cx='286' cy='162' r='16' fill='%23cbd5e1'/%3E%3Ctext x='320' y='285' font-family='sans-serif' font-size='15' text-anchor='middle' fill='%2364748b'%3EHotel Image Unavailable%3C/text%3E%3C/svg%3E";

export default function HotelCard({ hotel, onDeleteClick, isDeleting }) {
  const [imgSrc, setImgSrc] = useState(getImageUrl(hotel.image) || FALLBACK_IMAGE);

  useEffect(() => {
    setImgSrc(getImageUrl(hotel.image) || FALLBACK_IMAGE);
  }, [hotel.image]);

  return (
    <article className="hotel-card">
      <Link to={`/hotels/${hotel.id}`} className="hotel-card-media">
        <img
          src={imgSrc}
          alt={`${hotel.title} exterior view`}
          className="hotel-card-image"
          loading="lazy"
          onError={() => setImgSrc(FALLBACK_IMAGE)}
        />
        <span className="hotel-card-price-badge">
          {formatPrice(hotel.price)} <span className="hotel-card-price-unit">/ night</span>
        </span>
      </Link>

      <div className="hotel-card-body">
        <h2 className="hotel-card-title" title={hotel.title}>
          <Link to={`/hotels/${hotel.id}`}>{hotel.title}</Link>
        </h2>

        <div className="hotel-card-address" title={hotel.address || 'Address not provided'}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span>{hotel.address || 'Address not provided'}</span>
        </div>

        <div className="hotel-card-coords">
          <span>
            {Number(hotel.latitude).toFixed(4)}, {Number(hotel.longitude).toFixed(4)}
          </span>
        </div>

        <p className="hotel-card-desc">
          <Link to={`/hotels/${hotel.id}`}>{hotel.description}</Link>
        </p>
      </div>

      <div className="hotel-card-footer">
        <Link to={`/hotels/${hotel.id}`} className="btn btn-outline-primary btn-sm">
          View Details
        </Link>
        <div className="hotel-card-secondary-actions">
          <Link to={`/hotels/${hotel.id}/edit`} className="btn btn-secondary btn-sm">
            Edit
          </Link>
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => onDeleteClick(hotel)}
            disabled={isDeleting}
            aria-label={`Delete ${hotel.title}`}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </article>
  );
}
