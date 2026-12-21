import { Link } from 'react-router-dom'
import { api } from '../api'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { Icon } from '../components/Icon.jsx'
import { asset } from '../utils/assets.js'
import { BoxCard, ProductCard } from '../components/cards.jsx'
import {
  ButtonLink,
  CardSkeletonGrid,
  ErrorState,
  SectionHead,
} from '../components/ui.jsx'

export default function Home() {
  const { user, meta } = useStore()
  useDocumentTitle()

  const boxes = useApi((options) => api.boxes.list(options), [])
  const featured = useApi((options) => api.products.list({ sort: 'rating', limit: 4 }, options), [])


  return (
    <div className="page page-home">

      {/*  HERO */}
      <section className="hero container">
        <div className="hero-copy">
          <p className="eyebrow">Hello {user ? user.name.split(' ')[0] : 'there'}</p>
          <h1>Wrap up something they will actually keep.</h1>
          <p className="hero-sub">
            Pick a ready box filled from the catalogue, or build your own one item at a time. Add a message,
            choose the wrap, and we take it from there.
          </p>
          <div className="hero-actions">
            <ButtonLink to="/ready">Start with a ready box</ButtonLink>
            <ButtonLink to="/products" variant="ghost">
              Browse the catalogue <Icon name="right" size={16} />
            </ButtonLink>
          </div>
          <ul className="hero-points">
            <li>
              <Icon name="truck" size={16} /> {meta.deliveryWindow}
            </li>
            <li>
              <Icon name="cash" size={16} /> Pay cash on delivery
            </li>
            <li>
              <Icon name="box" size={16} /> Up to {meta.maxItemsPerBox} items in one box
            </li>
          </ul>
        </div>

        <div className="hero-art">
          <img src={asset('hero.jpg')} alt="Hands holding a wrapped gift box" />
        </div>
      </section>

      {/*  TWO WAYS IN  */}
      <section className="container section">
        <SectionHead eyebrow="Two ways in" title="How do you want to start?" />
        <div className="choice-grid">
          <Link to="/ready" className="choice-card">
            <div className="choice-copy">
              <h3>Ready boxes</h3>
              <p>Boxes filled with products from the catalogue. Open one, see exactly what is inside.</p>
              <span className="choice-cta">
                See the boxes <Icon name="right" size={15} />
              </span>
            </div>
            <img src={asset('box-birthday.jpg')} alt="" />
          </Link>

          <Link to="/products" className="choice-card choice-card-dark">
            <div className="choice-copy">
              <h3>Build your own box</h3>
              <p>Search the catalogue by product ID or browse by category, then choose the box and the wrap.</p>
              <span className="choice-cta">
                Open the catalogue <Icon name="right" size={15} />
              </span>
            </div>
            <img src={asset('box-selfcare.jpg')} alt="" />
          </Link>
        </div>
      </section>

      {/*  READY BOXES  */}
      <section className="container section">
        <SectionHead
          eyebrow="Ready boxes"
          title="Put together already"
          sub="Each box lists every item inside, pulled live from the catalogue."
          actions={
            <Link to="/ready" className="link-btn">
              See all <Icon name="right" size={15} />
            </Link>
          }
        />

        {boxes.loading && <CardSkeletonGrid count={4} kind="boxes" />}
        {boxes.error && <ErrorState error={boxes.error} onRetry={boxes.retry} />}
        {boxes.data && (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3 stagger">
            {boxes.data.items.map((box) => (
              <div className="col" key={box.id}>
                <BoxCard box={box} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/*  POPULAR PRODUCTS  */}
      <section className="container section">
        <SectionHead
          eyebrow="From the catalogue"
          title="Popular right now"
          sub="Highest rated products across the catalogue."
          actions={
            <Link to="/products" className="link-btn">
              Browse all <Icon name="right" size={15} />
            </Link>
          }
        />

        {featured.loading && <CardSkeletonGrid count={4} />}
        {featured.error && <ErrorState error={featured.error} onRetry={featured.retry} />}
        {featured.data && (
          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3 stagger">
            {featured.data.items.map((product) => (
              <div className="col" key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/*  HOW IT WORKS  */}
      <section className="container section">
        <div className="how">
          <div className="how-step">
            <span className="how-num">1</span>
            <h4>Pick the items</h4>
            <p>Search by product ID or browse the catalogue by category.</p>
          </div>
          <div className="how-step">
            <span className="how-num">2</span>
            <h4>Choose the box</h4>
            <p>Six wraps, from kraft with a red ribbon to deep moss green with twine.</p>
          </div>
          <div className="how-step">
            <span className="how-num">3</span>
            <h4>Add the message</h4>
            <p>Write a note and pick a card cover. It goes in the box with the gift.</p>
          </div>
          <div className="how-step">
            <span className="how-num">4</span>
            <h4>Send it</h4>
            <p>Check out, then follow the order from your account.</p>
          </div>
        </div>
      </section>

      {/*  SEARCH BAND  */}
      <section className="container section">
        <div className="search-band">
          <div>
            <p className="eyebrow">Know what you want?</p>
            <h3>Every product has an ID. Type it in the search bar.</h3>
            <p className="page-sub">
              The ID is printed on every product card. Type it with or without the BLM- prefix, or search
              by name.
            </p>
          </div>
          <ButtonLink to="/products" variant="light">
            <Icon name="search" size={16} /> Search the catalogue
          </ButtonLink>
        </div>
      </section>
    </div>
  )
}
