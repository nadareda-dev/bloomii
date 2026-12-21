import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api'
import { useApi } from '../hooks/useApi'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { Icon } from '../components/Icon.jsx'
import { ProductCard } from '../components/cards.jsx'
import {
  Button,
  CardSkeletonGrid,
  EmptyState,
  ErrorState,
  PageHeader,
  Skeleton,
} from '../components/ui.jsx'

const PAGE_SIZE = 24

const SORTS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'rating', label: 'Top rated' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
]

export default function Catalogue() {
  useDocumentTitle('Catalogue')
  const { itemCount } = useStore()

  {/*  url state  */}
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const category = params.get('category') || ''
  const sort = params.get('sort') || 'recommended'

  const [searchInput, setSearchInput] = useState(query)
  const [limit, setLimit] = useState(PAGE_SIZE)

  useEffect(() => setSearchInput(query), [query])
  useEffect(() => setLimit(PAGE_SIZE), [query, category, sort])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  {/*  data  */}
  const categories = useApi((options) => api.categories.list(options), [])
  const products = useApi(
    (options) =>
      api.products.list(
        { q: query, category, sort: sort === 'recommended' ? '' : sort, limit },
        options
      ),
    [query, category, sort, limit]
  )

  const total = products.data?.count ?? 0
  const items = products.data?.items ?? []
  const canLoadMore = items.length < total
  const hasFilters = Boolean(query || category || sort !== 'recommended')

  const clearFilters = () => setParams(new URLSearchParams(), { replace: true })

  const submitSearch = (event) => {
    event.preventDefault()
    updateParam('q', searchInput.trim())
  }

  return (
    <div className="page container page-pad">
      <PageHeader
        eyebrow="Catalogue"
        title="Pick something they'll love."
        sub={
          "Browse the collection, or search for something specific."
        }
      />

      {/*  TOOLBAR  */}
      <div className="toolbar">
        <form className="search search-inline" onSubmit={submitSearch} role="search">
          <Icon name="search" size={17} />
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by ID (BLM-001) or name"
            aria-label="Search products by ID or name"
          />
          <button type="submit" className="search-submit">
            Search
          </button>
        </form>

        <label className="select">
          <span className="visually-hidden">Sort products</span>
          <select value={sort} onChange={(event) => updateParam('sort', event.target.value)}>
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/*  CATEGORIES  */}
      <div className="filters">
        <button
          type="button"
          className={`filter${!category ? ' is-active' : ''}`}
          onClick={() => updateParam('category', '')}
        >
          All
        </button>
        {categories.loading &&
          Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="skeleton-chip" />
          ))}
        {categories.data?.items.map((entry) => (
          <button
            key={entry.slug}
            type="button"
            className={`filter${category === entry.slug ? ' is-active' : ''}`}
            onClick={() => updateParam('category', category === entry.slug ? '' : entry.slug)}
          >
            {entry.name}
            <span className="filter-count">{entry.count}</span>
          </button>
        ))}
      </div>

      {/*  RESULTS  */}
      <div className="results-bar">
        <p className="results-count">
          {products.error ? (
            'Catalogue unavailable'
          ) : products.loading && !products.data ? (
            'Loading products…'
          ) : (
            <>
              <strong>{total}</strong> {total === 1 ? 'product' : 'products'}
              {query ? ` for “${query}”` : ''}
              {category
                ? ` in ${categories.data?.items.find((entry) => entry.slug === category)?.name || category}`
                : ''}
            </>
          )}
        </p>
        {hasFilters && (
          <button type="button" className="link-btn" onClick={clearFilters}>
            Clear filters
          </button>
        )}
      </div>

      {products.loading && !products.data && <CardSkeletonGrid count={8} />}

      {products.error && <ErrorState error={products.error} onRetry={products.retry} />}

      {products.data && items.length === 0 && (
        <EmptyState
          icon="search"
          title="Nothing matched that"
          text={
            query
              ? `No product matches “${query}”. Try a category filter, or search by name.`
              : 'No products in this category right now.'
          }
          action="Clear filters"
          onAction={clearFilters}
        />
      )}

      {items.length > 0 && (
        <>
          <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3 stagger">
            {items.map((product) => (
              <div className="col" key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>

          <div className="load-more">
            {canLoadMore ? (
              <Button
                variant="ghost"
                onClick={() => setLimit((value) => value + PAGE_SIZE)}
                disabled={products.loading}
              >
                {products.loading ? 'Loading…' : `Show ${Math.min(PAGE_SIZE, total - items.length)} more`}
              </Button>
            ) : (
              <p className="muted small">That is all {total} products.</p>
            )}
          </div>
        </>
      )}
    </div>
  )
}
