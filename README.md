# Pravin Kumar — Portfolio Website with CMS

A full portfolio site built in **React** (per the assignment brief), backed by a
**Node.js + Express REST API** that lets you manage Projects, Skills, and Blog
posts from an Admin dashboard — no code changes needed to update content.

## Structure

```
portfolio-cms/
├── frontend-react/      # ⭐ React app (use this one — matches the assignment brief)
│   ├── src/
│   │   ├── pages/        Home, About, Skills, Projects, Blog, Contact, Login, Admin
│   │   ├── components/   Navbar, Footer, ProtectedRoute, ItemModal
│   │   ├── AuthContext.jsx   JWT session state via React Context
│   │   ├── api.js        fetch wrapper for the backend REST API
│   │   ├── App.jsx       React Router routes
│   │   └── style.css     shared theme (same dark/purple design)
│   └── package.json
├── frontend/            # Plain HTML/CSS/JS version (kept as a static-only alternative)
└── backend/             # Node.js + Express REST API
    ├── server.js
    ├── db.js             JSON-file data layer (swap for MongoDB later)
    ├── middleware/auth.js
    ├── routes/{auth.js, contact.js, crudFactory.js}
    ├── data/db.json       Seed data (users, projects, skills, blog, messages)
    └── package.json
```

## Run the backend (REST API)

```bash
cd backend
npm install
npm start
```

The API runs at `http://localhost:5000`. Health check: `GET /api/health`.

### API Endpoints

| Method | Endpoint              | Auth | Description                 |
|--------|-----------------------|------|------------------------------|
| POST   | /api/auth/register    | No   | Create an admin account      |
| POST   | /api/auth/login       | No   | Login, returns JWT           |
| GET    | /api/projects         | No   | List projects                |
| POST   | /api/projects         | Yes  | Create project                |
| PUT    | /api/projects/:id     | Yes  | Update project                |
| DELETE | /api/projects/:id     | Yes  | Delete project                |
| GET/POST/PUT/DELETE | /api/skills | mixed | Same pattern as projects |
| GET/POST/PUT/DELETE | /api/blog    | mixed | Same pattern as projects |
| POST   | /api/contact          | No   | Visitor submits contact form |
| GET    | /api/contact          | Yes  | Admin views messages          |

`Yes` routes require header: `Authorization: Bearer <token>`.

### Demo admin login
```
Email:    admin@pravin.dev
Password: admin123
```

## Run the React frontend

```bash
cd frontend-react
npm install
npm run dev
```

Opens at `http://localhost:5173`. Pages fetch content from
`http://localhost:5000/api` (make sure the backend is running). If the backend
isn't reachable, pages fall back to built-in demo data so the site still
displays correctly.

To build for production: `npm run build` → static files land in `dist/`.

## Run the plain HTML/CSS/JS frontend (optional alternative)

Open `frontend/index.html` directly in a browser, or serve with `npx serve frontend`.
Same design, same backend, no build step — useful if you need a zero-dependency
static version.

## Notes

- Passwords are hashed with bcrypt; sessions use JWT (7-day expiry).
- Data is stored in `backend/data/db.json` — swap `db.js` for a MongoDB/Postgres
  connector later without touching any route logic.
- The React app uses React Router for pages, Context API for auth/session state,
  and plain `fetch` calls (via `src/api.js`) for all CMS API communication.

