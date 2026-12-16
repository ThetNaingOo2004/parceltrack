# 📦 ParcelTrack — Mini Parcel & Status Tracker

A full-stack parcel management and tracking system designed to simplify parcel registration, delivery status management, and shipment tracking.

Built with **React, TypeScript, FastAPI, PostgreSQL, Redis, and Docker Compose**, ParcelTrack provides a responsive dashboard and RESTful API with validated delivery workflows and Redis-based caching.

---

## 🚀 Features

### Parcel Management
- Create new parcels with unique tracking numbers.
- Automatically assign `PENDING` status to new parcels.
- View parcel records in a structured dashboard.
- Retrieve detailed parcel information.
- Prevent duplicate tracking numbers.
- Validate required fields.

### Delivery Status Management
- Update parcel delivery statuses.
- Enforce valid status transitions.
- Prevent skipping or reversing delivery stages.
- Support parcel cancellation under defined conditions.
- Prevent updates to final statuses.

### Search, Filtering & Pagination
- List parcels with pagination.
- Filter parcels by delivery status.
- View individual parcel details.

### Performance & Reliability
- Redis caching for parcel detail requests.
- Automatic cache invalidation after parcel updates.
- PostgreSQL persistent data storage.
- Database migrations using Alembic.
- Backend health-check endpoint.

### User Interface
- Responsive React dashboard.
- Parcel creation form.
- Status indicators.
- Loading, error, and success feedback.
- Pagination and status filtering.

### Developer Experience
- RESTful API built with FastAPI.
- Interactive Swagger documentation.
- Docker Compose deployment.
- Backend automated tests using Pytest.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 |
| Programming Language | TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS v4 |
| Icons | Lucide React |
| Backend | Python, FastAPI |
| Data Validation | Pydantic |
| ORM | SQLAlchemy |
| Database | PostgreSQL 17 |
| Cache | Redis 7 |
| Database Migrations | Alembic |
| Testing | Pytest, HTTPX |
| Containerization | Docker |
| Orchestration | Docker Compose |
| Web Server | Nginx |

---

## 📁 Project Structure

```text
parceltrack/
│
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py
│   │   │   ├── database.py
│   │   │   └── redis.py
│   │   │
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── parcel.py
│   │   │
│   │   ├── schemas/
│   │   │   └── parcel.py
│   │   │
│   │   ├── routers/
│   │   │   └── parcels.py
│   │   │
│   │   ├── services/
│   │   │   ├── cache_service.py
│   │   │   └── parcel_service.py
│   │   │
│   │   ├── tests/
│   │   │   ├── conftest.py
│   │   │   ├── test_parcels.py
│   │   │   └── test_status.py
│   │   │
│   │   └── main.py
│   │
│   ├── migrations/
│   ├── Dockerfile
│   ├── requirements.txt
│   └── alembic.ini
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── services/
│   │   │   └── api.ts
│   │   ├── types/
│   │   │   └── parcel.ts
│   │   ├── App.tsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.tsx
│   │
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.ts
│
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

Make sure you have installed:

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/)

Docker Desktop should be running before starting the application.

### 1. Clone the Repository

```bash
git clone https://github.com/ThetNaingOo2004/parceltrack.git
```

Navigate into the project:

```bash
cd parceltrack
```

### 2. Configure Environment Variables

Create your local environment file from the example:

**Windows CMD:**

```cmd
copy .env.example .env
```

**Linux/macOS:**

```bash
cp .env.example .env
```

Review the `.env` file and configure the database credentials and application settings as needed.

Do not commit your real `.env` file to GitHub.

### 3. Build and Start All Services

Run:

```bash
docker compose up --build -d
```

Docker Compose automatically starts:

1. React frontend
2. FastAPI backend
3. PostgreSQL database
4. Redis cache

Database migrations are applied automatically when the backend starts.

### 4. Verify Running Containers

```bash
docker compose ps
```

Check backend logs:

```bash
docker compose logs backend
```

Check frontend logs:

```bash
docker compose logs frontend
```

### 5. Access the Application

| Service | URL |
|---|---|
| ParcelTrack Dashboard | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| Swagger API Documentation | http://localhost:8000/api/docs |
| ReDoc API Documentation | http://localhost:8000/api/redoc |
| Backend Health Check | http://localhost:8000/health |

### 6. Stop the Application

```bash
docker compose down
```

This stops and removes containers while preserving named database volumes.

To remove containers and persistent database data as well:

```bash
docker compose down -v
```

**Warning:** The `-v` option permanently deletes the Compose-managed database and Redis volumes.

---

## 🔄 Parcel Status Workflow

ParcelTrack enforces a controlled delivery lifecycle.

### Standard Delivery Flow

```text
PENDING
   |
   v
PACKED
   |
   v
SHIPPED
   |
   v
DELIVERED
```

### Cancellation Rules

A parcel can be cancelled only when its current status is:

- `PENDING`
- `PACKED`

The following statuses are final:

- `DELIVERED`
- `CANCELLED`

The system rejects invalid transitions, including skipping stages, moving backwards, and updating final statuses.

---

## 🔌 REST API Documentation

**Base URL:**

```text
http://localhost:8000/api/v1
```

### Available Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/parcels` | Create a new parcel |
| GET | `/parcels` | Retrieve parcels with pagination |
| GET | `/parcels/{parcel_id}` | Retrieve parcel details |
| PATCH | `/parcels/{parcel_id}/status` | Update parcel status |

### 1. Create a Parcel

**POST** `/parcels`

Request:

```json
{
  "tracking_number": "PKG-2026-001",
  "sender_name": "John Smith",
  "receiver_name": "Jane Doe",
  "destination": "Bangkok, Thailand"
}
```

A successful request creates a parcel with the initial status `PENDING`.

### 2. Retrieve All Parcels

**GET** `/parcels`

Example:

```text
GET /api/v1/parcels?page=1&limit=10
```

### 3. Filter Parcels by Status

**GET** `/parcels`

Example:

```text
GET /api/v1/parcels?status=PENDING
```

Supported statuses:

```text
PENDING
PACKED
SHIPPED
DELIVERED
CANCELLED
```

### 4. Retrieve Parcel Details

**GET** `/parcels/{parcel_id}`

Returns the details of a parcel using its UUID.

### 5. Update Parcel Status

**PATCH** `/parcels/{parcel_id}/status`

Request:

```json
{
  "status": "PACKED"
}
```

The API validates the requested transition before updating the database.

---

## 🗄️ Database Design

ParcelTrack uses PostgreSQL to persist parcel information.

### Parcel Entity

| Field | Description |
|---|---|
| `id` | Unique UUID identifier |
| `tracking_number` | Unique parcel tracking number |
| `sender_name` | Parcel sender |
| `receiver_name` | Parcel receiver |
| `destination` | Delivery destination |
| `status` | Current parcel delivery status |
| `created_at` | Parcel creation timestamp |
| `updated_at` | Last update timestamp |

### Database Migrations

Alembic manages database schema migrations.

To apply migrations manually:

```bash
cd backend
alembic upgrade head
```

---

## ⚡ Redis Caching

Redis is used to improve parcel detail retrieval performance.

### Caching Strategy

1. A client requests parcel details.
2. The backend checks Redis for the parcel's cached data.
3. If cached data exists, it is returned.
4. Otherwise, the backend retrieves the parcel from PostgreSQL.
5. The retrieved data is stored in Redis with a configurable expiration time.
6. When parcel details are updated, the corresponding cached entry is invalidated.

The cache expiration is controlled through the `CACHE_TTL` environment variable.

---

## 🧪 Testing

The backend uses Pytest and FastAPI's TestClient for automated API testing.

### Run Tests Locally

Navigate to the backend directory:

```bash
cd backend
```

Activate the virtual environment if you have one:

**Windows CMD:**

```cmd
venv\Scripts\activate.bat
```

Install dependencies:

```bash
python -m pip install -r requirements.txt
```

Run the tests:

```bash
python -m pytest app/tests/ -v
```

### Test Coverage

The current verified test run passed 11 tests covering:

- Parcel creation.
- Duplicate tracking number validation.
- Required field validation.
- Parcel retrieval.
- Nonexistent parcel handling.
- Pagination.
- Status filtering.
- Valid status progression.
- Invalid status transitions.
- Parcel cancellation.
- Final status restrictions.

**Latest verified result: 11 passed.**

---

## 🔐 Environment Configuration

The application uses environment variables for configuration.

| Variable | Description |
|---|---|
| `APP_NAME` | Application name |
| `APP_ENV` | Application environment |
| `DEBUG` | Debug mode |
| `POSTGRES_DB` | PostgreSQL database name |
| `POSTGRES_USER` | PostgreSQL username |
| `POSTGRES_PASSWORD` | PostgreSQL password |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |
| `CACHE_TTL` | Redis cache expiration in seconds |

See `.env.example` for the configuration template.

---

## 👨‍💻 Author

**Thet Naing Oo**

- GitHub: [@ThetNaingOo2004](https://github.com/ThetNaingOo2004)
- Project Repository: [ParcelTrack](https://github.com/ThetNaingOo2004/parceltrack)

---

## 📄 Assignment

Developed as a technical assignment for **Fakduey Logistics & Digital Platform Co., Ltd.**

**Project:** Mini Parcel & Status Tracker

**Objective:** Build a full-stack parcel management application with a REST API, relational database, caching layer, and containerized deployment.

---

*Built with React, FastAPI, PostgreSQL, Redis, and Docker.*
