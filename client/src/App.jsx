import { Link, Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import Notification from './components/Notification';
import AddHotel from './pages/AddHotel';
import EditHotel from './pages/EditHotel';
import HotelDetails from './pages/HotelDetails';
import HotelList from './pages/HotelList';

function NotFoundPage() {
  return (
    <div className="state-card">
      <h1 className="state-title">Page Not Found</h1>
      <p className="state-desc">The page you requested does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Return to Properties
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <Notification />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HotelList />} />
          <Route path="/hotels/new" element={<AddHotel />} />
          <Route path="/hotels/:id" element={<HotelDetails />} />
          <Route path="/hotels/:id/edit" element={<EditHotel />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
