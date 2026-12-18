import { Link } from 'react-router-dom';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span>SKYHIGH</span>
          <span>&middot;</span>
          <span>Hotel Management</span>
        </div>
        <div className="footer-links">
          <Link to="/">Properties</Link>
          <Link to="/hotels/new">Add Hotel</Link>
          <span>&copy; {year} SKYHIGH</span>
        </div>
      </div>
    </footer>
  );
}
