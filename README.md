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

## Running it locally

This repository holds the production build.

```bash
# any static server works
npx serve .
```

Open the printed URL in a browser.

## Links

- Behance case study: (added after publishing)
- Live site: GitHub Pages, served from this repository's root
