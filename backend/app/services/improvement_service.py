"""
Improvement Suggestion Service
Generates improvement suggestions based on analytics data.

Primary: uses OpenAI API (ChatGPT) to generate suggestions in Japanese.
Fallback: rule-based logic if OpenAI API is not configured or fails.
"""
from typing import List
from datetime import datetime
import json
import logging

import openai

from app.schemas.x_analytics import (
    XAnalyticsRequest,
    ImprovementSuggestion,
    HashtagAnalysis,
)
from app.core.config import settings

logger = logging.getLogger(__name__)


class ImprovementService:
    """Service for generating improvement suggestions based on analytics"""

    def __init__(self) -> None:
        # Configure OpenAI only if API key is provided
        if settings.OPENAI_API_KEY:
            openai.api_key = settings.OPENAI_API_KEY

    def generate_suggestions(self, data: XAnalyticsRequest) -> ImprovementSuggestion:
        """
        Generate improvement suggestions based on analytics data.

        1. Try OpenAI API (if API key is set)
        2. If it fails or not configured, fall back to rule-based logic
        """
        if settings.OPENAI_API_KEY:
            try:
                return self._generate_with_openai(data)
            except Exception as e:
                logger.error(f"OpenAIによる改善提案生成に失敗しました: {e}", exc_info=True)

        # Fallback: rule-based suggestions
        logger.info("OpenAIが無効なため、ルールベースの改善提案を使用します")
        return self._generate_rule_based(data)

    # ---------- OpenAI-based generation ----------

    def _generate_with_openai(self, data: XAnalyticsRequest) -> ImprovementSuggestion:
        """Use OpenAI (ChatGPT) to generate improvement suggestions in Japanese"""
        # Prepare compact numeric payload for the model
        analytics_payload = {
            "likes_count": data.likes_count,
            "retweets_count": data.retweets_count,
            "replies_count": data.replies_count,
            "impressions_count": data.impressions_count,
            "followers_count": data.followers_count,
            "period": data.period,
            "hashtags": [
                {
                    "tag": h.tag,
                    "likes": h.likes,
                }
                for h in data.hashtag_analysis
            ],
        }

        system_prompt = (
            "あなたは日本語で回答するSNS（X/Twitter）アナリティクスのプロコンサルタントです。\n"
            "役割は、与えられた定量データだけに基づいて、VTuberアカウントの運用改善提案を行うことです。\n"
            "必ず次の方針を厳密に守ってください：\n"
            "1. 数値データ（いいね数、リツイート数、返信数、インプレッション数、フォロワー数、フォロワー増減、ハッシュタグ別パフォーマンス）\n"
            "   から論理的に導ける範囲内でのみ結論を出すこと。推測や根拠のない断定はしないこと。\n"
            "2. 改善提案は、実際の運用でそのまま試せるレベルの具体性（頻度・時間帯・投稿フォーマットなど）を持たせること。\n"
            "3. 科学的・統計的な観点（エンゲージメント率、相対比較、期間内の増減など）を明示し、\n"
            "   「なぜその提案が有効と考えられるのか」を短くてもよいので数値と結びつけて説明すること。\n"
            "4. データに表れていない事実（ユーザー属性やプラットフォーム外の要因など）は断定しない。\n"
            "5. すべての出力は自然なビジネス日本語で書き、かつ過度な誇張表現は避けること。\n\n"
            "出力フォーマットは必ず次のJSONオブジェクト【のみ】とし、余計な文章・説明・コメントは一切出力しないこと：\n"
            "{\n"
            '  \"summary\": \"...\",                     // 全体のサマリー（1〜3文、日本語）\n'
            '  \"key_insights\": [\"...\", \"...\"],      // 数値に根拠を持つ主要インサイト 2〜4 個、日本語\n'
            '  \"recommendations\": [\"...\", \"...\"],   // 実行可能で具体的な改善アクション 3〜5 個、日本語\n'
            '  \"best_posting_time\": \"..\",             // 推奨投稿時間帯（例: \"20:00-22:00\"）\n'
            '  \"hashtag_recommendations\": [\"#..\", \"#..\"] // データと整合的な推奨ハッシュタグ 3〜5 個\n'
            "}"
        )

        user_content = (
            "以下は、VTuberアカウントのX分析データです。これを基に、"
            "フォロワー増加とエンゲージメント向上のための改善提案を作成してください。\n\n"
            f"{json.dumps(analytics_payload, ensure_ascii=False)}"
        )

        model_name = settings.OPENAI_MODEL or "gpt-4o-mini"

        logger.info(f"Calling OpenAI model '{model_name}' for improvement suggestions")

        completion = openai.ChatCompletion.create(
            model=model_name,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_content},
            ],
            temperature=0.7,
        )

        content = completion.choices[0].message["content"]

        try:
            parsed = json.loads(content)
        except json.JSONDecodeError as e:
            logger.error(f"OpenAIレスポンスのJSONパースに失敗しました: {e}. content={content}")
            raise

        # Validate and map to Pydantic model
        suggestion = ImprovementSuggestion(
            summary=parsed.get("summary", ""),
            key_insights=parsed.get("key_insights", [])[:4],
            recommendations=parsed.get("recommendations", [])[:5],
            best_posting_time=parsed.get("best_posting_time", ""),
            hashtag_recommendations=parsed.get("hashtag_recommendations", [])[:5],
        )

        return suggestion

    # ---------- Rule-based fallback (existing logic) ----------

    def _generate_rule_based(self, data: XAnalyticsRequest) -> ImprovementSuggestion:
        """Existing rule-based logic used as a fallback"""
        # Calculate engagement metrics
        total_engagement = data.likes_count + data.retweets_count + data.replies_count
        engagement_rate = (
            (total_engagement / data.impressions_count * 100)
            if data.impressions_count > 0
            else 0
        )

        # Analyze hashtag performance
        top_hashtags = sorted(
            data.hashtag_analysis, key=lambda x: x.likes, reverse=True
        )[:3]
        top_hashtag_names = [f"#{h.tag}" for h in top_hashtags] if top_hashtags else ["#VTuber"]

        # Generate period-specific label
        period_labels = {
            "2hours": "過去2時間",
            "1day": "過去1日",
            "1week": "過去1週間",
        }
        period_label = period_labels.get(data.period, "分析期間")

        # Generate summary
        summary = self._generate_summary(data, total_engagement, engagement_rate, period_label)

        # Generate key insights
        key_insights = self._generate_key_insights(
            data, engagement_rate, top_hashtags
        )

        # Generate recommendations
        recommendations = self._generate_recommendations(
            data, engagement_rate, top_hashtags
        )

        # Determine best posting time
        best_posting_time = self._determine_best_posting_time(data)

        # Generate hashtag recommendations
        hashtag_recommendations = self._generate_hashtag_recommendations(top_hashtag_names)

        return ImprovementSuggestion(
            summary=summary,
            key_insights=key_insights,
            recommendations=recommendations,
            best_posting_time=best_posting_time,
            hashtag_recommendations=hashtag_recommendations,
        )
    
    def _generate_summary(
        self,
        data: XAnalyticsRequest,
        total_engagement: int,
        engagement_rate: float,
        period_label: str,
    ) -> str:
        """Generate summary text"""
        return (
            f"{period_label}中、インプレッション数{data.impressions_count:,}、"
            f"エンゲージメント数{total_engagement:,}を記録しました。"
            f"エンゲージメント率は{engagement_rate:.2f}%です。"
        )
    
    def _generate_key_insights(
        self,
        data: XAnalyticsRequest,
        engagement_rate: float,
        top_hashtags: List[HashtagAnalysis],
    ) -> List[str]:
        """Generate key insights based on data analysis"""
        insights = []
        
        # Engagement rate insight
        if engagement_rate >= 3.0:
            insights.append("エンゲージメント率は業界平均（1-3%）を上回る優秀な数値です")
        elif engagement_rate >= 1.0:
            insights.append("エンゲージメント率は業界平均の範囲内です")
        else:
            insights.append("エンゲージメント率の向上余地があります")
        
        # Likes vs Retweets ratio
        if data.likes_count > 0:
            rt_ratio = data.retweets_count / data.likes_count
            if rt_ratio > 0.3:
                insights.append("リツイート率が高く、シェアされやすいコンテンツを作成できています")
            else:
                insights.append("いいねは多いですが、リツイートを促進する余地があります")
        
        # Reply engagement
        if data.replies_count > 0 and data.likes_count > 0:
            reply_ratio = data.replies_count / data.likes_count
            if reply_ratio > 0.1:
                insights.append("フォロワーとの対話が活発で、コミュニティ形成が進んでいます")
        
        # Top hashtag insight
        if top_hashtags:
            top_tag = top_hashtags[0]
            insights.append(
                f"#{top_tag.tag}を使用した投稿が最も高いパフォーマンス（{top_tag.likes}いいね）を記録しています"
            )
        
        return insights[:4]  # Return max 4 insights
    
    def _generate_recommendations(
        self,
        data: XAnalyticsRequest,
        engagement_rate: float,
        top_hashtags: List[HashtagAnalysis],
    ) -> List[str]:
        """Generate actionable recommendations"""
        recommendations = []
        
        # Low engagement recommendations
        if engagement_rate < 2.0:
            recommendations.append(
                "画像や動画付きツイートの割合を増やすことで、エンゲージメント率の向上が期待できます"
            )
        
        # Retweet improvement
        if data.likes_count > 0 and (data.retweets_count / data.likes_count) < 0.2:
            recommendations.append(
                "リツイートを促進するため、共感を呼ぶコンテンツや有益な情報の共有を心がけてください"
            )
        
        # Reply/interaction improvement
        if data.replies_count < data.likes_count * 0.05:
            recommendations.append(
                "フォロワーとの対話を増やすため、質問形式の投稿を週2-3回取り入れてください"
            )
        
        # Content consistency
        recommendations.append(
            "投稿の一貫性を保つため、毎日決まった時間に投稿するスケジュールを作成してください"
        )
        
        # Hashtag strategy
        if top_hashtags:
            recommendations.append(
                f"パフォーマンスの高い#{top_hashtags[0].tag}と関連性の高いハッシュタグを組み合わせて使用してください"
            )
        
        return recommendations[:4]  # Return max 4 recommendations
    
    def _determine_best_posting_time(self, data: XAnalyticsRequest) -> str:
        """Determine best posting time based on engagement patterns"""
        # For VTuber/streamer accounts, evening hours are typically best
        # This would be more accurate with actual timestamp analysis
        
        current_hour = datetime.now().hour
        
        # Japanese audience typical peak times
        if current_hour >= 20 or current_hour < 2:
            return "20:00-24:00"
        elif current_hour >= 12 and current_hour < 14:
            return "12:00-14:00"
        else:
            return "20:00-22:00"
    
    def _generate_hashtag_recommendations(
        self, top_hashtag_names: List[str]
    ) -> List[str]:
        """Generate hashtag recommendations"""
        base_recommendations = []
        
        # Add top performing hashtags
        base_recommendations.extend(top_hashtag_names[:2])
        
        # Add VTuber-specific recommendations
        vtuber_hashtags = [
            "#新人VTuber",
            "#Vtuber好きと繋がりたい",
            "#VTuber",
            "#配信者",
            "#ゲーム配信",
            "#歌ってみた",
        ]
        
        for tag in vtuber_hashtags:
            if tag not in base_recommendations:
                base_recommendations.append(tag)
            if len(base_recommendations) >= 5:
                break
        
        return base_recommendations[:5]


# Singleton instance
improvement_service = ImprovementService()

