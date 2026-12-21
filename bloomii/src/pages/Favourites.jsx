import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { Icon } from '../components/Icon.jsx'
import { EmptyState, Heart, PageHeader, Price, SafeImage } from '../components/ui.jsx'
import { BoxMosaic } from '../components/cards.jsx'

export default function Favourites() {
  useDocumentTitle('Saved')
  const { favourites, toggleFavourite, showToast } = useStore()

  const products = favourites.filter((item) => item.kind === 'product')
  const boxes = favourites.filter((item) => item.kind === 'box')

  if (favourites.length === 0) {
    return (
      <div className="page container page-pad">
        <PageHeader eyebrow="Saved" title="Your favourites" />
        <EmptyState
          icon="heart"
          title="Nothing saved yet"
          text="Tap the heart on a product or a box and it waits for you here."
          action="Browse the catalogue"
          onAction={() => window.location.assign('#/products')}
        />
      </div>
    )
  }

  return (
    <div className="page container page-pad">
      <PageHeader
        eyebrow="Saved"
        title="Your favourites"
        sub={`${favourites.length} saved item${favourites.length > 1 ? 's' : ''}.`}
      />

      {boxes.length > 0 && (
        <>
          <h3 className="detail-subhead">Ready boxes</h3>
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3 stagger">
            {boxes.map((box) => (
              <div className="col" key={box.id}>
                <article className="card box-card h-100">
                  <Link to={`/ready/${box.id}`} className="card-media">
                    <BoxMosaic images={box.images?.length ? box.images : [box.image]} alt={box.name} />
                  </Link>
                  <Heart
                    active
                    label="Remove from saved"
                    onClick={() => {
                      toggleFavourite('box', box)
                      showToast('Removed from saved')
                    }}
                  />
                  <div className="card-body">
                    <p className="card-meta">Ready box</p>
                    <h3>
                      <Link to={`/ready/${box.id}`}>{box.name}</Link>
                    </h3>
                    <div className="card-foot">
                      <Price value={box.price} />
                      <Link to={`/ready/${box.id}`} className="link-btn">
                        Open <Icon name="right" size={14} />
                      </Link>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </>
      )}

      {products.length > 0 && (
        <>
          <h3 className="detail-subhead">Products</h3>
          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3 stagger">
            {products.map((product) => (
              <div className="col" key={product.id}>
                <article className="card product-card h-100">
                  <Link to={`/product/${product.id}`} className="card-media">
                    <SafeImage src={product.image} alt={product.name} />
                  </Link>
                  <Heart
                    active
                    label="Remove from saved"
                    onClick={() => {
                      toggleFavourite('product', product)
                      showToast('Removed from saved')
                    }}
                  />
                  <div className="card-body">
                    <h3>
                      <Link to={`/product/${product.id}`}>{product.name}</Link>
                    </h3>
                    <div className="card-foot">
                      <Price value={product.price} />
                      <Link to={`/product/${product.id}`} className="link-btn">
                        Open <Icon name="right" size={14} />
                      </Link>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
