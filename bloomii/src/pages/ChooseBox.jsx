import { Link } from 'react-router-dom'
import { api } from '../api'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { Icon } from '../components/Icon.jsx'
import {
  Button,
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
  PageHeader,
  Steps,
} from '../components/ui.jsx'

const STEPS = ['Choose items', 'Pick a box', 'Add a message', 'Review']

export default function ChooseBox() {
  useDocumentTitle('Choose the box')
  const { cart, itemCount, setBoxStyle, pricing, money, meta } = useStore()
  const { data, loading, error, retry } = useApi((options) => api.boxStyles.list(options), [])

  if (itemCount === 0) {
    return (
      <div className="page container page-pad">
        <EmptyState
          icon="box"
          title="Your box is empty"
          text="Add a few products first, then choose the wrap."
          action="Open the catalogue"
          onAction={() => window.location.assign('#/products')}
        />
      </div>
    )
  }

  return (
    <div className="page container page-pad">
      <Link to="/products" className="back-link">
        <Icon name="left" size={16} /> Back to the catalogue
      </Link>

      <PageHeader
        eyebrow="Step 2 of 4"
        title="Choose the box"
        sub={`Six wraps. Pick the one that fits the person you are sending it to. A box holds up to ${meta.maxItemsPerBox} items.`}
      />
      <Steps current={1} steps={STEPS} />

      {loading && <CardSkeletonGrid count={6} kind="styles" />}
      {error && <ErrorState error={error} onRetry={retry} />}

      {data && (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3 stagger">
          {data.items.map((style) => (
            <div className="col" key={style.id}>
              <button
                type="button"
                className={`style-card${cart.boxStyle?.id === style.id ? ' is-selected' : ''}`}
                onClick={() => setBoxStyle(style)}
              >
                <span className="style-media">
                  <img src={style.image} alt={style.name} loading="lazy" />
                  {cart.boxStyle?.id === style.id && (
                    <span className="style-check">
                      <Icon name="check" size={14} />
                    </span>
                  )}
                </span>
                <span className="style-body">
                  <span className="style-name">{style.name}</span>
                  <span className="muted small">+ {money(style.price)}</span>
                </span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/*  NEXT STEP  */}
      <div className="sticky-bar">
        <div className="sticky-info">
          <span className="sticky-count">
            {itemCount} item{itemCount > 1 ? 's' : ''} · box total
          </span>
          <span className="sticky-total">{money(pricing.subtotal)}</span>
        </div>
        <div className="sticky-actions">
          <Link to="/build/message" className="btn btn-ghost btn-md">
            Skip
          </Link>
          <Link
            to="/build/message"
            className={`btn btn-primary btn-md${cart.boxStyle ? '' : ' is-disabled'}`}
            aria-disabled={!cart.boxStyle}
            onClick={(event) => {
              if (!cart.boxStyle) event.preventDefault()
            }}
          >
            Continue to the message
          </Link>
        </div>
      </div>
    </div>
  )
}
