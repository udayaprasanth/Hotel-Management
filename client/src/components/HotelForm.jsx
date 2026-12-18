import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getImageUrl } from '../services/hotelService';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_TITLE_LENGTH = 255;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_ADDRESS_LENGTH = 500;

export default function HotelForm({
  initialData = null,
  isEditMode = false,
  isSubmitting = false,
  serverFieldErrors = null,
  onSubmit,
}) {
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [address, setAddress] = useState(initialData?.address || '');
  const [latitude, setLatitude] = useState(
    initialData?.latitude !== undefined ? String(initialData.latitude) : ''
  );
  const [longitude, setLongitude] = useState(
    initialData?.longitude !== undefined ? String(initialData.longitude) : ''
  );
  const [price, setPrice] = useState(
    initialData?.price !== undefined ? String(initialData.price) : ''
  );

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(
    initialData?.image ? getImageUrl(initialData.image) : ''
  );
  const [selectedFileName, setSelectedFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setDescription(initialData.description || '');
      setAddress(initialData.address || '');
      setLatitude(initialData.latitude !== undefined ? String(initialData.latitude) : '');
      setLongitude(initialData.longitude !== undefined ? String(initialData.longitude) : '');
      setPrice(initialData.price !== undefined ? String(initialData.price) : '');
      setPreviewUrl(initialData.image ? getImageUrl(initialData.image) : '');
    }
  }, [initialData]);

  useEffect(() => {
    if (serverFieldErrors) {
      setErrors((prev) => ({ ...prev, ...serverFieldErrors }));
    }
  }, [serverFieldErrors]);

  // Revoke temporary object URL on unmount or replacement
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const validateFile = (file) => {
    if (!file) return isEditMode ? '' : 'Please select a hotel image.';
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return 'Invalid file format. Please upload a JPG, JPEG, PNG, or WEBP image.';
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      return 'Image size exceeds 5 MB. Please choose a smaller file.';
    }
    return '';
  };

  const handleFileSelected = (file) => {
    if (!file) return;
    const fileError = validateFile(file);
    if (fileError) {
      setErrors((prev) => ({ ...prev, image: fileError }));
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setImageFile(file);
    setSelectedFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.image;
      return next;
    });
  };

  const handleRemoveImage = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(null);
    setSelectedFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setPreviewUrl(isEditMode && initialData?.image ? getImageUrl(initialData.image) : '');
  };

  const validateForm = () => {
    const nextErrors = {};

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedAddress = address.trim();
    const latNum = Number(latitude);
    const lngNum = Number(longitude);
    const priceNum = Number(price);

    if (!trimmedTitle) {
      nextErrors.title = 'Hotel title is required.';
    } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      nextErrors.title = `Hotel title cannot exceed ${MAX_TITLE_LENGTH} characters.`;
    }

    if (!trimmedDescription) {
      nextErrors.description = 'Hotel description is required.';
    } else if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
      nextErrors.description = `Description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters.`;
    }

    if (!trimmedAddress) {
      nextErrors.address = 'Hotel address is required.';
    } else if (trimmedAddress.length > MAX_ADDRESS_LENGTH) {
      nextErrors.address = `Address cannot exceed ${MAX_ADDRESS_LENGTH} characters.`;
    }

    if (latitude.trim() === '' || Number.isNaN(latNum) || latNum < -90 || latNum > 90) {
      nextErrors.latitude = 'Latitude must be between -90 and 90.';
    }

    if (longitude.trim() === '' || Number.isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
      nextErrors.longitude = 'Longitude must be between -180 and 180.';
    }

    if (price.trim() === '' || Number.isNaN(priceNum) || priceNum <= 0) {
      nextErrors.price = 'Price must be a positive number greater than 0.';
    }

    if (!isEditMode && !imageFile) {
      nextErrors.image = 'Hotel image is required.';
    } else if (imageFile) {
      const fileError = validateFile(imageFile);
      if (fileError) nextErrors.image = fileError;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('description', description.trim());
    formData.append('address', address.trim());
    formData.append('latitude', String(Number(latitude)));
    formData.append('longitude', String(Number(longitude)));
    formData.append('price', String(Number(price)));
    if (imageFile) {
      formData.append('image', imageFile);
    }

    onSubmit(formData);
  };

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  return (
    <form className="hotel-form-card" onSubmit={handleSubmit} noValidate>
      <div className="hotel-form-grid">
        <div className="form-fields-col">
          <div className="form-section-header">
            <h2 className="form-section-title">Property Information</h2>
          </div>

          <div className="form-group">
            <label htmlFor="hotel-title" className="form-label">
              Hotel Title<span className="required-mark">*</span>
            </label>
            <input
              id="hotel-title"
              name="title"
              type="text"
              maxLength={MAX_TITLE_LENGTH}
              className={`form-control ${errors.title ? 'is-invalid' : ''}`}
              placeholder="e.g. Grand Horizon Resort & Spa"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearError('title');
              }}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'title-error' : undefined}
              required
            />
            {errors.title && (
              <p id="title-error" className="form-error" role="alert">
                {errors.title}
              </p>
            )}
          </div>

          <div className="form-group">
            <div className="form-label-row">
              <label htmlFor="hotel-description" className="form-label">
                Description<span className="required-mark">*</span>
              </label>
              <span className="char-counter">
                {description.length.toLocaleString('en-IN')} / {MAX_DESCRIPTION_LENGTH.toLocaleString('en-IN')}
              </span>
            </div>
            <textarea
              id="hotel-description"
              name="description"
              maxLength={MAX_DESCRIPTION_LENGTH}
              className={`form-control form-textarea ${errors.description ? 'is-invalid' : ''}`}
              placeholder="Describe property amenities, room categories, surrounding landmarks, and guest experience..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                clearError('description');
              }}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'description-error' : undefined}
              required
            />
            {errors.description && (
              <p id="description-error" className="form-error" role="alert">
                {errors.description}
              </p>
            )}
          </div>

          <div className="form-section-header form-section-spaced">
            <h2 className="form-section-title">Location &amp; Pricing</h2>
          </div>

          <div className="form-group">
            <label htmlFor="hotel-address" className="form-label">
              Hotel Address<span className="required-mark">*</span>
            </label>
            <input
              id="hotel-address"
              name="address"
              type="text"
              maxLength={MAX_ADDRESS_LENGTH}
              className={`form-control ${errors.address ? 'is-invalid' : ''}`}
              placeholder="Enter complete hotel address"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                clearError('address');
              }}
              aria-invalid={Boolean(errors.address)}
              aria-describedby={errors.address ? 'address-error' : undefined}
              required
            />
            {errors.address && (
              <p id="address-error" className="form-error" role="alert">
                {errors.address}
              </p>
            )}
          </div>

          <div className="form-row-two">
            <div className="form-group">
              <label htmlFor="hotel-latitude" className="form-label">
                Latitude<span className="required-mark">*</span>
              </label>
              <input
                id="hotel-latitude"
                name="latitude"
                type="number"
                step="any"
                min="-90"
                max="90"
                className={`form-control ${errors.latitude ? 'is-invalid' : ''}`}
                placeholder="e.g. 12.9716"
                value={latitude}
                onChange={(e) => {
                  setLatitude(e.target.value);
                  clearError('latitude');
                }}
                aria-invalid={Boolean(errors.latitude)}
                aria-describedby={errors.latitude ? 'latitude-error' : 'latitude-hint'}
                required
              />
              {errors.latitude ? (
                <p id="latitude-error" className="form-error" role="alert">
                  {errors.latitude}
                </p>
              ) : (
                <p id="latitude-hint" className="form-hint">
                  Valid range: -90 to 90
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="hotel-longitude" className="form-label">
                Longitude<span className="required-mark">*</span>
              </label>
              <input
                id="hotel-longitude"
                name="longitude"
                type="number"
                step="any"
                min="-180"
                max="180"
                className={`form-control ${errors.longitude ? 'is-invalid' : ''}`}
                placeholder="e.g. 77.5946"
                value={longitude}
                onChange={(e) => {
                  setLongitude(e.target.value);
                  clearError('longitude');
                }}
                aria-invalid={Boolean(errors.longitude)}
                aria-describedby={errors.longitude ? 'longitude-error' : 'longitude-hint'}
                required
              />
              {errors.longitude ? (
                <p id="longitude-error" className="form-error" role="alert">
                  {errors.longitude}
                </p>
              ) : (
                <p id="longitude-hint" className="form-hint">
                  Valid range: -180 to 180
                </p>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="hotel-price" className="form-label">
              Nightly Price (₹ INR)<span className="required-mark">*</span>
            </label>
            <input
              id="hotel-price"
              name="price"
              type="number"
              step="0.01"
              min="0.01"
              className={`form-control ${errors.price ? 'is-invalid' : ''}`}
              placeholder="e.g. 5000"
              value={price}
              onChange={(e) => {
                setPrice(e.target.value);
                clearError('price');
              }}
              aria-invalid={Boolean(errors.price)}
              aria-describedby={errors.price ? 'price-error' : undefined}
              required
            />
            {errors.price && (
              <p id="price-error" className="form-error" role="alert">
                {errors.price}
              </p>
            )}
          </div>
        </div>

        <div className="upload-panel">
          <div className="form-section-header">
            <h2 className="form-section-title">Property Photography</h2>
          </div>

          <div className="form-group">
            <label htmlFor="hotel-image" className="form-label">
              Hotel Image{!isEditMode && <span className="required-mark">*</span>}
            </label>

            <div
              className={`upload-dropzone ${isDragging ? 'dragging' : ''} ${
                errors.image ? 'is-invalid' : ''
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const droppedFile = e.dataTransfer.files?.[0];
                handleFileSelected(droppedFile);
              }}
            >
              <input
                ref={fileInputRef}
                id="hotel-image"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="upload-input"
                onChange={(e) => handleFileSelected(e.target.files?.[0])}
                aria-invalid={Boolean(errors.image)}
                aria-describedby={errors.image ? 'image-error' : 'image-hint'}
              />
              <div className="upload-icon-circle" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <p className="upload-title">
                {isEditMode ? 'Click or drop a new image to replace' : 'Click or drag & drop image'}
              </p>
              <p id="image-hint" className="upload-subtitle">
                JPG, JPEG, PNG, or WEBP up to 5 MB
              </p>
            </div>

            {errors.image && (
              <p id="image-error" className="form-error" role="alert">
                {errors.image}
              </p>
            )}

            {isEditMode && !imageFile && (
              <p className="form-hint">
                Leave empty to preserve the current property image.
              </p>
            )}

            {previewUrl && (
              <div className="image-preview-card">
                <div className="image-preview-frame">
                  <img
                    src={previewUrl}
                    alt={title ? `Preview of ${title}` : 'Selected hotel preview'}
                    className="image-preview-img"
                  />
                </div>
                <div className="image-preview-meta">
                  <span className="image-preview-name">
                    {selectedFileName || (isEditMode ? 'Current saved image' : 'Selected image')}
                  </span>
                  <div className="image-preview-actions">
                    <button
                      type="button"
                      className="filter-reset-link"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Replace
                    </button>
                    {imageFile && (
                      <button
                        type="button"
                        className="preview-remove-link"
                        onClick={handleRemoveImage}
                      >
                        {isEditMode ? 'Revert' : 'Remove'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="form-actions">
        <Link to="/" className="btn btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn btn-primary btn-lg" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <span className="spinner spinner-sm" aria-hidden="true" />
              {isEditMode ? 'Saving Changes...' : 'Creating Hotel...'}
            </>
          ) : isEditMode ? (
            'Save Changes'
          ) : (
            'Create Hotel'
          )}
        </button>
      </div>
    </form>
  );
}
