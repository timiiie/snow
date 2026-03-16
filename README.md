# Snow — IT Management Portal

A full-stack IT management portal built with React + Hono + PostgreSQL, fully containerised with Docker.

## Stack

| Layer    | Technology                            |
|----------|---------------------------------------|
| Frontend | React 18, TypeScript, Vite, nginx     |
| Backend  | Hono (Node 22), Drizzle ORM, Zod      |
| Database | PostgreSQL 17                         |
| Auth     | JWT (HS256, 8 h expiry) + bcrypt      |
| Runtime  | Docker Compose                        |

---

## Quick start — server deployment

### 1. Prerequisites

- Docker ≥ 24 installed on the server
- Docker Compose plugin **or** `docker-compose` v2

```bash
# Verify
docker --version
docker compose version   # or: docker-compose --version
```

### 2. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/snow.git
cd snow
```

### 3. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set real values:

```env
DB_PASSWORD=your_strong_db_password
JWT_SECRET=your_secret_at_least_32_characters_long
CORS_ORIGIN=http://your-server-ip-or-domain
PORT=80
```

> **Never commit `.env` to version control.**

### 4. Run

```bash
docker compose up -d
```

This builds and starts three containers:

| Container  | Exposes        | Description                          |
|------------|----------------|--------------------------------------|
| `db`       | internal only  | PostgreSQL 17 with a named volume    |
| `api`      | internal :3001 | Hono REST API                        |
| `frontend` | host `PORT`    | nginx serving the React build + proxy|

The frontend is available at `http://your-server-ip` (or whatever `PORT` you set).
API calls from the browser route through nginx at `/api/*` — no ports to expose separately.

### 5. Run database migrations & seed (first time only)

```bash
# Migrations
docker compose exec api node -e "
  const { drizzle } = await import('drizzle-orm/postgres-js');
  console.log('Run: npm run db:migrate from the api/ directory locally');
"

# Easier: run from your local machine pointing at the server DB
DATABASE_URL=postgresql://snow:YOUR_DB_PASSWORD@YOUR_SERVER_IP:5432/snow \
  npm run api:migrate

# Optional seed data
DATABASE_URL=postgresql://snow:YOUR_DB_PASSWORD@YOUR_SERVER_IP:5432/snow \
  npm run api:seed
```

> If you prefer to run migrations inside the container, temporarily expose port 5432 in `docker-compose.yml`, run the migration, then remove it.

### 6. Stop / restart

```bash
docker compose down          # stop (data preserved in volume)
docker compose down -v       # stop + wipe database volume
docker compose restart api   # restart a single service
```

### 7. Pull latest code and redeploy

```bash
git pull
docker compose up -d --build
```

---

## Local development (without Docker)

### Prerequisites
- Node 22+
- PostgreSQL running locally or a cloud DB (Neon, Supabase, etc.)

### Frontend

```bash
npm install
npm run dev          # http://localhost:5173
```

### API

```bash
cp api/.env.example api/.env
# Fill in DATABASE_URL, JWT_SECRET in api/.env

cd api
npm install
npm run db:migrate
npm run dev          # http://localhost:3001
```

### Convenience scripts from project root

```bash
npm run api:dev      # start API dev server
npm run api:migrate  # run DB migrations
npm run api:seed     # seed sample data
```

---

## API routes

All routes require `Authorization: Bearer <token>` except `/auth/login`.

| Method | Path                                    | Description                  |
|--------|-----------------------------------------|------------------------------|
| POST   | `/auth/login`                           | Login → JWT token            |
| GET    | `/auth/me`                              | Current user from token      |
| GET    | `/documents`                            | List documents               |
| POST   | `/documents`                            | Create document              |
| PUT    | `/documents/:id`                        | Update document              |
| DELETE | `/documents/:id`                        | Delete document              |
| POST   | `/documents/:id/versions`               | Snapshot current version     |
| POST   | `/documents/:id/restore/:versionId`     | Restore a version            |
| GET    | `/passwords` + `/passwords/folders`     | Credentials CRUD             |
| GET    | `/locations`                            | Locations CRUD               |
| GET    | `/contacts`                             | Contacts CRUD                |
| GET    | `/checklists`                           | Checklists + task toggle     |
| GET    | `/config-items`                         | Configuration items CRUD     |
| GET    | `/audit-log`                            | Audit log (paginated)        |
| GET    | `/users`                                | Users (admin/manager only)   |

Health check: `GET /health` — returns `{ status: "ok" }` (no auth required).

---

## Environment variables

### docker-compose (`.env` at project root)

| Variable      | Default                                      | Description                        |
|---------------|----------------------------------------------|------------------------------------|
| `DB_PASSWORD` | `snow_dev_password`                          | PostgreSQL password                |
| `JWT_SECRET`  | `change-me-in-production-at-least-32-chars!!`| JWT signing secret (change this!)  |
| `CORS_ORIGIN` | `http://localhost`                           | Allowed CORS origin                |
| `PORT`        | `80`                                         | Host port for the frontend         |

### API only (`api/.env` for local dev)

| Variable       | Required | Description                        |
|----------------|----------|------------------------------------|
| `DATABASE_URL` | ✓        | PostgreSQL connection string       |
| `JWT_SECRET`   | ✓        | JWT signing secret                 |
| `PORT`         | –        | API port (default 3001)            |
| `CORS_ORIGIN`  | –        | Frontend origin (default localhost)|

---

## Project structure

```
snow/
├── src/                  # React frontend
│   ├── components/       # All page components
│   ├── contexts/         # AppContext (toasts, auth, audit)
│   └── styles.css
├── api/                  # Hono backend
│   ├── src/
│   │   ├── db/           # Drizzle schema, migrations, seed
│   │   ├── middleware/   # JWT auth middleware
│   │   └── routes/       # Route handlers
│   └── Dockerfile
├── Dockerfile            # Frontend multi-stage build
├── nginx.conf            # nginx SPA + API proxy config
├── docker-compose.yml    # Orchestrates frontend + api + db
└── .env.example          # Environment variable template
```
