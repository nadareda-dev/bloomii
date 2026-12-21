import { Link } from 'react-router-dom'
import { api } from '../api'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { Icon } from '../components/Icon.jsx'
import {
  EmptyState,
  ErrorState,
  PageHeader,
  Skeleton,
  Steps,
} from '../components/ui.jsx'

const STEPS = ['Choose items', 'Pick a box', 'Add a message', 'Review']
const MAX_LENGTH = 200

export default function MessagePage() {
  useDocumentTitle('Add a message')
  const { cart, itemCount, setMessage, setCardCover, money, pricing } = useStore()
  const { data, loading, error, retry } = useApi((options) => api.cardCovers.list(options), [])

  if (itemCount === 0) {
    return (
      <div className="page container page-pad">
        <EmptyState
          icon="box"
          title="Your box is empty"
          text="Add a few products first, then write the message."
          action="Open the catalogue"
          onAction={() => window.location.assign('#/products')}
        />
      </div>
    )
  }

  return (
    <div className="page container page-pad">
      <Link to="/build/box" className="back-link">
        <Icon name="left" size={16} /> Back to the box
      </Link>

      <PageHeader
        eyebrow="Step 3 of 4"
        title="Add a message"
        sub="Optional, but it is usually the part they keep."
      />
      <Steps current={2} steps={STEPS} />

      <div className="message-grid">
        {/*  the note  */}
        <div className="message-form">
          <label className="field">
            <span>Your note</span>
            <textarea
              value={cart.message}
              maxLength={MAX_LENGTH}
              onChange={(event) => setMessage(event.target.value)}
              rows={5}
              placeholder="Happy birthday. I hope this year is kinder than the last one."
            />
          </label>
          <p className="muted small counter">
            {cart.message.length} / {MAX_LENGTH}
          </p>

          <h3 className="detail-subhead">Card cover</h3>
          {loading && (
            <div className="covers">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="skeleton-cover" />
              ))}
            </div>
          )}
          {error && <ErrorState error={error} onRetry={retry} title="Could not load the card covers" />}
          {data && (
            <div className="covers">
              {data.items.map((cover) => (
                <button
                  key={cover.id}
                  type="button"
                  className={`cover${cart.cardCover?.id === cover.id ? ' is-selected' : ''}`}
                  onClick={() => setCardCover(cover)}
                >
                  <img src={cover.image} alt="" />
                  <span>{cover.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/*  the preview  */}
        <aside className="preview-card">
          <p className="eyebrow">Preview</p>
          <div className="preview-paper">
            {cart.cardCover ? (
              <img src={cart.cardCover.image} alt="" />
            ) : (
              <div className="preview-empty">Pick a card cover</div>
            )}
            <p className="preview-text">{cart.message || 'Your message will appear here.'}</p>
            <p className="preview-sign">— Bloomii</p>
          </div>
        </aside>
      </div>

      <div className="sticky-bar">
        <div className="sticky-info">
          <span className="sticky-count">Box total</span>
          <span className="sticky-total">{money(pricing.subtotal)}</span>
        </div>
        <div className="sticky-actions">
          <Link to="/review" className="btn btn-ghost btn-md">
            Skip
          </Link>
          <Link to="/review" className="btn btn-primary btn-md">
            Review the box
          </Link>
        </div>
      </div>
    </div>
  )
}
