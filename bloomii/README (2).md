# Bloomii — gift box shop

A complete React shop front for Bloomii: browse a real product catalogue, search by product ID, build a gift
box, add a message and a card, check out and track the order.

- **Front end:** React 18, Vite, React Router, Bootstrap 5 CSS + Bloomii's own stylesheets
- **Back end:** a small Express API that serves the catalogue and the shop rules
- **Products:** the public [DummyJSON](https://dummyjson.com/products) catalogue, with its own names,
  prices and images. It carries 194 products in 24 categories; Bloomii keeps the 93 that suit a gift-box
  shop, across 16 gift categories, and drops the rest (cars, laptops, phones, groceries, furniture, kitchen
  tools, and the sports gear people buy for themselves rather than give) in one place: `shared/shop.js`

---

## 1. Run it

You need Node.js 18 or newer.

```bash
npm install
npm run dev
```

`npm run dev` starts two things together:

| What | Address |
| --- | --- |
| The site (Vite) | http://localhost:5173 |
| The API (Express) | http://localhost:4000/api |

Vite proxies `/api` and `/images` to the API, so the site works on one address in development.

To run the built site from the API server instead:

```bash
npm run build
npm start          # serves dist/ + /api on http://localhost:4000
```

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | API + Vite together (use this one) |
| `npm run dev:web` | Vite only, if the API is already running |
| `npm run api` | The API only |
| `npm run build` | Production build into `dist/` |
| `npm start` | API + the built site from `dist/` |

---

## 2. Where the products come from

The products are **not** written in the code. They come from the public **DummyJSON** catalogue:

- `https://dummyjson.com/products?limit=0` — the whole catalogue, 194 products in 24 categories
- `https://dummyjson.com/products/{id}` — one product
- `https://dummyjson.com/products/search?q=` — search
- `https://dummyjson.com/products/category/{slug}` — one category

The server pulls the whole catalogue once, keeps only the gift categories listed in `shared/shop.js`
(`giftCategories`), and serves everything from that filtered list: search, filters, sorting, paging, the
ready boxes and single-product lookups. That is why a product outside those categories returns a 404 with
a plain message instead of appearing somewhere on the site.

`server/index.js` fetches that catalogue, normalises it into one shape (id, code, name, price, category,
image, description, brand, rating, stock) and caches it for five minutes. The browser only ever talks to
Bloomii's own API, which means one predictable shape, no CORS surprises and a single place to change the data
source.

### Swapping the catalogue

Two independent switches:

1. **Different upstream catalogue (server side).** Set `CATALOGUE_API_URL` before starting the API, or edit
   `UPSTREAM_URL` in `server/index.js`:

   ```bash
   CATALOGUE_API_URL=https://my-shop.example.com npm run api
   ```

   If the new API has different field names, adjust the four small functions in `server/index.js`:
   `fetchUpstream`, `allProducts`, `productById` and `normaliseProduct` (the last one lives in
   `shared/shop.js`). Everything else keeps working.

2. **A different API server (client side).** The front end reads `VITE_API_BASE_URL`:

   ```bash
   # .env
   VITE_API_BASE_URL=https://api.example.com/api
   ```

   With no value it calls `/api` on the same origin.

### The API routes

| Route | What it returns |
| --- | --- |
| `GET /api/health` | status ping |
| `GET /api/products?q=&category=&sort=&limit=&skip=` | a page of products, optionally searched, filtered and sorted |
| `GET /api/products/:id` | one product — accepts `12`, `BLM-012` or `blm 12` |
| `GET /api/categories` | every category with its product count |
| `GET /api/boxes` | the seven ready boxes, composed from catalogue products |
| `GET /api/boxes/:id` | one ready box with its contents |
| `GET /api/box-styles` | the six wrap options |
| `GET /api/card-covers` | the nine card covers |
| `GET /api/meta` | currency, delivery rules, box limit |

Search is ID first: a query that looks like an ID (`12`, `BLM-012`) is looked up directly, anything else goes
to the catalogue's text search. That is what the search bar in the navbar and on the catalogue page uses.

---

## 3. How the code is organised

```
server/
  index.js              Express API: fetches DummyJSON, normalises it, caches it, serves /api + dist/
shared/
  shop.js               shop rules that are ours: wraps, card covers, delivery, ready box themes,
                        product normalisation, the ID parser
scripts/
  dev.mjs               runs the API and Vite together for `npm run dev`
public/images/          the shop's own images (hero, wraps, card covers)
src/
  main.jsx              entry: Bootstrap, then Bloomii's stylesheets
  App.jsx               routes, auth guard, scroll reset
  api/
    client.js           fetch wrapper + every endpoint, base URL from VITE_API_BASE_URL
    index.js            what pages import
  hooks/
    useApi.js           loading / error / data for one API call, with retry()
    useDocumentTitle.js keeps the browser tab in sync with the page
  store/
    StoreContext.jsx    cart, favourites, orders, user, meta — saved in localStorage
  components/
    Icon.jsx            the icon set (inline SVG)
    ui.jsx              buttons, price, heart, qty, steps, modal, toast, skeletons, empty + error states
    cards.jsx           ProductCard, BoxCard, BoxMosaic
    Header.jsx          navbar: links, search, cart, account, mobile menu
    Footer.jsx          footer
    Layout.jsx          header + page + footer + toast
    AuthShell.jsx       the split screen used by login / sign up / reset
  pages/                one file per page (Home, Catalogue, ProductDetails, SearchResults, ReadyBoxes,
                        BoxDetails, ChooseBox, MessagePage, Review, Checkout, OrderPlaced, Orders,
                        OrderDetails, Favourites, Profile, Login, SignUp, Forgot, NotFound)
  styles/
    base.css            design tokens, reset, typography, utilities
    layout.css          page frame, navbar, mobile menu, footer
    components.css      buttons, cards, forms, panels, feedback states, auth
    pages.css           hero, home sections, detail layout, checkout, 404
    animations.css      keyframes and the reduced-motion switch
```

### Comments that mark the sections

Every file is split into named sections with a banner comment, and the longer ones close the section too:

```js
/* ------------------------------- products ---------------------------------- */
...
/* ------------------------------ categories -------------------------------- */
```

In the CSS files each section starts with a banner such as `/* ---- buttons ---- */`, and the page files use
JSX comments for the blocks inside a page:

```jsx
{/* ============================== TOOLBAR ============================== */}
```

---

## 4. How the shop works

1. **Home** — the two ways in, the seven ready boxes (composed live from the catalogue) and the top rated
   products.
2. **Catalogue** — 93 products across 16 categories, with search (ID or name), category filters with
   counts, sorting and
   "show more". The filters live in the URL, so a filtered view can be refreshed or shared.
3. **Product page** — one page per product (`/#/product/12`): gallery, price, brand, rating, stock,
   description, add to the box, and more from the same category.
4. **Ready boxes** — seven boxes, each filled from two or three gift categories, with a mosaic of what is
   inside and a price that is the sum of its contents.
5. **Build a box** — catalogue → item → cart → "choose the box" (6 wraps) → message + card cover (9 designs) →
   review → checkout.
6. **Checkout** — delivery details, payment method, order summary. Placing the order saves it on the device
   and opens the confirmation page.
7. **Orders** — every order with a status timeline.
8. **Saved** — products and boxes saved with the heart.

The box holds up to **20 items**; delivery is **$5**, free over **$50** (from `GET /api/meta`).

### Routing

The app uses `HashRouter`, so every page has its own address that survives a refresh on any static host:

```
#/                        home
#/products                catalogue        #/products?category=beauty&sort=price-asc
#/product/12              one product      #/search?q=BLM-001
#/ready                   ready boxes      #/ready/beauty-ritual
#/build/box               choose the wrap  #/build/message   #/review
#/checkout                checkout         #/order-placed/BLM-123456   #/order/BLM-123456
#/orders  #/favourites  #/profile  #/login  #/signup  #/forgot
```

Pages that need an account (checkout, orders, profile) send a signed out visitor to `#/login` and bring them
back afterwards.

---

## 5. Design

The palette is in `src/styles/base.css`:

| Token | Colour | Used for |
| --- | --- | --- |
| `--moss` | `#2F4333` | text, icons, primary buttons |
| `--sage` / `--sage-soft` | `#A9BFA4` / `#E3EBDE` | chips, soft fills |
| `--red` | `#B4483F` | eyebrows, links, hearts |
| `--blush` / `--blush-soft` | `#F4C7B5` / `#FBE9E0` | preview card, callouts |
| `--cream` | `#FBF7F0` | page background |

Type is Fraunces for headings and Poppins for everything else. All motion is CSS (keyframes and
transitions) and it all switches off under `prefers-reduced-motion`.

Bootstrap provides the reset, the card grids (`row` / `row-cols-*` / `col` / `g-3`) and a few utilities;
Bloomii's stylesheets load after it and own the look.

---

## 6. Demo limits

- Sign in, payment and delivery are front end only: any email and password log in, nothing is charged, no
  order is sent anywhere. Orders and favourites are saved in `localStorage` under `bloomii.v3`.
- Prices come from DummyJSON in USD, so the catalogue includes things a gift shop would not sell (cars,
  laptops). That is the API's catalogue as it comes; restrict it by adding a category filter in
  `shared/shop.js` or in `GET /api/products` if you want a gift-only shop.
- Product photos are served by DummyJSON's CDN, so the catalogue needs a connection. The shop's own images
  live in `public/images/`.
