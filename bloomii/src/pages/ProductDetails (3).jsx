import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { Icon } from '../components/Icon.jsx'
import { ProductCard } from '../components/cards.jsx'
import {
  Button,
  CardSkeletonGrid,
  ErrorState,
  Heart,
  LineSkeleton,
  Price,
  Qty,
  Rating,
  SafeImage,
  Skeleton,
} from '../components/ui.jsx'

export default function ProductDetails() {
  const { id } = useParams()
  const { cart, addProduct, itemCount, maxItems, setQty, isFavourite, toggleFavourite, showToast, meta } =
    useStore()
  const [activeImage, setActiveImage] = useState(0)

  {/*  product  */}
  const { data: product, loading, error, retry } = useApi(
    (options) => api.products.get(id, options),
    [id]
  )
  useDocumentTitle(product ? product.name : 'Product')

  {/*  related  */}
  const related = useApi(
    async (options) => {
      if (!product) return { items: [] }
      const data = await api.products.list({ category: product.categorySlug, limit: 5 }, options)
      return { items: data.items.filter((item) => item.id !== product.id).slice(0, 4) }
    },
    [product?.categorySlug, product?.id]
  )

  {/*  loading  */}
  if (loading) {
    return (
      <div className="page container page-pad">
        <div className="detail-grid">
          <Skeleton className="skeleton-hero" />
          <div>
            <Skeleton className="skeleton-line w-25" />
            <Skeleton className="skeleton-line w-75 tall" />
            <LineSkeleton lines={4} />
          </div>
        </div>
      </div>
    )
  }

  {/*  error  */}
  if (error) {
    return (
      <div className="page container page-pad">
        <ErrorState
          error={error}
          onRetry={retry}
          title={error.status === 404 ? 'No product with that ID' : 'Could not load the product'}
        />
        <p className="center muted">
          <Link to="/products" className="link-btn">
            Back to the catalogue
          </Link>
        </p>
      </div>
    )
  }

  const line = cart.lines.find((entry) => entry.id === product.id)
  const saved = isFavourite('product', product.id)
  const images = product.images?.length ? product.images : [product.image]

  const add = () => {
    const result = addProduct(product)
    if (result.ok) showToast(`${product.name} added to the box`)
    else showToast(result.message, 'error')
  }

  /* The stepper can only go as high as the room left in the box. */
  const changeQty = (value) => {
    const result = setQty(product.id, value)
    if (!result.ok) showToast(result.message, 'error')
  }

  return (
    <div className="page container page-pad">
      <Link to="/products" className="back-link">
        <Icon name="left" size={16} /> Back to the catalogue
      </Link>

      {/*  DETAIL  */}
      <div className="detail-grid">
        <div className="detail-gallery">
          <div className="detail-media">
            <SafeImage src={images[activeImage] || product.image} alt={product.name} eager />
          </div>
          {images.length > 1 && (
            <div className="gallery-thumbs">
              {images.slice(0, 5).map((image, index) => (
                <button
                  key={image}
                  type="button"
                  className={`thumb${index === activeImage ? ' is-active' : ''}`}
                  onClick={() => setActiveImage(index)}
                  aria-label={`Image ${index + 1}`}
                >
                  <SafeImage src={image} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-copy">
          <p className="eyebrow">
            <Link to={`/products?category=${product.categorySlug}`}>{product.category}</Link> · {product.code}
          </p>

          <div className="detail-title-row">
            <h1>{product.name}</h1>
            <Heart
              active={saved}
              label={saved ? 'Remove from saved' : 'Save this product'}
              onClick={() => {
                toggleFavourite('product', product)
                showToast(saved ? 'Removed from saved' : 'Saved to your favourites')
              }}
            />
          </div>

          <div className="detail-meta">
            {product.brand && <span className="meta-chip">{product.brand}</span>}
            {product.rating ? <Rating value={product.rating} /> : null}
            {typeof product.stock === 'number' && (
              <span className={`meta-chip${product.stock > 0 ? '' : ' is-out'}`}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </span>
            )}
          </div>

          <Price value={product.price} className="detail-price" />
          <p className="detail-desc">{product.desc}</p>

          <div className="detail-actions">
            {line && cart.mode === 'ready' ? (
              <>
                <p className="detail-included">This one is already inside your ready box.</p>
                <Link to="/review" className="btn btn-primary btn-md">
                  Review the box <Icon name="right" size={15} />
                </Link>
              </>
            ) : line ? (
              <>
                <Qty
                  value={line.qty}
                  max={maxItems - (itemCount - line.qty)}
                  onChange={changeQty}
                />
                <Link to="/build/box" className="btn btn-primary btn-md">
                  Choose the box <Icon name="right" size={15} />
                </Link>
              </>
            ) : (
              <Button onClick={add}>
                <Icon name="plus" size={16} /> Add to the box
              </Button>
            )}
          </div>

          <ul className="detail-facts">
            <li>
              <Icon name="truck" size={16} /> {meta.deliveryWindow}
            </li>
            <li>
              <Icon name="box" size={16} /> Up to {meta.maxItemsPerBox} items per box
            </li>
            <li>
              <Icon name="tag" size={16} /> Product ID {product.code}
            </li>
          </ul>
        </div>
      </div>

      {/*  RELATED  */}
      <section className="section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Same category</p>
            <h2>More in {product.category}</h2>
          </div>
          <Link to={`/products?category=${product.categorySlug}`} className="link-btn">
            See all <Icon name="right" size={15} />
          </Link>
        </div>

        {related.loading && <CardSkeletonGrid count={4} />}
        {related.data && related.data.items.length === 0 && (
          <p className="muted">Nothing else in this category yet.</p>
        )}
        {related.data && related.data.items.length > 0 && (
          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3 stagger">
            {related.data.items.map((item) => (
              <div className="col" key={item.id}>
                <ProductCard product={item} />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
