import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand-block">
          <p className="footer-brand">Bloomii</p>
          <p className="footer-note">Gift boxes you put together yourself.</p>
        </div>

        <nav className="footer-links" aria-label="Footer">
          <Link to="/ready">Ready boxes</Link>
          <Link to="/products">Catalogue</Link>
          <Link to="/favourites">Saved</Link>
          <Link to="/orders">Orders</Link>
        </nav>
      </div>
    </footer>
  )
}
