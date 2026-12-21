import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { Icon } from '../components/Icon.jsx'
import { EmptyState, PageHeader, Price } from '../components/ui.jsx'

export default function Orders() {
  useDocumentTitle('Your orders')
  const { orders, orderSteps } = useStore()

  if (orders.length === 0) {
    return (
      <div className="page container page-pad">
        <PageHeader eyebrow="Orders" title="Your orders" />
        <EmptyState
          icon="box"
          title="No orders yet"
          text="When you place an order it shows up here with its status."
          action="Start a box"
          onAction={() => window.location.assign('#/ready')}
        />
      </div>
    )
  }

  return (
    <div className="page container page-pad">
      <PageHeader
        eyebrow="Orders"
        title="Your orders"
        sub={`${orders.length} order${orders.length > 1 ? 's' : ''} on this account.`}
      />

      <div className="orders">
        {orders.map((order) => (
          <Link key={order.id} to={`/order/${order.id}`} className="order-row">
            <div className="order-main">
              <p className="order-id">{order.id}</p>
              <p className="muted small">
                {new Date(order.date).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}{' '}
                · {order.lines.reduce((total, line) => total + line.qty, 0)} items
              </p>
            </div>
            <span className={`status status-${order.status}`}>{orderSteps[order.status]}</span>
            <Price value={order.total} />
            <Icon name="right" size={16} />
          </Link>
        ))}
      </div>
    </div>
  )
}
