import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { Icon } from '../components/Icon.jsx'
import { EmptyState, PageHeader, Price, Qty, SafeImage, Steps } from '../components/ui.jsx'

const STEPS = ['Choose items', 'Pick a box', 'Add a message', 'Review']

export default function Review() {
  useDocumentTitle('Review your box')
  const { cart, itemCount, maxItems, setQty, removeLine, pricing, money, showToast, meta } = useStore()

  {/* Changing a quantity can be refused when the box is already full, so the
     stepper reports back instead of quietly staying put. */}
  const changeQty = (id, value) => {
    const result = setQty(id, value)
    if (!result.ok) showToast(result.message, 'error')
  }

  if (itemCount === 0) {
    return (
      <div className="page container page-pad">
        <EmptyState
          icon="box"
          title="Nothing in the box yet"
          text="Pick a ready box, or add products from the catalogue."
          action="Open the catalogue"
          onAction={() => window.location.assign('#/products')}
        />
      </div>
    )
  }

  const isReady = cart.mode === 'ready'

  return (
    <div className="page container page-pad">
      <Link to={isReady ? '/ready' : '/products'} className="back-link">
        <Icon name="left" size={16} /> Keep shopping
      </Link>

      <PageHeader
        eyebrow={isReady ? 'Ready box' : 'Step 4 of 4'}
        title="Review your box"
        sub="Check the items, the wrap and the message before checkout."
      />
      {!isReady && <Steps current={3} steps={STEPS} />}

      <div className="review-grid">
        <div>
          {/*  items  */}
          <section className="panel">
            <h3 className="panel-title">Items</h3>
            <ul className="review-items">
              {cart.lines.map((line) => (
                <li key={line.id}>
                  <SafeImage src={line.image} alt="" />
                  <div className="review-item-main">
                    <Link to={`/product/${line.id}`} className="inside-name">
                      {line.name}
                    </Link>
                    <p className="muted small">
                      {isReady ? 'Included in the box' : `${money(line.price)} each · ${line.code}`}
                    </p>
                  </div>
                  {isReady ? (
                    <span className="chip">Included</span>
                  ) : (
                    <>
                      <Qty
                        value={line.qty}
                        max={maxItems - (itemCount - line.qty)}
                        onChange={(value) => changeQty(line.id, value)}
                        small
                      />
                      <Price value={line.price * line.qty} className="small" />
                      <button
                        type="button"
                        className="icon-ghost"
                        onClick={() => removeLine(line.id)}
                        aria-label={`Remove ${line.name}`}
                      >
                        <Icon name="trash" size={16} />
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>

          {/* wrap */}
          <section className="panel">
            <h3 className="panel-title">The wrap</h3>
            {isReady && cart.boxStyle ? (
              <div className="wrap-row">
                <img src={cart.boxStyle.image} alt="" />
                <div>
                  <p className="inside-name">{cart.boxStyle.name}</p>
                  <p className="muted small">+ {money(cart.boxStyle.price)}</p>
                </div>
                <Link to={`/ready/${cart.readyBox.id}`} className="link-btn">
                  Change
                </Link>
              </div>
            ) : isReady ? (
              <div className="wrap-row">
                <img src={cart.readyBox.image} alt="" />
                <div>
                  <p className="inside-name">No wrap picked yet</p>
                  <p className="muted small">Choose one on the box page.</p>
                </div>
                <Link to={`/ready/${cart.readyBox.id}`} className="link-btn">
                  Choose a wrap
                </Link>
              </div>
            ) : cart.boxStyle ? (
              <div className="wrap-row">
                <img src={cart.boxStyle.image} alt="" />
                <div>
                  <p className="inside-name">{cart.boxStyle.name}</p>
                  <p className="muted small">+ {money(cart.boxStyle.price)}</p>
                </div>
                <Link to="/build/box" className="link-btn">
                  Change
                </Link>
              </div>
            ) : (
              <div className="wrap-row">
                <div className="wrap-empty">No box chosen</div>
                <Link to="/build/box" className="link-btn">
                  Choose a box
                </Link>
              </div>
            )}
          </section>

          {/*  message  */}
          <section className="panel">
            <h3 className="panel-title">The message</h3>
            {cart.message || cart.cardCover ? (
              <div className="message-preview-row">
                {cart.cardCover && <img src={cart.cardCover.image} alt="" />}
                <p>{cart.message || 'No message written.'}</p>
                <Link to="/build/message" className="link-btn">
                  Edit
                </Link>
              </div>
            ) : (
              <div className="wrap-row">
                <p className="muted">No message added.</p>
                <Link to="/build/message" className="link-btn">
                  Add one
                </Link>
              </div>
            )}
          </section>
        </div>

        {/*  summary  */}
        <aside className="summary">
          <h3 className="panel-title">Summary</h3>
          <dl className="summary-list">
            <div>
              <dt>{isReady ? 'Ready box' : 'Items'}</dt>
              <dd>{money(pricing.itemsTotal)}</dd>
            </div>
            <div>
              <dt>Box</dt>
              <dd>{pricing.boxPrice ? money(pricing.boxPrice) : '—'}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd>{pricing.delivery ? money(pricing.delivery) : 'Free'}</dd>
            </div>
            <div className="summary-total">
              <dt>Total</dt>
              <dd>{money(pricing.total)}</dd>
            </div>
          </dl>

          <Link to="/checkout" className="btn btn-light btn-md w-100">
            Continue to checkout
          </Link>
          <p className="muted small">
            Free delivery over {money(meta.freeDeliveryOver)}. You can still change everything at checkout.
          </p>
        </aside>
      </div>
    </div>
  )
}
