import { useState, useEffect } from "react";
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
  Edit,
  History,
  Save,
  Trash2,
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
  scriptFormat: string;
  tone: string;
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

// スクリプト形式の選択肢
const SCRIPT_FORMATS = [
  "解説・教育",
  "物語・ストーリー",
  "リスト・ランキング",
  "How-to",
  "レビュー・紹介",
  "エンターテインメント・雑談",
] as const;

// トーンの選択肢
const TONES = [
  "明るい（賑やか・フレンドリー）",
  "自信のある（プロフェッショナル）",
  "フォーマル（丁寧・かたい印象）",
  "カジュアル（親しみやすい）",
  "ユーモラス（軽い・ユーモアを含む）",
  "シリアス（落ち着いた・真剣な雰囲気）",
] as const;

// スクリプト形式に基づくテンプレート
const SCRIPT_FORMAT_TEMPLATES: Record<
  string,
  {
    opener: (theme: string, tone: string) => string;
    main: (theme: string, tone: string) => string;
    closer: (tone: string) => string;
  }
> = {
  "解説・教育": {
    opener: (theme, tone) => {
      if (tone.includes("明るい")) return `「${theme}について、わかりやすく解説します！」`;
      if (tone.includes("自信のある")) return `「${theme}の本質を、プロの視点で解説します」`;
      if (tone.includes("フォーマル")) return `「本日は${theme}について、詳しくご説明いたします」`;
      if (tone.includes("カジュアル")) return `「${theme}について、一緒に学んでいきましょう！」`;
      if (tone.includes("ユーモラス")) return `「${theme}を面白おかしく解説してみます！」`;
      return `「${theme}について、真剣に考えてみましょう」`;
    },
    main: (theme, tone) => {
      if (tone.includes("明るい")) return `「ポイントは3つ！①基礎知識 ②実践方法 ③応用テクニック。${theme}をマスターしましょう！」`;
      if (tone.includes("自信のある")) return `「重要な要素は3点。第一に基礎理論、第二に実践的アプローチ、第三に応用展開。${theme}の本質を理解しましょう」`;
      if (tone.includes("フォーマル")) return `「${theme}において重要な点は、基礎理解、実践方法、応用展開の3点です。順を追ってご説明いたします」`;
      if (tone.includes("カジュアル")) return `「${theme}のコツは3つ。基礎を押さえて、実践して、応用する。一緒にやってみましょう！」`;
      if (tone.includes("ユーモラス")) return `「${theme}の秘密は3つ！①基礎 ②実践 ③応用。でも実は、コツさえ掴めば簡単なんです（笑）」`;
      return `「${theme}を深く理解するには、基礎理論、実践方法、応用展開の3段階が重要です」`;
    },
    closer: (tone) => {
      if (tone.includes("明るい")) return "「理解できたら高評価お願いします！質問はコメント欄へ！」";
      if (tone.includes("自信のある")) return "「本日の内容を実践に活かしてください。ご質問はコメント欄でお受けします」";
      if (tone.includes("フォーマル")) return "「ご視聴ありがとうございました。ご質問がございましたら、コメント欄にてお願いいたします」";
      if (tone.includes("カジュアル")) return "「参考になったら高評価お願いします！質問もお気軽にどうぞ」";
      if (tone.includes("ユーモラス")) return "「役に立ったら高評価とチャンネル登録お願いします！次回もお楽しみに！」";
      return "「ご視聴ありがとうございました。ご質問はコメント欄でお受けします」";
    },
  },
  "物語・ストーリー": {
    opener: (theme, tone) => {
      if (tone.includes("明るい")) return `「${theme}の物語を、楽しくお届けします！」`;
      if (tone.includes("自信のある")) return `「${theme}というテーマで、一つの物語を紡ぎます」`;
      if (tone.includes("フォーマル")) return `「${theme}をテーマにした物語を、ご紹介いたします」`;
      if (tone.includes("カジュアル")) return `「${theme}の話、聞いてくれる？」`;
      if (tone.includes("ユーモラス")) return `「${theme}の面白い話、始まりますよ〜！」`;
      return `「${theme}について、真剣に語りたいと思います」`;
    },
    main: (theme, tone) => {
      if (tone.includes("明るい")) return `「${theme}の物語は、こんな展開に...。驚きの結末が待っています！」`;
      if (tone.includes("自信のある")) return `「${theme}というテーマを通じて、物語の核心に迫ります。展開は予想外の方向へ...」`;
      if (tone.includes("フォーマル")) return `「${theme}を軸に、物語が展開していきます。重要な転換点が訪れます」`;
      if (tone.includes("カジュアル")) return `「${theme}の話、実はこんなことがあって...。びっくりするよ！」`;
      if (tone.includes("ユーモラス")) return `「${theme}の話、まさかこんな展開になるとは（笑）。でも面白いでしょ？」`;
      return `「${theme}について、深く掘り下げた物語を語ります。重要なメッセージが込められています」`;
    },
    closer: (tone) => {
      if (tone.includes("明るい")) return "「面白かったら高評価お願いします！次回もお楽しみに！」";
      if (tone.includes("自信のある")) return "「物語の続きは、チャンネル登録でお楽しみください」";
      if (tone.includes("フォーマル")) return "「ご視聴ありがとうございました。次回もお楽しみに」";
      if (tone.includes("カジュアル")) return "「どうだった？高評価とチャンネル登録お願いします！」";
      if (tone.includes("ユーモラス")) return "「面白かったら高評価とチャンネル登録！次回も笑える話を用意するね！」";
      return "「ご視聴ありがとうございました。次回もお楽しみに」";
    },
  },
  "リスト・ランキング": {
    opener: (theme, tone) => {
      if (tone.includes("明るい")) return `「${theme}のランキングTOP3を発表します！」`;
      if (tone.includes("自信のある")) return `「${theme}について、厳選したランキングをご紹介します」`;
      if (tone.includes("フォーマル")) return `「${theme}に関するランキングを、ご紹介いたします」`;
      if (tone.includes("カジュアル")) return `「${theme}のランキング、気になるでしょ？」`;
      if (tone.includes("ユーモラス")) return `「${theme}のランキング、予想外の結果かも！？」`;
      return `「${theme}について、重要な項目をランキング形式でご紹介します」`;
    },
    main: (theme, tone) => {
      if (tone.includes("明るい")) return `「第3位は...、第2位は...、そして第1位は${theme}のこれ！理由も解説します！」`;
      if (tone.includes("自信のある")) return `「${theme}のランキング。第3位から順に、データに基づいた分析とともにご紹介します」`;
      if (tone.includes("フォーマル")) return `「${theme}に関するランキングを、第3位から順にご説明いたします」`;
      if (tone.includes("カジュアル")) return `「${theme}のランキング、3位から1位まで一気に紹介するね！」`;
      if (tone.includes("ユーモラス")) return `「${theme}のランキング、3位から1位まで！予想外の結果かも（笑）」`;
      return `「${theme}について、第3位から第1位まで、重要な順にご紹介します」`;
    },
    closer: (tone) => {
      if (tone.includes("明るい")) return "「ランキングどうだった？高評価とチャンネル登録お願いします！」";
      if (tone.includes("自信のある")) return "「ランキングの詳細は、チャンネル登録で続きをお楽しみください」";
      if (tone.includes("フォーマル")) return "「ご視聴ありがとうございました。次回もお楽しみに」";
      if (tone.includes("カジュアル")) return "「どうだった？高評価お願いします！」";
      if (tone.includes("ユーモラス")) return "「ランキング面白かった？高評価とチャンネル登録お願いします！」";
      return "「ご視聴ありがとうございました。次回もお楽しみに」";
    },
  },
  "How-to": {
    opener: (theme, tone) => {
      if (tone.includes("明るい")) return `「${theme}のやり方、簡単に説明します！」`;
      if (tone.includes("自信のある")) return `「${theme}を実現するための、効果的な方法をご紹介します」`;
      if (tone.includes("フォーマル")) return `「${theme}の方法について、詳しくご説明いたします」`;
      if (tone.includes("カジュアル")) return `「${theme}のやり方、一緒にやってみよう！」`;
      if (tone.includes("ユーモラス")) return `「${theme}のやり方、実は簡単なんです（笑）！」`;
      return `「${theme}について、正しい手順をご説明します」`;
    },
    main: (theme, tone) => {
      if (tone.includes("明るい")) return `「${theme}のステップは3つ！①準備 ②実践 ③仕上げ。順番にやってみましょう！」`;
      if (tone.includes("自信のある")) return `「${theme}を実現するには、準備、実践、仕上げの3段階が重要です。各段階のポイントを解説します」`;
      if (tone.includes("フォーマル")) return `「${theme}の手順は、準備、実践、仕上げの3段階に分かれます。順を追ってご説明いたします」`;
      if (tone.includes("カジュアル")) return `「${theme}のやり方、3ステップでできるよ！①準備 ②実践 ③仕上げ」`;
      if (tone.includes("ユーモラス")) return `「${theme}のやり方、実は3ステップだけ！①準備 ②実践 ③仕上げ（簡単でしょ？）」`;
      return `「${theme}を実現するには、準備、実践、仕上げの3段階を順に実行することが重要です」`;
    },
    closer: (tone) => {
      if (tone.includes("明るい")) return "「できたら高評価お願いします！質問はコメント欄へ！」";
      if (tone.includes("自信のある")) return "「実践してみてください。ご質問はコメント欄でお受けします」";
      if (tone.includes("フォーマル")) return "「ご視聴ありがとうございました。ご質問がございましたら、コメント欄にてお願いいたします」";
      if (tone.includes("カジュアル")) return "「やってみてね！質問もお気軽にどうぞ」";
      if (tone.includes("ユーモラス")) return "「できたら高評価お願いします！次回もお楽しみに！」";
      return "「ご視聴ありがとうございました。ご質問はコメント欄でお受けします」";
    },
  },
  "レビュー・紹介": {
    opener: (theme, tone) => {
      if (tone.includes("明るい")) return `「${theme}をレビューします！気になるでしょ？」`;
      if (tone.includes("自信のある")) return `「${theme}について、詳細なレビューをお届けします」`;
      if (tone.includes("フォーマル")) return `「${theme}に関するレビューを、ご紹介いたします」`;
      if (tone.includes("カジュアル")) return `「${theme}のレビュー、聞いてくれる？」`;
      if (tone.includes("ユーモラス")) return `「${theme}のレビュー、正直に言います（笑）！」`;
      return `「${theme}について、真剣にレビューします」`;
    },
    main: (theme, tone) => {
      if (tone.includes("明るい")) return `「${theme}の良い点、悪い点、そして総合評価をお伝えします！参考になるよ！」`;
      if (tone.includes("自信のある")) return `「${theme}について、メリット、デメリット、総合評価の3点から分析します」`;
      if (tone.includes("フォーマル")) return `「${theme}の特徴を、メリット、デメリット、総合評価の観点からご説明いたします」`;
      if (tone.includes("カジュアル")) return `「${theme}のレビュー、良い点と悪い点、そして総合評価をまとめたよ！」`;
      if (tone.includes("ユーモラス")) return `「${theme}のレビュー、正直に言うと...（笑）。でも参考になるよ！」`;
      return `「${theme}について、メリット、デメリット、総合評価の3点から、客観的にレビューします」`;
    },
    closer: (tone) => {
      if (tone.includes("明るい")) return "「参考になったら高評価お願いします！質問はコメント欄へ！」";
      if (tone.includes("自信のある")) return "「レビューの詳細は、チャンネル登録で続きをお楽しみください」";
      if (tone.includes("フォーマル")) return "「ご視聴ありがとうございました。次回もお楽しみに」";
      if (tone.includes("カジュアル")) return "「どうだった？高評価お願いします！」";
      if (tone.includes("ユーモラス")) return "「参考になったら高評価とチャンネル登録お願いします！」";
      return "「ご視聴ありがとうございました。次回もお楽しみに」";
    },
  },
  "エンターテインメント・雑談": {
    opener: (theme, tone) => {
      if (tone.includes("明るい")) return `「${theme}について、楽しくお話しします！」`;
      if (tone.includes("自信のある")) return `「${theme}というテーマで、エンターテインメントをお届けします」`;
      if (tone.includes("フォーマル")) return `「${theme}について、お話しさせていただきます」`;
      if (tone.includes("カジュアル")) return `「${theme}の話、聞いてくれる？」`;
      if (tone.includes("ユーモラス")) return `「${theme}の話、面白いから聞いてよ〜！」`;
      return `「${theme}について、真剣に語りたいと思います」`;
    },
    main: (theme, tone) => {
      if (tone.includes("明るい")) return `「${theme}について、こんなことがあって...。面白いエピソードが盛りだくさん！」`;
      if (tone.includes("自信のある")) return `「${theme}というテーマで、エンターテインメント性の高い内容をお届けします」`;
      if (tone.includes("フォーマル")) return `「${theme}について、興味深い話題をいくつかご紹介いたします」`;
      if (tone.includes("カジュアル")) return `「${theme}の話、実はこんなことがあって...。聞いてよ！」`;
      if (tone.includes("ユーモラス")) return `「${theme}の話、まさかこんなことが（笑）。でも面白いでしょ？」`;
      return `「${theme}について、深く掘り下げた内容をお届けします」`;
    },
    closer: (tone) => {
      if (tone.includes("明るい")) return "「楽しんでくれたら高評価お願いします！次回もお楽しみに！」";
      if (tone.includes("自信のある")) return "「エンターテインメントの続きは、チャンネル登録でお楽しみください」";
      if (tone.includes("フォーマル")) return "「ご視聴ありがとうございました。次回もお楽しみに」";
      if (tone.includes("カジュアル")) return "「どうだった？高評価とチャンネル登録お願いします！」";
      if (tone.includes("ユーモラス")) return "「面白かったら高評価とチャンネル登録！次回も笑える話を用意するね！」";
      return "「ご視聴ありがとうございました。次回もお楽しみに」";
    },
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
  const [shortsScriptFormat, setShortsScriptFormat] = useState<string>(SCRIPT_FORMATS[0]);
  const [shortsTone, setShortsTone] = useState<string>(TONES[0]);
  const [shortsScript, setShortsScript] = useState<ShortsScript | null>(null);
  const [isGeneratingShorts, setIsGeneratingShorts] = useState(false);
  const [shortsThemeOpen, setShortsThemeOpen] = useState(false);
  const [shortsThemeSearch, setShortsThemeSearch] = useState("");
  const [shortsHistory, setShortsHistory] = useState<ShortsScript[]>([]);
  const [historySearchQuery, setHistorySearchQuery] = useState("");
  const [isEditingScript, setIsEditingScript] = useState(false);
  const [editingSectionIndex, setEditingSectionIndex] = useState<number | null>(null);
  const [editingSectionContent, setEditingSectionContent] = useState<string>("");
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<ShortsScript | null>(null);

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

  // API Base URL
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

  // Shorts台本生成
  const handleGenerateShortsScript = async () => {
    if (!shortsTheme.trim()) {
      toast.error("テーマ・トピックを入力してください");
      return;
    }

      const duration = parseInt(shortsDuration) || 30;
    if (duration < 5 || duration > 60) {
      toast.error("時間は5〜60秒の範囲で入力してください");
      return;
    }

    setIsGeneratingShorts(true);
    setIsEditingScript(false);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/shorts/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
        theme: shortsTheme,
          duration: duration,
          scriptFormat: shortsScriptFormat,
          tone: shortsTone,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: "台本生成に失敗しました" }));
        throw new Error(errorData.detail || "台本生成に失敗しました");
      }

      const data = await response.json();
      
      const newScript: ShortsScript = {
        id: data.id,
        theme: data.theme,
        duration: data.duration,
        scriptFormat: data.scriptFormat,
        tone: data.tone,
        sections: data.sections.map((s: any) => ({
          timeRange: s.timeRange,
          title: s.title,
          content: s.content,
        })),
        generatedAt: data.generatedAt,
      };

      setShortsScript(newScript);
      await fetchShortsHistory();
      setIsGeneratingShorts(false);
      toast.success("Shorts台本を生成しました");
    } catch (error) {
      console.error("Shorts台本生成エラー:", error);
      toast.error(error instanceof Error ? error.message : "台本生成に失敗しました");
      setIsGeneratingShorts(false);
    }
  };

  // 台本の再編集
  const handleEditScript = () => {
    if (!shortsScript) return;
    setIsEditingScript(true);
    setShortsTheme(shortsScript.theme);
    setShortsDuration(shortsScript.duration.toString());
    setShortsScriptFormat(shortsScript.scriptFormat);
    setShortsTone(shortsScript.tone);
  };
  
  // 編集内容の保存
  const handleSaveEditedScript = async () => {
    if (!shortsScript) return;
    
    const duration = parseInt(shortsDuration) || 30;
    if (duration < 5 || duration > 60) {
      toast.error("時間は5〜60秒の範囲で入力してください");
      return;
    }

    setIsGeneratingShorts(true);
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/shorts/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          theme: shortsTheme,
          duration: duration,
          scriptFormat: shortsScriptFormat,
          tone: shortsTone,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: "台本更新に失敗しました" }));
        throw new Error(errorData.detail || "台本更新に失敗しました");
      }

      const data = await response.json();
      
      const updatedScript: ShortsScript = {
        id: data.id,
        theme: data.theme,
        duration: data.duration,
        scriptFormat: data.scriptFormat,
        tone: data.tone,
        sections: data.sections.map((s: any) => ({
          timeRange: s.timeRange,
          title: s.title,
          content: s.content,
        })),
        generatedAt: data.generatedAt,
      };

      setShortsScript(updatedScript);
      await fetchShortsHistory();
      setIsEditingScript(false);
      setIsGeneratingShorts(false);
      toast.success("台本を更新しました");
    } catch (error) {
      console.error("台本更新エラー:", error);
      toast.error(error instanceof Error ? error.message : "台本更新に失敗しました");
      setIsGeneratingShorts(false);
    }
  };

  // セクション編集開始
  const handleStartEditSection = (index: number) => {
    if (!shortsScript) return;
    setEditingSectionIndex(index);
    setEditingSectionContent(shortsScript.sections[index].content);
  };

  // セクション編集保存
  const handleSaveSection = () => {
    if (!shortsScript || editingSectionIndex === null) return;
    
    const updatedSections = [...shortsScript.sections];
    updatedSections[editingSectionIndex] = {
      ...updatedSections[editingSectionIndex],
      content: editingSectionContent,
    };

    const updatedScript: ShortsScript = {
      ...shortsScript,
      sections: updatedSections,
    };

    setShortsScript(updatedScript);
    // Note: Section edits are local only, not saved to DB
    setEditingSectionIndex(null);
    setEditingSectionContent("");
    toast.success("セクションを更新しました");
  };

  // セクション編集キャンセル
  const handleCancelSectionEdit = () => {
    setEditingSectionIndex(null);
    setEditingSectionContent("");
  };

  // 履歴アイテムを詳細表示（アコーディオン形式）
  const handleViewHistoryDetail = (item: ShortsScript) => {
    // 同じアイテムを再クリックした場合は詳細を閉じる
    if (selectedHistoryItem?.id === item.id) {
      setSelectedHistoryItem(null);
      setShortsScript(null);
      return;
    }
    
    // 新しいアイテムを選択して詳細を表示
    setSelectedHistoryItem(item);
    setShortsScript(item);
    setShortsTheme(item.theme);
    setShortsDuration(item.duration.toString());
    setShortsScriptFormat(item.scriptFormat);
    setShortsTone(item.tone);
    setIsEditingScript(false);
  };

  // 履歴をAPIから取得
  const fetchShortsHistory = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/shorts/`);
      if (response.ok) {
        const data = await response.json();
        setShortsHistory(data.scripts.map((item: any) => ({
          id: item.id,
          theme: item.theme,
          duration: item.duration,
          scriptFormat: item.scriptFormat,
          tone: item.tone,
          sections: item.sections.map((s: any) => ({
            timeRange: s.timeRange,
            title: s.title,
            content: s.content,
          })),
          generatedAt: item.generatedAt,
        })));
      }
    } catch (error) {
      console.error("履歴取得エラー:", error);
    }
  };

  // 台本を削除
  const handleDeleteScript = async (scriptId: string) => {
    if (!confirm("この台本を削除してもよろしいですか？")) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/shorts/${scriptId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("台本の削除に失敗しました");
      }

      // 削除された台本が現在表示中の場合はクリア
      if (shortsScript?.id === scriptId) {
        setShortsScript(null);
        setSelectedHistoryItem(null);
      }
      
      await fetchShortsHistory();
      toast.success("台本を削除しました");
    } catch (error) {
      console.error("台本削除エラー:", error);
      toast.error(error instanceof Error ? error.message : "台本削除に失敗しました");
    }
  };

  // コンポーネントマウント時に履歴を取得
  useEffect(() => {
    fetchShortsHistory();
  }, []);

  const generateShortsSections = (duration: number, scriptFormat: string, tone: string, theme: string) => {
    const template = SCRIPT_FORMAT_TEMPLATES[scriptFormat] ?? SCRIPT_FORMAT_TEMPLATES["解説・教育"];
    const sections = [];
    const openingDuration = Math.min(7, Math.max(3, Math.floor(duration * 0.2)));
    const closingDuration = Math.min(6, Math.max(3, Math.floor(duration * 0.15)));
    const mainDuration = Math.max(10, duration - openingDuration - closingDuration);

    sections.push({
      timeRange: `0-${openingDuration}秒`,
      title: "オープニング",
      content: template.opener(theme, tone),
    });

    sections.push({
      timeRange: `${openingDuration}-${openingDuration + mainDuration}秒`,
      title: "メインコンテンツ",
      content: template.main(theme, tone),
    });

    sections.push({
      timeRange: `${openingDuration + mainDuration}-${duration}秒`,
      title: "クロージング",
      content: template.closer(tone),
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

        <TabsContent value="shorts" className="space-y-6 min-h-[calc(100vh-200px)]">
          {/* ① 最上部セクション：設定入力 */}
            <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">Shorts台本設定</CardTitle>
              <p className="text-sm text-muted-foreground">
                テーマ、スクリプト形式、トーンを選択して台本を生成します
                </p>
              </CardHeader>
            <CardContent className="space-y-4">
              {/* テーマ・トピック入力 */}
                <div>
                <Label htmlFor="shorts-theme" className="text-sm font-medium mb-2 block">
                  テーマ・トピック
                </Label>
                    <Input
                      id="shorts-theme"
                      value={shortsTheme}
                      onChange={(e) => setShortsTheme(e.target.value)}
                      placeholder="例: 逆転勝利の瞬間 / 新作ゲームレビュー"
                  className="w-full"
                  disabled={isEditingScript}
                />
              </div>

              {/* スクリプト形式とトーンの選択 */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="shorts-format" className="text-sm font-medium mb-2 block">
                    スクリプト形式
                  </Label>
                  <select
                    id="shorts-format"
                    value={shortsScriptFormat}
                    onChange={(e) => setShortsScriptFormat(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    disabled={isEditingScript}
                  >
                    {SCRIPT_FORMATS.map((format) => (
                      <option key={format} value={format}>
                        {format}
                      </option>
                    ))}
                  </select>
                  </div>
                <div>
                  <Label htmlFor="shorts-tone" className="text-sm font-medium mb-2 block">
                    トーン
                  </Label>
                  <select
                    id="shorts-tone"
                    value={shortsTone}
                    onChange={(e) => setShortsTone(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    disabled={isEditingScript}
                  >
                    {TONES.map((tone) => (
                      <option key={tone} value={tone}>
                        {tone}
                      </option>
                    ))}
                  </select>
                  </div>
                </div>

              {/* 時間入力と生成ボタン */}
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <Label htmlFor="shorts-duration" className="text-sm font-medium mb-2 block">
                    時間（秒）
                  </Label>
                    <Input
                      id="shorts-duration"
                      type="number"
                      value={shortsDuration}
                      onChange={(e) => setShortsDuration(e.target.value)}
                      placeholder="30"
                    min="5"
                      max="60"
                    className="w-full"
                    disabled={isEditingScript}
                    />
                  <p className="text-xs text-muted-foreground mt-1">5〜60秒の範囲で入力してください</p>
                  </div>
                {isEditingScript ? (
                  <div className="flex gap-2">
                    <Button
                      onClick={handleSaveEditedScript}
                      className="bg-primary hover:bg-primary/90"
                    >
                      <Wand2 className="h-4 w-4 mr-2" />
                      保存
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsEditingScript(false);
                        if (shortsScript) {
                          setShortsTheme(shortsScript.theme);
                          setShortsDuration(shortsScript.duration.toString());
                          setShortsScriptFormat(shortsScript.scriptFormat);
                          setShortsTone(shortsScript.tone);
                        }
                      }}
                    >
                      キャンセル
                    </Button>
                  </div>
                ) : (
                <Button
                  onClick={handleGenerateShortsScript}
                  disabled={isGeneratingShorts || !shortsTheme.trim()}
                    className="bg-primary hover:bg-primary/90"
                    size="lg"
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
                )}
              </div>
              </CardContent>
            </Card>

          {/* ② 中央セクション：生成された台本ビュー */}
            <Card className="border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                <CardTitle className="text-lg">生成された台本</CardTitle>
                  {shortsScript && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {shortsScript.duration}秒・{shortsScript.scriptFormat}・{shortsScript.tone}
                    </p>
                  )}
                </div>
              {shortsScript && !isEditingScript && (
                  <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleEditScript}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    再編集
                  </Button>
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
                    <Copy className="h-4 w-4 mr-2" />
                    コピー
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
                    <Download className="h-4 w-4 mr-2" />
                    ダウンロード
                    </Button>
                  </div>
                )}
              </CardHeader>
            <CardContent>
                {shortsScript ? (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                    {shortsScript.sections.map((section, index) => (
                    <div key={index} className="rounded-lg border border-border/60 p-4 bg-muted/30">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">{section.timeRange}</Badge>
                          <span className="text-sm font-semibold">{section.title}</span>
                        </div>
                        {editingSectionIndex === index ? (
                          <div className="flex gap-2">
                            <Button
                              variant="default"
                              size="sm"
                              onClick={handleSaveSection}
                              className="h-7 px-3 text-xs"
                            >
                              <Save className="h-3 w-3 mr-1" />
                              保存
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleCancelSectionEdit}
                              className="h-7 px-3 text-xs"
                            >
                              <X className="h-3 w-3 mr-1" />
                              キャンセル
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleStartEditSection(index)}
                            className="h-7 px-3 text-xs"
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            編集
                          </Button>
                        )}
                      </div>
                      {editingSectionIndex === index ? (
                        <Textarea
                          value={editingSectionContent}
                          onChange={(e) => setEditingSectionContent(e.target.value)}
                          className="min-h-[100px] text-sm"
                          placeholder="セクションの内容を編集してください"
                        />
                      ) : (
                        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                          {section.content}
                        </p>
                      )}
                      </div>
                    ))}
                  </div>
                ) : (
                <div className="text-center py-16 text-muted-foreground">
                  <Wand2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-sm">テーマを入力して「台本を自動生成」を押してください</p>
                  </div>
                )}
              </CardContent>
            </Card>

          {/* ③ 下部セクション：台本生成履歴 */}
          <Card className="border-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5" />
                <CardTitle className="text-lg">生成履歴</CardTitle>
                <Badge variant="outline" className="text-xs">
                {shortsHistory.length} 件
              </Badge>
              </div>
              {shortsHistory.length > 0 && (
                <div className="flex-1 max-w-xs">
                  <div className="relative">
                    <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="タイトルで検索..."
                      value={historySearchQuery}
                      onChange={(e) => setHistorySearchQuery(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                </div>
              )}
            </CardHeader>
            <CardContent>
                {shortsHistory.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <History className="h-10 w-10 mx-auto mb-3 opacity-50" />
                  <p className="text-sm">まだ履歴がありません</p>
                </div>
                ) : (
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                  {shortsHistory
                    .filter((item) =>
                      item.theme.toLowerCase().includes(historySearchQuery.toLowerCase())
                    )
                    .map((item) => (
                    <div
                      key={item.id}
                        className={`border border-border/60 rounded-lg p-4 transition-all cursor-pointer ${
                          selectedHistoryItem?.id === item.id
                            ? "bg-primary/10 border-primary/50 shadow-sm"
                            : "hover:bg-muted/50"
                        }`}
                        onClick={() => handleViewHistoryDetail(item)}
                      >
                        <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm mb-2">{item.theme}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                          <span>{item.generatedAt}</span>
                          <Badge variant="secondary" className="text-[10px]">
                            {item.duration}秒
                          </Badge>
                          <Badge variant="outline" className="text-[10px]">
                                {item.scriptFormat}
                              </Badge>
                              <Badge variant="outline" className="text-[10px]">
                                {item.tone.split("（")[0]}
                          </Badge>
                        </div>
                            {selectedHistoryItem?.id === item.id && (
                              <div className="mt-3 pt-3 border-t border-border/60">
                                <p className="text-xs font-medium text-muted-foreground mb-2">台本プレビュー:</p>
                                <div className="space-y-2">
                                  {item.sections.map((section, idx) => (
                                    <div key={idx} className="text-xs text-foreground/80 bg-muted/30 p-2 rounded">
                                      <span className="font-medium">[{section.timeRange}] {section.title}:</span>{" "}
                                      <span className="line-clamp-2">{section.content}</span>
                      </div>
                                  ))}
                                </div>
                                <div className="flex gap-2 mt-3">
                      <Button
                                    variant="outline"
                        size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const fullScript = item.sections
                                        .map((s) => `[${s.timeRange}] ${s.title}\n${s.content}`)
                                        .join("\n\n");
                                      handleCopy(fullScript, "台本");
                                    }}
                                    className="h-7 px-3 text-xs"
                                  >
                                    <Copy className="h-3 w-3 mr-1" />
                                    コピー
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteScript(item.id);
                                    }}
                                    className="h-7 px-3 text-xs text-destructive hover:text-destructive"
                                  >
                                    <Trash2 className="h-3 w-3 mr-1" />
                                    削除
                      </Button>
                    </div>
                              </div>
                )}
              </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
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
