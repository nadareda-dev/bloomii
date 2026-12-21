import { Link } from 'react-router-dom'
import { Icon } from './Icon.jsx'
import { Heart, Price, Rating, SafeImage } from './ui.jsx'
import { useStore } from '../store/StoreContext.jsx'

{/*  box mosaic  */}
export function BoxMosaic({ images = [], alt = '' }) {
  const list = images.filter(Boolean).slice(0, 4)
  if (list.length === 0) return null
  return (
    <span className={`box-mosaic${list.length === 1 ? ' is-single' : ''}`}>
      {list.map((src, index) => (
        <SafeImage key={`${src}-${index}`} src={src} alt={index === 0 ? alt : ''} />
      ))}
    </span>
  )
}

{/*  product card  */}
export function ProductCard({ product }) {
  const { cart, addProduct, itemCount, maxItems, isFavourite, toggleFavourite, showToast } = useStore()
  const line = cart.lines.find((entry) => entry.id === product.id)
  const boxFull = itemCount >= maxItems
  const saved = isFavourite('product', product.id)

  const add = () => {
    const result = addProduct(product)
    if (result.ok) showToast(`${product.name} added to the box`)
    else showToast(result.message, 'error')
  }

  return (
    <article className="card product-card h-100">
      <Link to={`/product/${product.id}`} className="card-media" aria-label={product.name}>
        <SafeImage src={product.image} alt={product.name} />
        <span className="card-code">{product.code}</span>
      </Link>

      <Heart
        active={saved}
        label={saved ? 'Remove from saved' : 'Save this product'}
        onClick={() => {
          toggleFavourite('product', product)
          showToast(saved ? 'Removed from saved' : 'Saved to your favourites')
        }}
      />

      <div className="card-body">
        <p className="card-meta">
          {product.category}
          {product.rating ? <Rating value={product.rating} /> : null}
        </p>
        <h3>
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>

        <div className="card-foot">
          <Price value={product.price} />
          {line ? (
            <span className="in-box">
              <Icon name="check" size={13} /> {line.qty} in box
            </span>
          ) : (
            <button
              type="button"
              className={`add-btn${boxFull ? ' add-btn-full' : ''}`}
              onClick={add}
              aria-label={
                boxFull ? `The box is full at ${maxItems} items` : `Add ${product.name} to the box`
              }
            >
              {boxFull ? 'Box full' : <Icon name="plus" size={16} />}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

{/*  box card  */}
export function BoxCard({ box }) {
  const { isFavourite, toggleFavourite, showToast, money } = useStore()
  const saved = isFavourite('box', box.id)

  return (
    <article className="card box-card h-100">
      <Link to={`/ready/${box.id}`} className="card-media" aria-label={box.name}>
        <BoxMosaic images={box.contents.map((item) => item.image)} alt={box.name} />
      </Link>

      <Heart
        active={saved}
        label={saved ? 'Remove from saved' : 'Save this box'}
        onClick={() => {
          toggleFavourite('box', box)
          showToast(saved ? 'Removed from saved' : 'Saved to your favourites')
        }}
      />

      <div className="card-body">
        <p className="card-meta">Ready box · {box.contents.length} items</p>
        <h3>
          <Link to={`/ready/${box.id}`}>{box.name}</Link>
        </h3>
        <p className="card-desc">{box.desc}</p>
        <div className="card-foot">
          <Price value={box.price} />
          <span className="card-note">{money(box.price / box.contents.length)} / item</span>
        </div>
      </div>
    </article>
  )
}
