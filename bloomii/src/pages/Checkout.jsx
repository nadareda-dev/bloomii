import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { Icon } from '../components/Icon.jsx'
import { Button, EmptyState, PageHeader, Price, SafeImage } from '../components/ui.jsx'

export default function Checkout() {
  useDocumentTitle('Checkout')
  const { user, cart, itemCount, pricing, placeOrder, money, meta, showToast } = useStore()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: '',
    address: '',
    city: '',
    notes: '',
  })
  const [payment, setPayment] = useState('cash')
  const [errors, setErrors] = useState({})

  if (itemCount === 0) {
    return (
      <div className="page container page-pad">
        <EmptyState
          icon="box"
          title="Your box is empty"
          text="Add products or pick a ready box before checking out."
          action="See ready boxes"
          onAction={() => navigate('/ready')}
        />
      </div>
    )
  }

  const set = (key) => (event) => setForm({ ...form, [key]: event.target.value })

  const submit = (event) => {
    event.preventDefault()
    const next = {}
    if (!form.name.trim()) next.name = 'Add the name for the order'
    if (!/^[0-9+\s()-]{8,}$/.test(form.phone.trim())) next.phone = 'Add a phone number we can call'
    if (!form.address.trim()) next.address = 'Add the street and building'
    if (!form.city.trim()) next.city = 'Add the city'
    setErrors(next)
    if (Object.keys(next).length) return

    const order = placeOrder({ address: form, payment })
    showToast('Order placed')
    navigate(`/order-placed/${order.id}`)
  }

  const isReady = cart.mode === 'ready'

  return (
    <div className="page container page-pad">
      <Link to="/review" className="back-link">
        <Icon name="left" size={16} /> Back to the review
      </Link>

      <PageHeader eyebrow="Last step" title="Checkout" sub="Where should the box go?" />

      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={submit} noValidate>
          <section className="panel">
            <h3 className="panel-title">Delivery details</h3>

            <label className="field">
              <span>Full name</span>
              <input value={form.name} onChange={set('name')} placeholder="Nada Reda" autoComplete="name" />
              {errors.name && <em className="field-error">{errors.name}</em>}
            </label>

            <label className="field">
              <span>Phone</span>
              <input
                value={form.phone}
                onChange={set('phone')}
                placeholder="0100 000 0000"
                inputMode="tel"
                autoComplete="tel"
              />
              {errors.phone && <em className="field-error">{errors.phone}</em>}
            </label>

            <label className="field">
              <span>Address</span>
              <textarea
                value={form.address}
                onChange={set('address')}
                rows={2}
                placeholder="Street, building, floor, flat"
                autoComplete="street-address"
              />
              {errors.address && <em className="field-error">{errors.address}</em>}
            </label>

            <div className="field-row">
              <label className="field">
                <span>City</span>
                <input value={form.city} onChange={set('city')} placeholder="Zagazig" autoComplete="address-level2" />
                {errors.city && <em className="field-error">{errors.city}</em>}
              </label>

              <label className="field">
                <span>Note for the courier (optional)</span>
                <input value={form.notes} onChange={set('notes')} placeholder="Call before you arrive" />
              </label>
            </div>
          </section>

          <section className="panel">
            <h3 className="panel-title">Payment</h3>

            <label className={`pay-option${payment === 'cash' ? ' is-selected' : ''}`}>
              <input
                type="radio"
                name="payment"
                value="cash"
                checked={payment === 'cash'}
                onChange={() => setPayment('cash')}
              />
              <span className="pay-copy">
                <strong>
                  <Icon name="cash" size={16} /> Cash on delivery
                </strong>
                <em className="muted small">Pay the courier when the box arrives.</em>
              </span>
            </label>

            <label className={`pay-option${payment === 'card' ? ' is-selected' : ''}`}>
              <input
                type="radio"
                name="payment"
                value="card"
                checked={payment === 'card'}
                onChange={() => setPayment('card')}
              />
              <span className="pay-copy">
                <strong>
                  <Icon name="card" size={16} /> Card on delivery
                </strong>
                <em className="muted small">The courier brings a card machine.</em>
              </span>
            </label>
          </section>

          <Button type="submit" className="w-100">
            Place order · {money(pricing.total)}
          </Button>
        </form>

        <aside className="summary">
          <h3 className="panel-title">Your box</h3>
          <ul className="mini-items">
            {cart.lines.map((line) => (
              <li key={line.id}>
                <SafeImage src={line.image} alt="" />
                <span>
                  {line.name} <em className="muted small">×{line.qty}</em>
                </span>
                <Price value={line.price * line.qty} className="small" />
              </li>
            ))}
          </ul>

          {cart.readyBox && (
            <div className="mini-wrap">
              <img src={cart.readyBox.image} alt="" />
              <span>{cart.readyBox.name} (ready box)</span>
            </div>
          )}

          {cart.boxStyle && (
            <div className="mini-wrap">
              <img src={cart.boxStyle.image} alt="" />
              <span>
                {cart.boxStyle.name} · + {money(cart.boxStyle.price)}
              </span>
            </div>
          )}

          {cart.cardCover && (
            <div className="mini-wrap">
              <img src={cart.cardCover.image} alt="" />
              <span>Card: {cart.cardCover.name}</span>
            </div>
          )}

          {cart.message && <p className="mini-message">“{cart.message}”</p>}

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

          <p className="muted small">{meta.deliveryWindow}.</p>
        </aside>
      </div>
    </div>
  )
}
