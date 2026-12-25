# Stageva

Information about folk performance planning is often scattered or difficult for learners to explore in one place. **Stageva** is a full-stack web application that brings folk performance traditions, instruments, costumes, stage formations, practical stagecraft guides, and interactive rehearsal planning into a single workspace.

## Tech Stack

- **Frontend:** React.js (Vite), HTML5, Modular CSS, JavaScript, React Router DOM, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose, CORS, Morgan, dotenv
- **Database:** MongoDB

## Project Structure

```text
stageva/
├── client/                  # React.js frontend
│   ├── index.html
│   ├── vite.config.js       # Proxies /api to http://localhost:5000
│   └── src/
│       ├── components/      # Reusable common, folk, and planner components
│       ├── hooks/           # Custom hooks (useAsync, useDebounce)
│       ├── pages/           # Route views (Home, Explore, Detail, Planner, Guides)
│       ├── services/        # Modular API service layer
│       └── styles/          # Design tokens, global reset, responsive layout CSS
├── server/                  # Node.js + Express.js backend
│   ├── .env.example
│   └── src/
│       ├── config/          # Environment & MongoDB connection
│       ├── controllers/     # Route business logic
│       ├── middleware/      # Validation & centralized error handling
│       ├── models/          # Mongoose schemas (FolkForm, PerformancePlan, StageGuide)
│       ├── routes/          # Express REST API routers
│       └── seed/            # Initial folk forms, plans, and stagecraft guides
└── package.json             # Workspace helper scripts
```

## Getting Started

### 1. Prerequisites

- Node.js 18+
- MongoDB running locally on `mongodb://127.0.0.1:27017/stageva` (or set `MONGO_URI` in `server/.env`)

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Configure Environment

Copy `server/.env.example` to `server/.env` (and optionally `client/.env.example` to `client/.env`) and adjust values if needed.

### 4. Run the Application

```bash
# Start both Express backend (port 5000) and React frontend (port 5173)
npm run dev
```

On first startup, the backend automatically seeds sample folk traditions, stagecraft guides, and starter performance plans if the database is empty. You can also seed manually:

```bash
npm run seed
```

## API Endpoints

- `GET /api/health` — Service & MongoDB connection status
- `GET /api/folk-forms` — List/search/filter folk traditions
- `GET /api/folk-forms/:identifier` — Get tradition details by ID or slug
- `POST /api/folk-forms` — Contribute a new folk tradition
- `GET /api/plans` — List/filter performance plans
- `POST /api/plans` — Create a performance plan (with auto-generated checklist)
- `GET /api/plans/:id` — Get full plan workspace
- `PATCH /api/plans/:id` — Update plan details
- `DELETE /api/plans/:id` — Delete a performance plan
- `POST/PATCH/DELETE /api/plans/:id/checklist...` — Manage checklist items
- `POST/DELETE /api/plans/:id/rehearsals...` — Manage rehearsal sessions
- `GET /api/resources/guides` — Browse stagecraft & learning guides
- `GET /api/resources/stats` — Platform summary metrics
