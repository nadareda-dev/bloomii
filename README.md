# Bloomii — Gift Box App

Bloomii is a gift-box web app that turns buying a gift online from a long product list into building an actual box. You either pick a curated Ready Box and see exactly what is inside it, or build your own: choose products one by one, pick the box style and ribbon, write a card message, review the box and check out.

The design comes from my UI/UX case study (Figma); this repository is the React build of that design as a responsive website.

## What the app covers

- Sign up and login (demo)
- Home with the two paths: Ready Box and Build Your Own
- Ready Boxes: a curated box and the products inside it
- Product catalogue fetched from an API, with a search bar that finds a product by its ID (for example `BLM-012`)
- Product details page for every product
- Favourites, cart, checkout (demo payment), order tracking and the account page

Orders and favourites are stored in the browser, so the site works without a backend.

## Palette

| Token | Hex |
| --- | --- |
| Sage | `#9CAF88` |
| Light Sage | `#E3EAD9` |
| Off-white | `#F7F5EF` |
| White | `#FFFDFA` |
| Tomato Red | `#EB412C` |
| Deep Moss | `#2F4333` |
| Blush Peach | `#F4C7B5` |
| Light Peach | `#FBE8DF` |

Type: Fraunces for headings, Poppins for body text.

## Stack

- React 18 with Vite
- Bootstrap 5 for the layout grid and base components
- Product data from the DummyJSON API, filtered to gift-appropriate categories
- Plain CSS for the Bloomii palette and component styling
- `localStorage` for cart, favourites and orders

## Live site

The site is published with GitHub Pages from this repository's root:

https://nadareda-dev.github.io/bloomii/

## Source

The React source project is in the [`bloomii/`](bloomii) folder: React components and pages under `bloomii/src`, the stylesheets under `bloomii/src/styles`, a small Express API under `bloomii/server`, and the shared shop rules in `bloomii/shared/shop.js`.

To run it locally you need Node.js 18 or newer:

```bash
cd bloomii
npm install
npm run dev
```

`npm run dev` starts the site on http://localhost:5173 and the API on http://localhost:4000/api, with Vite proxying `/api` and `/images` to the API, so the site works on one address.

To run the built site from the API server instead:

```bash
npm run build
npm start
```

The files at the top level of this repository (index.html, app.js, app.css) are the built version of that project, which is what GitHub Pages serves.

## Case study

The UI/UX case study is on Behance: https://www.behance.net/gallery/260251851/Bloomii-Gift-Box-App-UIUX-Case-Study
