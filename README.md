# PGMate — MERN PG & Hostel Booking Platform

A full-stack starter project for discovering PGs/hostels, filtering listings, registering/logging in, saving favourites, and sending booking enquiries.

## Stack
- Frontend: React + Vite + React Router
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Authentication: JWT + bcryptjs

## Project structure
```text
pgmate-mern/
  client/
    index.html
    package.json
    vite.config.js
    .env.example
    src/
      main.jsx
      App.jsx
      api.js
      styles.css
      components/Navbar.jsx
      pages/Home.jsx
      pages/Login.jsx
      pages/Register.jsx
      pages/PGDetails.jsx
      pages/Dashboard.jsx
      context/AuthContext.jsx
  server/
    package.json
    .env.example
    src/
      server.js
      config/db.js
      middleware/auth.js
      models/User.js
      models/PG.js
      models/Booking.js
      routes/auth.js
      routes/pgs.js
      routes/bookings.js
      seed.js
```

## Requirements
- Node.js 18 or newer
- MongoDB local installation OR a MongoDB Atlas cluster
- VS Code (recommended)

## 1. Configure MongoDB
For MongoDB Atlas:
1. Create a free cluster at https://www.mongodb.com/atlas.
2. Create a database user and password.
3. In Network Access, allow your current IP address (for local development).
4. Copy the Node.js connection string.

## 2. Start the backend
Open a terminal in `server`:
```bash
npm install
```
Copy `.env.example` to `.env` and edit:
```env
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USER:YOUR_PASSWORD@YOUR_CLUSTER/pgmate?retryWrites=true&w=majority
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```
Then run:
```bash
npm run dev
```
Backend health check: http://localhost:5000/api/health

Optional sample data:
```bash
npm run seed
```
The seed script adds demo PG listings. These are sample records, not verified live vacancies.

## Deploy to GitHub Pages, Render, and MongoDB Atlas

Once the `VITE_API_URL` repository variable is configured, the GitHub Actions workflow deploys the React frontend to Pages on each push to `main`. The Render Blueprint (`render.yaml`) deploys the Express API.

1. In MongoDB Atlas, create a database user and database, then copy the connection string. Add the Render service's outbound IP addresses to the Atlas IP access list; avoid allowing access from every IP unless you understand the security tradeoff.
2. In Render, create a Blueprint from this GitHub repository. Set `MONGO_URI` to the Atlas connection string and `CLIENT_URL` to `https://sumitkadam9255-alt.github.io`. Render generates `JWT_SECRET`. After deployment, verify `https://<render-service>.onrender.com/api/health`.
3. In the GitHub repository, add the Actions repository variable `VITE_API_URL` with the API base URL, for example `https://<render-service>.onrender.com/api`. In Settings > Pages, select GitHub Actions as the build and deployment source.
4. Run the `Deploy frontend to GitHub Pages` workflow (or push to `main`). The site will be available at `https://sumitkadam9255-alt.github.io/pgmate-mern/`.

Keep database credentials and other secrets in provider environment settings, never in the repository or `VITE_` variables. `VITE_API_URL` is a public URL, not a secret. Render's free web service may sleep when idle, so the first API request can take longer.

## 3. Start the frontend
Open another terminal in `client`:
```bash
npm install
```
Copy `.env.example` to `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```
Then:
```bash
npm run dev
```
Open the URL printed by Vite, usually http://localhost:5173.

## Demo workflow
1. Register a user.
2. Browse and filter PG listings.
3. Open a listing and send a booking enquiry.
4. Save a listing to favourites.
5. View your enquiries in Dashboard.

To create listings, register an account and use the owner listing form in the dashboard. The API associates each created PG with the logged-in owner.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (protected)
- `GET /api/pgs` (public; supports `city`, `gender`, `maxPrice`, `sharing`, `q`)
- `GET /api/pgs/:id` (public)
- `POST /api/pgs` (protected)
- `PUT /api/pgs/:id` (owner only)
- `DELETE /api/pgs/:id` (owner only)
- `GET /api/pgs/mine` (protected)
- `POST /api/bookings` (protected)
- `GET /api/bookings/mine` (protected)
- `PATCH /api/bookings/:id/status` (listing owner only)

## Security and production notes
- Passwords are hashed with bcrypt.
- JWT-protected routes identify the current user from the token.
- Listing updates/deletes and booking status changes enforce ownership on the server.
- Add rate limiting, email/phone verification, image upload storage, input validation, audit logging, HTTPS, secure deployment secrets, and a proper privacy/terms flow before production.
- This starter does not process payments or guarantee availability. Confirm rent, deposit, amenities, safety and vacancy directly with the property owner.


## Advanced modules added

- **Cloudinary uploads:** signed upload signatures are issued by the API. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. The client can upload directly to Cloudinary using the returned signature; never expose the API secret in Vite variables.
- **Maps:** PG records support `location.lat`, `location.lng`, and `mapUrl`. A Google Maps link can be used without a browser API key; enable Maps JavaScript API and configure a restricted browser key only if you add interactive maps.
- **Owner verification:** owners submit a private/authenticated Cloudinary document upload through `POST /api/verification/submit`; admins review via `/api/admin/owners`.
- **Listing moderation:** new listings are pending and hidden from public search until an admin approves them.
- **Availability:** bookings require move-in dates; approving an enquiry reserves one available bed atomically, and rejecting/cancelling an approved booking releases it. This starter tracks current bed inventory and prevents concurrent over-allocation using atomic updates; it does not yet model overlapping date-specific inventory.
- **Payments:** Razorpay order creation and server-side signature verification are provided. Use Razorpay TEST credentials first. A production launch should also implement verified webhooks, refunds, idempotency, and payment reconciliation.
- **Admin:** admin endpoints require a user with role `admin`. For initial setup, set `ADMIN_NAME`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` (12+ characters) in `server/.env`, then run `npm run seed:admin` from `server`; never expose public admin registration.

### Advanced API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/uploads/signature` | Signed Cloudinary upload |
| POST | `/api/verification/submit` | Submit owner verification |
| GET | `/api/verification/status` | Owner verification status |
| GET | `/api/admin/overview` | Admin metrics |
| GET | `/api/admin/owners` | Owner verification queue |
| PATCH | `/api/admin/owners/:id/verification` | Approve/reject owner |
| GET | `/api/admin/pgs` | Listing moderation queue |
| PATCH | `/api/admin/pgs/:id/approval` | Approve/reject PG |
| GET | `/api/admin/bookings` | Booking management |
| POST | `/api/payments/create-order` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify Razorpay payment signature |

**Important:** This is an advanced development scaffold, not a certified production booking/payment system. Before real customers or money are involved, add webhook reconciliation, date-range inventory locking, rate limiting, audit logs, document privacy/retention controls, automated tests, and legal/privacy review.


Razorpay checkout in this starter calculates a **10% of one month's rent advance** (minimum ₹1) on approved bookings. The amount is derived on the server, not accepted from the browser. Configure TEST keys before trying the checkout.


### First-time setup for advanced features

1. Copy `server/.env.example` to `server/.env` and fill in MongoDB/JWT values.
2. Create a Cloudinary account and add its three server-side credentials. Listing photos are public CDN assets; verification documents use authenticated Cloudinary delivery.
3. Set the admin bootstrap values in `server/.env`, then run `npm run seed:admin` once from the `server` directory. Sign in with that admin account and open `/admin`.
4. Sign up for Razorpay and use TEST keys in `server/.env`. Payments are only available after an owner approves a booking. The demo checkout charges a 10% rent advance.
5. Owners submit verification from their dashboard. Admins approve the owner, then approve each submitted PG listing before it appears publicly.
6. Add the Google Maps URL or latitude/longitude to a PG listing. The embedded map uses the public Google Maps query embed; no Maps JavaScript key is needed for this basic display.

Do not commit `.env` files or use live payment credentials during development.


### Notes on scope and testing

The API source files pass Node.js syntax checks. Install/build validation of the React client still needs to be run on your machine with `npm install` followed by `npm run build` in `client`; dependency installation could not be completed in this environment.
