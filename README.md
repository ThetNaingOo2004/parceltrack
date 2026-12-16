\# ParcelTrack — Mini Parcel \& Status Tracker



A full-stack parcel management and tracking application built with React, TypeScript, FastAPI, PostgreSQL, and Redis. The system allows users to create parcels, track their delivery status, and manage parcel records through a responsive dashboard and REST API.



\## Features



\- Create parcels with unique tracking numbers.

\- Automatically assign `PENDING` status to new parcels.

\- View parcel records with pagination.

\- Filter parcels by delivery status.

\- View individual parcel details.

\- Update parcel delivery statuses with transition validation.

\- Prevent duplicate tracking numbers.

\- Cache parcel details using Redis.

\- Automatically invalidate cached details after updates.

\- Interactive API documentation with Swagger UI.

\- Docker Compose deployment.



\## Technology Stack



| Layer | Technology |

|---|---|

| Frontend | React, TypeScript, Vite |

| Styling | Tailwind CSS v4 |

| Backend | Python, FastAPI |

| Database | PostgreSQL 17 |

| Cache | Redis 7 |

| ORM | SQLAlchemy |

| Validation | Pydantic |

| Migrations | Alembic |

| Testing | Pytest, HTTPX |

| Deployment | Docker, Docker Compose |

| Web Server | Nginx |



\## Project Structure



```text

parceltrack/

├── backend/

│   ├── app/

│   │   ├── core/

│   │   ├── models/

│   │   ├── schemas/

│   │   ├── routers/

│   │   ├── services/

│   │   └── tests/

│   ├── migrations/

│   ├── Dockerfile

│   └── requirements.txt

├── frontend/

│   ├── src/

│   │   ├── services/

│   │   └── types/

│   ├── Dockerfile

│   └── nginx.conf

├── .env.example

├── .gitignore

├── docker-compose.yml

└── README.md

```



\## Getting Started



\### Prerequisites



\- Docker Desktop

\- Docker Compose

\- Git



\### 1. Clone the repository



```bash

git clone YOUR\_GITHUB\_REPOSITORY\_URL

cd parceltrack

```



\### 2. Configure environment variables



Copy the example environment file:



\*\*Windows CMD:\*\*

```cmd

copy .env.example .env

```



\*\*Linux/macOS:\*\*

```bash

cp .env.example .env

```



Update the environment variables if necessary. Use a secure password for production.



\### 3. Start the application



```bash

docker compose up --build -d

```



Docker Compose starts all four services:



\- React frontend

\- FastAPI backend

\- PostgreSQL database

\- Redis cache



\### 4. Access the application



| Service | URL |

|---|---|

| Frontend Dashboard | http://localhost:5173 |

| Backend API | http://localhost:8000 |

| Swagger Documentation | http://localhost:8000/api/docs |

| ReDoc Documentation | http://localhost:8000/api/redoc |

| Backend Health Check | http://localhost:8000/health |



\### 5. Check service status



```bash

docker compose ps

```



\### 6. Stop the application



```bash

docker compose down

```



To stop the containers without deleting persistent database volumes, do not add `-v`.



\## API Endpoints



Base URL: `http://localhost:8000/api/v1`



| Method | Endpoint | Description |

|---|---|---|

| POST | `/parcels` | Create a parcel |

| GET | `/parcels` | List parcels with pagination |

| GET | `/parcels/{parcel\_id}` | Get parcel details |

| PATCH | `/parcels/{parcel\_id}/status` | Update parcel status |



\### Example: Create a Parcel



\*\*POST\*\* `/parcels`



```json

{

&#x20; "tracking\_number": "PKG-2026-001",

&#x20; "sender\_name": "John Smith",

&#x20; "receiver\_name": "Jane Doe",

&#x20; "destination": "Bangkok, Thailand"

}

```



New parcels are automatically assigned the `PENDING` status.



\### Example: Update Parcel Status



\*\*PATCH\*\* `/parcels/{parcel\_id}/status`



```json

{

&#x20; "status": "PACKED"

}

```



\### Example: Filter and Paginate



```text

GET /parcels?page=1\&limit=10

GET /parcels?status=PENDING

GET /parcels?page=1\&limit=10\&status=SHIPPED

```



\## Parcel Status Workflow



The system validates parcel status transitions.



```text

PENDING → PACKED → SHIPPED → DELIVERED

```



Cancellation rules:



\- `CANCELLED` is allowed only from `PENDING` or `PACKED`.

\- `DELIVERED` and `CANCELLED` are final statuses.

\- Skipping or reversing delivery stages is not allowed.



\## Database and Caching



\*\*PostgreSQL\*\*

\- Stores parcel information.

\- Enforces unique tracking numbers.

\- Stores parcel status and timestamps.



\*\*Redis\*\*

\- Caches parcel detail responses.

\- Uses a configurable cache expiration time.

\- Invalidates cached parcel details after status updates.



\## Testing



Run backend tests locally:



```bash

cd backend

python -m pytest app/tests/ -v

```



The current backend test suite contains 11 tests covering:



\- Parcel creation.

\- Duplicate tracking number validation.

\- Required field validation.

\- Parcel retrieval.

\- Missing parcel handling.

\- Pagination.

\- Status filtering.

\- Valid status progression.

\- Invalid status transitions.

\- Parcel cancellation.

\- Final status restrictions.



\## Environment Variables



| Variable | Description |

|---|---|

| `APP\_NAME` | Application name |

| `APP\_ENV` | Application environment |

| `DEBUG` | Debug mode |

| `POSTGRES\_DB` | PostgreSQL database |

| `POSTGRES\_USER` | Database username |

| `POSTGRES\_PASSWORD` | Database password |

| `DATABASE\_URL` | Database connection URL |

| `REDIS\_URL` | Redis connection URL |

| `CACHE\_TTL` | Redis cache expiration in seconds |



\## Author



\*\*Thet Naing Oo\*\*



GitHub: \[Add your GitHub profile](https://github.com/)



\---



\*Developed as a Mini Parcel \& Status Tracker technical assignment for Fakduey Logistics \& Digital Platform Co., Ltd.\*

