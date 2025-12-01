import { useState, useEffect, useRef } from "react";
import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ChartContainer,
  ChartTooltip,
} from "@/components/ui/chart";
import {
  Line,
  LineChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
  BarChart,
  ComposedChart,
  Area,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Youtube,
  Twitter,
  TrendingUp,
  Calendar,
  Download,
  Play,
  Square,
  Heart,
  Repeat2,
  MessageCircle,
  Clock,
  BarChart3,
  Target,
  Sparkles,
  RefreshCw,
  Search,
  Eye,
  Users,
  Share2,
  Hash,
  Loader2,
  Volume2,
  VolumeX,
  UserCheck,
  MessageSquare,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";

// API Base URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

// Types for X Analytics
type XPeriod = "2hours" | "1day" | "1week";

interface XAnalyticsData {
  likes_count: number;
  retweets_count: number;
  replies_count: number;
  impressions_count: number;
  followers_count: number;
  engagement_trend: {
    time: string;
    engagement: number;
    impressions: number;
  }[];
  hashtag_analysis: {
    tag: string;
    likes: number;
    data: { time: string; likes: number }[];
  }[];
  is_cached?: boolean;
  data_age_minutes?: number;
  api_timeout?: boolean;
  retry_after_seconds?: number;
  message?: string;
}

interface ImprovementSuggestion {
  summary: string;
  key_insights: string[];
  recommendations: string[];
  best_posting_time: string;
  hashtag_recommendations: string[];
}

export default function Analytics() {
  // YouTube analysis state
  const [youtubePeriod, setYoutubePeriod] = useState("1day");
  const [isYoutubeAnalyzing, setIsYoutubeAnalyzing] = useState(false);
  const [isYoutubeRefreshing, setIsYoutubeRefreshing] = useState(false);

  // X Analytics state
  const [xPeriod, setXPeriod] = useState<XPeriod>("1day");
  const [xAnalyticsData, setXAnalyticsData] = useState<XAnalyticsData | null>(null);
  const [isXAnalyzing, setIsXAnalyzing] = useState(false);
  const [improvementSuggestion, setImprovementSuggestion] = useState<ImprovementSuggestion | null>(null);
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);
  const [retryTimeoutId, setRetryTimeoutId] = useState<NodeJS.Timeout | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speechSynthesisRef = useRef<SpeechSynthesisUtterance | null>(null);

  const handleYoutubeStartAnalysis = () => {
    setIsYoutubeAnalyzing(true);
    console.log(`YouTube分析開始: ${youtubePeriod}`);
  };

  const handleYoutubeStopAnalysis = () => {
    setIsYoutubeAnalyzing(false);
    console.log("YouTube分析停止");
  };

  const handleYoutubeRefresh = () => {
    setIsYoutubeRefreshing(true);
    console.log("YouTubeデータ更新");
    setTimeout(() => {
      setIsYoutubeRefreshing(false);
    }, 12000);
  };

  // X Analytics handlers
  const handleXAnalyze = async () => {
    setIsXAnalyzing(true);
    
    if (retryTimeoutId) {
      clearTimeout(retryTimeoutId);
      setRetryTimeoutId(null);
    }
    
    try {
      const controller = new AbortController();
      const fetchTimeoutId = setTimeout(() => controller.abort(), 12000);
      
      const response = await fetch(`${API_BASE_URL}/api/v1/analytics/x/analyze?period=${xPeriod}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      });

      clearTimeout(fetchTimeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: "データ取得に失敗しました" }));
        setIsXAnalyzing(false);
        
        if (errorData.api_timeout && errorData.retry_after_seconds) {
          const retrySeconds = errorData.retry_after_seconds;
          toast.warning(`X APIがタイムアウトしました。${retrySeconds}秒後に自動的に再試行します。`);
          
          const timeoutId = setTimeout(() => {
            handleXAnalyze();
          }, retrySeconds * 1000);
          
          setRetryTimeoutId(timeoutId);
          return;
        }
        
        throw new Error(errorData.detail?.message || errorData.detail || errorData.message || "データ取得に失敗しました");
      }

      const data: XAnalyticsData = await response.json();
      setIsXAnalyzing(false);
      setXAnalyticsData(data);
      
      if (data.is_cached) {
        toast.info(`キャッシュデータを表示中（${data.data_age_minutes || 0}分前）`);
      } else {
        toast.success("最新の分析データを取得しました");
      }
    } catch (error) {
      setIsXAnalyzing(false);
      
      if (error instanceof Error && error.name === "AbortError") {
        toast.error("リクエストがタイムアウトしました");
        // Generate mock data for demo
        generateMockData();
      } else {
        console.error("X分析エラー:", error);
        toast.error(error instanceof Error ? error.message : "分析に失敗しました");
        // Generate mock data for demo
        generateMockData();
      }
    }
  };

  // Generate mock data for demonstration
  const generateMockData = () => {
    const now = new Date();
    const engagementTrend: XAnalyticsData["engagement_trend"] = [];
    const points = xPeriod === "2hours" ? 12 : xPeriod === "1day" ? 24 : 7;
    
    for (let i = points - 1; i >= 0; i--) {
      const date = new Date(now);
      let timeLabel: string;
      
      if (xPeriod === "2hours") {
        date.setMinutes(date.getMinutes() - i * 10);
        timeLabel = date.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
      } else if (xPeriod === "1day") {
        date.setHours(date.getHours() - i);
        timeLabel = date.toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
      } else {
        date.setDate(date.getDate() - i);
        timeLabel = date.toLocaleDateString("ja-JP", { month: "short", day: "numeric" });
      }
      
      engagementTrend.push({
        time: timeLabel,
        engagement: Math.floor(Math.random() * 500 + 100),
        impressions: Math.floor(Math.random() * 5000 + 1000),
      });
    }

    const hashtags = ["VTuber", "配信", "ゲーム実況"];
    const hashtagAnalysis: XAnalyticsData["hashtag_analysis"] = hashtags.map((tag) => ({
      tag,
      likes: Math.floor(Math.random() * 300 + 50),
      data: engagementTrend.map((item) => ({
        time: item.time,
        likes: Math.floor(Math.random() * 100 + 10),
      })),
    }));

    setXAnalyticsData({
      likes_count: Math.floor(Math.random() * 5000 + 1000),
      retweets_count: Math.floor(Math.random() * 1000 + 200),
      replies_count: Math.floor(Math.random() * 500 + 100),
      impressions_count: Math.floor(Math.random() * 50000 + 10000),
      followers_count: Math.floor(Math.random() * 10000 + 5000),
      engagement_trend: engagementTrend,
      hashtag_analysis: hashtagAnalysis,
    });
    
    toast.info("デモデータを表示しています");
  };

  // Generate improvement suggestions
  const handleGenerateImprovements = async () => {
    if (!xAnalyticsData) {
      toast.error("先に分析を実行してください");
      return;
    }

    setIsGeneratingSuggestions(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/analytics/x/improvements`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          likes_count: xAnalyticsData.likes_count,
          retweets_count: xAnalyticsData.retweets_count,
          replies_count: xAnalyticsData.replies_count,
          impressions_count: xAnalyticsData.impressions_count,
          followers_count: xAnalyticsData.followers_count,
          hashtag_analysis: xAnalyticsData.hashtag_analysis,
          period: xPeriod,
        }),
      });

      if (!response.ok) {
        throw new Error("改善提案の取得に失敗しました");
      }

      const data = await response.json();
      setImprovementSuggestion(data);
      toast.success("改善提案を生成しました");
    } catch (error) {
      console.error("改善提案生成エラー:", error);
      // Generate mock suggestion for demo
      generateMockSuggestion();
    } finally {
      setIsGeneratingSuggestions(false);
    }
  };

  // Generate mock suggestion for demonstration
  const generateMockSuggestion = () => {
    const topHashtags = xAnalyticsData?.hashtag_analysis
      ?.sort((a, b) => b.likes - a.likes)
      .slice(0, 3)
      .map((h) => h.tag) || ["VTuber", "配信"];

    setImprovementSuggestion({
      summary: `分析期間中、インプレッション数${formatNumber(xAnalyticsData?.impressions_count || 0)}、エンゲージメント数${formatNumber((xAnalyticsData?.likes_count || 0) + (xAnalyticsData?.retweets_count || 0) + (xAnalyticsData?.replies_count || 0))}を記録しました。`,
      key_insights: [
        "エンゲージメント率は業界平均を上回っています",
        "特に20:00-22:00の時間帯にインタラクションが集中しています",
        `#${topHashtags[0]}を使用した投稿が最も高いパフォーマンスを記録`,
      ],
      recommendations: [
        "画像付きツイートの割合を増やすことで、インプレッション数の向上が期待できます",
        "フォロワーとの対話を増やすため、質問形式の投稿を週2-3回取り入れてください",
        "リツイートを促進するため、共感を呼ぶコンテンツや有益な情報の共有を心がけてください",
      ],
      best_posting_time: "20:00-22:00",
      hashtag_recommendations: topHashtags.length > 0 
        ? [`#${topHashtags[0]}`, "#新人VTuber", "#Vtuber好きと繋がりたい"]
        : ["#VTuber", "#配信", "#ゲーム実況"],
    });
    toast.info("デモの改善提案を表示しています");
  };

  // Text-to-speech handler
  const handleSpeakSuggestion = () => {
    if (!improvementSuggestion) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const text = `
      ${improvementSuggestion.summary}
      主要なインサイト: ${improvementSuggestion.key_insights.join("。")}
      改善推奨事項: ${improvementSuggestion.recommendations.join("。")}
      推奨投稿時間帯: ${improvementSuggestion.best_posting_time}
      推奨ハッシュタグ: ${improvementSuggestion.hashtag_recommendations.join("、")}
    `;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    utterance.rate = 0.9;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    speechSynthesisRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  // Excel export handler
  const handleExportExcel = () => {
    if (!xAnalyticsData || !improvementSuggestion) {
      toast.error("レポートを出力するには、分析と改善提案が必要です");
      return;
    }

    try {
      const now = new Date();
      const timestamp = now.toLocaleString("ja-JP", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).replace(/[\/\s:]/g, "_");

      const periodLabel = xPeriod === "2hours" ? "過去2時間" : xPeriod === "1day" ? "過去1日" : "過去1週間";

      // Create workbook
      const wb = XLSX.utils.book_new();

      // Sheet 1: KPI Summary
      const kpiData = [
        ["X分析レポート"],
        [""],
        ["生成日時", now.toLocaleString("ja-JP")],
        ["分析期間", periodLabel],
        [""],
        ["KPI サマリー"],
        ["指標", "値"],
        ["いいね数", xAnalyticsData.likes_count],
        ["リツイート数", xAnalyticsData.retweets_count],
        ["返信数", xAnalyticsData.replies_count],
        ["インプレッション数", xAnalyticsData.impressions_count],
        ["フォロワー数", xAnalyticsData.followers_count],
      ];
      const wsKPI = XLSX.utils.aoa_to_sheet(kpiData);
      
      // Set column widths
      wsKPI["!cols"] = [{ wch: 20 }, { wch: 25 }];
      
      XLSX.utils.book_append_sheet(wb, wsKPI, "KPIサマリー");

      // Sheet 2: Hashtag Analysis
      const hashtagData = [
        ["ハッシュタグ分析"],
        [""],
        ["ハッシュタグ", "いいね数"],
        ...xAnalyticsData.hashtag_analysis?.slice(0, 3).map((h) => [`#${h.tag}`, h.likes]) || [],
      ];
      const wsHashtag = XLSX.utils.aoa_to_sheet(hashtagData);
      wsHashtag["!cols"] = [{ wch: 20 }, { wch: 15 }];
      XLSX.utils.book_append_sheet(wb, wsHashtag, "ハッシュタグ分析");

      // Sheet 3: Trend Data
      const trendHeader = ["時間", "エンゲージメント", "インプレッション"];
      const trendRows = xAnalyticsData.engagement_trend?.map((item) => [
        item.time,
        item.engagement,
        item.impressions,
      ]) || [];
      const wsTrend = XLSX.utils.aoa_to_sheet([["トレンドデータ"], [""], trendHeader, ...trendRows]);
      wsTrend["!cols"] = [{ wch: 15 }, { wch: 18 }, { wch: 18 }];
      XLSX.utils.book_append_sheet(wb, wsTrend, "トレンドデータ");

      // Sheet 4: Improvement Suggestions
      const suggestionsData = [
        ["AI改善提案"],
        [""],
        ["サマリー"],
        [improvementSuggestion.summary],
        [""],
        ["主要インサイト"],
        ...improvementSuggestion.key_insights.map((insight, i) => [`${i + 1}. ${insight}`]),
        [""],
        ["改善推奨事項"],
        ...improvementSuggestion.recommendations.map((rec, i) => [`${i + 1}. ${rec}`]),
        [""],
        ["推奨投稿時間", improvementSuggestion.best_posting_time],
        [""],
        ["推奨ハッシュタグ", improvementSuggestion.hashtag_recommendations.join(", ")],
      ];
      const wsSuggestions = XLSX.utils.aoa_to_sheet(suggestionsData);
      wsSuggestions["!cols"] = [{ wch: 80 }];
      XLSX.utils.book_append_sheet(wb, wsSuggestions, "改善提案");

      // Save Excel file (ensure UTF-8 / Japanese characters are preserved)
      // NOTE: Some versions of Excel on Windows expect explicit UTF-8 metadata.
      // The xlsx format is Unicode-safe, but we still pass options for maximum compatibility.
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore - `codepage` is not in the official types but supported by SheetJS
      XLSX.writeFile(wb, `X_Analytics_Report_${timestamp}.xlsx`, {
        bookType: "xlsx",
        compression: true,
        codepage: 65001, // UTF-8
      });
      toast.success("Excelレポートをダウンロードしました");
    } catch (error) {
      console.error("Excel出力エラー:", error);
      toast.error("Excelの出力に失敗しました");
    }
  };

  // Cleanup
  useEffect(() => {
    return () => {
      if (retryTimeoutId) {
        clearTimeout(retryTimeoutId);
      }
      if (isSpeaking) {
        window.speechSynthesis.cancel();
      }
    };
  }, [retryTimeoutId, isSpeaking]);

  // Format helpers
  const formatNumber = (num: number) => num.toLocaleString("ja-JP");
  const formatPercent = (num: number) => `${num.toFixed(1)}%`;

  // Chart configs
  const engagementChartConfig = {
    engagement: {
      label: "エンゲージメント",
      color: "hsl(210, 100%, 50%)",
    },
    impressions: {
      label: "インプレッション",
      color: "hsl(280, 100%, 60%)",
    },
  };

  const hashtagChartConfig = {
    likes: {
      label: "いいね数",
      color: "hsl(340, 82%, 52%)",
    },
  };

  // Get top 3 hashtags
  const topHashtags = xAnalyticsData?.hashtag_analysis
    ?.sort((a, b) => b.likes - a.likes)
    .slice(0, 3) || [];

  // Combine hashtag data for chart - using real data only
  const getHashtagChartData = () => {
    if (!xAnalyticsData?.engagement_trend || topHashtags.length === 0) return [];
    
    return xAnalyticsData.engagement_trend.map((item, index) => {
      const dataPoint: Record<string, string | number> = { time: item.time };
      topHashtags.forEach((hashtag) => {
        // Use actual data from API, default to 0 if not available
        dataPoint[hashtag.tag] = hashtag.data?.[index]?.likes ?? 0;
      });
      return dataPoint;
    });
  };

  const hashtagColors = ["hsl(340, 82%, 52%)", "hsl(210, 100%, 50%)", "hsl(150, 80%, 40%)"];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">データ分析</h1>
        <p className="text-muted-foreground mt-2">
          YouTubeとXの詳細な分析データを確認できます
        </p>
      </div>

      <Tabs defaultValue="youtube" className="space-y-4">
        <TabsList>
          <TabsTrigger value="youtube" className="flex items-center gap-2">
            <Youtube className="h-4 w-4" />
            YouTube分析
          </TabsTrigger>
          <TabsTrigger value="twitter" className="flex items-center gap-2">
            <Twitter className="h-4 w-4" />
            X分析
          </TabsTrigger>
        </TabsList>

        <TabsContent value="youtube" className="space-y-4">
          {/* YouTube Analysis Controls */}
          <Card className="border-border shadow-sm">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 flex-1">
                  <label className="text-sm font-medium">期間選択:</label>
                  <Select value={youtubePeriod} onValueChange={setYoutubePeriod}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1day">過去1日間</SelectItem>
                      <SelectItem value="1week">過去1週間</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleYoutubeStartAnalysis}
                    disabled={isYoutubeAnalyzing}
                    size="sm"
                    className="h-9 bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5 mr-1.5" />
                    分析開始
                  </Button>
                  <Button
                    onClick={handleYoutubeStopAnalysis}
                    disabled={!isYoutubeAnalyzing}
                    size="sm"
                    className="h-9 bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-50"
                  >
                    <Square className="h-3.5 w-3.5 mr-1.5" />
                    分析停止
                  </Button>
                  <Button
                    onClick={handleYoutubeRefresh}
                    disabled={isYoutubeRefreshing}
                    size="sm"
                    className="h-9 bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isYoutubeRefreshing ? "animate-spin" : ""}`} />
                    今すぐ更新
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* YouTube Stats */}
          <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-6">
            <Card className="border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">総再生時間</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,234時間</div>
                <p className="text-xs text-success mt-1">+15.2% 前月比</p>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">平均視聴維持率</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">68.5%</div>
                <p className="text-xs text-success mt-1">+3.2% 前月比</p>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">新規登録者</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">456人</div>
                <p className="text-xs text-success mt-1">+8.7% 前月比</p>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">平均視聴時間</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">8分32秒</div>
                <p className="text-xs text-success mt-1">+12.5% 前月比</p>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">シェア数</CardTitle>
                <Share2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,234</div>
                <p className="text-xs text-success mt-1">+18.5% 前月比</p>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">検索からの再生</CardTitle>
                <Search className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">45.2%</div>
                <p className="text-xs text-success mt-1">+5.3% 前月比</p>
              </CardContent>
            </Card>
          </div>

          {/* Top Videos */}
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">人気の配信・動画</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-[400px] overflow-y-auto scroll-smooth pr-2 space-y-3 custom-scrollbar">
                {[
                  { title: "歌枠配信 #5", views: "12,345", engagement: "85%", likes: "1,234", comments: "456", subscribers: "+89", avgWatchTime: "9分15秒", shares: "234", searchViews: "52%", badge: "人気上昇中" },
                  { title: "ゲーム実況 - Part 10", views: "8,567", engagement: "72%", likes: "678", comments: "234", subscribers: "+56", avgWatchTime: "7分42秒", shares: "156", searchViews: "38%", badge: "好評" },
                  { title: "雑談配信 #100", views: "6,789", engagement: "68%", likes: "567", comments: "189", subscribers: "+45", avgWatchTime: "6分58秒", shares: "123", searchViews: "31%", badge: "記念配信" },
                  { title: "Shorts #23", views: "23,456", engagement: "92%", likes: "2,345", comments: "567", subscribers: "+123", avgWatchTime: "0分58秒", shares: "456", searchViews: "68%", badge: "急上昇" },
                ].map((video, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/30 transition-colors duration-150"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1.5">
                        <p className="font-semibold text-sm text-foreground">{video.title}</p>
                        <Badge variant="secondary" className="text-xs">
                          {video.badge}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                        <span>再生数: {video.views}</span>
                        <span>エンゲージメント: {video.engagement}</span>
                        <span>高評価: {video.likes}</span>
                        <span>コメント: {video.comments}</span>
                        <span>登録者増加: {video.subscribers}</span>
                        <span>平均視聴時間: {video.avgWatchTime}</span>
                        <span>シェア数: {video.shares}</span>
                        <span>検索からの再生: {video.searchViews}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Recommendations */}
          <Card className="border-border shadow-sm bg-gradient-to-br from-card to-accent-light/10">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-accent" />
                データ分析に基づく改善提案
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="rounded-lg bg-card p-4 border border-border">
                  <div className="flex items-start gap-3">
                    <Clock className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-medium text-sm mb-1">配信時間帯の最適化分析</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        過去1週間のデータ分析により、土曜日20:00-22:00の時間帯において平均視聴者数が他時間帯と比較して32%高い傾向が確認されました。
                      </p>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg bg-card p-4 border border-border">
                  <div className="flex items-start gap-3">
                    <BarChart3 className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-medium text-sm mb-1">コンテンツタイプ別エンゲージメント分析</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        歌枠配信コンテンツは平均視聴維持率が85%と、他のコンテンツタイプと比較して15ポイント高い数値を記録しています。
                      </p>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg bg-card p-4 border border-border">
                  <div className="flex items-start gap-3">
                    <Target className="h-4 w-4 text-accent mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <h4 className="font-medium text-sm mb-1">Shortsコンテンツ戦略</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Shortsコンテンツは過去1週間で新規視聴者獲得率が前週比で42%増加しています。週3-4本の投稿頻度を維持することで、チャンネル成長の加速が期待できます。
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="twitter" className="space-y-4">
          {/* Period Selector and Analyze Button */}
          <Card className="border-border shadow-sm">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 flex-1">
                  <label className="text-sm font-medium">期間選択:</label>
                  <Select value={xPeriod} onValueChange={(value: XPeriod) => setXPeriod(value)}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2hours">過去2時間</SelectItem>
                      <SelectItem value="1day">過去1日</SelectItem>
                      <SelectItem value="1week">過去1週間</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  onClick={handleXAnalyze}
                  disabled={isXAnalyzing}
                  size="sm"
                  className="h-9 bg-sky-500 hover:bg-sky-600 text-white disabled:opacity-50"
                >
                  {isXAnalyzing ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                      分析中...
                    </>
                  ) : (
                    <>
                      <BarChart3 className="h-3.5 w-3.5 mr-1.5" />
                      分析
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* KPI Cards */}
          {xAnalyticsData ? (
            <>
              <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
                <Card className="border-border shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">いいね数</CardTitle>
                    <Heart className="h-4 w-4 text-red-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {formatNumber(xAnalyticsData.likes_count)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">期間内の総いいね</p>
                  </CardContent>
                </Card>

                <Card className="border-border shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">リツイート数</CardTitle>
                    <Repeat2 className="h-4 w-4 text-green-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {formatNumber(xAnalyticsData.retweets_count)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">期間内の総RT</p>
                  </CardContent>
                </Card>

                <Card className="border-border shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">返信数</CardTitle>
                    <MessageSquare className="h-4 w-4 text-blue-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {formatNumber(xAnalyticsData.replies_count)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">期間内の総返信</p>
                  </CardContent>
                </Card>

                <Card className="border-border shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">インプレッション</CardTitle>
                    <Eye className="h-4 w-4 text-purple-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {formatNumber(xAnalyticsData.impressions_count)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">総露出数</p>
                  </CardContent>
                </Card>

                <Card className="border-border shadow-sm">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">フォロワー推移</CardTitle>
                    <Users className="h-4 w-4 text-sky-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {formatNumber(xAnalyticsData.followers_count)}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Charts Section - Side by Side */}
              <div className="grid gap-4 lg:grid-cols-2">
                {/* Left: Engagement & Impressions Chart */}
                <Card className="border-border shadow-sm">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-blue-400" />
                        エンゲージメント & インプレッション
                      </CardTitle>
                      <Badge variant="outline" className="text-xs">
                        {xPeriod === "2hours" ? "過去2時間" : xPeriod === "1day" ? "過去1日" : "過去1週間"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={engagementChartConfig} className="h-[280px] w-full">
                      <ComposedChart
                        data={xAnalyticsData.engagement_trend}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                        <XAxis
                          dataKey="time"
                          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          yAxisId="left"
                          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => `${value}`}
                        />
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                          tickLine={false}
                          axisLine={false}
                          tickFormatter={(value) => `${(value / 1000).toFixed(1)}k`}
                        />
                        <ChartTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="rounded-lg border border-border bg-background p-3 shadow-md">
                                  <div className="text-xs text-muted-foreground mb-2">
                                    {payload[0].payload.time}
                                  </div>
                                  <div className="space-y-1">
                                    <div className="flex items-center justify-between gap-4">
                                      <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                                        <span className="text-xs">エンゲージメント</span>
                                      </div>
                                      <span className="text-xs font-semibold">{formatNumber(payload[0].value as number)}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-4">
                                      <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-purple-500" />
                                        <span className="text-xs">インプレッション</span>
                                      </div>
                                      <span className="text-xs font-semibold">{formatNumber(payload[1]?.value as number || 0)}</span>
                                    </div>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Area
                          yAxisId="right"
                          type="monotone"
                          dataKey="impressions"
                          fill="hsl(280, 100%, 60%)"
                          fillOpacity={0.2}
                          stroke="hsl(280, 100%, 60%)"
                          strokeWidth={2}
                          name="インプレッション"
                        />
                        <Line
                          yAxisId="left"
                          type="monotone"
                          dataKey="engagement"
                          stroke="hsl(210, 100%, 50%)"
                          strokeWidth={2.5}
                          dot={{ fill: "hsl(210, 100%, 50%)", r: 3 }}
                          activeDot={{ r: 5 }}
                          name="エンゲージメント"
                        />
                      </ComposedChart>
                    </ChartContainer>
                  </CardContent>
                </Card>

                {/* Right: Hashtag Analysis Chart */}
                <Card className="border-border shadow-sm">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <Hash className="h-4 w-4 text-pink-400" />
                        ハッシュタグ別いいね数
                      </CardTitle>
                      <div className="flex gap-2 flex-wrap">
                        {topHashtags.length > 0 ? (
                          topHashtags.map((hashtag, index) => (
                            <Badge
                              key={`${hashtag.tag}-${index}`}
                              variant="outline"
                              className="text-xs"
                              style={{ borderColor: hashtagColors[index % hashtagColors.length], color: hashtagColors[index % hashtagColors.length] }}
                            >
                              #{hashtag.tag}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">データなし</span>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={hashtagChartConfig} className="h-[280px] w-full">
                      <BarChart
                        data={getHashtagChartData()}
                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                        <XAxis
                          dataKey="time"
                          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
                          tickLine={false}
                          axisLine={false}
                        />
                        <ChartTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="rounded-lg border border-border bg-background p-3 shadow-md">
                                  <div className="text-xs text-muted-foreground mb-2">
                                    {payload[0].payload.time}
                                  </div>
                                  <div className="space-y-1">
                                    {payload.map((item, index) => (
                                      <div key={index} className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-2">
                                          <div
                                            className="h-2 w-2 rounded-full"
                                            style={{ backgroundColor: item.color }}
                                          />
                                          <span className="text-xs">#{item.dataKey}</span>
                                        </div>
                                        <span className="text-xs font-semibold">
                                          {formatNumber(item.value as number)} いいね
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        {topHashtags.map((hashtag, index) => (
                          <Bar
                            key={`bar-${hashtag.tag}-${index}`}
                            dataKey={hashtag.tag}
                            fill={hashtagColors[index % hashtagColors.length]}
                            radius={[4, 4, 0, 0]}
                            opacity={0.8}
                          />
                        ))}
                      </BarChart>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Improvement Suggestions Button */}
              <Card className="border-border shadow-sm">
                <CardContent className="py-6">
                  <div className="flex items-center justify-center">
                    <Button
                      onClick={handleGenerateImprovements}
                      disabled={isGeneratingSuggestions}
                      size="lg"
                      className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                    >
                      {isGeneratingSuggestions ? (
                        <>
                          <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                          生成中...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-5 w-5 mr-2" />
                          改善提案
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Improvement Suggestions Display */}
              {improvementSuggestion && (
                <Card className="border-border shadow-sm bg-gradient-to-br from-card via-card to-pink-500/5">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-pink-500" />
                        AI改善提案
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleSpeakSuggestion}
                          className="h-8 px-3"
                        >
                          {isSpeaking ? (
                            <>
                              <VolumeX className="h-4 w-4 mr-1.5" />
                              停止
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-4 w-4 mr-1.5" />
                              読み上げ
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Summary */}
                      <div className="rounded-lg bg-card/80 p-4 border border-border">
                        <p className="text-sm text-foreground leading-relaxed">
                          {improvementSuggestion.summary}
                        </p>
                      </div>

                      {/* Key Insights */}
                      <div className="rounded-lg bg-card/80 p-4 border border-border">
                        <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-green-500" />
                          主要インサイト
                        </h4>
                        <ul className="space-y-2">
                          {improvementSuggestion.key_insights.map((insight, index) => (
                            <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-green-500 mt-0.5">•</span>
                              {insight}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Recommendations */}
                      <div className="rounded-lg bg-card/80 p-4 border border-border">
                        <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                          <Target className="h-4 w-4 text-blue-500" />
                          改善推奨事項
                        </h4>
                        <ul className="space-y-2">
                          {improvementSuggestion.recommendations.map((rec, index) => (
                            <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                              <span className="text-blue-500 mt-0.5">{index + 1}.</span>
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Quick Info Row */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-lg bg-card/80 p-4 border border-border">
                          <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                            <Clock className="h-4 w-4 text-amber-500" />
                            推奨投稿時間
                          </h4>
                          <p className="text-lg font-semibold text-amber-500">
                            {improvementSuggestion.best_posting_time}
                          </p>
                        </div>
                        <div className="rounded-lg bg-card/80 p-4 border border-border">
                          <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
                            <Hash className="h-4 w-4 text-pink-500" />
                            推奨ハッシュタグ
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {improvementSuggestion.hashtag_recommendations.map((tag, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Report Export Button - Fixed Position */}
              {improvementSuggestion && (
                <div className="fixed bottom-6 right-6 z-50">
                  <Button
                    onClick={handleExportExcel}
                    size="lg"
                    className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-xl hover:shadow-2xl transition-all duration-200 gap-2"
                  >
                    <FileText className="h-5 w-5" />
                    レポート出力 (Excel)
                  </Button>
                </div>
              )}
            </>
          ) : (
            <Card className="border-border shadow-sm">
              <CardContent className="pt-6">
                <div className="text-center space-y-4 py-8">
                  <div className="flex justify-center">
                    <div className="p-4 rounded-full bg-sky-500/10">
                      <Twitter className="h-10 w-10 text-sky-500" />
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      期間を選択して「分析」ボタンを押してください
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      X APIからデータを取得して分析を開始します
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
