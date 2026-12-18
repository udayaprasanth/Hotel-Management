import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmModal from '../components/ConfirmModal';
import Loading from '../components/Loading';
import {
  clearSelectedHotel,
  deleteHotel,
  fetchHotelById,
  selectDeletingId,
  selectDetailsError,
  selectDetailsLoading,
  selectSelectedHotel,
} from '../redux/hotelSlice';
import { getImageUrl } from '../services/hotelService';
import { formatPrice } from '../utils/formatPrice';

const FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='960' height='540' viewBox='0 0 960 540'%3E%3Crect width='960' height='540' fill='%23f1f5f9'/%3E%3Ctext x='480' y='275' font-family='sans-serif' font-size='20' text-anchor='middle' fill='%2364748b'%3EHotel Image Unavailable%3C/text%3E%3C/svg%3E";

const buildOpenStreetMapEmbedUrl = (lat, lng) => {
  const delta = 0.012;
  const minLng = Math.max(-180, lng - delta).toFixed(6);
  const minLat = Math.max(-90, lat - delta).toFixed(6);
  const maxLng = Math.min(180, lng + delta).toFixed(6);
  const maxLat = Math.min(90, lat + delta).toFixed(6);
  return `https://www.openstreetmap.org/export/embed.html?bbox=${minLng}%2C${minLat}%2C${maxLng}%2C${maxLat}&layer=mapnik&marker=${lat}%2C${lng}`;
};

export default function HotelDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const selectedHotel = useSelector(selectSelectedHotel);
  const detailsLoading = useSelector(selectDetailsLoading);
  const detailsError = useSelector(selectDetailsError);
  const deletingId = useSelector(selectDeletingId);

  const [imgSrc, setImgSrc] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchHotelById(id));
    return () => {
      dispatch(clearSelectedHotel());
    };
  }, [dispatch, id]);

  useEffect(() => {
    if (selectedHotel) {
      setImgSrc(getImageUrl(selectedHotel.image) || FALLBACK_IMAGE);
    }
  }, [selectedHotel]);

  const handleDeleteConfirm = async () => {
    if (!selectedHotel) return;
    const result = await dispatch(deleteHotel(selectedHotel.id));
    setConfirmOpen(false);
    if (deleteHotel.fulfilled.match(result)) {
      navigate('/');
    }
  };

  if (detailsLoading) {
    return <Loading message="Loading hotel details..." />;
  }

  if (detailsError || !selectedHotel) {
    return (
      <>
        <Helmet>
          <title>Property Not Found — SKYHIGH</title>
        </Helmet>
        <div className="state-card" role="alert">
          <div className="state-icon state-icon-error" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h1 className="state-title">Hotel not found</h1>
          <p className="state-desc">{detailsError || 'We could not find the requested hotel property.'}</p>
          <Link to="/" className="btn btn-primary">
            Back to Properties
          </Link>
        </div>
      </>
    );
  }

  const lat = Number(selectedHotel.latitude);
  const lng = Number(selectedHotel.longitude);
  const osmEmbedUrl = buildOpenStreetMapEmbedUrl(lat, lng);
  const osmExternalUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`;

  return (
    <>
      <Helmet>
        <title>{selectedHotel.title} — SKYHIGH</title>
        <meta name="description" content={selectedHotel.description.slice(0, 155)} />
      </Helmet>

      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Properties</Link>
        <span aria-hidden="true">/</span>
        <span>{selectedHotel.title}</span>
      </nav>

      <div className="details-layout">
        <article className="details-card">
          <div className="details-hero-wrap">
            <img
              src={imgSrc || FALLBACK_IMAGE}
              alt={`${selectedHotel.title} property`}
              className="details-hero-img"
              onError={() => setImgSrc(FALLBACK_IMAGE)}
            />
          </div>

          <div className="details-content">
            <div className="details-top-row">
              <h1 className="details-title">{selectedHotel.title}</h1>
              <div className="details-price-box">
                <span className="details-price-amount">{formatPrice(selectedHotel.price)}</span>
                <span className="details-price-unit">per night</span>
              </div>
            </div>

            <h2 className="details-section-heading">Property Overview</h2>
            <p className="details-description">{selectedHotel.description}</p>

            <div className="details-actions">
              <Link to="/" className="btn btn-secondary">
                Back to Properties
              </Link>
              <Link to={`/hotels/${selectedHotel.id}/edit`} className="btn btn-primary">
                Edit Hotel
              </Link>
              <button
                type="button"
                className="btn btn-danger-outline"
                onClick={() => setConfirmOpen(true)}
                disabled={deletingId === selectedHotel.id}
              >
                Delete Hotel
              </button>
            </div>
          </div>
        </article>

        <aside className="details-sidebar" aria-label="Location and coordinates">
          <div className="meta-card">
            <h2 className="meta-card-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              Property Location
            </h2>

            <div className="address-box">
              <span className="address-label">Hotel Address</span>
              <p className="address-value">{selectedHotel.address || 'Address not provided'}</p>
            </div>

            <div className="coords-grid">
              <div className="coord-box">
                <span className="coord-label">Latitude</span>
                <span className="coord-value">{lat.toFixed(6)}</span>
              </div>
              <div className="coord-box">
                <span className="coord-label">Longitude</span>
                <span className="coord-value">{lng.toFixed(6)}</span>
              </div>
            </div>

            <div className="map-frame-wrap">
              <iframe
                title={`OpenStreetMap location for ${selectedHotel.title}`}
                src={osmEmbedUrl}
                className="map-frame"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <a
              href={osmExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="map-external-link"
            >
              Open larger map in OpenStreetMap
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </a>
          </div>
        </aside>
      </div>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Delete Hotel Property"
        message={`Are you sure you want to permanently delete "${selectedHotel.title}"? This action cannot be undone.`}
        confirmLabel="Delete Hotel"
        isProcessing={deletingId === selectedHotel.id}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
