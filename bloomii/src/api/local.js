import {
  boxStyles,
  cardCovers,
  composeBoxes,
  giftCategories,
  giftProducts,
  normaliseProduct,
  parseIdQuery,
  shopMeta,
} from '../../shared/shop.js'
import { ApiError } from './client.js'
import { asset } from '../utils/assets.js'

/*  config  */
export const CATALOGUE_API_URL = (
  import.meta.env.VITE_CATALOGUE_API_URL || 'https://dummyjson.com'
).replace(/\/+$/, '')

/*  helpers  */
function abortError() {
  return new DOMException('The request was cancelled.', 'AbortError')
}

function withSignal(promise, signal) {
  if (!signal) return promise
  if (signal.aborted) return Promise.reject(abortError())

  return new Promise((resolve, reject) => {
    const onAbort = () => reject(abortError())
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort)
        resolve(value)
      },
      (error) => {
        signal.removeEventListener('abort', onAbort)
        reject(error)
      }
    )
  })
}

/*  the catalogue  */
let cataloguePromise = null

function fetchCatalogue() {
  if (!cataloguePromise) {
    cataloguePromise = fetch(`${CATALOGUE_API_URL}/products?limit=0`, {
      headers: { Accept: 'application/json' },
    })
      .then((response) => {
        if (!response.ok) {
          throw new ApiError(`The catalogue answered with an error (${response.status}).`, response.status)
        }
        return response.json()
      })
      .then((data) => giftProducts((data.products || []).map(normaliseProduct)))
      .catch((error) => {
        cataloguePromise = null
        if (error instanceof ApiError) throw error
        throw new ApiError('We could not reach the Bloomii catalogue. Check your connection and try again.')
      })
  }
  return cataloguePromise
}

function sortProducts(items, sort) {
  const list = [...items]
  if (sort === 'price-asc') return list.sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') return list.sort((a, b) => b.price - a.price)
  if (sort === 'rating') return list.sort((a, b) => (b.rating || 0) - (a.rating || 0))
  if (sort === 'name') return list.sort((a, b) => a.name.localeCompare(b.name))
  return list
}

function searchProducts(products, query) {
  const needle = query.toLowerCase()
  const scored = []

  for (const product of products) {
    const name = product.name.toLowerCase()
    let score = 0
    if (name.startsWith(needle)) score = 4
    else if (name.includes(needle)) score = 3
    else if ((product.brand || '').toLowerCase().includes(needle)) score = 2
    else if (product.category.toLowerCase().includes(needle)) score = 1
    else if (product.desc.toLowerCase().includes(needle)) score = 0.5
    if (score > 0) scored.push({ product, score })
  }

  return scored
    .sort((a, b) => b.score - a.score || (b.product.rating || 0) - (a.product.rating || 0))
    .map((entry) => entry.product)
}

/*  the adapter  */
export const localApi = {
  mode: 'local',
  baseUrl: CATALOGUE_API_URL,

  products: {
    list: ({ q, category, sort, limit, skip } = {}, options = {}) =>
      withSignal(
        fetchCatalogue().then((products) => {
          const query = String(q || '').trim()
          const size = limit === undefined ? 24 : Math.min(Math.max(Number(limit) || 0, 0), 100)
          const offset = Math.max(Number(skip) || 0, 0)
          const page = (list) => (size ? list.slice(offset, offset + size) : list.slice(offset))

          if (query) {
            const id = parseIdQuery(query)
            if (id !== null) {
              const product = products.find((entry) => Number(entry.id) === id) || null
              return { count: product ? 1 : 0, query, items: product ? [product] : [] }
            }

            const matches = sortProducts(searchProducts(products, query), sort)
            return { count: matches.length, query, items: page(matches) }
          }

          const inCategory = category
            ? products.filter((entry) => entry.categorySlug === category)
            : products
          const items = sortProducts(inCategory, sort)

          return { count: items.length, category: category || '', sort: sort || '', items: page(items) }
        }),
        options.signal
      ),

    get: (id, options = {}) =>
      withSignal(
        fetchCatalogue().then((products) => {
          const parsed = parseIdQuery(id)
          if (parsed === null) {
            throw new ApiError(`"${id}" is not a product ID.`, 404)
          }
          const product = products.find((entry) => Number(entry.id) === parsed)
          if (!product) {
            throw new ApiError(`No product with the ID ${id} in the Bloomii catalogue.`, 404)
          }
          return product
        }),
        options.signal
      ),
  },

  boxes: {
    list: (options = {}) =>
      withSignal(
        fetchCatalogue().then((products) => {
          const items = composeBoxes(products)
          return { count: items.length, items }
        }),
        options.signal
      ),

    get: (id, options = {}) =>
      withSignal(
        fetchCatalogue().then((products) => {
          const box = composeBoxes(products).find((entry) => entry.id === String(id).toLowerCase())
          if (!box) throw new ApiError(`No ready box matches "${id}".`, 404)
          return box
        }),
        options.signal
      ),
  },

  categories: {
    list: (options = {}) =>
      withSignal(
        fetchCatalogue().then((products) => {
          const counts = new Map()
          for (const product of products) {
            counts.set(product.categorySlug, (counts.get(product.categorySlug) || 0) + 1)
          }

          const items = giftCategories
            .map((entry) => ({
              slug: entry.slug,
              name: entry.name,
              blurb: entry.blurb,
              count: counts.get(entry.slug) || 0,
            }))
            .filter((entry) => entry.count > 0)

          return { total: products.length, count: items.length, items }
        }),
        options.signal
      ),
  },

  boxStyles: {
    list: (options = {}) =>
      withSignal(
        Promise.resolve({
          count: boxStyles.length,
          items: boxStyles.map((style) => ({ ...style, image: asset(style.image) })),
        }),
        options.signal
      ),
  },

  cardCovers: {
    list: (options = {}) =>
      withSignal(
        Promise.resolve({
          count: cardCovers.length,
          items: cardCovers.map((cover) => ({ ...cover, image: asset(cover.image) })),
        }),
        options.signal
      ),
  },

  meta: (options = {}) => withSignal(Promise.resolve(shopMeta), options.signal),
}
