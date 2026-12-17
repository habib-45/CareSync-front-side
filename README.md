# CareSync — Fouad Al-Khateeb Hospital, Cox's Bazar

A polished, full-stack **telehealth & specialist care booking platform** built with **Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS v4)** for **Fouad Al-Khateeb Hospital, Cox's Bazar, Bangladesh**.

This repository is the **frontend client**. It pairs with the companion Express + MongoDB API in [`../server`](../server) (`caresync-server`).

Patients can find admin-verified specialists, book live in-person or online consultation slots, pay securely, download PDF receipts, view digital prescriptions and save favourite doctors. Doctors get a full operator workspace for schedules, patient queues, prescriptions and earnings analytics. Administrators verify credentials, manage roles, audit transactions and answer support tickets.

---

## Live deployment

| Service | URL |
| --- | --- |
| Frontend (this app) | https://caresync-health.vercel.app _(Vercel deploy target — see [Deployment](#deployment))_ |
| Backend API | Set in `NEXT_PUBLIC_API_URL` (locally `http://localhost:5000`) |

> The app is Vercel-ready (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`). Deploy the sibling `server` project to Render/Railway with MongoDB Atlas and point `NEXT_PUBLIC_API_URL` at it.

---

## Test credentials

| Role | Email | Password | Entry point |
| --- | --- | --- | --- |
| Admin | `admin@caresync.com` | `Admin@1234` | `/login` → `/dashboard/admin` |
| Doctor / Operator | `dr.arif@caresync.com` | `Doctor@123` | `/login` → `/dashboard/operator` |
| Patient | `patient@caresync.com` | `Patient@123` | `/login` → `/dashboard/patient` |

The login page also has one-click **demo account** buttons. Registration supports Patient and Doctor/Operator accounts plus Google OAuth (when configured on the API). Password policy: at least 6 characters with one uppercase and one lowercase letter.

Seeded content is built around **Fouad Al-Khateeb Hospital**, Hospital Road, Kolatoli, Cox's Bazar 4700, Bangladesh — 6 departments (Cardiology, Neurology, Pediatrics, Dermatology, Orthopedics, General Medicine), 14 specialist profiles (12 approved, 2 pending verification), live slots, completed visits, reviews and payment history. All names, ratings and reviews are demonstration data.

---

## Features

### Public experience
- **Home** — animated hero with specialist/department search, live hospital stats, departments grid, featured verified specialists, 4-step How It Works, AI Health Assistant promo, patient testimonials and CTA band.
- **Find Specialists (`/doctors`)** — server-side compound filtering by department, fee range, location, consultation mode, rating and verification badge, free-text search across conditions/designation/affiliation, sorting (recommended, rating, experience, fee, name), URL-synced filter state and pagination.
- **Specialist profile (`/doctors/[id]`)** — full credentials, registration number, conditions treated, languages, reviews, live slot picker grouped by date, in-person/online badges, wishlist save, booking form and checkout handoff.
- **Clinics & Departments (`/clinics`)** — six departments with live doctor counts, average fees and ratings, partner pharmacy/telehealth services, hospital details.
- **How It Works (`/how-it-works`)** — patient journey, consultation modes, doctor workflow, safety safeguards, FAQ accordion.
- **About (`/about`)** — hospital story, mission principles, role overview, platform facts.
- **Contact (`/contact`)** — secure support ticket form with validation and a tracked `TKT-XXXXXX` reference, emergency/hotline cards, Google Maps embed and quick FAQs.
- **AI Health Assistant (`/ai-assistant`)** — chat with quick symptom suggestions, urgency badges, recommended department, red-flag alerts, matched verified specialists, safety disclaimers and emergency callouts. Works without an account.
- **Authentication** — login/register with split brand hero, demo credentials, Google OAuth button, inline validation and friendly Sonner toasts; OAuth callback page; protected dashboard routing per role.
- **Payment result pages** — `/payment/success`, `/payment/fail`, `/payment/cancel` with booking + transaction references and next-step guidance.
- **Dark mode**, responsive mobile-first layouts, keyboard skip link, reduced-motion-friendly hover/focus states, accessible dialogs and a friendly 404 + route error boundary.

### Patient dashboard (`/dashboard/patient`)
- Stats (upcoming visits, completed consultations, total paid, saved specialists) and next-consultation banner.
- Appointment list with status badges, filter chips (all/upcoming/pending/confirmed/in-progress/completed/cancelled), pay-now for pending holds, cancel unpaid appointments with reason (confirm dialog), review completed paid visits, view prescription modal and download prescription PDF.
- Payment history table with transactions, gateway, status and **PDF receipt downloads** (jsPDF).
- Saved specialists grid with remove and book-again links.

### Operator / Doctor workspace (`/dashboard/operator`)
- **Patient queue** — today/waiting/upcoming/completed/all tabs, search, summary strip, attendance check-in, start consultation, mark completed, view patient history, edit consultation notes and issue digital prescriptions.
- **Schedule** — grouped by date, publish/edit/delete slots with quick durations and mode toggles; collision errors (overlap `409`) displayed clearly; doctor/session identity injected server-side; pending-verification lock banner.
- **Analytics** — aggregation-powered cards (appointments, completed, revenue, rating), 6-month revenue trend chart, monthly volume bar chart and recent activity.

### Admin console (`/dashboard/admin`)
- **Platform overview** — totals, revenue, completion/cancellation rates, users by role, doctor verification counts, monthly revenue/volume trend, department breakdown, top doctors by revenue and recent appointments.
- **Verification queue** — status/department/search filters, credential inspection modal with licence preview, approve (with badge option), reject with reason, badge toggle, suspend/reactivate, pagination.
- **Users & roles** — role/status counts, search, role change confirmation, suspend/reactivate (cannot suspend self or demote self), linked doctor profile summary.
- **Appointments** — status/payment filters, search, booking reference, patient/specialist, schedule, fee, badges (checked-in, prescription issued), pagination.
- **Transaction audit** — collected/pending/refunded/total summary cards, status/gateway filters, search, full transaction table.
- **Support tickets** — inbox with status chips/search, reply modal storing admin replies and updating ticket status.

### Profile settings (`/profile`)
- Avatar upload with in-browser canvas compression (512 px JPEG) posted to `POST /api/users/me/avatar` (ImgBB CDN when configured, otherwise compressed data URL), preview lightbox and remove option.
- Personal info edit (name, phone, city, address, bio).
- Operator-only practice & clinical profile editor (department, designation, room, fees, experience, qualifications, languages, conditions treated, consultation modes, licence details) with a warning that changing registration/licence on an approved doctor resets verification to pending.

---

## Mandatory technical challenges (where to see them)

| Challenge | Backend implementation | Frontend surface |
| --- | --- | --- |
| **1. Aggregation analytics** | `/api/analytics/operator`, `/api/analytics/admin`, `/api/doctors/departments` (`$lookup`, `$facet`, `$group`, `$project`, `$sortArray`) | Operator **Analytics** tab and Admin **Platform overview** with charts (`components/dashboard/charts.tsx`) |
| **2. Double-booking prevention** | `POST /api/appointments` checks doctor+date+time against active bookings and atomically reserves the slot; clean `409` messages; 30-minute hold expiry; payment failure cancels and releases | Booking panel on `/doctors/[id]` shows the server error message and disables already-reserved slots; pending holds can be cancelled/released from the patient dashboard |
| **3. JWT role-based middleware** | `protect` verifies the JWT and reloads the user; `authorize(...roles)` guards every patient/operator/admin route; suspended accounts blocked | Role-aware dashboard shell guards (`components/dashboard/dashboard-shell.tsx`) and redirects; role vs. server enforcement tested in the API smoke suite |
| **4. Compound search, filter, sort & pagination** | `GET /api/doctors` with department, fee range, location, mode, rating, verified, search, sort and `.skip()/.limit()` | `/doctors` catalog (`components/doctors/doctors-catalog.tsx`) with URL-synced filters, mobile filter drawer, sort dropdown and pagination controls |

Additional highlights: SSLCommerz sandbox integration + built-in sandbox checkout, jsPDF payment receipts & prescriptions, Gemini/rule-based AI triage, Google OAuth, dark mode, wishlist, support tickets and an ImgBB-backed avatar pipeline.

---

## Tech stack

- **Next.js 16.5.1** (App Router, Turbopack, Server/Client Components, route handlers for `sitemap.xml`/`robots.txt`, `useSearchParams` wrapped in Suspense)
- **React 19.3**, **TypeScript 5**
- **Tailwind CSS v4** with custom CareSync design tokens (warm cream, pine teal, coral, mint, sand) + `next-themes` dark mode
- **Manrope** + **Fraunces** via `next/font/google`
- **shadcn / Base UI** primitives + custom Button, Badge, Modal, ConfirmDialog, Spinner/Skeleton, Sonner toaster
- **motion** for landing page animations
- **lucide-react** icons
- **jspdf** for client-side PDF receipts and prescriptions
- **sonner** toasts everywhere — no `alert` / `confirm` / `prompt`

---

## Project structure

```
doctor/
├── app/
│   ├── layout.tsx, page.tsx, globals.css
│   ├── error.tsx, not-found.tsx, sitemap.ts, robots.ts
│   ├── doctors/ (catalog + dynamic [id] profile/booking)
│   ├── clinics/, how-it-works/, about/, contact/, ai-assistant/
│   ├── login/, register/, auth/callback/
│   ├── dashboard/ (layout, role router + patient/operator/admin pages)
│   ├── payment/ (success, fail, cancel)
│   └── profile/
├── components/
│   ├── home/ (hero, stats, departments, featured, AI promo, testimonials, CTA)
│   ├── doctors/ (catalog, doctor-detail)
│   ├── dashboard/ (shell, charts, headers + patient/operator/admin tabs)
│   ├── auth/, profile/, ai/, clinics/, contact/
│   ├── ui/ (button, badge, modal, confirm-dialog, spinner, sonner)
│   └── site-header, site-footer, site-chrome, theme-toggle, ...
├── lib/
│   ├── api.ts (fetch wrapper + auth token), auth-context.tsx, oauth.ts
│   ├── types.ts, constants.ts, format.ts, pdf.ts, utils.ts
├── public/images/ (specialist portraits + consultation imagery)
├── .env.example
└── package.json
```

---

## Getting started

### Prerequisites
- Node.js 20+ (tested on v24)
- The companion CareSync API running (see `../server/README.md`)

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
copy .env.example .env.local     # Windows
# cp .env.example .env.local     # macOS / Linux

# 3. Start the backend (from ../server)
#    npm run db      (terminal 1)
#    npm run seed    (terminal 2, once)
#    npm run dev     (terminal 2, forwards logs on :5000)

# 4. Run the frontend
npm run dev
```

Open **http://localhost:3000**.

### Environment variables

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express API, no trailing slash (default `http://localhost:5000`) |
| `NEXT_PUBLIC_SITE_URL` | Public URL of this client, used for canonical sitemap/robots URLs (default `http://localhost:3000`, production `https://caresync-health.vercel.app`) |

`.env.local` is git-ignored; only `.env.example` is committed. Secrets for payments, OAuth, Gemini and ImgBB live on the server, never in the browser bundle.

### Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js dev server (Turbopack) |
| `npm run build` | Production build (type-checked) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (Next.js config) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run format` | Prettier write |

---

## How the key flows work

### Booking & payment
1. Patient chooses a doctor, date and available slot on `/doctors/[id]` and submits phone/age/reason.
2. `POST /api/appointments` atomically reserves the slot for 30 minutes and returns a `pending` appointment with a `CS-XXXXXX` booking reference.
3. The client calls `POST /api/payments/init` and redirects to the returned `gatewayUrl`:
   - **Demo mode:** built-in CareSync Sandbox checkout (`/api/payments/demo-checkout`) with Pay / Fail / Cancel buttons.
   - **SSLCommerz mode:** hosted SSLCommerz sandbox/live checkout.
4. Success confirms the appointment and marks the slot booked; fail/cancel releases the slot. The user lands on `/payment/success`, `/payment/fail` or `/payment/cancel`.
5. Receipts and prescriptions are generated in the browser as branded PDFs via jsPDF.

### Google OAuth
The client sends the browser to `${API_URL}/api/auth/google`. After Google consent, the API redirects to `/auth/callback?token=…&new=0|1`; the callback page stores the JWT, loads the profile and routes the user to their role dashboard. If OAuth env vars are missing, the API returns a clear `login?error=google_not_configured` message which the UI displays as a toast.

### AI Health Assistant
`/ai-assistant` posts `{message, history}` to `POST /api/ai/chat`. Responses always include structured triage metadata (`urgency`, `recommendedDepartment`, `redFlags`, `suggestedDoctors`, `disclaimers`) rendered as cards beneath the assistant message, with emergency hotline links always visible.

### Dark mode & theming
`next-themes` toggles the `.dark` class on `<html>`; brand colors and surfaces are defined as CSS variables in `app/globals.css` and shared across cards, charts, modals and toasts.

---

## Deployment (Vercel + Render + Atlas)

### Backend first (Express + MongoDB Atlas)
Follow `../server/README.md` → **Deployment**. You need:
- MongoDB Atlas `MONGODB_URI`
- An API host (Render/Railway) with `API_URL`, `CLIENT_URL=https://caresync-health.vercel.app`, `JWT_SECRET`
- Seeded demo data (`npm run seed` against Atlas)
- Optional: Google OAuth redirect URI `{API_URL}/api/auth/google/callback`, SSLCommerz sandbox keys, Gemini key, ImgBB key

### Frontend (Vercel)
1. Import this repository in Vercel (framework preset: Next.js).
2. Set environment variables:
   - `NEXT_PUBLIC_API_URL=https://<your-api-host>`
   - `NEXT_PUBLIC_SITE_URL=https://caresync-health.vercel.app`
3. Deploy. The API's `EXTRA_ORIGINS`/`CLIENT_URL` must allow the Vercel domain.

---

## Quality checks

- `npx tsc --noEmit` — clean
- `npm run lint` — clean (0 errors, 0 warnings)
- `npm run build` — 23 routes compiled successfully (static + dynamic `/doctors/[id]`)
- API end-to-end smoke suite: `cd ../server && npm run smoke` — **64/64 checks passing**

---

## Notes & disclaimer

CareSync is an academic full-stack demonstration project for Fouad Al-Khateeb Hospital, Cox's Bazar. It is not an official hospital system and must not be used for real clinical decisions. Specialist profiles, schedules, ratings, reviews and payment records in the demo dataset are illustrative. The AI Health Assistant offers general navigation guidance only — it does not diagnose or prescribe. In an emergency call the hospital emergency line immediately.
