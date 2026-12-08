# MediSlot – Clinic Appointment Booking System

**MediSlot** is a full-stack MERN clinic appointment booking and consultation management system built for the **CHARUSAT B.Tech Semester 5 Advanced Web Development Frameworks (ITUE301) Practical Examination – Set B**.

---

## Technology Stack

- **Frontend:** React 18, Vite 5, React Router v6
- **Backend:** Node.js, Express.js 5
- **Database:** MongoDB, Mongoose 8
- **Authentication:** JSON Web Tokens (JWT) + bcrypt
- **Caching:** `node-cache` (60s TTL, `X-Cache` response header)
- **Background Processing:** Node.js `EventEmitter`

---

## Features

- **Patient Registration & Login:** Bcrypt password hashing, JWT (1-hour expiry), role enforced to `patient` on registration.
- **Doctor Listing & Availability:** Public doctor directory cached in memory (`node-cache`, 60s TTL) with cache invalidation when a doctor toggles their own availability.
- **Appointment Booking & Concurrency Safety:** Server-side slot validation, UTC midnight date normalization, backend fee calculation (20% discount rounded to nearest rupee for `video` visits), unique `MS...` appointment numbers, and database-level unique partial compound index (`{ doctorId: 1, date: 1, timeSlot: 1 }` where `active: true`) preventing simultaneous double booking.
- **Appointment Lifecycle & Ownership:** Patients view their own appointments (sorted newest first), filter by status and visit type, and cancel `booked` appointments (setting `active: false` to release the slot). Doctors can only update availability and advance status (`booked -> checked-in -> in-consultation -> completed`) for appointments assigned to their own doctor profile.
- **Lazy Loading & Asynchronous Reminders:** `DoctorPanel` is code-split via `React.lazy` and `Suspense`. Booking emits an `appointment-booked` event processed asynchronously (~2s SMS simulation) without blocking the HTTP `201` response.

---

## Folder Structure

```text
awdf_medislot_external/
├── backend/
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errors.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/index.js
│   ├── routes/
│   │   ├── appointments.js
│   │   ├── auth.js
│   │   └── doctors.js
│   ├── .env.example
│   ├── migrate-appointments.js
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── docs/
│   ├── screenshots/
│   └── [RollNo]_SetB_Report.pdf
├── .gitignore
└── README.md
```

---

## Setup & Installation

### 1. MongoDB Setup (Local or Atlas)

- **Local MongoDB:** Ensure MongoDB Server is running on `127.0.0.1:27017`.
- **MongoDB Atlas:** Create a cluster and copy the connection string (`mongodb+srv://...`) into `backend/.env` as `MONGO_URI`.

### 2. Environment Variables

- **Backend (`backend/.env`):** Copy `backend/.env.example` to `backend/.env`:
  ```env
  PORT=5000
  MONGO_URI=mongodb://127.0.0.1:27017/medislot
  JWT_SECRET=replace_with_a_long_random_string
  ```
- **Frontend (`frontend/.env`):** Copy `frontend/.env.example` to `frontend/.env`:
  ```env
  VITE_API_URL=http://localhost:5000/api/v1
  ```

### 3. Backend Installation & Start

```bash
cd backend
npm install
npm run migrate   # Backfills active flag and builds unique partial index safely
npm run seed      # Idempotent seed for 3 doctors and demo doctor user
npm start         # Starts API on http://localhost:5000
```

### 4. Frontend Installation & Start

```bash
cd frontend
npm install
npm run dev       # Starts Vite dev server (http://localhost:5173)
npm run build     # Production build into dist/
```

---

## Demo Credentials

- **Doctor Account (seeded):** `doctor@medislot.test` / `doctor123` (linked to **Dr. Asha Mehta**)
- **Patient Account:** Register via `POST /api/v1/auth/register` with JSON body:
  ```json
  {
    "name": "Test Patient",
    "email": "p@test.com",
    "password": "secret1",
    "phone": "9876543210"
  }
  ```

---

## API Endpoints (`/api/v1`)

| Method | Endpoint | Access Level | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public | Register a new patient (ignores client-supplied `role`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1-hour JWT |
| `GET` | `/api/v1/doctors` | Public | List doctors (cached 60s with `X-Cache` header) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor (profile owner) | Toggle own availability and invalidate cache |
| `POST` | `/api/v1/appointments` | Patient | Book an appointment (`201`, `409` on duplicate slot) |
| `GET` | `/api/v1/appointments/my` | Patient | List own appointments sorted newest date first |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Appointment owner | Cancel a `booked` appointment and release slot |
| `PATCH` | `/api/v1/appointments/:id/status` | Assigned doctor | Advance status one step (`booked -> checked-in -> in-consultation -> completed`) |

---

## Richardson Maturity Model: Level 2

Resources have their own URIs (`/doctors`, `/appointments`) and use standard HTTP verbs (`GET`, `POST`, `PATCH`) with meaningful status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`).
It is not Level 3 because responses carry no hypermedia (HATEOAS) control links.

---

## Bundle Size Measurement (`npm run build`)

| Build | Main JS size | Separate DoctorPanel chunk |
|---|---|---|
| Before lazy loading | 169.82 kB (gzip: 55.39 kB) | — (bundled in main JS) |
| After lazy loading | 170.84 kB (gzip: 55.87 kB) | 0.21 kB (`DoctorPanel-zpNhc1Oa.js`, gzip: 0.18 kB) |

*(Note: `DoctorPanel` is split into its own lazy chunk `DoctorPanel-zpNhc1Oa.js`; the ~1.02 kB difference in the main entry reflects Vite's dynamic-import preload helper because `DoctorPanel` itself is currently a lightweight component.)*

---

## `GET /api/v1/doctors` Cache Response Time

| Request | MISS (ms) | HIT (ms) |
|---|---:|---:|
| 1 | 3.91 | 3.51 |
| 2 | 5.54 | 2.33 |
| 3 | 6.07 | 1.77 |
| **Average** | **5.17** | **2.54** |

**Interpretation:** Serving the doctor list from `node-cache` (`HIT`) reduced average response time by ~51% (from 5.17 ms to 2.54 ms) by eliminating the MongoDB query on repeated reads.

---

## Scaling Analysis (3 Backend Instances)

Behind three backend instances, each process maintains its own in-memory `node-cache`, so invalidating one instance leaves the other two serving stale doctor availability for up to 60 seconds; replacing `node-cache` with a shared **Redis** cache ensures immediate cross-instance consistency. Similarly, an in-process `EventEmitter` is neither shared across instances nor durable if a process crashes, so background reminders should move to a durable message queue such as **BullMQ** or **RabbitMQ**. To prevent two instances from simultaneously passing the application-level `findOne` check and double-booking the same slot, the database enforces a **unique partial compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` where `active: true` (returning HTTP `409` on duplicate key `11000`). Externalizing cache and background jobs keeps all backend instances **stateless** (alongside stateless JWT authentication), allowing horizontal scaling behind a load balancer.
