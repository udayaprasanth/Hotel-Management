import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import HotelForm from '../components/HotelForm';
import Loading from '../components/Loading';
import {
  clearSelectedHotel,
  fetchHotelById,
  selectDetailsError,
  selectDetailsLoading,
  selectSelectedHotel,
  selectSubmitting,
  updateHotel,
} from '../redux/hotelSlice';

export default function EditHotel() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const selectedHotel = useSelector(selectSelectedHotel);
  const detailsLoading = useSelector(selectDetailsLoading);
  const detailsError = useSelector(selectDetailsError);
  const submitting = useSelector(selectSubmitting);
  const [serverFieldErrors, setServerFieldErrors] = useState(null);

  useEffect(() => {
    dispatch(fetchHotelById(id));
    return () => {
      dispatch(clearSelectedHotel());
    };
  }, [dispatch, id]);

  const handleSubmit = async (formData) => {
    setServerFieldErrors(null);
    const result = await dispatch(updateHotel({ id, formData }));

    if (updateHotel.fulfilled.match(result)) {
      navigate('/');
    } else if (result.payload?.fieldErrors) {
      setServerFieldErrors(result.payload.fieldErrors);
    }
  };

  return (
    <>
      <Helmet>
        <title>
          {selectedHotel ? `Edit ${selectedHotel.title} — SKYHIGH` : 'Edit Hotel — SKYHIGH'}
        </title>
        <meta
          name="description"
          content="Update hotel property details, nightly pricing, coordinates, and property image."
        />
      </Helmet>

      <div className="form-page-container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Properties</Link>
          <span aria-hidden="true">/</span>
          {selectedHotel ? (
            <>
              <Link to={`/hotels/${selectedHotel.id}`}>{selectedHotel.title}</Link>
              <span aria-hidden="true">/</span>
            </>
          ) : null}
          <span>Edit</span>
        </nav>

        <div className="page-header">
          <div>
            <h1 className="page-title">Edit Hotel</h1>
            <p className="page-subtitle">
              Modify property metadata, pricing, coordinates, or upload a replacement cover image.
            </p>
          </div>
        </div>

        {detailsLoading ? (
          <Loading message="Loading property details..." />
        ) : detailsError || !selectedHotel ? (
          <div className="state-card" role="alert">
            <div className="state-icon state-icon-error" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h2 className="state-title">Property unavailable</h2>
            <p className="state-desc">{detailsError || 'The requested hotel could not be found.'}</p>
            <Link to="/" className="btn btn-primary">
              Back to Properties
            </Link>
          </div>
        ) : (
          <HotelForm
            initialData={selectedHotel}
            isEditMode
            isSubmitting={submitting}
            serverFieldErrors={serverFieldErrors}
            onSubmit={handleSubmit}
          />
        )}
      </div>
    </>
  );
}
