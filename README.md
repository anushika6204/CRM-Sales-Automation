# ClientSphere

ClientSphere is a working monorepo prototype for an enterprise CRM and sales automation platform. It includes a responsive Next.js dashboard, an Express business API, a FastAPI analytics/import service, a Redis/BullMQ worker, PostgreSQL schema, Docker Compose, tests, API documentation, and CI configuration.

## Prerequisites

- Node.js 20+
- npm 10+
- Python 3.11+
- Docker Desktop (optional but recommended)

## Local setup

```powershell
Copy-Item .env.example .env
npm install --prefix apps/api
npm install --prefix apps/web
python -m pip install -r apps/intelligence/requirements.txt
```

### Run the frontend

```powershell
npm --prefix apps/web run dev
```

Open http://localhost:3000.

### Run the business API

```powershell
npm --prefix apps/api run dev
```

API: http://localhost:4000
Health: http://localhost:4000/health/live

### Run the intelligence service

```powershell
cd apps/intelligence
python -m uvicorn main:app --reload --port 8000
```

API documentation: http://localhost:8000/docs

### Run the full stack

```powershell
docker compose up --build
```

Initialize PostgreSQL with `database/schema.sql`. The Docker Compose setup provides PostgreSQL and Redis; it also starts all application containers.

## Tests

```powershell
npm --prefix apps/api test
python -m pytest apps/intelligence/test_main.py
npm --prefix apps/web run build
```

The API tests cover pagination, validation, missing records, and health checks. FastAPI tests cover forecast calculations and import validation.

## Architecture

- **Next.js** owns presentation and browser interactions.
- **Express** owns CRM workflows and mutable business records.
- **FastAPI** owns lead validation and reproducible sales analytics.
- **PostgreSQL** is the system of record.
- **Redis/BullMQ** owns retryable asynchronous automation jobs.
- The services communicate through versioned REST APIs and use explicit idempotency keys for webhook events.

See `docs/architecture.md`, `docs/assessment-evidence.md`, `docs/openapi.yaml`, and `database/schema.sql`.

## Data and security

All supplied data is synthetic. Secrets must come from environment variables and are never committed. The prototype uses a demo organization context and explicitly documents that JWT/refresh-token and database persistence remain integration work when deployed.

## Project structure

```text
apps/
  web/          Next.js CRM interface
  api/          Express business API
  intelligence/ FastAPI import and analytics service
  worker/       BullMQ automation worker
database/       PostgreSQL schema
docs/           Architecture and assessment evidence
postman/        Postman collection
.github/workflows/
                CI pipeline
```
