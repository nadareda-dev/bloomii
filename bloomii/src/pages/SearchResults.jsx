import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { Icon } from '../components/Icon.jsx'
import { ProductCard } from '../components/cards.jsx'
import { parseIdQuery } from '../../shared/shop.js'
import {
  ButtonLink,
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
  PageHeader,
  Price,
  Rating,
  SafeImage,
} from '../components/ui.jsx'

const EXAMPLES = ['BLM-001', 'BLM-002', 'BLM-193']

export default function SearchResults() {
  const [params] = useSearchParams()
  const query = (params.get('q') || '').trim()
  useDocumentTitle(query ? `Search: ${query}` : 'Search')

  const { data, loading, error, retry } = useApi(
    (options) => api.products.list({ q: query, limit: 24 }, options),
    [query]
  )

  const items = data?.items ?? []
  const isSingle = items.length === 1

  if (isSingle && parseIdQuery(query) !== null) {
    return <Navigate to={`/product/${items[0].id}`} replace />
  }

  return (
    <div className="page container page-pad">
      <PageHeader
        eyebrow="Search"
        title={query ? `Results for “${query}”` : 'Search the catalogue'}
        sub={
          query
            ? data
              ? `${data.count} ${data.count === 1 ? 'product matches' : 'products match'} your search.`
              : 'Searching the catalogue…'
            : 'Type a product ID like BLM-001, or a name.'
        }
        actions={
          <ButtonLink to="/products" variant="ghost">
            Browse everything <Icon name="right" size={15} />
          </ButtonLink>
        }
      />

      {!query && (
        <EmptyState
          icon="search"
          title="What are you looking for?"
          text="Use the search bar at the top, or try one of these product IDs."
        >
          <div className="example-ids">
            {EXAMPLES.map((example) => (
              <Link key={example} to={`/search?q=${example}`} className="filter">
                {example}
              </Link>
            ))}
          </div>
        </EmptyState>
      )}

      {query && loading && <CardSkeletonGrid count={4} />}
      {query && error && <ErrorState error={error} onRetry={retry} />}

      {query && data && items.length === 0 && (
        <EmptyState
          icon="search"
          title={`No product matches “${query}”`}
          text="Check the ID printed on the product card, or search by name instead."
        >
          <div className="example-ids">
            {EXAMPLES.map((example) => (
              <Link key={example} to={`/search?q=${example}`} className="filter">
                {example}
              </Link>
            ))}
          </div>
        </EmptyState>
      )}

      {query && isSingle && (
        <article className="search-hit">
          <SafeImage src={items[0].image} alt={items[0].name} eager />
          <div className="search-hit-copy">
            <p className="eyebrow">{items[0].code}</p>
            <h2>{items[0].name}</h2>
            <p className="muted">
              {items[0].category}
              {items[0].brand ? ` · ${items[0].brand}` : ''}
            </p>
            <div className="search-hit-meta">
              <Price value={items[0].price} />
              {items[0].rating ? <Rating value={items[0].rating} /> : null}
            </div>
            <ButtonLink to={`/product/${items[0].id}`}>
              Open the product <Icon name="right" size={15} />
            </ButtonLink>
          </div>
        </article>
      )}

      {query && items.length > 1 && (
        <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3 stagger">
          {items.map((product) => (
            <div className="col" key={product.id}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
