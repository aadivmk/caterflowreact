# CaterFlow: Catering Booking and Management Platform

CaterFlow is a back office for a catering business. It works out how much food and staff an event needs, builds priced menus, and keeps every booking on one calendar with double-booking checks, payments and customer history.

This is the React version of the project (Vite + React Router + an Express API). The features, screens and behaviour are the same as the Next.js version.

## Features

| Area | What it does |
| --- | --- |
| Dashboard | Totals, upcoming events, monthly revenue, bookings-per-month chart, status breakdown, mini calendar, recent activity. Every figure is calculated from the saved records. |
| Guest Calculator | Servings, total food, rice, meat, vegetables, water, service staff and food budget from a guest count. Every assumption is editable. Calculations can be saved, reloaded and deleted. |
| Menu Builder | Create, edit and delete food items (category, price per person, dietary type, image, availability). Build, edit, duplicate and delete reusable packages with a live price per person and total. |
| Booking Calendar | Month, week, day and list views, status colours, search, status and event-type filters, date navigation. |
| Bookings | Validated booking form with automatic pricing, additional charges, discounts, advance and balance. Details page with status updates, payments, edit and cancel. |
| Double-booking checks | Warns on overlapping time, same venue, all catering teams busy, and daily kitchen capacity exceeded. A booking with warnings cannot be saved until the warning is acknowledged. |
| Customers | Created automatically from bookings (matched by phone number). Search, add, edit, booking history, events booked, total spent. |
| Settings | Business details, currency (INR by default), default price per guest, catering teams, daily capacity, calculator assumptions, demo data reset. |

## Tech stack

React 19, React Router 7, Vite, plain JavaScript (no TypeScript), Tailwind CSS 4, shadcn/ui-style components on Radix UI, Lucide icons, React Hook Form, Zod, Recharts, Sonner, date-fns. The API is Express with MongoDB (users, data and token sign-in).

## Quick start

Requires Node.js 20.19 or newer (or 22.12+).

```bash
npm install
npm run dev
```

Open http://localhost:5173. With no environment variables the app runs in **local mode** and opens with demo data. Local mode needs only the front end: no server, no database, no account.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server (front end only, enough for local mode) |
| `npm run dev:server` | Express API server with auto-restart (MongoDB mode) |
| `npm run dev:full` | Both at once. Vite forwards `/api` calls to Express |
| `npm run build` | Production build into `dist/` |
| `npm start` | Express serves the built app and the API on http://localhost:3000 |
| `npm run preview` | Preview the production build (front end only) |
| `npm run lint` | ESLint |

## Data modes

All reads and writes go through one interface, `Repository` (`src/lib/data/repository.js`). `getRepository()` in `src/lib/data/index.js` picks the implementation from the environment:

| Mode | When | Storage | Sign-in |
| --- | --- | --- | --- |
| Local | `VITE_DATA_MODE` is empty | Browser `localStorage` (key `caterflow:data:v1`) | None |
| MongoDB | `VITE_DATA_MODE=mongodb` and `MONGODB_URI` set | MongoDB, through the Express routes under `/api/data` | Email and password (bcrypt hash, signed token) |

Components and hooks never call `localStorage` or MongoDB directly, so switching modes is a configuration change. In local mode data belongs to one browser. Another browser or device starts with its own copy of the demo data.

## Environment variables

Copy `.env.example` to `.env.local`. Vite and the Express server read the same file. `VITE_` variables are compiled into the browser app, so restart `npm run dev` (or rebuild) after changing them.

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_DATA_MODE` | Only for MongoDB mode | Set to `mongodb` to turn MongoDB mode on |
| `VITE_API_URL` | No | API base URL when the API is hosted on another domain. Leave empty for same-origin |
| `PORT` | No | Express port (default 3000) |
| `MONGODB_URI` | Only for MongoDB mode | Server-only connection string |
| `MONGODB_DB`, `JWT_SECRET` | Only for MongoDB mode | Database name (default `caterflow`) and token-signing secret (16+ characters) |

Never prefix `MONGODB_URI` or `JWT_SECRET` with `VITE_`: that would put them in the browser bundle. `.env.local` is ignored by git.

## MongoDB setup

1. Get a MongoDB database: install MongoDB locally, or create a free cluster on MongoDB Atlas (https://www.mongodb.com/atlas) and copy its connection string.
2. Copy `.env.example` to `.env.local` and set `VITE_DATA_MODE=mongodb`, `MONGODB_URI`, `MONGODB_DB` and `JWT_SECRET`.
3. Run `npm install` and `npm run dev:full`. No schema script is needed: collections and indexes are created the first time the server connects.
4. Open http://localhost:5173/login, choose **Create an account**, then sign in. On first load the app creates the settings document; use **Settings > Reset demo data** to load the sample records.

Collections: `users`, `customers`, `menuItems`, `menus` (package items are an ordered `itemIds` array), `bookings`, `savedCalculations`, `businessSettings`. Each document's `_id` is the app's string id.

## API

| Endpoint | Local mode | MongoDB mode |
| --- | --- | --- |
| `GET /api/bookings` | Returns the bundled demo bookings with `"source": "demo"` | Returns bookings from the database |
| `POST /api/bookings` | Validates and prices the booking, returns it with `"persisted": false` | Validates, links or creates the customer, inserts the booking |
| `POST /api/bookings/prepare` | Validates and prices a booking, always answers `200` with `{ ok, data }` or `{ ok: false, fieldErrors }` | Same |
| `GET /api/customers` | Returns the demo customers | Returns customers from the database |
| `POST /api/customers` | Validates, returns `"persisted": false` | Validates and inserts |

Also: `POST /api/auth/login`, `POST /api/auth/register`, `GET`/`PATCH /api/auth/profile`, and the data routes the app uses in MongoDB mode (`GET /api/data`, `PUT`/`DELETE /api/data/:collection`, `PUT /api/data/settings`, `POST /api/data/reset`).

In MongoDB mode send the access token from `/api/auth/login` as `Authorization: Bearer <token>`. Invalid input returns `400` with a `fieldErrors` object.

## Validation rules

Schemas live in `src/lib/validations` and are shared by the forms and the API.

- Required fields are marked with `*` and have their own messages.
- Email format and 10-digit Indian mobile numbers (with or without `+91`).
- Guest count must be a positive whole number.
- Event date must be a real date and not in the past for new bookings.
- End time must be after start time.
- Prices, charges and discounts cannot be negative. Discount cannot exceed the booking amount.
- Advance cannot exceed the total. A recorded payment cannot exceed the balance.
- Overlap, venue, team and capacity warnings must be acknowledged before saving.
- Deleting or cancelling anything asks for confirmation first.

Every booking is validated again and its money figures are recomputed before it is saved: on the API server in MongoDB mode (`POST /api/bookings/prepare`), and in the browser in local mode, where there is no server. Both run the same code (`src/lib/bookings/prepare.js`).

## Guest calculator assumptions

The calculator does not claim to be a catering standard. Its starting values are estimates in `src/lib/calculations/guest-calculator.js`, and all of them can be changed in Settings (business defaults) or on the calculator page (one calculation):

- Buffer: 10% extra servings, plus an optional extra buffer per event type
- Per serving: 550 g total food, 150 g rice, 180 g meat, 150 g vegetables, 0.75 L water
- Meal multipliers: Breakfast 0.6, Lunch 1, Dinner 1, Snacks 0.4, Full Day Catering 2.2
- Guests per staff member: Buffet 25, Plated 12, Traditional 15, Live Counters 20

Example: 100 guests at ₹250 per guest gives a ₹25,000 food budget and 110 servings.

## Demo data

10 customers, 20 food items, 4 packages and 10 bookings covering every status and several event types, using Kerala catering examples in INR. Demo records carry a **Demo** tag in the UI (`isDemo` in the data). Booking dates are generated relative to today, so there are always past, current and upcoming events.

**Settings > Demo data > Reset demo data** deletes everything and restores this set. The source is `src/lib/data/seed.js`.

## Project structure

```
index.html            page shell: title, description, theme colour, icon, body classes
vite.config.js        React + Tailwind plugins, the @ alias, /api proxy for development
public/icon.svg
src/
  main.jsx            fonts, router, root render
  App.jsx             every route, error boundary, scroll reset, toaster
  index.css           Tailwind and the design tokens
  pages/              one component per route
    landing-page.jsx, login-page.jsx, not-found.jsx, root-error.jsx
    dashboard/        dashboard-layout.jsx (sidebar, top bar, <Outlet />) and one file per dashboard page
  components/
    ui/               Button, Card, Dialog, Sheet, Tabs, Table, Input, ...
    shared/           Field, ConfirmDialog, DataBoundary, badges, empty and error states, ErrorBoundary
    layout/           Logo, SidebarNav, MobileNav, PageHeader, DataModeNotice, ScrollToTop
    providers/        DataProvider (state plus all mutations)
    dashboard/  bookings/  calculator/  menu/  customers/  settings/  profile/  landing/
  hooks/              use-bookings, use-customers, use-menus, use-settings, use-page-title
  lib/
    data/             Repository interface, localStorage and MongoDB (API) implementations, seed
    mongodb/          browser-side config and session helpers
    validations/      Zod schemas
    calculations/     guest calculator, pricing, conflicts, dashboard stats
    bookings/         shared booking preparation (validation plus pricing)
    actions/          booking-actions.js (calls the API in MongoDB mode, runs locally otherwise)
  types/index.js      JSDoc typedefs for the data shapes (editor hints only)
server/
  index.js            Express app: /api routes, serves dist/ in production
  config.js, db.js, auth.js (bcrypt + JWT), store.js, mappers.js, http.js
  routes/             auth.js, bookings.js, customers.js, data.js
```

`src/lib/{constants,utils}.js`, `calculations/`, `validations/`, `bookings/` and `data/seed.js` are shared with the server, so they use relative imports with `.js` extensions instead of the `@/` alias (Node cannot resolve the alias).

## Routes

| URL | Page |
| --- | --- |
| `/` | Landing page |
| `/login` | Sign in (MongoDB mode) or a note that local mode needs no account |
| `/dashboard` | Dashboard |
| `/dashboard/bookings`, `/new`, `/:id`, `/:id/edit` | Calendar, new booking, details, edit |
| `/dashboard/guest-calculator`, `/menu-builder`, `/customers`, `/settings`, `/profile` | The other dashboard pages |
| anything else | 404 page (a malformed booking id shows the dashboard 404 inside the layout) |

## Deploying

**Everything on one server (works for both modes):** `npm run build`, then `npm start`. Express serves `dist/` and the API together, with a fallback to `index.html` for client-side routes. Set `MONGODB_URI`, `MONGODB_DB`, `JWT_SECRET` and `VITE_DATA_MODE=mongodb` at build time for MongoDB mode.

**Static host (local mode only):** upload `dist/` to Vercel, Netlify or similar. Single-page apps need every path to fall back to `index.html`; `vercel.json` already does this for Vercel (on Netlify add `/*  /index.html  200` to `public/_redirects`).

**Front end and API on different hosts:** host `dist/` statically, run `npm start` on a Node host such as Render, and build the front end with `VITE_API_URL` set to the API's URL. The API sends CORS headers for this.

## Known limits

- The MongoDB path was exercised end to end against an in-memory stand-in for the driver (sign-up, sign-in, profile, every data route, booking save and reload), not a live database. Test it once after connecting your cluster.
- In MongoDB mode `GET /api/bookings` and `GET /api/customers` return every user's records and the `POST` versions store them without a `userId`, so they are not scoped per account the way `/api/data` is. The app itself only uses `/api/data`.
- Menu images are links to hosted images. There is no file upload.
