"""
SATYA NETRA - Main FastAPI Application
Deepfake Detection Backend API

Start with: uvicorn main:app --reload
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import uvicorn

from api.scan import router as scan_router
from api.stream import router as stream_router

# Initialize FastAPI app
app = FastAPI(
    title="SATYA NETRA API",
    description="AI-Powered Deepfake Detection & Surveillance System",
    version="1.0.0"
)

# CORS middleware (allow frontend to connect)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "*"  # Fallback for demo
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# Include routers
app.include_router(scan_router)
app.include_router(stream_router)


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "service": "SATYA NETRA API",
        "version": "1.0.0",
        "status": "operational",
        "endpoints": {
            "scan_image": "/scan/image",
            "scan_video": "/scan/video",
            "stream_start": "/stream/start",
            "stream_stop": "/stream/stop",
            "stream_status": "/stream/status",
            "health": "/scan/health",
            "docs": "/docs"
        }
    }


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "SATYA NETRA",
        "models": "loaded"
    }


@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    """Global exception handler."""
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "detail": str(exc),
            "path": str(request.url)
        }
    )


if __name__ == "__main__":
    print("=" * 60)
    print("SATYA NETRA - Deepfake Detection Backend")
    print("=" * 60)
    print("Starting server...")
    print("API Documentation: http://localhost:8000/docs")
    print("=" * 60)
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
