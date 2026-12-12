# Aniqa · Product Tracker

A tiny, mobile-first product performance tracker for a dress shop. Add a dress, then record views, orders and sales with one tap. See what sells, what needs restocking, and export everything for Excel or AI analysis.

Built with **Next.js + TypeScript + Tailwind CSS**, installable as a PWA, and designed for a phone first.

> **No setup required.** Data is stored locally in the browser (with photo compression), so the app works immediately and even offline. No Firebase project, API keys or login is needed to start using it.

## Features

- **One-tap counters** — +1 / +5 for impressions, orders and sold, with instant undo.
- **Automatic stock** — every sale reduces stock; out-of-stock products are blocked from selling.
- **Dashboard** — today's sales, views, orders, sold, all-time totals and low-stock alerts.
- **Products** — search, filter (low/out of stock), sort and quick +1 actions from the list.
- **Product page** — photo, prices, margin, conversion rates, revenue/profit and per-product history.
- **Activity log** — grouped by day, filterable, every change can be undone.
- **Reports** — most sold / ordered / viewed, conversion by product, restock list, period filters.
- **Exports** — Excel workbook (products + summary + activity), CSV, AI-ready JSON, and a one-click "Copy AI prompt".
- **PWA** — add to home screen on iPhone or Android; works offline.
- **Backup / restore** — download a JSON backup (including photos) and restore on another device.

## Run locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

To test on your phone while developing, run `npm run dev -- -H 0.0.0.0` and open `http://<your-computer-ip>:3000` on the same Wi-Fi.

## Build

```bash
npm run build
npm start
```

## Deploy on Vercel

1. Push this repository to GitHub.
2. Import it at [vercel.com/new](https://vercel.com/new).
3. Keep the default Next.js settings and deploy.
4. Open the URL on your phone → **Share / menu → Add to Home Screen**.

No environment variables are required.

## Using it on a phone

- **Add product:** tap the big **+** in the bottom bar.
- **Record activity:** open a product and tap **+1 / +5**, or use the quick buttons on a product card.
- **Made a mistake?** Tap **Undo** in the toast (or on the Activity page).
- **Move to a new phone:** Settings → *Download backup*, then *Restore backup* on the new phone.

## Where the data lives

Everything (products, activity, settings and compressed photos) is saved in the browser's `localStorage` for the device and browser you are using.

- Your data is private to that device — nothing is uploaded to a server.
- Photos are automatically resized and compressed before saving.
- Browsers allow roughly 5 MB of local storage. For large catalogs, download a backup periodically and use *Export* for long-term records.
- Clearing browser data (or "Clear all data" in Settings) removes the records.

This local-first approach is intentional: it makes the app instant, zero-config and usable offline. If you later need multi-device sync and shared logins, the store layer in `lib/store.ts` can be swapped for Firebase Firestore + Auth (see the original plan in `Product_Performance_Tracker_Development_Plan.md`).

## Exports

| Export | What's inside |
| --- | --- |
| Excel (`.xlsx`) | Products sheet (UID, prices, stock, views, orders, sold, order rate, sales rate, stock value, revenue, profit), summary sheet, full activity sheet |
| CSV | Product rows with conversion rates — opens in Excel / Google Sheets |
| JSON | AI-ready payload with summary, products and recent activity |
| Copy AI prompt | Ready-to-paste prompt + your data for ChatGPT / Gemini / Claude |
| Backup | Complete app state including photos, used for restore |

## Project structure

```
app/
  page.tsx                 Dashboard
  products/                List, add, details, edit
  reports/                 Rankings, conversion, restock, exports
  activity/                Full activity history with undo
  settings/                Profile, exports, backup, data
components/                UI building blocks
lib/
  store.ts                 Local-first data store + actions
  metrics.ts               Conversion / revenue / stock math
  export.ts                Excel, CSV, JSON and AI prompt
  image.ts                 Photo compression
public/                    Manifest, service worker, icons
```

## Scripts

```bash
npm run dev     # start dev server
npm run build   # production build
npm start       # run the production build
npm run lint    # lint
```

## Roadmap ideas

- Optional Firebase sync + Google sign-in for multiple devices/users
- Barcode / QR scanning for product lookup
- Categories, sizes, colours and supplier details
- Automatic weekly AI reports and restock predictions
