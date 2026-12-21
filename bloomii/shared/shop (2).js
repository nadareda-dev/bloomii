/*  delivery and boxes  */
export const shopMeta = {
  currency: 'USD',
  locale: 'en-US',
  deliveryFee: 5,
  freeDeliveryOver: 50,
  maxItemsPerBox: 20,
  deliveryWindow: 'Delivery in 2 to 4 days',
  paymentMethods: ['cash', 'card'],
}

/*  gift categories  */
export const giftCategories = [
  { slug: 'beauty', name: 'Beauty', blurb: 'Mascara, lipstick and the small things that get used daily.' },
  { slug: 'skin-care', name: 'Skin Care', blurb: 'Creams and washes for a slow Sunday.' },
  { slug: 'fragrances', name: 'Fragrances', blurb: 'Scents from houses they already know.' },
  { slug: 'womens-jewellery', name: 'Jewellery', blurb: 'Earrings and small pieces that finish an outfit.' },
  { slug: 'womens-bags', name: 'Bags', blurb: 'Handbags and totes, leather and faux.' },
  { slug: 'sunglasses', name: 'Sunglasses', blurb: 'Shades for the walk home.' },
  { slug: 'womens-watches', name: 'Women’s Watches', blurb: 'Watches that read as an occasion.' },
  { slug: 'mens-watches', name: 'Men’s Watches', blurb: 'Leather straps and steel cases.' },
  { slug: 'tops', name: 'Tops & Frocks', blurb: 'Easy pieces for warm days.' },
  { slug: 'womens-dresses', name: 'Dresses', blurb: 'Dresses for a dinner or a party.' },
  { slug: 'womens-shoes', name: 'Women’s Shoes', blurb: 'Heels, slippers and everyday pairs.' },
  { slug: 'mens-shirts', name: 'Men’s Shirts', blurb: 'Checked, plain and short sleeve.' },
  { slug: 'home-decoration', name: 'Home Decoration', blurb: 'Lamps, frames and things for a shelf.' },
  {
    slug: 'mens-shoes',
    name: 'Men’s Shoes',
    blurb: 'Trainers and sneakers in the colourways people actually wear.',
  },
  {
    slug: 'sports-accessories',
    name: 'Sports & Games',
    blurb: 'Balls, rackets and bats: the gear people give, not the kit they buy.',
  },
  { slug: 'mobile-accessories', name: 'Mobile & Audio', blurb: 'Chargers, cases and headphones.' },
]

export const giftCategorySlugs = giftCategories.map((entry) => entry.slug)

export const giftProductIds = new Set([
  137, // American Football
  138, // Baseball Ball
  140, // Basketball
  142, // Cricket Ball
  143, // Cricket Bat
  146, // Feather Shuttlecock
  147, // Football
  148, // Golf Ball
  150, // Metal Baseball Bat
  151, // Tennis Ball
  152, // Tennis Racket
  153, // Volleyball
])

export function isGiftCategory(slug) {
  return giftCategorySlugs.includes(slug)
}

export function isGiftProduct(product) {
  if (!isGiftCategory(product.categorySlug)) return false
  if (product.categorySlug === 'sports-accessories') return giftProductIds.has(Number(product.id))
  return true
}

export function categoryName(slug) {
  const match = giftCategories.find((entry) => entry.slug === slug)
  return match ? match.name : titleCase(slug)
}

/*  wraps  */
export const boxStyles = [
  { id: 'moss', name: 'Deep Moss with twine', price: 5, image: 'style-moss.jpg' },
  { id: 'cream-caramel', name: 'Cream with caramel ribbon', price: 6, image: 'style-cream.jpg' },
  { id: 'blush-petals', name: 'Blush with petals', price: 4, image: 'style-blush.jpg' },
  { id: 'ivory-olive', name: 'Ivory with olive branch', price: 3, image: 'style-ivory.jpg' },
  { id: 'kraft-berries', name: 'Kraft with red berries', price: 3, image: 'style-kraft.jpg' },
  { id: 'white-ribbon', name: 'White with red ribbon', price: 3, image: 'style-white.jpg' },
]

/*  card covers  */
export const cardCovers = [
  { id: 'birthday', name: 'Birthday', image: 'card-birthday.jpg' },
  { id: 'thanks', name: 'Thank You', image: 'card-thanks.jpg' },
  { id: 'love', name: 'Love', image: 'card-love.jpg' },
  { id: 'simple', name: 'Simple', image: 'card-simple.jpg' },
  { id: 'congrats', name: 'Congratulations', image: 'card-congrats.jpg' },
  { id: 'graduation', name: 'Graduation', image: 'card-graduation.jpg' },
  { id: 'mothers', name: 'Mother’s Day', image: 'card-mothers.jpg' },
  { id: 'eid', name: 'Eid', image: 'card-eid.jpg' },
  { id: 'ramadan', name: 'Ramadan', image: 'card-ramadan.jpg' },
]

/*  ready boxes  */
export const boxThemes = [
  {
    id: 'beauty-ritual',
    name: 'Beauty Ritual',
    categories: ['beauty', 'skin-care'],
    count: 4,
    desc: 'Makeup and skin care together, for the person whose routine is the good part of the day.',
  },
  {
    id: 'fragrance-edit',
    name: 'The Fragrance Edit',
    categories: ['fragrances'],
    count: 3,
    desc: 'Three scents, for someone who already has a favourite and likes a second opinion.',
  },
  {
    id: 'little-luxuries',
    name: 'Little Luxuries',
    categories: ['womens-jewellery', 'sunglasses'],
    count: 4,
    desc: 'Small pieces that feel like a treat without needing an occasion.',
  },
  {
    id: 'home-corner',
    name: 'Home Corner',
    categories: ['home-decoration'],
    count: 4,
    desc: 'A few things for a room they are slowly making their own.',
  },
  {
    id: 'date-night',
    name: 'Date Night',
    categories: ['womens-dresses', 'womens-bags', 'womens-shoes'],
    count: 3,
    desc: 'A dress, the shoes and the bag to go with it, chosen together.',
  },
  {
    id: 'sporty-one',
    name: 'For the Sporty One',
    categories: ['sports-accessories', 'mens-shoes'],
    count: 3,
    desc: 'A ball, a racket or a pair of trainers, for the person who is always outside.',
  },
  {
    id: 'pocket-tech',
    name: 'Pocket Tech',
    categories: ['mobile-accessories'],
    count: 3,
    desc: 'Chargers, audio and the accessories that disappear first.',
  },
]

/*  helpers  */

export function productCode(id) {
  return `BLM-${String(id).padStart(3, '0')}`
}

/** "home-decoration" -> "Home Decoration" */
export function titleCase(value) {
  return String(value || '')
    .split(/[-\s]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export function parseIdQuery(value) {
  const match = String(value || '')
    .trim()
    .match(/^(?:blm[-\s]?)?0*(\d{1,6})$/i)
  return match ? Number(match[1]) : null
}

export function normaliseProduct(raw) {
  return {
    id: String(raw.id),
    code: productCode(raw.id),
    name: raw.title,
    price: raw.price,
    category: categoryName(raw.category),
    categorySlug: raw.category,
    image: raw.thumbnail || raw.images?.[0] || '',
    images: raw.images || [],
    desc: raw.description || '',
    brand: raw.brand || '',
    rating: typeof raw.rating === 'number' ? raw.rating : null,
    stock: typeof raw.stock === 'number' ? raw.stock : null,
    discount: raw.discountPercentage || 0,
  }
}

export function giftProducts(products) {
  return products.filter(isGiftProduct)
}

function money(value) {
  return Math.round(value * 100) / 100
}

function pickSpread(list, count) {
  const buckets = new Map()
  for (const product of list) {
    if (!buckets.has(product.categorySlug)) buckets.set(product.categorySlug, [])
    buckets.get(product.categorySlug).push(product)
  }

  const groups = [...buckets.values()]
  const picked = []
  let round = 0
  while (picked.length < count && groups.some((group) => group.length > round)) {
    for (const group of groups) {
      if (picked.length >= count) break
      if (group[round]) picked.push(group[round])
    }
    round += 1
  }
  return picked
}

export function composeBoxes(products) {
  const pool = giftProducts(products)

  return boxThemes.map((theme) => {
    const candidates = theme.categories
      .flatMap((slug) => pool.filter((product) => product.categorySlug === slug))
      .sort((a, b) => (b.rating || 0) - (a.rating || 0) || a.price - b.price)

    let contents = pickSpread(candidates, theme.count)

    if (contents.length < theme.count) {
      const chosen = new Set(contents.map((product) => product.id))
      const rest = pool
        .filter((product) => !chosen.has(product.id))
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      contents = [...contents, ...rest.slice(0, theme.count - contents.length)]
    }

    return {
      id: theme.id,
      name: theme.name,
      desc: theme.desc,
      categories: theme.categories.map(categoryName),
      price: money(contents.reduce((sum, product) => sum + product.price, 0)),
      image: contents[0]?.image || '',
      contents,
    }
  })
}
