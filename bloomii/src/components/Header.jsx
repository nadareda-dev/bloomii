import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Icon } from './Icon.jsx'
import { useStore } from '../store/StoreContext.jsx'

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/ready', label: 'Ready boxes' },
  { to: '/products', label: 'Catalogue' },
  { to: '/favourites', label: 'Saved' },
  { to: '/orders', label: 'Orders' },
]

{/*  brand  */}
function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Bloomii home">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="24" height="24">
          <path
            d="M15.1 10.1C13.3 9.5 10.7 8.5 10.7 6.6c0-1.4 1.2-2.4 2.5-2.2 1.7.3 2.1 2.7 1.9 5.7z"
            fill="currentColor"
          />
          <path
            d="M16.9 10.1c1.8-.6 4.4-1.6 4.4-3.5 0-1.4-1.2-2.4-2.5-2.2-1.7.3-2.1 2.7-1.9 5.7z"
            fill="currentColor"
          />
          <rect x="4.5" y="10" width="23" height="5.2" rx="1.1" fill="currentColor" />
          <rect x="6.6" y="16.4" width="18.8" height="11.2" rx="1.4" fill="currentColor" />
          <rect x="14.7" y="10" width="2.6" height="17.6" fill="#F7F5EF" />
        </svg>
      </span>
      <span className="brand-word">Bloomii</span>
    </Link>
  )
}

{/*  search form  */}
function SearchForm({ onDone, autoFocus = false }) {
  const navigate = useNavigate()
  const [value, setValue] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const query = value.trim()
    if (!query) return
    navigate(`/search?q=${encodeURIComponent(query)}`)
    setValue('')
    onDone?.()
  }

  return (
    <form className="search" onSubmit={submit} role="search">
      <Icon name="search" size={17} />
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search by product ID (BLM-001) or name"
        aria-label="Search products by ID or name"
        autoFocus={autoFocus}
      />
      <button type="submit" className="search-submit">
        Search
      </button>
    </form>
  )
}

{/*  header  */}
export function Header() {
  const { itemCount, pricing, user, money } = useStore()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname, location.search])

  return (
    <header className="site-header">
      <div className="container header-bar">
        <Brand />

        <nav className="site-nav" aria-label="Main">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-search">
          <SearchForm />
        </div>

        <div className="header-actions">
          <Link to={itemCount ? '/review' : '/products'} className="cart-pill">
            <Icon name="bag" size={18} />
            <span className="cart-pill-label">Box</span>
            {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
          </Link>

          <Link to={user ? '/profile' : '/login'} className="avatar-btn" aria-label={user ? 'Your profile' : 'Log in'}>
            {user ? user.name.trim().charAt(0).toUpperCase() : <Icon name="user" size={18} />}
          </Link>

          <button
            type="button"
            className="menu-btn"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Menu"
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>

      {itemCount > 0 && (
        <div className="header-strip">
          <div className="container header-strip-inner">
            <span>
              {itemCount} item{itemCount > 1 ? 's' : ''} in your box
              {pricing.subtotal > 0 ? ` · ${money(pricing.subtotal)}` : ''}
            </span>
            <Link to="/review" className="strip-link">
              Review box <Icon name="right" size={14} />
            </Link>
          </div>
        </div>
      )}

      {menuOpen && (
        <div className="mobile-menu">
          <div className="container">
            <SearchForm onDone={() => setMenuOpen(false)} />
            <nav className="mobile-nav" aria-label="Mobile">
              {LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  className={({ isActive }) => `mobile-link${isActive ? ' is-active' : ''}`}
                >
                  {link.label}
                  <Icon name="right" size={16} />
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
