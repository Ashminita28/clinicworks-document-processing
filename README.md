# Clinic Works Document Processing

Clinical document processing on Azure: upload a PDF, classify it as Blood Pressure or HbA1c, extract the measure, store the result in PostgreSQL and view it on a dashboard. See [docs/architecture.md](docs/architecture.md) and [docs/day-wise-plan.md](docs/day-wise-plan.md).


# Architecture Diagram 
![alt text](Architecture.png)

| Folder | What it is |
|---|---|
| `frontend/` | React + TypeScript + Vite dashboard (upload, Processed Documents, Retry) |
| `backend/` | Express + TypeScript API |
| `azure_function/` | Azure Functions (processing logic) |
| `backend/db/schema.sql` | PostgreSQL schema |
| `docker-compose.yml` | Local PostgreSQL; with `--profile app` also the backend and the frontend |

## Run locally

Requires Node 22 and Docker.

```bash
# 1. Database (applies backend/db/schema.sql on first start)
docker compose up -d

# 2. Backend on http://localhost:3000
cd backend
cp .env.example .env       
npm install
npm run dev

# 3. Frontend with live reload on http://localhost:5173 (calls the backend through the Vite proxy)
cd frontend
npm install
npm run dev
```

Without the Logic App (`LOGIC_APP_TRIGGER_URL` empty), uploads are stored and stay `Pending`.

## Run in containers

```bash
docker compose --profile app up --build   # http://localhost:8080
```

`backend/` and `frontend/` each have their own Dockerfile and are deployed separately. See [docs/deployment.md](docs/deployment.md).
