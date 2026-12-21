import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { Icon } from '../components/Icon.jsx'
import { BoxMosaic } from '../components/cards.jsx'
import {
  Button,
  CardSkeletonGrid,
  ErrorState,
  Heart,
  LineSkeleton,
  Price,
  Rating,
  SafeImage,
  Skeleton,
} from '../components/ui.jsx'

export default function BoxDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { cart, money, startReadyBox, showToast, isFavourite, toggleFavourite } = useStore()
  const [chosen, setChosen] = useState(null)

  const { data: box, loading, error, retry } = useApi((options) => api.boxes.get(id, options), [id])
  const styles = useApi((options) => api.boxStyles.list(options), [])
  useDocumentTitle(box ? box.name : 'Ready box')

  /*  back from the review page, keep the wrap she already picked  */
  useEffect(() => {
    if (box && cart.readyBox?.id === box.id && cart.boxStyle) setChosen(cart.boxStyle)
  }, [box, cart.readyBox, cart.boxStyle])

  if (loading) {
    return (
      <div className="page container page-pad">
        <div className="detail-grid">
          <Skeleton className="skeleton-hero" />
          <div>
            <Skeleton className="skeleton-line w-40" />
            <Skeleton className="skeleton-line w-75 tall" />
            <LineSkeleton lines={3} />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page container page-pad">
        <ErrorState
          error={error}
          onRetry={retry}
          title={error.status === 404 ? 'That box is not here' : 'Could not load the box'}
        />
      </div>
    )
  }

  const saved = isFavourite('box', box.id)

  const addBox = () => {
    if (!chosen) {
      showToast('Pick a wrap first, then add the box', 'error')
      return
    }
    startReadyBox(box, chosen)
    showToast(`${box.name} added to your box`)
    navigate('/review')
  }

  return (
    <div className="page container page-pad">
      <Link to="/ready" className="back-link">
        <Icon name="left" size={16} /> All ready boxes
      </Link>

      <div className="detail-grid">
        <div className="detail-media detail-media-box">
          <BoxMosaic images={box.contents.map((product) => product.image)} alt={box.name} />
        </div>

        <div className="detail-copy">
          <p className="eyebrow">Ready box · {box.contents.length} items</p>
          <div className="detail-title-row">
            <h1>{box.name}</h1>
            <Heart
              active={saved}
              label={saved ? 'Remove from saved' : 'Save this box'}
              onClick={() => {
                toggleFavourite('box', box)
                showToast(saved ? 'Removed from saved' : 'Saved to your favourites')
              }}
            />
          </div>
          <Price value={box.price} className="detail-price" />
          <p className="detail-desc">{box.desc}</p>

          <h3 className="detail-subhead">What is inside</h3>
          <ul className="inside-list">
            {box.contents.map((product) => (
              <li key={product.id}>
                <Link to={`/product/${product.id}`} className="inside-thumb">
                  <SafeImage src={product.image} alt="" />
                </Link>
                <div className="inside-main">
                  <Link to={`/product/${product.id}`} className="inside-name">
                    {product.name}
                  </Link>
                  <p className="muted small">
                    {product.code} · {product.category}
                  </p>
                </div>
                {product.rating ? <Rating value={product.rating} /> : null}
                <Price value={product.price} className="small" />
              </li>
            ))}
          </ul>

          <h3 className="detail-subhead">Choose the wrap</h3>
          <p className="muted small wrap-intro">
            Six wraps. Pick the one that fits the person you are sending it to.
          </p>

          {styles.loading && <CardSkeletonGrid count={6} kind="styles" />}
          {styles.error && <ErrorState error={styles.error} onRetry={styles.retry} />}

          {styles.data && (
            <div className="row row-cols-2 row-cols-lg-3 g-2 wrap-picker">
              {styles.data.items.map((style) => (
                <div className="col" key={style.id}>
                  <button
                    type="button"
                    className={`style-card${chosen?.id === style.id ? ' is-selected' : ''}`}
                    onClick={() => setChosen(style)}
                  >
                    <span className="style-media">
                      <img src={style.image} alt={style.name} loading="lazy" />
                      {chosen?.id === style.id && (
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

          <div className="detail-actions">
            <Button
              onClick={addBox}
              className={chosen ? '' : 'is-disabled'}
              aria-disabled={!chosen}
            >
              Add box to the cart
            </Button>
            <Link to="/products" className="btn btn-ghost btn-md">
              Build your own instead
            </Link>
          </div>

        </div>
      </div>
    </div>
  )
}
