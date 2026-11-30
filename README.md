# SoukFresh

**A mobile-first online store for fruit and vegetable shops in Casablanca, available in English, French and Arabic (right-to-left). It includes delivery mapping, order tracking and a shop-owner dashboard.**

![Next.js](https://img.shields.io/badge/Next.js_14-TypeScript-000000?logo=nextdotjs&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-Maps-199900?logo=leaflet&logoColor=white)

> Personal project, 2026. This is a front-end prototype: data is stored in the browser, with no backend yet.

---

## Overview

Neighbourhood *souk* produce sellers rarely have an online presence. SoukFresh is a lightweight storefront they could run from a phone. Customers browse produce, order for delivery and follow the order's progress. The shop owner manages products and orders from a built-in dashboard.

## Features

**For customers**
- Product catalogue with categories, search and filters
- Cart with quantity controls and a delivery fee
- Delivery location on an interactive **Casablanca map** (Leaflet)
- Order tracking: *pending → preparing → out for delivery → delivered*

**For shop owners**
- Admin dashboard: products, categories, orders and store settings
- Order status management and low-stock alerts

**Throughout**
- **Trilingual UI:** English, French and Arabic, with full **RTL** layout for Arabic
- Light and dark themes
- Mobile-first, responsive design
- State kept in `localStorage`, so the app works without a server

## Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 14 (App Router), React 18, TypeScript |
| Styling | Tailwind CSS, lucide-react icons |
| Maps | Leaflet |
| State | React Context + localStorage |

## Getting started

```bash
git clone https://github.com/iBlackFoxprod/SoukFresh.git
cd SoukFresh
npm install
npm run dev
```

Then open http://localhost:3000.

## Project structure

```text
src/
  app/          # layout and main page
  components/   # AdminDashboard, CasablancaMap, MapLoader
  context/      # AppContext: products, cart, orders, language, theme
  utils/        # translations (en / fr / ar)
```

## Roadmap

- Backend and database (orders shared across devices)
- WhatsApp order notifications
- Online payment

## Author

**Ali Bouzid**, Software Engineer · [LinkedIn](https://www.linkedin.com/in/alibouzid/) · [Portfolio](https://alibouzid.is-a.dev)
