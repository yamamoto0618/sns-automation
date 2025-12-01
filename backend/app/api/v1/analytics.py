"""
Analytics API Routes
Endpoints for X (Twitter) analytics
"""
from fastapi import APIRouter, Query, HTTPException
from typing import Literal
import logging
import tweepy

from app.schemas.x_analytics import (
    XAnalyticsData,
    XAnalyticsRequest,
    ImprovementSuggestion,
    ErrorResponse,
)
from app.services.x_api_service import x_api_service
from app.services.improvement_service import improvement_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get(
    "/x/analyze",
    response_model=XAnalyticsData,
    responses={
        429: {"model": ErrorResponse, "description": "Rate limited"},
        500: {"model": ErrorResponse, "description": "Server error"},
    },
)
async def analyze_x_data(
    period: Literal["2hours", "1day", "1week"] = Query(
        default="1day",
        description="Analysis period: 2hours, 1day, or 1week",
    )
):
    """
    Analyze X (Twitter) data for the specified period.
    
    - **period**: Time period to analyze
        - `2hours`: Last 2 hours
        - `1day`: Last 24 hours  
        - `1week`: Last 7 days
    
    Returns analytics data including:
    - Engagement metrics (likes, retweets, replies)
    - Impressions and profile views
    - Follower count and changes
    - Engagement trend over time
    - Hashtag performance analysis
    """
    try:
        analytics_data = await x_api_service.get_analytics(period)
        return analytics_data
        
    except tweepy.TooManyRequests as e:
        logger.warning(f"Rate limited: {e}")
        raise HTTPException(
            status_code=429,
            detail={
                "message": "X APIのレート制限に達しました",
                "api_timeout": True,
                "retry_after_seconds": 60,
            },
        )
    except tweepy.TwitterServerError as e:
        logger.error(f"Twitter server error: {e}")
        raise HTTPException(
            status_code=503,
            detail={
                "message": "X APIサーバーエラーが発生しました",
                "api_timeout": True,
                "retry_after_seconds": 30,
            },
        )
    except tweepy.Unauthorized as e:
        logger.error(f"Unauthorized: {e}")
        raise HTTPException(
            status_code=401,
            detail="X API認証に失敗しました。APIキーを確認してください。",
        )
    except tweepy.Forbidden as e:
        logger.error(f"Forbidden: {e}")
        raise HTTPException(
            status_code=403,
            detail="X APIへのアクセスが拒否されました。アカウント権限を確認してください。",
        )
    except Exception as e:
        logger.error(f"Unexpected error in analyze_x_data: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"データ取得に失敗しました: {str(e)}",
        )


@router.post(
    "/x/improvements",
    response_model=ImprovementSuggestion,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid request"},
        500: {"model": ErrorResponse, "description": "Server error"},
    },
)
async def generate_improvements(request: XAnalyticsRequest):
    """
    Generate AI improvement suggestions based on analytics data.
    
    Analyzes the provided metrics and returns:
    - Summary of current performance
    - Key insights from the data
    - Actionable recommendations
    - Best posting time suggestions
    - Hashtag recommendations
    """
    try:
        suggestions = improvement_service.generate_suggestions(request)
        return suggestions
        
    except ValueError as e:
        logger.error(f"Validation error: {e}")
        raise HTTPException(
            status_code=400,
            detail=f"リクエストデータが不正です: {str(e)}",
        )
    except Exception as e:
        logger.error(f"Error generating improvements: {e}")
        raise HTTPException(
            status_code=500,
            detail=f"改善提案の生成に失敗しました: {str(e)}",
        )


@router.get("/x/status")
async def check_api_status():
    """
    Check X API connection status.
    
    Returns the connection status and rate limit information.
    """
    try:
        # Simple check - try to get authenticated user
        user = x_api_service.client.get_me()
        
        return {
            "status": "connected",
            "username": user.data.username if user.data else None,
            "message": "X API接続成功",
        }
    except tweepy.Unauthorized:
        return {
            "status": "unauthorized",
            "message": "認証に失敗しました",
        }
    except Exception as e:
        return {
            "status": "error",
            "message": str(e),
        }

