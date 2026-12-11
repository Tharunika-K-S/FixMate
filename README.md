# FixMate – Digital Platform for Home Maintenance Services (India & Tamil Nadu)

FixMate is a full-stack MERN (MongoDB, Express.js, React + Vite, Node.js) home maintenance marketplace tailored for **India** with deep coverage across **Tamil Nadu** cities and towns (**Coimbatore, Chennai, Madurai, Tiruppur, Salem, Erode, Trichy, Tirunelveli, Thanjavur, Vellore, Dindigul, Karur, Pollachi, Mettupalayam, Ooty, Hosur, Kanchipuram, Nagercoil**) and scalable multi-state support.

---

## Key Features

- **Role-Based Authentication & Security:** JWT + `bcryptjs` authentication supporting **Customer**, **Service Provider**, and **Admin** roles, auth endpoint rate limiting, Helmet security headers, strict CORS, and NoSQL operator sanitization. Public registration is restricted to Customers and Service Providers (admin registration is blocked on public endpoints).
- **India & Tamil Nadu Location System:** Country (`India`), State (`Tamil Nadu`, `Karnataka`, `Kerala`, `Telangana`, `Maharashtra`, `Delhi NCR`), City/Town, and Area/Locality selection via `/api/locations`.
- **8 Complete Home Service Categories:** Plumbing, Electrical, AC and Appliance Repair, Carpentry, Cleaning, Painting, Pest Control, and Other Home Services with configurable Indian Rupee (`₹`) pricing.
- **Dedicated Service Provider Onboarding (`/become-provider`):** Full technician application including `+91` mobile number, service category, skills, experience, expected charges (`₹`), service areas, working days/hours, and confidential verification document references (visible only to authorized Admins).
- **Customer Booking & Reviews:** Location-aware service search, provider comparison, server-verified `₹` booking creation, status tracking (`pending` → `accepted` → `in_progress` → `completed` / `cancelled` / `rejected`), and verified customer reviews with automatic provider rating recalculation.
- **Role Dashboards:**
  - **Customer Dashboard:** Upcoming, completed, and cancelled bookings, booking details modal, cancellation with confirmation dialog, review submission, and editable profile/address (`PUT /api/auth/profile`).
  - **Provider Dashboard:** Approval status banner, incoming booking management, service publishing, editing & deletion with `₹` pricing (unlocked after Admin approval), profile/service-area/working-hours editor, reviews, and earnings summary.
  - **Admin Dashboard:** Live MongoDB platform statistics, customer & user activation/deactivation, provider application review (including confidential documents), category CRUD, service & `₹` price management, booking management, and reviews monitoring (`GET/DELETE /api/admin/reviews`).

---

## Project Structure

- `backend/` — Node.js + Express REST API, Mongoose schemas, JWT/RBAC middleware, and seed scripts
- `frontend/` — React + Vite SPA, Tailwind CSS, Axios API client, `AuthContext`, `LocationContext`, and role dashboards

---

## Environment Variables

Create `backend/.env` (see [backend/.env.example](file:///c:/Users/tharu/FixMate/backend/.env.example)):

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/fixmate
JWT_SECRET=replace_with_a_strong_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

ADMIN_NAME=FixMate Admin
ADMIN_EMAIL=admin@fixmate.com
ADMIN_PHONE=+91 98400 00000
ADMIN_PASSWORD=replace_with_strong_admin_password
```

Create `frontend/.env` (see [frontend/.env.example](file:///c:/Users/tharu/FixMate/frontend/.env.example)):

```env
VITE_API_BASE_URL=/api
```

---

## Database & Local Setup

1. **Install dependencies:**
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Seed Admin & India/Tamil Nadu Marketplace Catalog:**
   ```bash
   cd backend
   npm run seed:marketplace
   ```
   *(Or seed only the admin account with `npm run seed:admin`.)*

3. **Run Backend (Terminal 1):**
   ```bash
   cd backend
   npm run dev
   ```
   API runs on `http://localhost:5000`.

4. **Run Frontend (Terminal 2):**
   ```bash
   cd frontend
   npm run dev
   ```
   App runs on `http://localhost:5173` (with Vite `/api` proxy to `http://localhost:5000`).

---

## Demo Seeded Accounts

- **Admin:** `admin@fixmate.com` / `Admin@12345` *(configured via `backend/.env`)*
- **Sample Approved Provider (Coimbatore Plumber):** `karthikeyan.plumber@fixmate.in` / `Provider@123`
- **Sample Approved Provider (Chennai Electrician):** `murugan.electrical@fixmate.in` / `Provider@123`

---

## Testing & Verification

- **Frontend production build:**
  ```bash
  cd frontend
  npm run build
  ```
- **API Health Check:**
  `GET http://localhost:5000/api/health`
- **Location API Check:**
  `GET http://localhost:5000/api/locations?state=Tamil%20Nadu`

---

## Deployment Instructions

1. Provision a managed MongoDB database (e.g., MongoDB Atlas) and set `MONGO_URI` in production environment variables.
2. Set `NODE_ENV=production`, a strong `JWT_SECRET`, `CLIENT_URL` (your deployed frontend domain), and `ADMIN_*` credentials in the backend host.
3. Build the frontend bundle (`cd frontend && npm run build`) and deploy `frontend/dist/` to Vercel, Netlify, or static hosting, setting `VITE_API_BASE_URL` to your deployed backend `/api` URL.
4. Deploy `backend/` (`npm start`) to Render, Railway, or a Node.js server and run `npm run seed:marketplace` once to initialize categories and admin access.
