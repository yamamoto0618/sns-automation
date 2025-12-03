"""
API v1 Router
Aggregates all v1 API routes
"""
from fastapi import APIRouter

from app.api.v1.analytics import router as analytics_router
from app.api.v1.shorts import router as shorts_router

# Main v1 router
api_router = APIRouter(prefix="/api/v1")

# Include sub-routers
api_router.include_router(analytics_router)
api_router.include_router(shorts_router)

