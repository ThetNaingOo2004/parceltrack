from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import parcels

app = FastAPI(
    title="ParcelTrack API",
    description="Mini Parcel Management and Tracking System",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(parcels.router, prefix="/api/v1")


@app.get("/", tags=["Health"])
def root():
    return {
        "message": "Welcome to ParcelTrack API",
        "status": "running",
        "version": "1.0.0",
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "ParcelTrack Backend",
    }