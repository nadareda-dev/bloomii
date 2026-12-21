import express from 'express'
import cors from 'cors'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  boxStyles,
  cardCovers,
  composeBoxes,
  giftCategories,
  giftProducts,
  normaliseProduct,
  parseIdQuery,
  shopMeta,
} from '../shared/shop.js'

/*  setup  */
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.join(__dirname, '..')
const UPSTREAM_URL = (process.env.CATALOGUE_API_URL || 'https://dummyjson.com').replace(/\/+$/, '')
const PORT = Number(process.env.PORT || 4000)
const CACHE_TTL = 5 * 60 * 1000

const app = express()
app.use(cors())
app.use(express.json())
app.use('/images', express.static(path.join(projectRoot, 'public', 'images'), { maxAge: '7d' }))

/*  helpers  */
const imageUrl = (req, file) => `${req.protocol}://${req.get('host')}/images/${file}`
const withLocalImage = (req, item) => ({ ...item, image: imageUrl(req, item.image) })

const cache = new Map()

async function cached(key, loader, ttl = CACHE_TTL) {
  const hit = cache.get(key)
  if (hit && hit.expires > Date.now()) return hit.value
  const value = await loader()
  cache.set(key, { value, expires: Date.now() + ttl })
  return value
}

async function fetchUpstream(pathname) {
  const response = await fetch(`${UPSTREAM_URL}${pathname}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(9000),
  })
  if (!response.ok) throw new Error(`upstream answered ${response.status} for ${pathname}`)
  return response.json()
}

/* The whole catalogue, normalised, cut down to the gift categories, cached. */
function allProducts() {
  return cached('products:all', async () => {
    const data = await fetchUpstream('/products?limit=0')
    return giftProducts((data.products || []).map(normaliseProduct))
  })
}

/* One product from the shop's own catalogue, or null when it is not sold here. */
async function productById(id) {
  const products = await allProducts()
  return products.find((product) => Number(product.id) === id) || null
}

/* price-asc, price-desc, rating or name. Unknown values keep the API order. */
function sortProducts(items, sort) {
  const list = [...items]
  if (sort === 'price-asc') return list.sort((a, b) => a.price - b.price)
  if (sort === 'price-desc') return list.sort((a, b) => b.price - a.price)
  if (sort === 'rating') return list.sort((a, b) => (b.rating || 0) - (a.rating || 0))
  if (sort === 'name') return list.sort((a, b) => a.name.localeCompare(b.name))
  return list
}

/* Text search over the shop's catalogue: name first, then brand, category, description. */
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

/*  health  */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', upstream: UPSTREAM_URL, uptime: Math.round(process.uptime()) })
})

/*  products  */
app.get('/api/products', async (req, res, next) => {
  try {
    const query = String(req.query.q || '').trim()
    const category = String(req.query.category || '').trim()
    const sort = String(req.query.sort || '').trim()
    const limitParam = req.query.limit
    const limit = limitParam === undefined ? 24 : Math.min(Math.max(Number(limitParam) || 0, 0), 100)
    const skip = Math.max(Number(req.query.skip) || 0, 0)

    const products = await allProducts()
    const page = (list) => (limit ? list.slice(skip, skip + limit) : list.slice(skip))

    /* search */
    if (query) {
      const id = parseIdQuery(query)
      if (id !== null) {
        const product = products.find((entry) => Number(entry.id) === id) || null
        return res.json({ count: product ? 1 : 0, query, items: product ? [product] : [] })
      }

      const matches = sortProducts(searchProducts(products, query), sort)
      return res.json({ count: matches.length, query, items: page(matches) })
    }

    /* browse */
    const inCategory = category
      ? products.filter((product) => product.categorySlug === category)
      : products
    const items = sortProducts(inCategory, sort)

    res.json({ count: items.length, category, sort, items: page(items) })
  } catch (error) {
    next(error)
  }
})

app.get('/api/products/:id', async (req, res, next) => {
  try {
    const id = parseIdQuery(req.params.id)
    if (id === null) {
      return res.status(404).json({
        error: { code: 'product_not_found', message: `"${req.params.id}" is not a product ID.` },
      })
    }
    const product = await productById(id)
    if (!product) {
      return res.status(404).json({
        error: {
          code: 'product_not_found',
          message: `No product with the ID ${req.params.id} in the Bloomii catalogue.`,
        },
      })
    }
    res.json(product)
  } catch (error) {
    next(error)
  }
})

/*  categories  */
app.get('/api/categories', async (req, res, next) => {
  try {
    const products = await allProducts()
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
    res.json({ total: products.length, count: items.length, items })
  } catch (error) {
    next(error)
  }
})

/*  ready boxes  */
app.get('/api/boxes', async (req, res, next) => {
  try {
    const boxes = composeBoxes(await allProducts())
    res.json({ count: boxes.length, items: boxes })
  } catch (error) {
    next(error)
  }
})

app.get('/api/boxes/:id', async (req, res, next) => {
  try {
    const boxes = composeBoxes(await allProducts())
    const box = boxes.find((b) => b.id === String(req.params.id).toLowerCase())
    if (!box) {
      return res.status(404).json({
        error: { code: 'box_not_found', message: `No ready box matches "${req.params.id}".` },
      })
    }
    res.json(box)
  } catch (error) {
    next(error)
  }
})

/*  wraps and covers  */
app.get('/api/box-styles', (req, res) => {
  res.json({ count: boxStyles.length, items: boxStyles.map((style) => withLocalImage(req, style)) })
})

app.get('/api/card-covers', (req, res) => {
  res.json({ count: cardCovers.length, items: cardCovers.map((cover) => withLocalImage(req, cover)) })
})

/*  meta  */
app.get('/api/meta', (req, res) => {
  res.json(shopMeta)
})

/*  unknown API route  */
app.use('/api', (req, res) => {
  res.status(404).json({
    error: { code: 'route_not_found', message: `Unknown API route: ${req.method} ${req.originalUrl}` },
  })
})

/*  the built website  */
const distDir = path.join(projectRoot, 'dist')
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  app.get('*', (req, res) => res.sendFile(path.join(distDir, 'index.html')))
}

/*  error handler  */
app.use((error, req, res, next) => {
  console.error('[bloomii] api error:', error.message)
  if (res.headersSent) return next(error)
  res.status(502).json({
    error: {
      code: 'upstream_unavailable',
      message: 'The product catalogue is not answering right now. Try again in a moment.',
    },
  })
})

/*  start  */
app.listen(PORT, () => {
  console.log(`[bloomii] API on http://localhost:${PORT} (catalogue: ${UPSTREAM_URL})`)
  if (fs.existsSync(distDir)) console.log('[bloomii] serving the built site from dist/')
})
