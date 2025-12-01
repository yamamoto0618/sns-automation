"""
X (Twitter) API Service using tweepy
Handles data fetching from X API v2
"""
import tweepy
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional, Tuple
from collections import defaultdict
import re
import logging
import unicodedata
from cachetools import TTLCache

from app.core.config import settings
from app.schemas.x_analytics import (
    XAnalyticsData,
    EngagementTrendItem,
    HashtagAnalysis,
    HashtagDataItem,
)

logger = logging.getLogger(__name__)

# Japan Standard Time (UTC+9) - all analytics are based on Tokyo time
JST = timezone(timedelta(hours=9))


# Cache for API responses (DISABLED for strict real-time consistency)
# NOTE: We keep the object for future use, but do not read from it anymore.
analytics_cache: TTLCache = TTLCache(maxsize=100, ttl=300)


class XAPIService:
    """Service for interacting with X (Twitter) API"""
    
    def __init__(self):
        self.client: Optional[tweepy.Client] = None
        self.api: Optional[tweepy.API] = None
        self.user_id: Optional[str] = None
        self._initialize_client()
    
    def _initialize_client(self):
        """Initialize tweepy clients with credentials"""
        try:
            # OAuth 2.0 Bearer Token for read-only access
            self.client = tweepy.Client(
                bearer_token=settings.X_BEARER_TOKEN,
                consumer_key=settings.X_API_KEY,
                consumer_secret=settings.X_API_KEY_SECRET,
                access_token=settings.X_ACCESS_TOKEN,
                access_token_secret=settings.X_ACCESS_TOKEN_SECRET,
                wait_on_rate_limit=True,
            )
            
            # OAuth 1.0a for user context
            auth = tweepy.OAuth1UserHandler(
                settings.X_API_KEY,
                settings.X_API_KEY_SECRET,
                settings.X_ACCESS_TOKEN,
                settings.X_ACCESS_TOKEN_SECRET,
            )
            self.api = tweepy.API(auth, wait_on_rate_limit=True)
            
            logger.info("X API client initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize X API client: {e}")
            raise
    
    def _get_user_id(self) -> str:
        """Get the user ID for the configured username"""
        if self.user_id:
            return self.user_id
        
        try:
            user = self.client.get_user(username=settings.X_USERNAME)
            if user.data:
                self.user_id = user.data.id
                return self.user_id
            raise ValueError(f"User {settings.X_USERNAME} not found")
        except Exception as e:
            logger.error(f"Failed to get user ID: {e}")
            raise
    
    def _get_time_range(self, period: str) -> Tuple[datetime, datetime]:
        """
        Calculate time range based on period in **Tokyo time (JST)**.

        NOTE:
        - We anchor to current UTC time and then convert to JST explicitly.
          This avoids any ambiguity from OS/local timezone settings.
        """
        now_utc = datetime.utcnow().replace(tzinfo=timezone.utc)
        now_jst = now_utc.astimezone(JST)

        if period == "2hours":
            start_jst = now_jst - timedelta(hours=2)
        elif period == "1day":
            start_jst = now_jst - timedelta(days=1)
        elif period == "1week":
            start_jst = now_jst - timedelta(weeks=1)
        else:
            start_jst = now_jst - timedelta(days=1)  # Default to 1 day

        return start_jst, now_jst
    
    def _extract_hashtags(self, text: str) -> List[str]:
        """Extract hashtags from tweet text"""
        return re.findall(r'#(\w+)', text)
    
    def _normalize_hashtag(self, tag: str) -> str:
        """Normalize hashtag for consistent comparison"""
        # Unicode NFC normalization for Japanese characters
        normalized = unicodedata.normalize("NFC", tag)
        # Remove variation selectors and invisible characters
        normalized = ''.join(c for c in normalized if not unicodedata.category(c).startswith('M'))
        return normalized.strip()
    
    def _generate_time_labels(self, period: str, count: int, start_time: datetime) -> List[str]:
        """
        Generate time labels for trend data.

        IMPORTANT:
        - Labels are aligned with the same time buckets used in `_calculate_engagement_trend`
        - This guarantees consistency between bucketed values and displayed timestamps
        """
        labels: List[str] = []

        if period == "2hours":
            bucket_minutes = 10   # 10分刻み × 12 = 2時間
            fmt = "%H:%M"
        elif period == "1day":
            bucket_minutes = 60   # 1時間刻み × 24 = 24時間
            fmt = "%H:%M"
        else:  # 1week
            bucket_minutes = 60 * 24  # 1日刻み × 7
            fmt = "%m/%d"

        for i in range(count):
            time_point = start_time + timedelta(minutes=bucket_minutes * i)
            labels.append(time_point.strftime(fmt))

        return labels
    
    async def get_analytics(self, period: str) -> XAnalyticsData:
        """
        Fetch analytics data from X API
        
        Args:
            period: Time period - "2hours", "1day", or "1week"
            
        Returns:
            XAnalyticsData with all metrics
        """
        try:
            user_id = self._get_user_id()
            # Time range in JST (for analytics & labels)
            start_jst, end_jst = self._get_time_range(period)

            # Convert to UTC for X API (RFC3339, Z suffix)
            start_utc = start_jst.astimezone(timezone.utc)
            end_utc = end_jst.astimezone(timezone.utc)

            start_time_str = start_utc.strftime("%Y-%m-%dT%H:%M:%SZ")
            end_time_str = end_utc.strftime("%Y-%m-%dT%H:%M:%SZ")
            
            # Fetch user's tweets with metrics
            tweets_response = self.client.get_users_tweets(
                id=user_id,
                start_time=start_time_str,
                end_time=end_time_str,
                max_results=100,
                tweet_fields=["public_metrics", "created_at", "entities"],
                expansions=["author_id"],
            )
            
            # Initialize counters
            total_likes = 0
            total_retweets = 0
            total_replies = 0
            total_impressions = 0
            hashtag_stats: Dict[str, int] = defaultdict(int)
            hashtag_timeline: Dict[str, List[Tuple[datetime, int]]] = defaultdict(list)
            hashtag_display_names: Dict[str, str] = {}  # normalized -> original display name
            
            # Process tweets
            tweets = tweets_response.data or []
            logger.info(f"Processing {len(tweets)} tweets for period {period}")
            
            for tweet in tweets:
                metrics = tweet.public_metrics or {}

                # Convert tweet timestamp to JST for consistent bucketing
                created_at = tweet.created_at
                if created_at is None:
                    continue
                if created_at.tzinfo is None:
                    # Treat naive datetime as UTC, then convert to JST
                    created_at_utc = created_at.replace(tzinfo=timezone.utc)
                else:
                    created_at_utc = created_at.astimezone(timezone.utc)
                created_at_jst = created_at_utc.astimezone(JST)

                total_likes += metrics.get("like_count", 0)
                total_retweets += metrics.get("retweet_count", 0)
                total_replies += metrics.get("reply_count", 0)
                total_impressions += metrics.get("impression_count", 0)
                
                # Extract hashtags from entities
                if tweet.entities and "hashtags" in tweet.entities:
                    for ht in tweet.entities["hashtags"]:
                        original_tag = ht["tag"]
                        normalized_tag = self._normalize_hashtag(original_tag)
                        
                        # Store the first occurrence as the display name
                        if normalized_tag not in hashtag_display_names:
                            hashtag_display_names[normalized_tag] = original_tag
                        
                        like_count = metrics.get("like_count", 0)
                        hashtag_stats[normalized_tag] += like_count
                        # Store JST timestamps for hashtag timelines as well
                        hashtag_timeline[normalized_tag].append(
                            (created_at_jst, like_count)
                        )
                        
                        logger.debug(f"Hashtag found: #{original_tag} (normalized: {normalized_tag}) - {like_count} likes")
            
            # Get user info for follower count
            user_response = self.client.get_user(
                id=user_id,
                user_fields=["public_metrics"],
            )
            
            followers_count = 0
            if user_response.data:
                followers_count = user_response.data.public_metrics.get("followers_count", 0)
            
            # Generate engagement trend
            data_points = 12 if period == "2hours" else (24 if period == "1day" else 7)
            # Labels are generated from the same JST start_time and bucket size used for aggregation
            time_labels = self._generate_time_labels(period, data_points, start_jst)

            # Calculate engagement per time bucket (also in JST)
            engagement_trend = self._calculate_engagement_trend(
                tweets, period, time_labels, start_jst
            )
            
            # Build hashtag analysis (top 10 unique hashtags)
            sorted_hashtags = sorted(
                hashtag_stats.items(), key=lambda x: x[1], reverse=True
            )[:10]
            
            logger.info(f"Found {len(hashtag_stats)} unique hashtags, top {len(sorted_hashtags)}: {[hashtag_display_names.get(tag, tag) for tag, _ in sorted_hashtags]}")
            
            hashtag_analysis = []
            seen_display_names = set()  # Prevent duplicate display names
            
            for normalized_tag, likes in sorted_hashtags:
                # Get the original display name
                display_name = hashtag_display_names.get(normalized_tag, normalized_tag)
                
                # Skip if we've already added this display name
                if display_name in seen_display_names:
                    continue
                seen_display_names.add(display_name)
                
                hashtag_data = self._build_hashtag_timeline(
                    normalized_tag,
                    hashtag_timeline[normalized_tag],
                    time_labels,
                    period,
                    start_jst,
                )
                hashtag_analysis.append(
                    HashtagAnalysis(
                        tag=display_name,
                        likes=likes,
                        data=hashtag_data,
                    )
                )
            
            # If no hashtags found, add placeholder message
            if not hashtag_analysis:
                logger.warning("No hashtags found in tweets")
                hashtag_analysis.append(
                    HashtagAnalysis(
                        tag="データなし",
                        likes=0,
                        data=[HashtagDataItem(time=t, likes=0) for t in time_labels],
                    )
                )
            
            result = XAnalyticsData(
                likes_count=total_likes,
                retweets_count=total_retweets,
                replies_count=total_replies,
                impressions_count=total_impressions,
                followers_count=followers_count,
                engagement_trend=engagement_trend,
                hashtag_analysis=hashtag_analysis,
                is_cached=False,
                data_age_minutes=0,
            )
            
            return result
            
        except tweepy.TooManyRequests as e:
            logger.warning(f"Rate limited: {e}")
            raise
        except tweepy.TwitterServerError as e:
            logger.error(f"Twitter server error: {e}")
            raise
        except Exception as e:
            logger.error(f"Error fetching analytics: {e}")
            raise
    
    def _calculate_engagement_trend(
        self,
        tweets: List,
        period: str,
        time_labels: List[str],
        start_time: datetime,
    ) -> List[EngagementTrendItem]:
        """Calculate engagement trend over time buckets"""
        
        # Initialize buckets
        data_points = len(time_labels)
        engagement_buckets = [0] * data_points
        impression_buckets = [0] * data_points
        
        if period == "2hours":
            bucket_minutes = 10
        elif period == "1day":
            bucket_minutes = 60
        else:  # 1week
            bucket_minutes = 60 * 24
        
        for tweet in tweets:
            if not tweet.created_at:
                continue

            # Convert tweet timestamp to JST to align with start_time (also JST)
            created_at = tweet.created_at
            if created_at.tzinfo is None:
                created_at_utc = created_at.replace(tzinfo=timezone.utc)
            else:
                created_at_utc = created_at.astimezone(timezone.utc)
            created_at_jst = created_at_utc.astimezone(JST)

            # Calculate which bucket this tweet belongs to (in JST)
            time_diff = (created_at_jst - start_time).total_seconds()
            bucket_index = int(time_diff / (bucket_minutes * 60))
            
            if 0 <= bucket_index < data_points:
                metrics = tweet.public_metrics or {}
                engagement = (
                    metrics.get("like_count", 0) +
                    metrics.get("retweet_count", 0) +
                    metrics.get("reply_count", 0)
                )
                engagement_buckets[bucket_index] += engagement
                impression_buckets[bucket_index] += metrics.get("impression_count", 0)
        
        return [
            EngagementTrendItem(
                time=time_labels[i],
                engagement=engagement_buckets[i],
                impressions=impression_buckets[i],
            )
            for i in range(data_points)
        ]
    
    def _build_hashtag_timeline(
        self,
        tag: str,
        timeline_data: List[Tuple[datetime, int]],
        time_labels: List[str],
        period: str,
        start_time: datetime,
    ) -> List[HashtagDataItem]:
        """Build timeline data for a specific hashtag"""
        
        data_points = len(time_labels)
        likes_buckets = [0] * data_points
        
        if period == "2hours":
            bucket_minutes = 10
        elif period == "1day":
            bucket_minutes = 60
        else:
            bucket_minutes = 60 * 24
        
        for created_at, likes in timeline_data:
            # created_at is already stored in JST with tzinfo; keep it aware
            time_diff = (created_at - start_time).total_seconds()
            bucket_index = int(time_diff / (bucket_minutes * 60))
            
            if 0 <= bucket_index < data_points:
                likes_buckets[bucket_index] += likes
        
        return [
            HashtagDataItem(time=time_labels[i], likes=likes_buckets[i])
            for i in range(data_points)
        ]


# Singleton instance
x_api_service = XAPIService()

