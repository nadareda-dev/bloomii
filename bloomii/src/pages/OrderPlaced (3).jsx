import { Link, useParams } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { Icon } from '../components/Icon.jsx'
import { EmptyState } from '../components/ui.jsx'

export default function OrderPlaced() {
  useDocumentTitle('Order placed')
  const { id } = useParams()
  const { orders, money } = useStore()
  const order = orders.find((entry) => entry.id === id) || orders[0]

  if (!order) {
    return (
      <div className="page container page-pad">
        <EmptyState icon="box" title="No order found" text="Place an order and it will show up here." />
        <p className="center">
          <Link to="/" className="link-btn">
            Back home
          </Link>
        </p>
      </div>
    )
  }

  return (
    <div className="page container page-pad">
      <div className="placed">
        <span className="placed-mark">
          <Icon name="check" size={30} />
        </span>
        <p className="eyebrow">Order placed</p>
        <h1>Your box is being put together.</h1>
        <p className="muted">
          Order <strong>{order.id}</strong> · {money(order.total)} ·{' '}
          {order.payment === 'cash' ? 'cash on delivery' : 'card on delivery'}
        </p>

        <div className="placed-actions">
          <Link to={`/order/${order.id}`} className="btn btn-primary btn-md">
            Track the order
          </Link>
          <Link to="/" className="btn btn-ghost btn-md">
            Back home
          </Link>
        </div>
      </div>
    </div>
  )
}
