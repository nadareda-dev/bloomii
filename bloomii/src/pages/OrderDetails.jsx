import { Link, useParams } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { Icon } from '../components/Icon.jsx'
import { EmptyState, PageHeader, Price, SafeImage } from '../components/ui.jsx'

export default function OrderDetails() {
  const { id } = useParams()
  const { orders, orderSteps, money } = useStore()
  const order = orders.find((entry) => entry.id === id)

  useDocumentTitle(order ? `Order ${order.id}` : 'Order')

  if (!order) {
    return (
      <div className="page container page-pad">
        <EmptyState
          icon="box"
          title="Order not found"
          text="That order is not saved on this account."
          action="See all orders"
          onAction={() => window.location.assign('#/orders')}
        />
      </div>
    )
  }

  return (
    <div className="page container page-pad">
      <Link to="/orders" className="back-link">
        <Icon name="left" size={16} /> Back to orders
      </Link>

      <PageHeader
        eyebrow={`Order ${order.id}`}
        title={orderSteps[order.status]}
        sub={`Placed on ${new Date(order.date).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })}`}
      />

      <div className="track">
        {orderSteps.map((step, index) => (
          <div key={step} className={`track-step${index <= order.status ? ' is-done' : ''}`}>
            <span className="track-dot">
              {index <= order.status ? <Icon name="check" size={12} /> : index + 1}
            </span>
            <span className="track-label">{step}</span>
          </div>
        ))}
      </div>
      <div className="review-grid">
        <div>
          <section className="panel">
            <h3 className="panel-title">In the box</h3>
            <ul className="review-items">
              {order.lines.map((line) => (
                <li key={line.id}>
                  <SafeImage src={line.image} alt="" />
                  <div className="review-item-main">
                    <Link to={`/product/${line.id}`} className="inside-name">
                      {line.name}
                    </Link>
                    <p className="muted small">×{line.qty}</p>
                  </div>
                  <Price value={line.price * line.qty} className="small" />
                </li>
              ))}
            </ul>

            {order.readyBox && (
              <div className="mini-wrap">
                <img src={order.readyBox.image} alt="" />
                <span>{order.readyBox.name} (ready box)</span>
              </div>
            )}

            {order.boxStyle && (
              <div className="mini-wrap">
                <img src={order.boxStyle.image} alt="" />
                <span>
                  {order.boxStyle.name} · + {money(order.boxStyle.price)}
                </span>
              </div>
            )}

            {order.cardCover && (
              <div className="mini-wrap">
                <img src={order.cardCover.image} alt="" />
                <span>Card: {order.cardCover.name}</span>
              </div>
            )}

            {order.message && <p className="mini-message">“{order.message}”</p>}
          </section>
        </div>

        <aside className="summary">
          <h3 className="panel-title">Summary</h3>
          <dl className="summary-list">
            <div>
              <dt>Items</dt>
              <dd>{money(order.subtotal - (order.boxStyle?.price || 0))}</dd>
            </div>
            <div>
              <dt>Box</dt>
              <dd>{order.boxStyle ? money(order.boxStyle.price) : '—'}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>{order.delivery ? money(order.delivery) : 'Free'}</dd>
            </div>
            <div className="summary-total">
              <dt>Total</dt>
              <dd>{money(order.total)}</dd>
            </div>
          </dl>

          <h3 className="panel-title">Delivering to</h3>
          <p className="small">
            {order.address.name}
            <br />
            {order.address.phone}
            <br />
            {order.address.address}
            <br />
            {order.address.city}
          </p>
          <p className="muted small">{order.payment === 'cash' ? 'Cash on delivery' : 'Card on delivery'}</p>
        </aside>
      </div>
    </div>
  )
}
