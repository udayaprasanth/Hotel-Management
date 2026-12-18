import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import HotelForm from '../components/HotelForm';
import { createHotel, resetFilters, selectSubmitting } from '../redux/hotelSlice';

export default function AddHotel() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const submitting = useSelector(selectSubmitting);
  const [serverFieldErrors, setServerFieldErrors] = useState(null);

  const handleSubmit = async (formData) => {
    setServerFieldErrors(null);
    const result = await dispatch(createHotel(formData));

    if (createHotel.fulfilled.match(result)) {
      dispatch(resetFilters());
      navigate('/');
    } else if (result.payload?.fieldErrors) {
      setServerFieldErrors(result.payload.fieldErrors);
    }
  };

  return (
    <>
      <Helmet>
        <title>Add New Hotel — SKYHIGH</title>
        <meta
          name="description"
          content="Register a new hotel property with imagery, pricing, description, and coordinates."
        />
      </Helmet>

      <div className="form-page-container">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Properties</Link>
          <span aria-hidden="true">/</span>
          <span>Add New Hotel</span>
        </nav>

        <div className="page-header">
          <div>
            <h1 className="page-title">Add New Hotel</h1>
            <p className="page-subtitle">
              Create a property listing with verified location coordinates and cover photography.
            </p>
          </div>
        </div>

        <HotelForm
          isEditMode={false}
          isSubmitting={submitting}
          serverFieldErrors={serverFieldErrors}
          onSubmit={handleSubmit}
        />
      </div>
    </>
  );
}
