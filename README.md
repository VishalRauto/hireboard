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

This project was built using the **Code0 VS Code Extension** by Frigga Cloud. Below are five places where I used it during development.

---

### 1. Setting up the Express server structure

When I started the backend I wasn't sure how to structure a proper Express app — I'd done small projects before but nothing with separate route files, middleware and a centralised error handler. I asked Code0 to help scaffold the basic structure and it generated the initial `index.js` with CORS, the route registration pattern, and a global error handler.

The error handler it generated was more complete than I expected — it mapped Mongoose-specific errors like `CastError` and duplicate key to proper HTTP status codes. I went through each case manually to understand what triggered them. For example I tested the `CastError` case by sending a request with a bad ObjectId (`/api/applications/abc123`) and confirmed it returned a 400 instead of crashing with a 500. I also had to adjust the CORS origin to point to Vite's port (5173) since the default was 3000.

---

### 2. Designing the Application schema with embedded interview rounds

I initially had interview rounds as a separate MongoDB collection, but that felt like overkill — you'd always need rounds in context of their application anyway. I described this to Code0 and it suggested using an embedded subdocument array instead, which made more sense.

What I had to figure out myself was how to update a specific round by ID. Code0 showed me Mongoose's `.id()` method on subdocument arrays, which I hadn't used before. I tested it by adding a round, grabbing its `_id` from the response, and hitting the `PUT /interviews/:roundId` endpoint to change the outcome — confirmed it updated only that round and not the whole document.

---

### 3. The dashboard stats aggregation

The dashboard needed to show total applications, a breakdown by status, and a response rate percentage. I knew MongoDB had aggregation pipelines but I'd only ever done basic queries. Code0 generated the two `\` pipelines and explained the response rate formula: applications in screening, interview or offer divided by total.

I verified this by adding test data with known statuses and manually calculating what the percentages should be. One thing I caught was that the aggregation was running without a `\` on `user`, so it was counting all users' applications — I added the user filter and it fixed it.

---

### 4. Axios interceptors for auth

I had a problem where after logging out and back in, the old token was still being sent on some requests. The root cause was that I was setting the Authorization header once at startup instead of reading it on every request.

Code0 suggested the interceptor pattern — a request interceptor that reads from `localStorage` each time, and a response interceptor that handles 401s globally. I initially had the response interceptor in a separate file and it wasn't being imported, so the redirect to login wasn't working. Once I moved it into the main axios file it worked. I tested it by manually removing the token from DevTools storage and making an API call — it redirected correctly.

---

### 5. Debugging the Vite + React setup

The `create-vite` command scaffolded a vanilla TypeScript template instead of React (the `--template react` flag didn't work as expected). The app was mounting on `#app` instead of `#root` and `main.jsx` wasn't being picked up at all.

I described the error to Code0 and it spotted two things: the entry point in `index.html` was pointing to `main.ts`, and there was no `@vitejs/plugin-react` in the config. It also flagged that Tailwind v4 uses `@import "tailwindcss"` instead of the old `@tailwind base/components/utilities` directives, which I would have spent a while debugging on my own. After fixing both, the app came up correctly.

---

> **Note:** I can explain and walk through every part of this codebase. The AI helped me move faster but I read and understood each piece before using it.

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
