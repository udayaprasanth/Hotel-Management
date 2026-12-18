import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearNotification, selectNotification } from '../redux/hotelSlice';

export default function Notification() {
  const dispatch = useDispatch();
  const notification = useSelector(selectNotification);

  useEffect(() => {
    if (!notification) return undefined;
    const timer = setTimeout(() => {
      dispatch(clearNotification());
    }, 4500);
    return () => clearTimeout(timer);
  }, [notification, dispatch]);

  if (!notification) return null;

  const variantClass =
    notification.type === 'success'
      ? 'notification-success'
      : notification.type === 'error'
      ? 'notification-error'
      : 'notification-info';

  return (
    <div className="notification-container" role="status" aria-live="polite">
      <div className={`notification ${variantClass}`}>
        <div className="notification-body">
          {notification.type === 'success' ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          )}
          <span>{notification.message}</span>
        </div>
        <button
          type="button"
          className="notification-close"
          aria-label="Dismiss notification"
          onClick={() => dispatch(clearNotification())}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
