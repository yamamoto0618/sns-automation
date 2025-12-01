import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Film,
  Video,
  Lightbulb,
  Wand2,
  Copy,
  Download,
  Sparkles,
  Layers,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface ShortsScript {
  id: string;
  theme: string;
  duration: number;
  style: string;
  sections: {
    timeRange: string;
    title: string;
    content: string;
  }[];
  generatedAt: string;
}

interface LivePlan {
  id: string;
  type: string;
  duration: number;
  notes: string;
  title: string;
  flow: {
    timeRange: string;
    title: string;
    content: string;
  }[];
  preparations: string[];
  generatedAt: string;
}

interface Metadata {
  titles: string[];
  description: string;
  hashtags: string[];
  thumbnailText: {
    main: string;
    sub: string;
  };
}

// 充実したShortsテーマリスト
const SHORTS_THEMES = [
  // ゲーム実況系
  "ゲーム実況ハイライト",
  "新作ゲームレビュー",
  "ゲーム攻略",
  "ゲーム裏技",
  "ゲームバグ",
  "ゲームコラボ",
  "ゲーム対戦",
  "ゲームチャレンジ",
  "ゲーム実況の裏話",
  "ゲーム実況の失敗談",
  // ライフスタイル系
  "朝のルーティン",
  "夜のルーティン",
  "日常の一コマ",
  "おすすめアイテム",
  "買い物レビュー",
  "料理",
  "旅行",
  "ペット",
  "部屋紹介",
  "ファッションコーデ",
  // エンタメ系
  "歌ってみた",
  "踊ってみた",
  "コスプレ",
  "メイク",
  "アニメ感想",
  "映画レビュー",
  "ドラマレビュー",
  "音楽レビュー",
  "ライブレポート",
  "イベントレポート",
  // 教育系
  "勉強法",
  "スキルアップ",
  "資格取得",
  "語学学習",
  "プログラミング",
  "デザイン",
  "写真撮影",
  "動画編集",
  // コメディ系
  "面白エピソード",
  "視聴者お悩み相談",
  "クイズ",
  "チャレンジ",
  "リアクション",
  "失敗談",
  "あるある話",
  // その他
  "今週のハイライト",
  "視聴者からの質問",
  "コラボ",
  "企画告知",
  "新機能紹介",
  "アップデート情報",
];

// 充実したライブ配信タイプ
const LIVE_TYPES = [
  "雑談配信",
  "ゲーム実況",
  "歌枠",
  "企画配信",
  "コラボ配信",
  "勉強配信",
  "料理配信",
  "アニメ実況",
  "映画レビュー",
  "ニュース解説",
  "Q&A配信",
  "チャレンジ配信",
  "視聴者参加型",
  "生放送",
  "イベント配信",
  "コスプレ配信",
  "メイク配信",
  "ファッション配信",
  "旅行配信",
  "スポーツ実況",
];

// 充実したターゲット視聴者リスト
const TARGET_AUDIENCES = [
  "VTuberファン",
  "ゲーム好き",
  "音楽好き",
  "アニメ好き",
  "コスプレ好き",
  "メイク好き",
  "ファッション好き",
  "料理好き",
  "旅行好き",
  "スポーツ好き",
  "勉強好き",
  "プログラミング好き",
  "デザイン好き",
  "写真好き",
  "動画編集好き",
  "映画好き",
  "ドラマ好き",
  "読書好き",
  "ペット好き",
  "若者向け",
  "学生向け",
  "社会人向け",
  "初心者向け",
  "上級者向け",
];

const SHORTS_STYLES: Record<
  string,
  {
    opener: (theme: string) => string;
    main: (theme: string) => string;
    closer: string;
  }
> = {
  "面白い・コメディ": {
    opener: (theme) => `「ねえ聞いて！${theme}が想像の10倍面白かったんだけど…？」`,
    main: (theme) => `「まさかの展開で大爆笑。${theme}でこんなハプニング、誰が想像した？」`,
    closer: "「面白かったら高評価！次はどのテーマで遊ぶ？」",
  },
  情報提供: {
    opener: (theme) => `「60秒でわかる${theme}のポイントをまとめました」`,
    main: (theme) => `「重要なポイントは3つ。①背景 ②実践Tips ③視聴者への活かし方」`,
    closer: "「保存して復習しよう。質問はコメント欄へ！」",
  },
  感動的: {
    opener: (theme) => `「${theme}を通じて感じた"ありがとう"を伝えたい」`,
    main: (theme) => `「小さな出来事が大きな勇気になった。${theme}で得た学びとは…？」`,
    closer: "「あなたの大切な瞬間もシェアしてね」",
  },
  教育的: {
    opener: (theme) => `「今日のレッスンは${theme}。一緒にスキルアップしよう！」`,
    main: (theme) => `「ステップは3つ。基礎→応用→実践。具体例も交えて解説」`,
    closer: "「理解できたら\"完了\"とコメントしてね」",
  },
};

const LIVE_TYPE_PRESETS: Record<
  string,
  {
    opening: string;
    mainIdeas: string[];
    ending: string;
    preparations: string[];
  }
> = {
  雑談配信: {
    opening: "近況報告＆視聴者への挨拶",
    mainIdeas: ["視聴者さんからの相談コーナー", "最近ハマっているもの紹介", "次回企画のチラ見せ"],
    ending: "質問タイム＆感謝のメッセージ",
    preparations: ["トークテーマのメモ", "BGMセット", "コメントビューワ準備"],
  },
  ゲーム実況: {
    opening: "本日のタイトル紹介と目標設定",
    mainIdeas: ["序盤攻略", "視聴者からの縛りプレイ", "ハイライトシーン振り返り"],
    ending: "感想共有と次回挑戦の告知",
    preparations: ["ゲームアップデート確認", "配信画面レイアウト調整", "コントローラー・周辺機器チェック"],
  },
  歌枠: {
    opening: "声出し＆今日歌う曲のラインナップ",
    mainIdeas: ["アップテンポセット", "リクエストコーナー", "バラードコーナー"],
    ending: "お気に入り曲のエピソード紹介",
    preparations: ["音源・マイクチェック", "歌詞カード準備", "飲み物・加湿器"],
  },
  企画配信: {
    opening: "企画趣旨とルール説明",
    mainIdeas: ["企画1本目", "視聴者参加コーナー", "結果発表＆振り返り"],
    ending: "参加者へのお礼と次回企画投票",
    preparations: ["台本・進行表", "景品や小道具", "タイマー＆BGMプリセット"],
  },
  コラボ配信: {
    opening: "コラボ相手の紹介と共通テーマ",
    mainIdeas: ["クロストーク", "コラボゲーム / お題", "お互いへの質問タイム"],
    ending: "コラボの感想とお知らせ",
    preparations: ["打合せメモ", "共有スライド/素材", "コラボ告知画像"],
  },
  勉強配信: {
    opening: "今日の学習目標と計画",
    mainIdeas: ["集中学習タイム", "質問・相談コーナー", "学習内容の振り返り"],
    ending: "今日の成果と次回予告",
    preparations: ["教材・参考書", "ノート・ペン", "タイマー"],
  },
  料理配信: {
    opening: "今日作る料理の紹介",
    mainIdeas: ["調理実演", "コツ・ポイント解説", "試食タイム"],
    ending: "レシピ共有と次回予告",
    preparations: ["食材", "調理器具", "レシピメモ"],
  },
  アニメ実況: {
    opening: "本日のアニメ紹介",
    mainIdeas: ["実況視聴", "感想・考察", "視聴者とのディスカッション"],
    ending: "次回予告とおすすめアニメ",
    preparations: ["アニメ準備", "感想メモ", "関連情報"],
  },
  映画レビュー: {
    opening: "本日の映画紹介",
    mainIdeas: ["あらすじ解説", "感想・評価", "視聴者とのディスカッション"],
    ending: "次回予告とおすすめ映画",
    preparations: ["映画準備", "感想メモ", "関連情報"],
  },
  ニュース解説: {
    opening: "今日のトピック紹介",
    mainIdeas: ["ニュース解説", "視聴者との意見交換", "まとめ"],
    ending: "次回予告とお知らせ",
    preparations: ["ニュースソース", "解説メモ", "関連資料"],
  },
  "Q&A配信": {
    opening: "質問募集の告知",
    mainIdeas: ["質問回答", "視聴者との交流", "追加質問タイム"],
    ending: "感謝のメッセージ",
    preparations: ["質問リスト", "回答メモ", "関連資料"],
  },
  チャレンジ配信: {
    opening: "チャレンジ内容の説明",
    mainIdeas: ["チャレンジ実践", "視聴者との交流", "結果発表"],
    ending: "次回チャレンジ予告",
    preparations: ["チャレンジ内容", "必要な道具", "タイマー"],
  },
  視聴者参加型: {
    opening: "参加方法の説明",
    mainIdeas: ["参加者との交流", "ゲーム・企画", "結果発表"],
    ending: "参加者へのお礼",
    preparations: ["参加者リスト", "ゲーム・企画内容", "景品"],
  },
  生放送: {
    opening: "生放送の趣旨説明",
    mainIdeas: ["リアルタイム交流", "トピックトーク", "視聴者との交流"],
    ending: "次回予告",
    preparations: ["トピックリスト", "BGM", "告知画像"],
  },
  イベント配信: {
    opening: "イベントの紹介",
    mainIdeas: ["イベント実況", "視聴者との交流", "イベントの振り返り"],
    ending: "次回イベント予告",
    preparations: ["イベント情報", "実況メモ", "関連資料"],
  },
  コスプレ配信: {
    opening: "今日のコスプレ紹介",
    mainIdeas: ["コスプレ披露", "制作過程の紹介", "視聴者との交流"],
    ending: "次回予告",
    preparations: ["コスプレ衣装", "小道具", "背景"],
  },
  メイク配信: {
    opening: "今日のメイクテーマ",
    mainIdeas: ["メイク実演", "コツ・ポイント解説", "完成披露"],
    ending: "次回予告",
    preparations: ["メイク道具", "鏡", "照明"],
  },
  ファッション配信: {
    opening: "今日のテーマ",
    mainIdeas: ["コーディネート紹介", "アイテム解説", "視聴者との交流"],
    ending: "次回予告",
    preparations: ["衣装", "小物", "背景"],
  },
  旅行配信: {
    opening: "今日の目的地紹介",
    mainIdeas: ["旅行実況", "観光スポット紹介", "視聴者との交流"],
    ending: "次回予告",
    preparations: ["旅行計画", "カメラ", "地図"],
  },
  スポーツ実況: {
    opening: "今日のスポーツ紹介",
    mainIdeas: ["実況", "解説", "視聴者との交流"],
    ending: "次回予告",
    preparations: ["実況メモ", "関連情報", "統計データ"],
  },
};

const META_TAG_BASES = ["#VTuber", "#ライブ配信", "#コンテンツ制作"];

export default function ContentStudio() {
  // Shorts台本の状態
  const [shortsTheme, setShortsTheme] = useState("");
  const [shortsDuration, setShortsDuration] = useState("30");
  const [shortsStyle, setShortsStyle] = useState("面白い・コメディ");
  const [shortsScript, setShortsScript] = useState<ShortsScript | null>(null);
  const [isGeneratingShorts, setIsGeneratingShorts] = useState(false);
  const [shortsThemeOpen, setShortsThemeOpen] = useState(false);
  const [shortsThemeSearch, setShortsThemeSearch] = useState("");
  const [shortsHistory, setShortsHistory] = useState<ShortsScript[]>([
    {
      id: "1",
      theme: "ゲーム実況のハイライト",
      duration: 30,
      style: "面白い・コメディ",
      sections: [
        { timeRange: "0-10秒", title: "オープニング", content: "皆さんこんにちは！今日は面白いゲーム実況のハイライトをお届けします！" },
        { timeRange: "10-25秒", title: "メインコンテンツ", content: "実は昨日の配信でこんなことが...（ハイライトシーン）" },
        { timeRange: "25-30秒", title: "クロージング", content: "チャンネル登録とフォローお願いします！" },
      ],
      generatedAt: "2時間前",
    },
  ]);

  // ライブ企画の状態
  const [liveType, setLiveType] = useState("雑談配信");
  const [liveDuration, setLiveDuration] = useState("120");
  const [liveNotes, setLiveNotes] = useState("");
  const [livePlan, setLivePlan] = useState<LivePlan | null>(null);
  const [isGeneratingLive, setIsGeneratingLive] = useState(false);
  const [liveTypeOpen, setLiveTypeOpen] = useState(false);
  const [liveTypeSearch, setLiveTypeSearch] = useState("");

  // メタデータの状態
  const [metaContent, setMetaContent] = useState("");
  const [metaTarget, setMetaTarget] = useState("");
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  const [isGeneratingMetadata, setIsGeneratingMetadata] = useState(false);
  const [metaTargetOpen, setMetaTargetOpen] = useState(false);
  const [metaTargetSearch, setMetaTargetSearch] = useState("");

  // Shorts台本生成
  const handleGenerateShortsScript = async () => {
    if (!shortsTheme.trim()) {
      toast.error("テーマ・トピックを入力してください");
      return;
    }

    setIsGeneratingShorts(true);
    // AI生成のシミュレーション
    setTimeout(() => {
      const duration = parseInt(shortsDuration) || 30;
      const sections = generateShortsSections(duration, shortsStyle, shortsTheme);
      
      const newScript: ShortsScript = {
        id: Date.now().toString(),
        theme: shortsTheme,
        duration,
        style: shortsStyle,
        sections,
        generatedAt: "今",
      };

      setShortsScript(newScript);
      setShortsHistory((prev) => [newScript, ...prev]);
      setIsGeneratingShorts(false);
      toast.success("Shorts台本を生成しました");
      console.log("Shorts台本生成完了");
    }, 2000);
  };

  const generateShortsSections = (duration: number, style: string, theme: string) => {
    const template = SHORTS_STYLES[style] ?? SHORTS_STYLES["情報提供"];
    const sections = [];
    const openingDuration = Math.min(7, Math.max(3, Math.floor(duration * 0.2)));
    const closingDuration = Math.min(6, Math.max(3, Math.floor(duration * 0.15)));
    const mainDuration = Math.max(10, duration - openingDuration - closingDuration);

    sections.push({
      timeRange: `0-${openingDuration}秒`,
      title: "オープニング",
      content: template.opener(theme),
    });

    sections.push({
      timeRange: `${openingDuration}-${openingDuration + mainDuration}秒`,
      title: "メインコンテンツ",
      content: template.main(theme),
    });

    sections.push({
      timeRange: `${openingDuration + mainDuration}-${duration}秒`,
      title: "クロージング",
      content: template.closer,
    });

    return sections;
  };

  // ライブ企画生成
  const handleGenerateLivePlan = async () => {
    setIsGeneratingLive(true);
    // AI生成のシミュレーション
    setTimeout(() => {
      const duration = parseInt(liveDuration) || 120;
      const plan = generateLivePlan(liveType, duration, liveNotes);

      setLivePlan(plan);
      setIsGeneratingLive(false);
      toast.success("ライブ企画案を生成しました");
      console.log("ライブ企画生成完了");
    }, 2000);
  };

  const generateLivePlan = (type: string, duration: number, notes: string): LivePlan => {
    const preset = LIVE_TYPE_PRESETS[type] ?? LIVE_TYPE_PRESETS["雑談配信"];
    const openingDuration = Math.max(5, Math.floor(duration * 0.1));
    const endingDuration = Math.max(5, Math.floor(duration * 0.1));
    const mainDuration = Math.max(30, duration - openingDuration - endingDuration);
    const mainSlot = Math.floor(mainDuration / preset.mainIdeas.length);

    const flow = [
      {
        timeRange: `0-${openingDuration}分`,
        title: "オープニング",
        content: `${preset.opening}${notes ? `｜メモ: ${notes}` : ""}`,
      },
      ...preset.mainIdeas.map((idea, index) => ({
        timeRange: `${openingDuration + index * mainSlot}-${openingDuration + (index + 1) * mainSlot}分`,
        title: `セクション${index + 1}`,
        content: idea,
      })),
      {
        timeRange: `${duration - endingDuration}-${duration}分`,
        title: "エンディング",
        content: preset.ending,
      },
    ];

    const preparations = Array.from(new Set([...preset.preparations, "配信環境の確認", "告知用サムネ/説明文"]));

    return {
      id: Date.now().toString(),
      type,
      duration,
      notes,
      title: `${type} - ${duration}分企画プラン`,
      flow,
      preparations,
      generatedAt: "今",
    };
  };

  // メタデータ生成
  const handleGenerateMetadata = async () => {
    if (!metaContent.trim()) {
      toast.error("動画・配信の内容を入力してください");
      return;
    }

    setIsGeneratingMetadata(true);
    // AI生成のシミュレーション
    setTimeout(() => {
      const metadata: Metadata = generateMetadata(metaContent, metaTarget);
      setMetadata(metadata);
      setIsGeneratingMetadata(false);
      toast.success("メタデータを生成しました");
      console.log("メタデータ生成完了");
    }, 2000);
  };

  const extractKeywords = (text: string) => {
    return Array.from(
      new Set(
        text
          .split(/[,、。・/\\\s]+/)
          .map((word) => word.trim())
          .filter((word) => word.length > 1)
      )
    ).slice(0, 4);
  };

  const generateMetadata = (content: string, target: string): Metadata => {
    const keywords = extractKeywords(content);
    const friendlyTarget = target ? `${target}向け` : "みんな向け";

    const titles = [
      `【${friendlyTarget}】${content}｜ライブ配信`,
      `${content}＆リアルタイム交流｜${keywords.slice(0, 2).join("・")}`,
      `今夜は${content}！${target ? target : "視聴者"}と盛り上がろう`,
    ];

    const description = [
      `今日は「${content}」をテーマに配信します！`,
      "",
      "▼配信メニュー",
      `・メインテーマ：${content}`,
      target ? `・ターゲット：${target}` : "・誰でも参加歓迎",
      "・コメント拾いタイム／Q&A",
      "",
      "▼参加方法",
      "ハッシュタグで実況・感想をシェアしてください ✨",
      "",
      "チャンネル登録＆高評価で応援お願いします！",
    ].join("\n");

    const hashtagKeywords = keywords
      .map((word) => `#${word.replace(/[^\wぁ-んァ-ン一-龯ー]/g, "")}`)
      .filter((tag) => tag.length > 2);

    const hashtags = Array.from(new Set([...META_TAG_BASES, ...hashtagKeywords])).slice(0, 6);

    return {
      titles,
      description,
      hashtags,
      thumbnailText: {
        main: content.length > 10 ? `${content.slice(0, 9)}…` : content,
        sub: target ? target : "今夜の主役",
      },
    };
  };

  // コピー機能
  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label}をクリップボードにコピーしました`);
      console.log(`コピー: ${label}`);
    } catch (err) {
      toast.error("クリップボードへのコピーに失敗しました");
      console.error("コピーエラー:", err);
    }
  };

  // ダウンロード機能
  const handleDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`${filename}をダウンロードしました`);
    console.log(`ダウンロード: ${filename}`);
  };

  const selectedPreset = LIVE_TYPE_PRESETS[liveType] ?? LIVE_TYPE_PRESETS["雑談配信"];

  // フィルタリング関数
  const filteredShortsThemes = SHORTS_THEMES.filter((theme) =>
    theme.toLowerCase().includes(shortsThemeSearch.toLowerCase())
  );
  const filteredLiveTypes = LIVE_TYPES.filter((type) =>
    type.toLowerCase().includes(liveTypeSearch.toLowerCase())
  );
  const filteredTargetAudiences = TARGET_AUDIENCES.filter((target) =>
    target.toLowerCase().includes(metaTargetSearch.toLowerCase())
  );

  return (
    <div className="min-h-[100vh] space-y-4 pb-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">コンテンツスタジオ</h1>
        <p className="text-sm text-muted-foreground">
          Shorts台本 / ライブ企画 / メタタグをワンストップ生成
        </p>
      </div>

      <Tabs defaultValue="shorts" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 gap-2 h-12">
          <TabsTrigger value="shorts" className="flex items-center gap-2 text-base font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Video className="h-5 w-5" />
            Shorts台本
          </TabsTrigger>
          <TabsTrigger value="live" className="flex items-center gap-2 text-base font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Film className="h-5 w-5" />
            ライブ企画
          </TabsTrigger>
          <TabsTrigger value="metadata" className="flex items-center gap-2 text-base font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Lightbulb className="h-5 w-5" />
            メタデータ生成
          </TabsTrigger>
        </TabsList>

        <TabsContent value="shorts" className="space-y-4 min-h-[calc(100vh-200px)]">
          <div className="grid gap-4 xl:grid-cols-[380px_minmax(0,1fr)]">
            {/* Input Section */}
            <Card className="border-border shadow-sm">
              <CardHeader className="space-y-2">
                <CardTitle className="text-base">Shorts設定</CardTitle>
                <p className="text-xs text-muted-foreground">
                  テーマを選んでAIが3セクション構成の台本を生成します
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label htmlFor="shorts-theme" className="text-xs text-muted-foreground">テーマ・トピック</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      id="shorts-theme"
                      value={shortsTheme}
                      onChange={(e) => setShortsTheme(e.target.value)}
                      placeholder="例: 逆転勝利の瞬間 / 新作ゲームレビュー"
                      className="flex-1"
                    />
                    <Popover open={shortsThemeOpen} onOpenChange={setShortsThemeOpen}>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="icon" className="shrink-0">
                          <Search className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[300px] p-0" align="start">
                        <Command>
                          <CommandInput
                            placeholder="テーマを検索..."
                            value={shortsThemeSearch}
                            onValueChange={setShortsThemeSearch}
                          />
                          <CommandList>
                            <CommandEmpty>見つかりませんでした</CommandEmpty>
                            <CommandGroup>
                              {filteredShortsThemes.map((theme) => (
                                <CommandItem
                                  key={theme}
                                  value={theme}
                                  onSelect={() => {
                                    setShortsTheme(theme);
                                    setShortsThemeOpen(false);
                                    setShortsThemeSearch("");
                                  }}
                                >
                                  {theme}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2 max-h-32 overflow-y-auto">
                    {SHORTS_THEMES.slice(0, 12).map((theme) => (
                      <Button
                        key={theme}
                        variant={shortsTheme === theme ? "default" : "outline"}
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => setShortsTheme(theme)}
                      >
                        {theme}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="shorts-duration" className="text-xs text-muted-foreground">長さ（秒）</Label>
                    <Input
                      id="shorts-duration"
                      type="number"
                      value={shortsDuration}
                      onChange={(e) => setShortsDuration(e.target.value)}
                      placeholder="30"
                      className="mt-1"
                      min="15"
                      max="60"
                    />
                  </div>
                  <div>
                    <Label htmlFor="shorts-style" className="text-xs text-muted-foreground">スタイル</Label>
                    <select
                      id="shorts-style"
                      value={shortsStyle}
                      onChange={(e) => setShortsStyle(e.target.value)}
                      className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm mt-1"
                    >
                      {Object.keys(SHORTS_STYLES).map((style) => (
                        <option key={style}>{style}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <Button
                  onClick={handleGenerateShortsScript}
                  disabled={isGeneratingShorts || !shortsTheme.trim()}
                  className="w-full bg-primary hover:bg-primary-hover"
                >
                  {isGeneratingShorts ? (
                    <>
                      <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                      生成中...
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-4 w-4 mr-2" />
                      台本を自動生成
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Output Section */}
            <Card className="border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">生成された台本</CardTitle>
                  {shortsScript && (
                    <p className="text-xs text-muted-foreground">
                      {shortsScript.duration}秒・{shortsScript.style}
                    </p>
                  )}
                </div>
                {shortsScript && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const fullScript = shortsScript.sections
                          .map((s) => `[${s.timeRange}] ${s.title}\n${s.content}`)
                          .join("\n\n");
                        handleCopy(fullScript, "台本");
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const fullScript = shortsScript.sections
                          .map((s) => `[${s.timeRange}] ${s.title}\n${s.content}`)
                          .join("\n\n");
                        handleDownload(
                          fullScript,
                          `shorts-script-${shortsScript.id}.txt`
                        );
                      }}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {shortsScript ? (
                  <div className="space-y-3 max-h-[calc(100vh-400px)] overflow-y-auto pr-1">
                    {shortsScript.sections.map((section, index) => (
                      <div key={index} className="rounded-lg border border-border/60 p-3 bg-muted/40">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary" className="text-[11px]">{section.timeRange}</Badge>
                          <span className="text-sm font-medium">{section.title}</span>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{section.content}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 text-muted-foreground">
                    <Wand2 className="h-10 w-10 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">テーマを選んでから「台本を自動生成」を押してください</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Previous Generations */}
          <Card className="border-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">最近の生成履歴</CardTitle>
              <Badge variant="outline" className="text-[11px]">
                {shortsHistory.length} 件
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[200px] overflow-y-auto pr-1">
                {shortsHistory.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">
                    まだ履歴がありません
                  </p>
                ) : (
                  shortsHistory.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between border border-border/60 rounded-md p-3 text-sm"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{item.theme}</p>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-muted-foreground">
                          <span>{item.generatedAt}</span>
                          <Badge variant="secondary" className="text-[10px]">
                            {item.duration}秒
                          </Badge>
                          <Badge variant="outline" className="text-[10px]">
                            {item.style}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs"
                        onClick={() => {
                          setShortsScript(item);
                          setShortsTheme(item.theme);
                          setShortsDuration(item.duration.toString());
                          setShortsStyle(item.style);
                        }}
                      >
                        再表示
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="live" className="space-y-4 min-h-[calc(100vh-200px)]">
          <div className="grid gap-4 xl:grid-cols-[380px_minmax(0,1fr)]">
            {/* Input Section */}
            <Card className="border-border shadow-sm">
              <CardHeader className="space-y-2">
                <CardTitle className="text-base">ライブ配信企画</CardTitle>
                <p className="text-xs text-muted-foreground">
                  プリセットを選ぶと構成・準備物が自動で埋まります
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label htmlFor="live-type" className="text-xs text-muted-foreground">配信タイプ</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      id="live-type"
                      value={liveType}
                      onChange={(e) => setLiveType(e.target.value)}
                      placeholder="配信タイプを選択"
                      className="flex-1"
                    />
                    <Popover open={liveTypeOpen} onOpenChange={setLiveTypeOpen}>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="icon" className="shrink-0">
                          <Search className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[300px] p-0" align="start">
                        <Command>
                          <CommandInput
                            placeholder="配信タイプを検索..."
                            value={liveTypeSearch}
                            onValueChange={setLiveTypeSearch}
                          />
                          <CommandList>
                            <CommandEmpty>見つかりませんでした</CommandEmpty>
                            <CommandGroup>
                              {filteredLiveTypes.map((type) => (
                                <CommandItem
                                  key={type}
                                  value={type}
                                  onSelect={() => {
                                    setLiveType(type);
                                    setLiveTypeOpen(false);
                                    setLiveTypeSearch("");
                                  }}
                                >
                                  {type}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2 max-h-32 overflow-y-auto">
                    {LIVE_TYPES.map((type) => (
                      <Button
                        key={type}
                        variant={liveType === type ? "default" : "outline"}
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => setLiveType(type)}
                      >
                        {type}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="live-duration" className="text-xs text-muted-foreground">予定時間（分）</Label>
                    <Input
                      id="live-duration"
                      type="number"
                      value={liveDuration}
                      onChange={(e) => setLiveDuration(e.target.value)}
                      placeholder="120"
                      className="mt-1"
                      min="30"
                      max="360"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">推奨構成</Label>
                    <div className="rounded-md border border-dashed border-border/60 text-[11px] text-muted-foreground px-2 py-2 mt-1">
                      {selectedPreset.mainIdeas.join(" / ")}
                    </div>
                  </div>
                </div>
                <div>
                  <Label htmlFor="live-notes" className="text-xs text-muted-foreground">追加メモ</Label>
                  <Textarea
                    id="live-notes"
                    value={liveNotes}
                    onChange={(e) => setLiveNotes(e.target.value)}
                    placeholder="視聴者参加型・コラボ相手・禁止事項など"
                    className="mt-1 min-h-20"
                  />
                </div>
                <Button
                  onClick={handleGenerateLivePlan}
                  disabled={isGeneratingLive}
                  className="w-full bg-primary hover:bg-primary-hover"
                >
                  {isGeneratingLive ? (
                    <>
                      <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                      生成中...
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-4 w-4 mr-2" />
                      企画案を自動生成
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Output Section */}
            <Card className="border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-base">生成された企画案</CardTitle>
                  {livePlan && (
                    <p className="text-xs text-muted-foreground">
                      {livePlan.type} / {livePlan.duration}分
                    </p>
                  )}
                </div>
                {livePlan && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const fullPlan = `企画タイトル: ${livePlan.title}\n\n配信の流れ:\n${livePlan.flow
                          .map((f) => `[${f.timeRange}] ${f.title}\n${f.content}`)
                          .join("\n\n")}\n\n準備物:\n${livePlan.preparations.map((p) => `・${p}`).join("\n")}`;
                        handleCopy(fullPlan, "企画案");
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const fullPlan = `企画タイトル: ${livePlan.title}\n\n配信の流れ:\n${livePlan.flow
                          .map((f) => `[${f.timeRange}] ${f.title}\n${f.content}`)
                          .join("\n\n")}\n\n準備物:\n${livePlan.preparations.map((p) => `・${p}`).join("\n")}`;
                        handleDownload(fullPlan, `live-plan-${livePlan.id}.txt`);
                      }}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                {livePlan ? (
                  <div className="space-y-4 max-h-[calc(100vh-400px)] overflow-y-auto pr-1">
                    <div className="rounded-lg border border-border/70 p-3 bg-muted/30">
                      <h4 className="font-medium text-sm mb-1">企画タイトル</h4>
                      <p className="text-sm">{livePlan.title}</p>
                    </div>
                    <div className="grid gap-2">
                      {livePlan.flow.map((item, index) => (
                        <div key={index} className="rounded-lg border border-border/60 p-3">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="text-[11px]">{item.timeRange}</Badge>
                              <span className="text-xs font-semibold">{item.title}</span>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">{item.content}</p>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-lg border border-border/60 p-3">
                      <h4 className="font-medium text-sm mb-2">準備物チェック</h4>
                      <div className="flex flex-wrap gap-2">
                        {livePlan.preparations.map((item, index) => (
                          <Badge key={index} variant="outline" className="text-xs px-2 py-1 flex items-center gap-1">
                            <Layers className="h-3 w-3" />
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-10 text-muted-foreground">
                    <Wand2 className="h-10 w-10 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">プリセットを選んで「企画案を自動生成」を押してください</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="metadata" className="space-y-4 min-h-[calc(100vh-200px)]">
          <div className="grid gap-4 xl:grid-cols-[380px_minmax(0,1fr)]">
            {/* Input Section */}
            <Card className="border-border shadow-sm">
              <CardHeader className="space-y-2">
                <CardTitle className="text-base">コンテンツ情報</CardTitle>
                <p className="text-xs text-muted-foreground">
                  キーワードとターゲットを入れるとタイトル/説明文/ハッシュタグを提案します
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label htmlFor="meta-content" className="text-xs text-muted-foreground">動画・配信の内容</Label>
                  <Textarea
                    id="meta-content"
                    value={metaContent}
                    onChange={(e) => setMetaContent(e.target.value)}
                    placeholder="例: 新作ゲームの最速レビューと裏話"
                    className="mt-1 min-h-28"
                  />
                </div>
                <div>
                  <Label htmlFor="meta-target" className="text-xs text-muted-foreground">ターゲット視聴者</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      id="meta-target"
                      value={metaTarget}
                      onChange={(e) => setMetaTarget(e.target.value)}
                      placeholder="例: FPS好き / 歌ってみたファン"
                      className="flex-1"
                    />
                    <Popover open={metaTargetOpen} onOpenChange={setMetaTargetOpen}>
                      <PopoverTrigger asChild>
                        <Button variant="outline" size="icon" className="shrink-0">
                          <Search className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-[300px] p-0" align="start">
                        <Command>
                          <CommandInput
                            placeholder="ターゲットを検索..."
                            value={metaTargetSearch}
                            onValueChange={setMetaTargetSearch}
                          />
                          <CommandList>
                            <CommandEmpty>見つかりませんでした</CommandEmpty>
                            <CommandGroup>
                              {filteredTargetAudiences.map((target) => (
                                <CommandItem
                                  key={target}
                                  value={target}
                                  onSelect={() => {
                                    setMetaTarget(target);
                                    setMetaTargetOpen(false);
                                    setMetaTargetSearch("");
                                  }}
                                >
                                  {target}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2 max-h-32 overflow-y-auto">
                    {TARGET_AUDIENCES.map((target) => (
                      <Button
                        key={target}
                        variant={metaTarget === target ? "default" : "outline"}
                        size="sm"
                        className="h-7 px-2 text-xs"
                        onClick={() => setMetaTarget(target)}
                      >
                        {target}
                      </Button>
                    ))}
                  </div>
                </div>
                <Button
                  onClick={handleGenerateMetadata}
                  disabled={isGeneratingMetadata || !metaContent.trim()}
                  className="w-full bg-primary hover:bg-primary-hover"
                >
                  {isGeneratingMetadata ? (
                    <>
                      <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                      生成中...
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-4 w-4 mr-2" />
                      メタデータを自動生成
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Output Section */}
            <Card className="border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">生成結果</CardTitle>
                {metadata && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const allContent = `タイトル候補:\n${metadata.titles.map((t, i) => `${i + 1}. ${t}`).join("\n")}\n\n説明文:\n${metadata.description}\n\nハッシュタグ:\n${metadata.hashtags.join(" ")}\n\nサムネイルテキスト:\nメイン: ${metadata.thumbnailText.main}\nサブ: ${metadata.thumbnailText.sub}`;
                      handleCopy(allContent, "すべてのメタデータ");
                    }}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    すべてコピー
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {metadata ? (
                  <div className="space-y-4 max-h-[calc(100vh-400px)] overflow-y-auto pr-1">
                    <div className="grid gap-2">
                      {metadata.titles.map((title, index) => (
                        <div key={index} className="rounded-md border border-border/60 p-3 text-sm bg-muted/40 flex items-start justify-between gap-3">
                          <span>{title}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs"
                            onClick={() => handleCopy(title, `タイトル案${index + 1}`)}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">説明文</Label>
                      <Textarea value={metadata.description} className="min-h-36 text-sm mt-1" readOnly />
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">推奨ハッシュタグ</Label>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {metadata.hashtags.map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs px-2 py-0.5">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-md border border-border/60 p-3 text-sm">
                        <p className="text-xs text-muted-foreground mb-1">サムネメイン</p>
                        <p className="font-medium">{metadata.thumbnailText.main}</p>
                      </div>
                      <div className="rounded-md border border-border/60 p-3 text-sm">
                        <p className="text-xs text-muted-foreground mb-1">サムネサブ</p>
                        <p className="font-medium">{metadata.thumbnailText.sub}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-10 text-muted-foreground">
                    <Wand2 className="h-10 w-10 mx-auto mb-3 opacity-50" />
                    <p className="text-sm">内容とターゲットを入力して「メタデータを自動生成」を押してください</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
