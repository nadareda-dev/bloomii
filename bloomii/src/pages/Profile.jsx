import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { Icon } from '../components/Icon.jsx'
import { Button, PageHeader } from '../components/ui.jsx'

export default function Profile() {
  useDocumentTitle('Profile')
  const { user, orders, favourites, signOut, money } = useStore()

  const initial = (user?.name || 'N').trim().charAt(0).toUpperCase()
  const lastOrder = orders[0]

  return (
    <div className="page container page-pad">
      <PageHeader eyebrow="Account" title="Profile" />

      <div className="profile-grid">
        <section className="panel profile-card">
          <span className="profile-avatar">{initial}</span>
          <h2>{user?.name || 'Nada'}</h2>
          <p className="muted">{user?.email || 'No email saved'}</p>

          <div className="profile-stats">
            <div>
              <strong>{orders.length}</strong>
              <span>Orders</span>
            </div>
            <div>
              <strong>{favourites.length}</strong>
              <span>Saved</span>
            </div>
            <div>
              <strong>{lastOrder ? money(lastOrder.total) : '—'}</strong>
              <span>Last order</span>
            </div>
          </div>

          <Button variant="ghost" onClick={signOut}>
            Log out
          </Button>
        </section>

        <div>
          <section className="panel">
            <h3 className="panel-title">Shortcuts</h3>
            <Link to="/orders" className="row-link">
              <span>
                <Icon name="box" size={18} /> My orders
              </span>
              <Icon name="right" size={16} />
            </Link>
            <Link to="/favourites" className="row-link">
              <span>
                <Icon name="heart" size={18} /> Saved products and boxes
              </span>
              <Icon name="right" size={16} />
            </Link>
            <Link to="/products" className="row-link">
              <span>
                <Icon name="bag" size={18} /> Build a new box
              </span>
              <Icon name="right" size={16} />
            </Link>
          </section>

          {lastOrder && (
            <section className="panel">
              <h3 className="panel-title">Last delivery address</h3>
              <p className="small">
                {lastOrder.address.name}
                <br />
                {lastOrder.address.phone}
                <br />
                {lastOrder.address.address}
                <br />
                {lastOrder.address.city}
              </p>
              <Link to={`/order/${lastOrder.id}`} className="link-btn">
                Open that order <Icon name="right" size={14} />
              </Link>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
