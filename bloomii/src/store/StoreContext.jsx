import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../api'

{/*  constants  */}
const STORAGE_KEY = 'bloomii.v3'

const DEFAULT_META = {
  currency: 'USD',
  locale: 'en-US',
  deliveryFee: 5,
  freeDeliveryOver: 50,
  maxItemsPerBox: 20,
  deliveryWindow: 'Delivery in 2 to 4 days',
  paymentMethods: ['cash', 'card'],
}

const EMPTY_CART = {
  mode: 'build',
  lines: [],
  boxStyle: null,
  cardCover: null,
  message: '',
  readyBox: null,
}

const ORDER_STEPS = ['Placed', 'Preparing', 'On the way', 'Delivered']

{/*  helpers  */}
const readStorage = () => {
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY)) || {}
  } catch (error) {
    return {}
  }
}

const accountKey = (user) => (user && user.email ? user.email.trim().toLowerCase() : 'guest')

const seedByAccount = (map, legacy, account) => {
  if (map && typeof map === 'object') return map
  //  older builds kept one cart, one saved list and one order list for the whole device  
  return legacy === undefined || legacy === null ? {} : { [account]: legacy }
}

const fullBoxMessage = (limit) =>
  `Your box is full at ${limit} items. Take one out to make room, or start another box.`

const snapshot = (product) => ({
  id: product.id,
  code: product.code,
  name: product.name,
  price: product.price,
  image: product.image,
})

const StoreContext = createContext(null)

{/*  provider  */}
export function StoreProvider({ children }) {
  const saved = readStorage()
  const savedAccount = accountKey(saved.user)

  const [user, setUser] = useState(saved.user || null)
  const [carts, setCarts] = useState(() => seedByAccount(saved.carts, saved.cart, savedAccount))
  const [favouritesByUser, setFavouritesByUser] = useState(() =>
    seedByAccount(saved.favouritesByUser, saved.favourites, savedAccount)
  )
  const [ordersByUser, setOrdersByUser] = useState(() =>
    seedByAccount(saved.ordersByUser, saved.orders, savedAccount)
  )
  const [meta, setMeta] = useState(saved.meta || DEFAULT_META)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  const account = accountKey(user)
  const accountRef = useRef(account)
  const cart = carts[account] || EMPTY_CART
  const favourites = favouritesByUser[account] || []
  const orders = ordersByUser[account] || []

  //  writes follow whoever is signed in right now, even mid-session  
  useEffect(() => {
    accountRef.current = account
  }, [account])

  const setCart = useCallback(
    (updater) =>
      setCarts((current) => {
        const key = accountRef.current
        const mine = current[key] || EMPTY_CART
        return { ...current, [key]: typeof updater === 'function' ? updater(mine) : updater }
      }),
    []
  )

  const setFavourites = useCallback(
    (updater) =>
      setFavouritesByUser((current) => {
        const key = accountRef.current
        const mine = current[key] || []
        return { ...current, [key]: typeof updater === 'function' ? updater(mine) : updater }
      }),
    []
  )

  {/*  persistence  */}
  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ user, carts, favouritesByUser, ordersByUser, meta })
      )
    } catch (error) {}
  }, [user, carts, favouritesByUser, ordersByUser, meta])

  {/*  meta  */}
  useEffect(() => {
    let active = true
    api
      .meta()
      .then((data) => {
        if (active && data) setMeta({ ...DEFAULT_META, ...data })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  {/*  toast  */}
  const showToast = useCallback((text, tone = 'success') => {
    setToast({ text, tone, id: Date.now() })
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  {/*  money  */}
  const money = useCallback(
    (value) =>
      new Intl.NumberFormat(meta.locale || 'en-US', {
        style: 'currency',
        currency: meta.currency || 'USD',
        maximumFractionDigits: 2,
      }).format(Number(value) || 0),
    [meta.currency, meta.locale]
  )

  {/*  cart  */}
  const itemCount = useMemo(
    () => cart.lines.reduce((total, line) => total + line.qty, 0),
    [cart.lines]
  )

  const maxItems = meta.maxItemsPerBox || DEFAULT_META.maxItemsPerBox
  const canAddMore = cart.mode === 'ready' ? false : itemCount < maxItems

  const addProduct = useCallback(
    (product) => {
      const limit = meta.maxItemsPerBox || DEFAULT_META.maxItemsPerBox
      const existing = cart.lines.find((line) => line.id === product.id)
      const count = cart.lines.reduce((total, line) => total + line.qty, 0)

      if (!existing && count >= limit) {
        return { ok: false, reason: 'limit', message: fullBoxMessage(limit) }
      }

      setCart((current) => {
        const found = current.lines.find((line) => line.id === product.id)
        const now = current.lines.reduce((total, line) => total + line.qty, 0)
        if (!found && now >= limit) return current
        const lines = found
          ? current.lines.map((line) =>
              line.id === product.id ? { ...line, qty: line.qty + 1 } : line
            )
          : [...current.lines, { ...snapshot(product), qty: 1 }]
        return { ...current, mode: 'build', readyBox: null, lines }
      })

      return { ok: true }
    },
    [cart.lines, meta.maxItemsPerBox]
  )

  const setQty = useCallback(
    (id, qty) => {
      const limit = meta.maxItemsPerBox || DEFAULT_META.maxItemsPerBox
      const otherItems = cart.lines
        .filter((line) => line.id !== id)
        .reduce((total, line) => total + line.qty, 0)
      const room = Math.max(0, limit - otherItems)
      const over = qty > room

      setCart((current) => {
        const others = current.lines
          .filter((line) => line.id !== id)
          .reduce((total, line) => total + line.qty, 0)
        const space = Math.max(0, limit - others)
        const safeQty = Math.max(0, Math.min(qty, space))
        const lines =
          safeQty === 0
            ? current.lines.filter((line) => line.id !== id)
            : current.lines.map((line) => (line.id === id ? { ...line, qty: safeQty } : line))
        return { ...current, lines }
      })

      return over
        ? { ok: false, reason: 'limit', message: fullBoxMessage(limit) }
        : { ok: true }
    },
    [cart.lines, meta.maxItemsPerBox]
  )

  const removeLine = useCallback((id) => {
    setCart((current) => ({ ...current, lines: current.lines.filter((line) => line.id !== id) }))
  }, [])

  const startReadyBox = useCallback((box, style = null) => {
    setCart({
      mode: 'ready',
      lines: box.contents.map((product) => ({ ...snapshot(product), qty: 1 })),
      boxStyle: style,
      cardCover: null,
      message: '',
      readyBox: { id: box.id, name: box.name, price: box.price, image: box.image },
    })
  }, [])

  const setBoxStyle = useCallback((style) => setCart((current) => ({ ...current, boxStyle: style })), [])
  const setCardCover = useCallback((cover) => setCart((current) => ({ ...current, cardCover: cover })), [])
  const setMessage = useCallback((message) => setCart((current) => ({ ...current, message })), [])
  const resetCart = useCallback(() => setCart(EMPTY_CART), [])

  {/*  pricing  */}
  const pricing = useMemo(() => {
    const itemsTotal =
      cart.mode === 'ready' && cart.readyBox
        ? cart.readyBox.price
        : cart.lines.reduce((total, line) => total + line.price * line.qty, 0)
    const boxPrice = cart.boxStyle ? cart.boxStyle.price : 0
    const subtotal = Math.round((itemsTotal + boxPrice) * 100) / 100
    const delivery = subtotal === 0 || subtotal >= meta.freeDeliveryOver ? 0 : meta.deliveryFee
    return {
      itemsTotal,
      boxPrice,
      subtotal,
      delivery,
      total: Math.round((subtotal + delivery) * 100) / 100,
    }
  }, [cart, meta])

  {/*  favourites  */}
  const isFavourite = useCallback(
    (kind, id) => favourites.some((item) => item.kind === kind && item.id === id),
    [favourites]
  )

  const toggleFavourite = useCallback((kind, item) => {
    setFavourites((current) => {
      const exists = current.some((entry) => entry.kind === kind && entry.id === item.id)
      if (exists) return current.filter((entry) => !(entry.kind === kind && entry.id === item.id))
      const images = item.contents ? item.contents.slice(0, 4).map((entry) => entry.image) : []
      return [{ kind, id: item.id, name: item.name, price: item.price, image: item.image, images }, ...current]
    })
  }, [])

  {/*  orders  */}
  const placeOrder = useCallback(
    ({ address, payment }) => {
      const order = {
        id: `BLM-${Math.floor(100000 + Math.random() * 900000)}`,
        date: new Date().toISOString(),
        mode: cart.mode,
        lines: cart.lines.map((line) => ({ ...line })),
        readyBox: cart.readyBox,
        boxStyle: cart.boxStyle,
        cardCover: cart.cardCover,
        message: cart.message,
        subtotal: pricing.subtotal,
        delivery: pricing.delivery,
        total: pricing.total,
        address,
        payment,
        status: 0,
      }
      setOrdersByUser((current) => ({
        ...current,
        [accountRef.current]: [order, ...(current[accountRef.current] || [])],
      }))
      resetCart()
      return order
    },
    [cart, pricing, resetCart]
  )

  {/*  user  */}
  const signIn = useCallback((name, email) => {
    const next = { name: name || 'Nada', email: email || '' }
    const key = accountKey(next)
    setUser(next)
    //  a box built before signing in belongs to whoever signs in next  
    setCarts((current) => {
      const guest = current.guest
      const carried = guest && (guest.lines.length > 0 || guest.readyBox)
      if (!carried || current[key]) return current
      const nextCarts = { ...current, [key]: guest }
      delete nextCarts.guest
      return nextCarts
    })
    setFavouritesByUser((current) => {
      const guest = current.guest
      if (!guest || guest.length === 0 || current[key]) return current
      const nextFavourites = { ...current, [key]: guest }
      delete nextFavourites.guest
      return nextFavourites
    })
  }, [])

  const signOut = useCallback(() => setUser(null), [])

  {/*  value  */}
  const value = {
    user,
    signIn,
    signOut,
    meta,
    money,
    cart,
    itemCount,
    maxItems,
    canAddMore,
    addProduct,
    setQty,
    removeLine,
    startReadyBox,
    setBoxStyle,
    setCardCover,
    setMessage,
    resetCart,
    pricing,
    favourites,
    isFavourite,
    toggleFavourite,
    orders,
    placeOrder,
    orderSteps: ORDER_STEPS,
    toast,
    showToast,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error('useStore must be used inside StoreProvider')
  return context
}
