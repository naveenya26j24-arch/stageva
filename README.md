# Stageva — Folk Performance Explorer & Planner

Information about folk performance traditions and stage preparation is often scattered across regional archives, oral notes, and separate rehearsal sheets. **Stageva** brings folk performance discovery and production planning together in one clean, full-stack web application built with **React.js, HTML, CSS, JavaScript, Node.js, Express.js, and MongoDB**.

## Key Features

- **Folk Performance Explorer (`/explore`)**: Search and filter traditional folk art forms by region, category, difficulty, or instruments; view detailed guides covering origin history, cultural significance, costumes & props, rhythm/tempo, and stage formations (`/explore/:slug`).
- **Contribute Traditions**: Add new folk performance forms directly into MongoDB through a structured form modal.
- **Performance Planner (`/planner`)**: Create performance plans linked to any folk tradition with auto-generated preparation checklists, live readiness percentage tracking, rehearsal session logs, costume notes, and lighting/audio cues (`/planner/:id`).
- **Stagecraft & Learning Guides (`/resources`)**: Browse practical guides across Stagecraft, Costume & Props, Rhythm & Acoustics, Warm-Up & Injury Care, and Glossary terms, or add new guides.

## Tech Stack

- **Frontend**: React 18, React Router DOM, Vite, Lucide Icons, modular CSS (`variables.css`, `global.css`, `components.css`)
- **Backend**: Node.js, Express.js, Mongoose ODM, CORS, Morgan, dotenv
- **Database**: MongoDB (`FolkForm`, `PerformancePlan`, `StageGuide` collections)

## Project Structure

```text
stageva/
├── client/                  # React + Vite frontend
│   ├── index.html
│   ├── vite.config.js       # Proxies /api requests to Express backend
│   └── src/
│       ├── api/             # Centralized API client
│       ├── components/      # Modular reusable UI components (common, layout, folk, planner, resources)
│       ├── pages/           # Route-level pages (Home, Explorer, FolkDetail, Planner, PlanDetail, Resources)
│       └── styles/          # Design tokens, responsive grid & component styles
├── server/                  # Node.js + Express + MongoDB API
│   ├── src/
│   │   ├── config/          # Environment loader & MongoDB connection
│   │   ├── controllers/     # Route business logic
│   │   ├── middleware/      # Async wrapper & centralized error handler
│   │   ├── models/          # Mongoose schemas (FolkForm, PerformancePlan, StageGuide)
│   │   ├── routes/          # Modular Express routers (/api/folk-forms, /api/plans, /api/resources)
│   │   ├── seed/            # Initial cultural & stagecraft dataset + idempotent auto-seeder
│   │   ├── app.js           # Express app factory
│   │   └── index.js         # Server bootstrap & graceful shutdown
│   └── tests/               # Node test suite for API & MongoDB integration
└── package.json             # Workspace scripts (install:all, dev, build, seed, test)
```

## Getting Started

### Prerequisites

- **Node.js** v20+ and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/stageva`) or a MongoDB Atlas URI

### 1. Configure Environment

Copy `server/.env.example` to `server/.env` (and optionally `client/.env.example` to `client/.env`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/stageva
CLIENT_ORIGIN=http://localhost:5173
NODE_ENV=development
```

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Seed Database (Optional — also auto-seeds on first server start)

```bash
npm run seed
```

To reset and re-seed sample data:

```bash
npm --prefix server run seed -- --reset
```

### 4. Run Development Servers

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/health`

### 5. Build & Test

```bash
npm test      # Runs server integration tests
npm run build # Builds production React bundle in client/dist
```

## API Endpoints

- `GET /api/health` — API and MongoDB connection status
- `GET /api/overview` — Dashboard counts, featured folk forms, and recent plans
- `GET /api/folk-forms` — List/filter folk forms (`search`, `region`, `category`, `difficulty`, `featured`)
- `GET /api/folk-forms/:identifier` — Get folk form by slug or ID
- `POST /api/folk-forms` / `PUT /api/folk-forms/:id` / `DELETE /api/folk-forms/:id`
- `GET /api/plans` / `POST /api/plans` / `GET /api/plans/:id` / `PUT /api/plans/:id` / `DELETE /api/plans/:id`
- `POST /api/plans/:id/checklist` / `PATCH /api/plans/:id/checklist/:itemId` / `DELETE /api/plans/:id/checklist/:itemId`
- `POST /api/plans/:id/rehearsals` / `DELETE /api/plans/:id/rehearsals/:sessionId`
- `GET /api/resources` / `POST /api/resources`
