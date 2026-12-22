# HireBoard 🎯

> A full-stack job application tracker built with the MERN stack.

HireBoard helps job seekers log, track and manage their job applications in one place — from first application through interview rounds to offer or rejection. I built this while actively applying for internships, so the product serves a real, personal need.

---

## Features

- **User Authentication** — secure register/login with JWT and bcrypt password hashing
- **Application Tracking** — log every job application with company, role, status, priority, location, salary and job URL
- **Status Pipeline** — Applied → Screening → Interview → Offer → Rejected / Withdrawn
- **Interview Rounds** — log each interview round, record dates, notes and pass/fail outcome
- **Dashboard** — visual overview with a pie chart of status distribution and key metrics (total, response rate, offers, interviews)
- **Search & Filter** — search by company/role/location, filter by status and priority, sort by newest/oldest/company/date
- **Pagination** — 10 results per page with navigation controls
- **Responsive UI** — works on desktop and mobile

---

## Technologies Used

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 19, Vite 8, React Router v7       |
| Styling   | Tailwind CSS v4                         |
| Charts    | Recharts                                |
| Icons     | Lucide React                            |
| HTTP      | Axios                                   |
| Toasts    | React Hot Toast                         |
| Backend   | Node.js, Express.js                     |
| Database  | MongoDB, Mongoose                       |
| Auth      | JSON Web Tokens (JWT), bcryptjs         |
| Validation| express-validator                       |

---

## Application Architecture

```
hireboard/
├── server/                  # Express API
│   ├── config/
│   │   └── db.js            # MongoDB connection
│   ├── middleware/
│   │   ├── auth.js          # JWT protect middleware
│   │   └── errorHandler.js  # Global error handler
│   ├── models/
│   │   ├── User.js          # User schema (bcrypt hooks)
│   │   └── Application.js   # Application + interview rounds schema
│   ├── routes/
│   │   ├── auth.js          # POST /register, POST /login, GET /me
│   │   └── applications.js  # Full CRUD + stats + interview rounds
│   ├── .env                 # Environment variables
│   └── index.js             # Express app entry point
│
└── client/                  # React SPA
    └── src/
        ├── api/
        │   └── axios.js     # Axios instance with auth interceptors
        ├── components/
        │   ├── Navbar.jsx
        │   ├── PrivateRoute.jsx
        │   └── StatusBadge.jsx
        ├── context/
        │   └── AuthContext.jsx  # Auth state + login/register/logout
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   ├── Dashboard.jsx
        │   ├── Applications.jsx
        │   ├── ApplicationForm.jsx   # Create + Edit (shared)
        │   └── ApplicationDetail.jsx
        ├── App.jsx            # Routes
        └── main.jsx
```

---

## Setup & Installation

### Prerequisites

- Node.js v18+
- MongoDB running locally (or a MongoDB Atlas URI)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/hireboard.git
cd hireboard
```

### 2. Configure the server

```bash
cd server
```

Create a `.env` file (or update the existing one):

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/hireboard
JWT_SECRET=your_strong_jwt_secret_here
NODE_ENV=development
```

Install dependencies:

```bash
npm install
```

### 3. Install client dependencies

```bash
cd ../client
npm install
```

---

## Running the Application

### Start MongoDB

Make sure MongoDB is running locally:

```bash
# On Windows (if installed as a service)
net start MongoDB

# Or run directly
mongod
```

### Start the backend

```bash
cd server
npm run dev
```

The API will be available at `http://localhost:5000`.

### Start the frontend

```bash
cd client
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## API Endpoints

### Auth

| Method | Endpoint            | Description          | Access  |
|--------|---------------------|----------------------|---------|
| POST   | /api/auth/register  | Register new user    | Public  |
| POST   | /api/auth/login     | Login                | Public  |
| GET    | /api/auth/me        | Get current user     | Private |

### Applications

| Method | Endpoint                                  | Description              | Access  |
|--------|-------------------------------------------|--------------------------|---------|
| GET    | /api/applications                         | List all (filter/sort)   | Private |
| GET    | /api/applications/stats                   | Dashboard statistics     | Private |
| GET    | /api/applications/:id                     | Get single application   | Private |
| POST   | /api/applications                         | Create application       | Private |
| PUT    | /api/applications/:id                     | Update application       | Private |
| DELETE | /api/applications/:id                     | Delete application       | Private |
| POST   | /api/applications/:id/interviews          | Add interview round      | Private |
| PUT    | /api/applications/:id/interviews/:roundId | Update interview outcome | Private |

---

## Known Limitations

- No email notifications for upcoming interviews
- No file upload for resumes or offer letters
- Dashboard chart does not show month-over-month trends (would require a time-series aggregation)
- No password reset / forgot-password flow

---

## AI Development Experience (Code0)

This project was developed using the **Code0 VS Code Extension** by Frigga Cloud. Below are five specific tasks where Code0 assisted the development process.

### 1. Scaffolding the Express API structure

**Task:** Setting up the initial Express server with proper middleware, route separation, and a global error handler.

**How Code0 helped:** Code0 generated the initial server scaffold including CORS setup, the route registration pattern, and the centralized error handler that maps Mongoose errors (CastError, ValidationError, duplicate key) to clean HTTP responses.

**What I verified independently:** I traced through the error handler manually to confirm that a Mongoose `CastError` (bad ObjectId) correctly returns a 400 instead of 500. I also tested the CORS origin setting to ensure the React dev server on port 5173 could reach the API without preflight failures.

**Outcome:** A clean, production-structured Express app that handles errors consistently across all routes.

---

### 2. Designing the Mongoose Application schema

**Task:** Modelling the job application document with an embedded `interviewRounds` subdocument array.

**How Code0 helped:** Code0 suggested using an embedded subdocument array for interview rounds (rather than a separate collection) and explained the trade-off: embedding is appropriate here because rounds are always accessed in context of their parent application and the array will stay small.

**What I verified independently:** I confirmed that Mongoose's `.id()` subdocument method works correctly for updating a specific round by ID, and that `runValidators: true` on `findByIdAndUpdate` enforces the enum constraints on `status` and `priority`.

**Outcome:** A well-structured schema where `interviewRounds` are embedded documents with their own `_id`, enabling targeted updates via `PUT /api/applications/:id/interviews/:roundId`.

---

### 3. Building the MongoDB aggregation for dashboard statistics

**Task:** Computing the response rate and status distribution for the dashboard in a single API call.

**How Code0 helped:** Code0 generated the two aggregation pipelines — one grouping by `status` and another by `priority` — and suggested the formula for response rate: `(screening + interview + offer) / total * 100`.

**What I verified independently:** I inserted test documents with different statuses and checked the aggregation output against expected counts. I also confirmed that documents belonging to other users are excluded by the `$match: { user: userId }` stage.

**Outcome:** The `/api/applications/stats` endpoint returns accurate counts and a correct response rate, which the Dashboard consumes through `Promise.all` to load stats and recent applications in parallel.

---

### 4. Implementing the Axios interceptor for token management

**Task:** Automatically attaching the JWT to every request and redirecting to login on 401 responses.

**How Code0 helped:** Code0 generated the two-interceptor pattern: a request interceptor that reads the token from `localStorage` and sets the `Authorization` header, and a response interceptor that clears storage and redirects to `/login` on 401.

**What I verified independently:** I manually removed the token from localStorage in DevTools and made a request to a protected endpoint to confirm the interceptor caught the 401 and redirected without looping. I also confirmed that the request interceptor does not break requests to public endpoints (login/register) that return a fresh token.

**Outcome:** A single Axios instance used across all API calls with transparent auth handling — no component needs to manage headers manually.

---

### 5. Debugging the React Router v7 + Vite configuration

**Task:** The app was not rendering because the Vite template scaffolded a vanilla TypeScript project instead of a React one, and the entry point pointed to `main.ts` instead of `main.jsx`.

**How Code0 helped:** Code0 identified that the missing `@vitejs/plugin-react` and the wrong entry point in `index.html` were the two root causes, and generated the correct `vite.config.js` with both the React plugin and the Tailwind v4 `@tailwindcss/vite` plugin.

**What I verified independently:** I ran `npm run dev` and confirmed the React app mounted on `#root` with no console errors. I checked the Network tab to verify Tailwind utility classes were being applied by the Vite dev server.

**Outcome:** The dev server starts cleanly, React mounts correctly, and Tailwind v4 styles are applied without a separate PostCSS config file.

---

## Screenshots

### Login
![Login](screenshots/01-login.png)

### Dashboard
![Dashboard](screenshots/03-dashboard.png)

### Applications List
![Applications](screenshots/04-applications.png)

### Application Detail (with Interview Rounds)
![Application Detail](screenshots/06-application-detail.png)

### Add Application
![Add Application](screenshots/05-add-application.png)

---

## Author

**Vishal Rauto**  
Built as part of the Frigga Cloud Labs Software Developer Intern assessment.
