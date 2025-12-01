import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PenSquare,
  History,
  Image as ImageIcon,
  Wand2,
  Send,
  Clock,
  Heart,
  Repeat2,
  MessageCircle,
  Calendar,
  Trash2,
  Edit,
  Play,
  Square,
  FolderOpen,
  Layers,
  CheckCircle2,
  AlertCircle,
  Bot,
  Sparkles,
  X,
  Copy,
  ExternalLink,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";

interface ScheduledPost {
  id: string;
  type: string;
  content: string;
  imageUrl?: string;
  scheduledTime: string;
  status: "pending" | "approved" | "rejected" | "posted";
  needsApproval: boolean;
}

interface PostHistory {
  id: string;
  content: string;
  datetime: string;
  likes: number;
  retweets: number;
  replies: number;
  imageUrl?: string;
}

interface AutoPostConfig {
  enabled: boolean;
  postType: string;
  time: string;
  useImageComposition: boolean;
  useAIGreeting: boolean;
  requireManualApproval: boolean;
}

interface ImageLayer {
  id: string;
  name: string;
  file: File | null;
  preview: string | null;
  type: "background" | "character" | "overlay";
}

interface XReply {
  id: string;
  username: string;
  handle: string;
  content: string;
  datetime: string;
  likes: number;
  retweets: number;
  replies: number;
  avatar?: string;
  isUnread: boolean;
}

export default function PostSupport() {
  const [activeTab, setActiveTab] = useState("auto-post");
  const [postHistory, setPostHistory] = useState<PostHistory[]>([
    {
      id: "1",
      content: "配信ありがとうございました！楽しかったです",
      datetime: "2時間前",
      likes: 234,
      retweets: 45,
      replies: 23,
    },
    {
      id: "2",
      content: "20時から雑談配信します！遊びに来てね",
      datetime: "5時間前",
      likes: 189,
      retweets: 32,
      replies: 18,
    },
    {
      id: "3",
      content: "おはようございます！今日も頑張りましょう",
      datetime: "12時間前",
      likes: 456,
      retweets: 67,
      replies: 34,
    },
    {
      id: "4",
      content: "新しいShortsを投稿しました！",
      datetime: "1日前",
      likes: 312,
      retweets: 78,
      replies: 45,
    },
    {
      id: "5",
      content: "コラボ配信のお知らせです",
      datetime: "1日前",
      likes: 567,
      retweets: 123,
      replies: 89,
    },
  ]);

  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>([
    {
      id: "1",
      type: "おはようVTuber",
      content: "おはようございます！今日も配信頑張ります",
      scheduledTime: "2025-11-23 07:00",
      status: "pending",
      needsApproval: true,
    },
    {
      id: "2",
      type: "配信告知",
      content: "20時から雑談配信やります！遊びに来てね",
      scheduledTime: "2025-11-23 19:00",
      status: "approved",
      needsApproval: true,
    },
  ]);

  const [autoPostConfig, setAutoPostConfig] = useState<AutoPostConfig>({
    enabled: false,
    postType: "おはようVTuber",
    time: "07:00",
    useImageComposition: true,
    useAIGreeting: true,
    requireManualApproval: true,
  });

  const [imageLayers, setImageLayers] = useState<ImageLayer[]>([
    { id: "bg", name: "背景レイヤー", file: null, preview: null, type: "background" },
    { id: "char", name: "キャラクターレイヤー", file: null, preview: null, type: "character" },
    { id: "overlay", name: "テキストオーバーレイ", file: null, preview: null, type: "overlay" },
  ]);

  const [composedImage, setComposedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isApprovalDialogOpen, setIsApprovalDialogOpen] = useState(false);
  const [pendingPost, setPendingPost] = useState<ScheduledPost | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isReplyDialogOpen, setIsReplyDialogOpen] = useState(false);
  const [isReplyBoxOpened, setIsReplyBoxOpened] = useState(false);
  const [copiedToClipboard, setCopiedToClipboard] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [xReplies, setXReplies] = useState<XReply[]>([
    {
      id: "1",
      username: "視聴者A",
      handle: "@viewer_a",
      content: "配信ありがとうございました！楽しかったです",
      datetime: "2分前",
      likes: 5,
      retweets: 0,
      replies: 1,
      isUnread: true,
    },
    {
      id: "2",
      username: "視聴者B",
      handle: "@viewer_b",
      content: "次回の配信も楽しみにしてます！",
      datetime: "15分前",
      likes: 3,
      retweets: 0,
      replies: 0,
      isUnread: true,
    },
    {
      id: "3",
      username: "視聴者C",
      handle: "@viewer_c",
      content: "おはようございます！今日も配信頑張ってください",
      datetime: "1時間前",
      likes: 12,
      retweets: 2,
      replies: 3,
      isUnread: false,
    },
  ]);
  const [replyingTo, setReplyingTo] = useState<XReply | null>(null);
  const [replyToText, setReplyToText] = useState("");
  const [isCevioAINotificationEnabled, setIsCevioAINotificationEnabled] = useState(true);
  const [editingPost, setEditingPost] = useState<ScheduledPost | null>(null);
  const [editForm, setEditForm] = useState({
    type: "",
    content: "",
    scheduledTime: "",
    imageUrl: "",
    status: "pending" as ScheduledPost["status"],
  });

  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});
  const editImageInputRef = useRef<HTMLInputElement | null>(null);

  const deletePost = (id: string) => {
    setPostHistory((prev) => prev.filter((post) => post.id !== id));
  };

  const handleFileSelect = (layerId: string, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageLayers((prev) =>
          prev.map((layer) =>
            layer.id === layerId
              ? { ...layer, file, preview: reader.result as string }
              : layer
          )
        );
      };
      reader.readAsDataURL(file);
      console.log(`画像選択: ${layerId} - ${file.name}`);
    }
  };

  const composeImages = () => {
    setIsGenerating(true);
    // 画像合成のシミュレーション
    setTimeout(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 1200;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setIsGenerating(false);
        return;
      }

      // 背景を描画
      const bgLayer = imageLayers.find((l) => l.type === "background");
      if (bgLayer?.preview) {
        const bgImg = new Image();
        bgImg.onload = () => {
          ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

          // キャラクターを描画
          const charLayer = imageLayers.find((l) => l.type === "character");
          if (charLayer?.preview) {
            const charImg = new Image();
            charImg.onload = () => {
              ctx.drawImage(charImg, 0, 0, canvas.width, canvas.height);
              setComposedImage(canvas.toDataURL("image/png"));
              setIsGenerating(false);
              console.log("画像合成完了");
            };
            charImg.src = charLayer.preview;
          } else {
            setComposedImage(canvas.toDataURL("image/png"));
            setIsGenerating(false);
          }
        };
        bgImg.src = bgLayer.preview;
      } else {
        // 背景がない場合は単色
        ctx.fillStyle = "#f0f0f0";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        setComposedImage(canvas.toDataURL("image/png"));
        setIsGenerating(false);
      }
    }, 500);
  };

  const generateAIGreeting = async () => {
    setIsGenerating(true);
    // ChatGPT API呼び出しのシミュレーション
    setTimeout(() => {
      const greetings = [
        "おはようございます！今日も元気に配信頑張ります！\n#おはようVTuber #配信準備中",
        "おはよう！今日は20時から雑談配信予定です\n遊びに来てね\n#VTuber #配信予定",
        "Good morning!\n今日も良い一日にしましょう！\nLet's have a great day together!\n#おはようVTuber",
      ];
      const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
      setIsGenerating(false);
      console.log("AI挨拶文生成完了");
      return randomGreeting;
    }, 1000);
  };

  const handleAutoPostGenerate = async () => {
    setIsGenerating(true);
    // 自動投稿生成のシミュレーション
    setTimeout(() => {
      const newPost: ScheduledPost = {
        id: Date.now().toString(),
        type: autoPostConfig.postType,
        content: "おはようございます！今日も元気に配信頑張ります！\n#おはようVTuber #配信準備中",
        scheduledTime: `${new Date().toISOString().split("T")[0]} ${autoPostConfig.time}`,
        status: "pending",
        needsApproval: autoPostConfig.requireManualApproval,
        imageUrl: composedImage || undefined,
      };
      setPendingPost(newPost);
      setIsApprovalDialogOpen(true);
      setIsGenerating(false);
      console.log("自動投稿生成完了 - 承認待ち");
    }, 1500);
  };

  const handleApprovePost = () => {
    if (pendingPost) {
      // 承認時はステータスをapprovedに変更して追加
      const approvedPost: ScheduledPost = {
        ...pendingPost,
        status: "approved",
      };
      setScheduledPosts((prev) => [...prev, approvedPost]);
      setIsApprovalDialogOpen(false);
      setPendingPost(null);
      console.log("投稿承認完了");
    }
  };

  const handleRejectPost = () => {
    if (pendingPost) {
      // 却下時はステータスをrejectedに変更して追加（記録として残す）
      const rejectedPost: ScheduledPost = {
        ...pendingPost,
        status: "rejected",
      };
      setScheduledPosts((prev) => [...prev, rejectedPost]);
      setIsApprovalDialogOpen(false);
      setPendingPost(null);
      console.log("投稿却下完了");
    }
  };

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(replyText);
      setCopiedToClipboard(true);
      toast.success("返信内容をクリップボードにコピーしました");
      setTimeout(() => setCopiedToClipboard(false), 2000);
      console.log("返信内容をクリップボードにコピー");
    } catch (err) {
      toast.error("クリップボードへのコピーに失敗しました");
      console.error("クリップボードコピーエラー:", err);
    }
  };

  const handleOpenReplyBox = async () => {
    // 返信内容をクリップボードにコピー
    try {
      await navigator.clipboard.writeText(replyText);
      setCopiedToClipboard(true);
      setIsReplyBoxOpened(true);
      
      // Xの返信ページを新しいタブで開く
      // 注意: Xの実際のURL構造は変更される可能性があります
      const xReplyUrl = "https://twitter.com/compose/tweet";
      window.open(xReplyUrl, "_blank");
      
      toast.success("返信内容をコピーし、Xを開きました。返信ボックスに貼り付けてください。");
      console.log("X返信ボックスを開く - 返信内容をクリップボードにコピー済み");
    } catch (err) {
      toast.error("クリップボードへのコピーに失敗しました");
      console.error("エラー:", err);
    }
  };

  const handleSendReply = () => {
    // 実際の送信処理はX側で行うため、ここでは確認のみ
    console.log(`返信内容確認: ${replyText}`);
    setIsReplyDialogOpen(false);
    toast.success("返信内容を確認しました。Xで送信してください。");
    // 送信後はテキストをクリアしない（ユーザーが再度使用する可能性があるため）
  };

  const handleOpenEditDialog = (post: ScheduledPost) => {
    setEditingPost(post);
    // scheduledTimeをdatetime-local形式に変換（"2025-11-23 07:00" -> "2025-11-23T07:00"）
    const datetimeLocalValue = post.scheduledTime.replace(" ", "T");
    setEditForm({
      type: post.type,
      content: post.content,
      scheduledTime: datetimeLocalValue,
      imageUrl: post.imageUrl || "",
      status: post.status,
    });
    setIsEditDialogOpen(true);
    console.log(`予約投稿編集開始: ${post.id}`);
  };

  const handleEditImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditForm({ ...editForm, imageUrl: reader.result as string });
        console.log("編集用画像を選択");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveEdit = () => {
    if (editingPost) {
      // datetime-local形式を通常形式に変換（"2025-11-23T07:00" -> "2025-11-23 07:00"）
      const formattedTime = editForm.scheduledTime.replace("T", " ");
      setScheduledPosts((prev) =>
        prev.map((p) =>
          p.id === editingPost.id
            ? {
                ...p,
                type: editForm.type,
                content: editForm.content,
                scheduledTime: formattedTime,
                imageUrl: editForm.imageUrl || undefined,
                status: editForm.status,
              }
            : p
        )
      );
      setIsEditDialogOpen(false);
      setEditingPost(null);
      setEditForm({ type: "", content: "", scheduledTime: "", imageUrl: "", status: "pending" });
      console.log(`予約投稿編集完了: ${editingPost.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">投稿サポート</h1>
        <p className="text-muted-foreground mt-2">
          X（旧Twitter）への自動投稿と返信サポートを管理します
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
        <TabsTrigger value="image-composition" className="flex items-center gap-2">
            <Layers className="h-4 w-4" />
            画像合成
          </TabsTrigger>
          <TabsTrigger value="auto-post" className="flex items-center gap-2">
            <Bot className="h-4 w-4" />
            自動投稿設定
          </TabsTrigger>
          <TabsTrigger value="scheduled" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            予約投稿
          </TabsTrigger>
          <TabsTrigger value="reply-support" className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4" />
            返信サポート
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            投稿履歴
          </TabsTrigger>
        </TabsList>

        {/* 自動投稿設定 */}
        <TabsContent value="auto-post" className="space-y-4">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Bot className="h-5 w-5 text-primary" />
                自動投稿設定
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <Label className="text-base font-semibold">自動投稿を有効化</Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    設定した時間に自動で投稿を生成します
                  </p>
                </div>
                <Switch
                  checked={autoPostConfig.enabled}
                  onCheckedChange={(checked) =>
                    setAutoPostConfig({ ...autoPostConfig, enabled: checked })
                  }
                />
              </div>

              {autoPostConfig.enabled && (
                <div className="space-y-4 pt-4 border-t border-border">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <Label htmlFor="post-type">投稿タイプ</Label>
                      <Select
                        value={autoPostConfig.postType}
                        onValueChange={(value) =>
                          setAutoPostConfig({ ...autoPostConfig, postType: value })
                        }
                      >
                        <SelectTrigger id="post-type" className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="おはようVTuber">おはようVTuber</SelectItem>
                          <SelectItem value="配信告知">配信告知</SelectItem>
                          <SelectItem value="お礼・感想">お礼・感想</SelectItem>
                          <SelectItem value="日常投稿">日常投稿</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="post-time">投稿時間</Label>
                      <Input
                        id="post-time"
                        type="time"
                        value={autoPostConfig.time}
                        onChange={(e) =>
                          setAutoPostConfig({ ...autoPostConfig, time: e.target.value })
                        }
                        className="mt-1"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <Label>画像合成を使用</Label>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          レイヤー素材を組み合わせて画像を生成
                        </p>
                      </div>
                      <Switch
                        checked={autoPostConfig.useImageComposition}
                        onCheckedChange={(checked) =>
                          setAutoPostConfig({ ...autoPostConfig, useImageComposition: checked })
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <Label>ChatGPT挨拶文生成</Label>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          AIが挨拶文を自動生成します
                        </p>
                      </div>
                      <Switch
                        checked={autoPostConfig.useAIGreeting}
                        onCheckedChange={(checked) =>
                          setAutoPostConfig({ ...autoPostConfig, useAIGreeting: checked })
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <Label className="text-amber-600 dark:text-amber-400">
                          投稿前の手動確認を必須にする
                        </Label>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          自動生成後、必ず確認してから投稿します
                        </p>
                      </div>
                      <Switch
                        checked={autoPostConfig.requireManualApproval}
                        onCheckedChange={(checked) =>
                          setAutoPostConfig({ ...autoPostConfig, requireManualApproval: checked })
                        }
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border">
                    <Button
                      onClick={handleAutoPostGenerate}
                      disabled={isGenerating}
                      className="w-full bg-primary hover:bg-primary-hover"
                    >
                      {isGenerating ? (
                        <>
                          <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                          生成中...
                        </>
                      ) : (
                        <>
                          <Wand2 className="h-4 w-4 mr-2" />
                          今すぐ生成して確認
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 画像合成 */}
        <TabsContent value="image-composition" className="space-y-4">
          <Card className="border-border shadow-sm h-full min-h-[900px]">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Layers className="h-5 w-5 text-primary" />
                画像合成ツール
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 lg:grid-cols-2 y-6">
                {/* 左側: 画像選択領域 */}
                <div className="space-y-4 mt-1">
                  <div className="space-y-3">
                    {imageLayers.map((layer) => (
                      <div key={layer.id} className="space-y-2">
                        <Label className="text-sm font-medium">{layer.name}</Label>
                        <input
                          type="file"
                          accept="image/*"
                          ref={(el) => (fileInputRefs.current[layer.id] = el)}
                          onChange={(e) => handleFileSelect(layer.id, e)}
                          className="hidden"
                        />
                        <div
                          onClick={() => fileInputRefs.current[layer.id]?.click()}
                          className="h-32 rounded-lg border-2 border-dashed border-border flex items-center justify-center hover:border-primary transition-colors cursor-pointer bg-muted/30"
                        >
                          {layer.preview ? (
                            <img
                              src={layer.preview}
                              alt={layer.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <div className="text-center p-3">
                              <FolderOpen className="h-6 w-6 mx-auto text-muted-foreground mb-1.5" />
                              <p className="text-xs text-muted-foreground">画像を選択</p>
                            </div>
                          )}
                        </div>
                        {layer.file && (
                          <p className="text-xs text-muted-foreground truncate px-1">
                            {layer.file.name}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                  <Button
                    onClick={composeImages}
                    disabled={isGenerating}
                    className="w-full bg-primary hover:bg-primary-hover"
                  >
                    {isGenerating ? (
                      <>
                        <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                        合成中...
                      </>
                    ) : (
                      <>
                        <Layers className="h-4 w-4 mr-2" />
                        画像を合成
                      </>
                    )}
                  </Button>
                </div>

                {/* 右側: 合成結果表示領域 */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">合成結果</Label>
                  {composedImage ? (
                    <div className="space-y-3 max-h-[400px]">
                      <div className="rounded-lg border border-border p-3 bg-muted/30">
                        <img
                          src={composedImage}
                          alt="合成画像"
                          className="w-full max-h-[400px] object-contain rounded-lg"
                        />
                      </div>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => {
                          const link = document.createElement("a");
                          link.download = `composed-${Date.now()}.png`;
                          link.href = composedImage;
                          link.click();
                          console.log("画像をダウンロード");
                        }}
                      >
                        <ImageIcon className="h-4 w-4 mr-2" />
                        画像を保存
                      </Button>
                    </div>
                  ) : (
                    <div className="h-full min-h-[400px] rounded-lg border-2 border-dashed border-border flex items-center justify-center bg-muted/20">
                      <div className="text-center p-6">
                        <ImageIcon className="h-12 w-12 mx-auto text-muted-foreground mb-3 opacity-50" />
                        <p className="text-sm text-muted-foreground">
                          画像を選択して「画像を合成」ボタンを押してください
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 予約投稿 */}
        <TabsContent value="scheduled" className="space-y-4">
          <Card className="border-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">予約投稿リスト</CardTitle>
              <Button
                className="bg-primary hover:bg-primary-hover"
                onClick={() => {
                  setActiveTab("auto-post");
                  console.log("自動投稿設定タブへ移動");
                }}
              >
                <Clock className="h-4 w-4 mr-2" />
                新規予約
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {scheduledPosts.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    予約投稿がありません
                  </p>
                ) : (
                  scheduledPosts.map((post) => (
                    <div
                      key={post.id}
                      className="flex items-start justify-between border-b border-border last:border-0 pb-4 last:pb-0 group"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary">{post.type}</Badge>
                          <Badge
                            variant={
                              post.status === "approved"
                                ? "default"
                                : post.status === "posted"
                                  ? "default"
                                  : post.status === "rejected"
                                    ? "destructive"
                                    : "outline"
                            }
                            className={
                              post.status === "pending"
                                ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800"
                                : post.status === "rejected"
                                  ? "bg-red-100 text-red-800 border-red-300 dark:bg-red-950/30 dark:text-red-300 dark:border-red-800"
                                  : ""
                            }
                          >
                            {post.status === "pending"
                              ? "承認待ち"
                              : post.status === "approved"
                                ? "承認済み"
                                : post.status === "posted"
                                  ? "投稿済み"
                                  : "却下済み"}
                          </Badge>
                          {post.needsApproval && post.status === "pending" && (
                            <Badge variant="outline" className="text-amber-600 border-amber-600">
                              要確認
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm mb-2">{post.content}</p>
                        {post.imageUrl && (
                          <div className="mb-2">
                            <img
                              src={post.imageUrl}
                              alt="投稿画像"
                              className="w-32 h-32 object-cover rounded-lg border border-border"
                            />
                          </div>
                        )}
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>{post.scheduledTime}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        {post.status === "pending" && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setScheduledPosts((prev) =>
                                  prev.map((p) =>
                                    p.id === post.id ? { ...p, status: "approved" } : p
                                  )
                                );
                                console.log(`投稿承認: ${post.id}`);
                              }}
                              className="text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-950/20"
                            >
                              <CheckCircle2 className="h-3 w-3 mr-1" />
                              承認
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:bg-destructive/10"
                              onClick={() => {
                                setScheduledPosts((prev) =>
                                  prev.map((p) =>
                                    p.id === post.id ? { ...p, status: "rejected" } : p
                                  )
                                );
                                console.log(`投稿却下: ${post.id}`);
                              }}
                            >
                              <X className="h-3 w-3 mr-1" />
                              <span className="text-xs">却下</span>
                            </Button>
                          </>
                        )}
                        {post.status === "rejected" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setScheduledPosts((prev) =>
                                prev.map((p) =>
                                  p.id === post.id ? { ...p, status: "pending" } : p
                                )
                              );
                              console.log(`投稿を承認待ちに戻す: ${post.id}`);
                            }}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/20"
                          >
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            再承認
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenEditDialog(post)}
                        >
                          <Edit className="h-3 w-3 mr-1" />
                          編集
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive"
                          onClick={() => {
                            setScheduledPosts((prev) => prev.filter((p) => p.id !== post.id));
                            console.log(`予約投稿削除: ${post.id}`);
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>        

        {/* 返信サポート */}
        <TabsContent value="reply-support" className="space-y-4">
          {/* Cevio AI音声通知設定 */}
          <Card className="border-border shadow-sm flex flex-row items-center justify-between">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Bot className="h-5 w-5 text-primary" />
                Cevio AI音声通知設定
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mt-4 mr-4">
                <Switch
                  checked={isCevioAINotificationEnabled}
                  onCheckedChange={setIsCevioAINotificationEnabled}
                />
              </div>
            </CardContent>
          </Card>

          {/* Xからの返信一覧 */}
          <Card className="border-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-primary" />
                Xからの返信
                {xReplies.filter((r) => r.isUnread).length > 0 && (
                  <Badge variant="destructive" className="ml-2">
                    {xReplies.filter((r) => r.isUnread).length}件の未読
                  </Badge>
                )}
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setXReplies((prev) => prev.map((r) => ({ ...r, isUnread: false })));
                  toast.success("すべての返信を既読にしました");
                }}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                すべて既読
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[600px] overflow-y-auto custom-scrollbar">
                {xReplies.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    返信がありません
                  </p>
                ) : (
                  xReplies.map((reply) => (
                    <div
                      key={reply.id}
                      className={`p-4 rounded-lg border ${
                        reply.isUnread
                          ? "border-primary/50 bg-primary/5 dark:bg-primary/10"
                          : "border-border bg-card"
                      } hover:bg-accent/30 transition-colors group`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                          {reply.username.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">{reply.username}</span>
                            <span className="text-xs text-muted-foreground">{reply.handle}</span>
                            <span className="text-xs text-muted-foreground">·</span>
                            <span className="text-xs text-muted-foreground">{reply.datetime}</span>
                            {reply.isUnread && (
                              <Badge variant="destructive" className="h-4 px-1.5 text-[10px]">
                                新着
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm mb-3 leading-relaxed break-words">
                            {reply.content}
                          </p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-2">
                            <div className="flex items-center gap-1.5">
                              <Heart className="h-3.5 w-3.5" />
                              <span>{reply.likes}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Repeat2 className="h-3.5 w-3.5" />
                              <span>{reply.retweets}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span>{reply.replies}</span>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setReplyingTo(reply);
                              setReplyToText(`@${reply.handle} `);
                              setXReplies((prev) =>
                                prev.map((r) => (r.id === reply.id ? { ...r, isUnread: false } : r))
                              );
                              console.log(`返信開始: ${reply.id}`);
                            }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <MessageCircle className="h-3.5 w-3.5 mr-1.5" />
                            返信する
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* 返信作成 */}
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Send className="h-5 w-5 text-primary" />
                {replyingTo ? `返信: @${replyingTo.handle}` : "返信作成"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {replyingTo && (
                <div className="rounded-lg bg-muted/50 p-3 border border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{replyingTo.username}</p>
                      <p className="text-xs text-muted-foreground">{replyingTo.content}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setReplyingTo(null);
                        setReplyToText("");
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="reply-text">返信内容</Label>
                <Textarea
                  id="reply-text"
                  value={replyingTo ? replyToText : replyText}
                  onChange={(e) => {
                    if (replyingTo) {
                      setReplyToText(e.target.value);
                    } else {
                      setReplyText(e.target.value);
                    }
                  }}
                  placeholder="返信内容を入力してください"
                  className="mt-1 min-h-32"
                />
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-muted-foreground">
                    {(replyingTo ? replyToText : replyText).length} / 280文字
                  </span>
                  {(replyingTo ? replyToText : replyText).length > 280 && (
                    <span className="text-xs text-red-600 dark:text-red-400 font-medium">
                      文字数制限を超えています
                    </span>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={async () => {
                    const text = replyingTo ? replyToText : replyText;
                    try {
                      await navigator.clipboard.writeText(text);
                      setCopiedToClipboard(true);
                      toast.success("返信内容をクリップボードにコピーしました");
                      setTimeout(() => setCopiedToClipboard(false), 2000);
                    } catch (err) {
                      toast.error("クリップボードへのコピーに失敗しました");
                    }
                  }}
                  className="flex-1"
                  disabled={!(replyingTo ? replyToText : replyText).trim()}
                >
                  {copiedToClipboard ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      コピー済み
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-2" />
                      クリップボードにコピー
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={async () => {
                    const text = replyingTo ? replyToText : replyText;
                    try {
                      await navigator.clipboard.writeText(text);
                      setCopiedToClipboard(true);
                      setIsReplyBoxOpened(true);
                      const xReplyUrl = replyingTo
                        ? `https://twitter.com/${replyingTo.handle}/status/${replyingTo.id}`
                        : "https://twitter.com/compose/tweet";
                      window.open(xReplyUrl, "_blank");
                      toast.success("返信内容をコピーし、Xを開きました");
                    } catch (err) {
                      toast.error("クリップボードへのコピーに失敗しました");
                    }
                  }}
                  className="flex-1"
                  disabled={!(replyingTo ? replyToText : replyText).trim()}
                >
                  <Bot className="h-4 w-4 mr-2" />
                  Xを開いてコピー
                </Button>
                <Button
                  onClick={() => setIsReplyDialogOpen(true)}
                  className="flex-1 bg-primary hover:bg-primary-hover"
                  disabled={!(replyingTo ? replyToText : replyText).trim()}
                >
                  <Send className="h-4 w-4 mr-2" />
                  送信前確認
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 投稿履歴 */}
        <TabsContent value="history" className="space-y-4">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">最近の投稿</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-[500px] overflow-y-auto scroll-smooth pr-2 space-y-3 custom-scrollbar">
                {postHistory.map((post) => (
                  <div
                    key={post.id}
                    className="p-3 rounded-lg border border-border hover:bg-accent/30 transition-colors duration-150 group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm mb-2.5 text-foreground leading-relaxed break-words">
                          {post.content}
                        </p>
                        {post.imageUrl && (
                          <div className="mb-2.5">
                            <img
                              src={post.imageUrl}
                              alt="投稿画像"
                              className="w-32 h-32 object-cover rounded-lg border border-border"
                            />
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground font-medium">
                            {post.datetime}
                          </span>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1.5">
                              <Heart className="h-3.5 w-3.5" />
                              <span className="font-medium">{post.likes}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Repeat2 className="h-3.5 w-3.5" />
                              <span className="font-medium">{post.retweets}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span className="font-medium">{post.replies}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/10 hover:text-destructive flex-shrink-0"
                        onClick={() => deletePost(post.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 承認ダイアログ */}
      <Dialog open={isApprovalDialogOpen} onOpenChange={setIsApprovalDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              投稿内容の確認
            </DialogTitle>
            <DialogDescription>
              自動生成された投稿内容を確認し、承認または却下してください
            </DialogDescription>
          </DialogHeader>
          {pendingPost && (
            <div className="space-y-4 py-4">
              <div className="rounded-lg border border-border p-4 bg-card">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground font-bold flex-shrink-0">
                    S
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-sm">しぇれす sheless</span>
                      <span className="text-xs text-muted-foreground">@shelessV</span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap mb-3">{pendingPost.content}</p>
                    {pendingPost.imageUrl && (
                      <div className="mb-3">
                        <img
                          src={pendingPost.imageUrl}
                          alt="投稿画像"
                          className="w-full max-w-md rounded-lg border border-border"
                        />
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground">
                      {pendingPost.scheduledTime}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={handleRejectPost}>
              却下
            </Button>
            <Button onClick={handleApprovePost} className="bg-primary hover:bg-primary-hover">
              <CheckCircle2 className="h-4 w-4 mr-2" />
              承認して予約
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 返信確認ダイアログ */}
      <Dialog open={isReplyDialogOpen} onOpenChange={setIsReplyDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              返信内容の確認
            </DialogTitle>
            <DialogDescription>
              送信前に内容を確認してください。確認後、Xで送信してください。
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            {replyingTo && (
              <div className="rounded-lg bg-muted/50 p-3 border border-border">
                <p className="text-xs text-muted-foreground mb-1">返信先</p>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{replyingTo.username}</span>
                  <span className="text-xs text-muted-foreground">@{replyingTo.handle}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {replyingTo.content}
                </p>
              </div>
            )}
            <div className="rounded-lg border border-border p-4 bg-card">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-primary flex items-center justify-center text-primary-foreground font-bold flex-shrink-0">
                  S
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-medium text-sm">しぇれす sheless</span>
                    <span className="text-xs text-muted-foreground">@shelessV</span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap">
                    {replyingTo ? replyToText : replyText}
                  </p>
                  <div className="mt-3 text-xs text-muted-foreground">
                    {(replyingTo ? replyToText : replyText).length} / 280文字
                  </div>
                </div>
              </div>
            </div>
            {(replyingTo ? replyToText : replyText).length > 280 && (
              <div className="rounded-lg bg-red-50 dark:bg-red-950/20 p-3 border border-red-200 dark:border-red-900">
                <p className="text-xs text-red-700 dark:text-red-300">
                  ⚠️ 文字数制限（280文字）を超えています。Xでは送信できません。
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReplyDialogOpen(false)}>
              キャンセル
            </Button>
            <Button
              onClick={() => {
                handleSendReply();
                if (replyingTo) {
                  setReplyingTo(null);
                  setReplyToText("");
                }
              }}
              disabled={(replyingTo ? replyToText : replyText).length > 280}
              className="bg-primary hover:bg-primary-hover"
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              内容を確認しました
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 予約投稿編集ダイアログ */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit className="h-5 w-5 text-primary" />
              予約投稿を編集
            </DialogTitle>
            <DialogDescription>
              投稿内容と予約日時を編集できます
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="edit-post-type">投稿タイプ</Label>
                <Select
                  value={editForm.type}
                  onValueChange={(value) => setEditForm({ ...editForm, type: value })}
                >
                  <SelectTrigger id="edit-post-type" className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="おはようVTuber">おはようVTuber</SelectItem>
                    <SelectItem value="配信告知">配信告知</SelectItem>
                    <SelectItem value="お礼・感想">お礼・感想</SelectItem>
                    <SelectItem value="日常投稿">日常投稿</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="edit-scheduled-time">予約日時</Label>
                <Input
                  id="edit-scheduled-time"
                  type="datetime-local"
                  value={editForm.scheduledTime}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      scheduledTime: e.target.value,
                    })
                  }
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-content">投稿内容</Label>
              <Textarea
                id="edit-content"
                value={editForm.content}
                onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                placeholder="投稿内容を入力してください"
                className="mt-1 min-h-32"
              />
              <div className="flex justify-between mt-1">
                <span className="text-xs text-muted-foreground">
                  {editForm.content.length} / 280文字
                </span>
              </div>
            </div>
            <div>
              <Label>投稿画像</Label>
              <input
                type="file"
                accept="image/*"
                ref={editImageInputRef}
                onChange={handleEditImageSelect}
                className="hidden"
              />
              <div className="mt-2 space-y-2">
                {editForm.imageUrl && (
                  <div className="relative">
                    <img
                      src={editForm.imageUrl}
                      alt="投稿画像"
                      className="w-full max-w-md h-48 object-cover rounded-lg border border-border"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => setEditForm({ ...editForm, imageUrl: "" })}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
                <Button
                  variant="outline"
                  onClick={() => editImageInputRef.current?.click()}
                  className="w-full"
                >
                  <ImageIcon className="h-4 w-4 mr-2" />
                  {editForm.imageUrl ? "画像を変更" : "画像を選択"}
                </Button>
              </div>
            </div>
            <div>
              <Label htmlFor="edit-status">ステータス</Label>
              <Select
                value={editForm.status}
                onValueChange={(value: ScheduledPost["status"]) =>
                  setEditForm({ ...editForm, status: value })
                }
              >
                <SelectTrigger id="edit-status" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-amber-500" />
                      <span>承認待ち</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="approved">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-green-500" />
                      <span>承認済み</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="rejected">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-red-500" />
                      <span>却下済み</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="posted">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-blue-500" />
                      <span>投稿済み</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                投稿のステータスを変更できます
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false);
                setEditingPost(null);
                setEditForm({ type: "", content: "", scheduledTime: "", imageUrl: "", status: "pending" });
              }}
            >
              キャンセル
            </Button>
            <Button
              onClick={handleSaveEdit}
              disabled={!editForm.type || !editForm.content || !editForm.scheduledTime}
              className="bg-primary hover:bg-primary-hover"
            >
              <CheckCircle2 className="h-4 w-4 mr-2" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
