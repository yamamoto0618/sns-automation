import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Calendar,
  Clock,
  Bell,
  CalendarDays,
  CalendarRange,
  Plus,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

type ScheduleType =
  | "YouTubeライブ配信"
  | "ショート動画制作"
  | "X定期投稿"
  | "YouTube定期投稿"
  | "企画"
  | "会議"
  | "外部委託"
  | "記念イベント";

interface Schedule {
  id: string;
  title: string;
  type: ScheduleType;
  date: string;
  time: string;
  description?: string;
}

// 種類ごとの色マッピング
const getScheduleColor = (type: ScheduleType): string => {
  const colorMap: Record<ScheduleType, string> = {
    "YouTubeライブ配信": "bg-red-500",
    "ショート動画制作": "bg-orange-500",
    "X定期投稿": "bg-blue-500",
    "YouTube定期投稿": "bg-green-500",
    "企画": "bg-purple-500",
    "会議": "bg-teal-500",
    "外部委託": "bg-indigo-500",
    "記念イベント": "bg-pink-500",
  };
  return colorMap[type] || "bg-gray-500";
};

type EventType = "企画" | "会議" | "外部委託" | "記念イベント";

interface Event {
  id: string;
  title: string;
  date: string;
  type: EventType;
  status: string;
  daysUntil: number;
}

// イベント種類ごとの色マッピング（重要イベントは常にアンバー色）
const getEventColor = (): string => {
  return "bg-amber-500";
};

interface Reminder {
  id: string;
  scheduleId: string;
  scheduleTitle: string;
  scheduleDate: string;
  scheduleTime: string;
  reminderTime: string; // HH:mm format, time before schedule to remind
  enabled: boolean;
}

export default function Scheduler() {
  const [activeTab, setActiveTab] = useState("week");
  const [currentWeek, setCurrentWeek] = useState(0);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [isEventDialogOpen, setIsEventDialogOpen] = useState(false);
  const [isReminderDialogOpen, setIsReminderDialogOpen] = useState(false);
  const [isDayViewDialogOpen, setIsDayViewDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [isCevioAIConnected, setIsCevioAIConnected] = useState(true);
  const [isCevioAIBlockEnabled, setIsCevioAIBlockEnabled] = useState(true);

  const [schedules, setSchedules] = useState<Schedule[]>([
    {
      id: "1",
      title: "雑談配信",
      type: "YouTubeライブ配信",
      date: "2025-11-23",
      time: "20:00",
    },
    {
      id: "2",
      title: "ゲーム実況",
      type: "YouTubeライブ配信",
      date: "2025-11-24",
      time: "21:00",
    },
    {
      id: "3",
      title: "歌枠配信",
      type: "YouTubeライブ配信",
      date: "2025-11-25",
      time: "20:00",
    },
    {
      id: "4",
      title: "コラボ配信",
      type: "YouTubeライブ配信",
      date: "2025-11-27",
      time: "22:00",
    },
    {
      id: "5",
      title: "Shorts投稿",
      type: "ショート動画制作",
      date: "2025-11-28",
      time: "15:00",
    },
    {
      id: "6",
      title: "メンバー限定配信",
      type: "YouTubeライブ配信",
      date: "2025-11-28",
      time: "20:00",
    },
    {
      id: "7",
      title: "週次振り返り配信",
      type: "YouTubeライブ配信",
      date: "2025-11-29",
      time: "19:00",
    },
  ]);

  const [events, setEvents] = useState<Event[]>([
    {
      id: "1",
      title: "1周年記念配信",
      date: "2026-03-15",
      type: "記念イベント",
      status: "準備中",
      daysUntil: 113,
    },
    {
      id: "2",
      title: "夏の特別企画",
      date: "2025-08-01",
      type: "企画",
      status: "準備中",
      daysUntil: -115,
    },
    {
      id: "3",
      title: "クリスマス配信",
      date: "2025-12-25",
      type: "記念イベント",
      status: "準備中",
      daysUntil: 33,
    },
  ]);

  const [reminders, setReminders] = useState<Reminder[]>([]);

  // Schedule form state
  const [scheduleForm, setScheduleForm] = useState({
    title: "",
    type: "YouTubeライブ配信" as ScheduleType,
    date: "",
    time: "",
    description: "",
  });

  // Event form state
  const [eventForm, setEventForm] = useState({
    title: "",
    date: "",
    type: "記念イベント" as EventType,
    status: "準備中",
  });

  // Reminder form state
  const [reminderForm, setReminderForm] = useState({
    scheduleId: "",
    scheduleTitle: "",
    scheduleDate: "",
    scheduleTime: "",
    reminderTime: "02:00", // Default 2 hours before
    enabled: true,
  });

  // Get current week dates
  const getWeekDates = () => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + currentWeek * 7);
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  // Get schedules for a specific date
  const getSchedulesForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return schedules.filter((s) => s.date === dateStr);
  };

  // Get events for a specific date
  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return events.filter((e) => e.date === dateStr);
  };

  // Handle schedule creation/update
  const handleScheduleSubmit = () => {
    let updatedSchedules: Schedule[];
    
    if (editingSchedule) {
      updatedSchedules = schedules.map((s) =>
        s.id === editingSchedule.id
          ? { ...scheduleForm, id: editingSchedule.id }
          : s
      );
    } else {
      const newSchedule: Schedule = {
        ...scheduleForm,
        id: Date.now().toString(),
      };
      updatedSchedules = [...schedules, newSchedule];
    }
    
    setSchedules(updatedSchedules);
    
    // YouTubeライブ配信のスケジュールをローカルストレージに保存
    const streamSchedules = updatedSchedules
      .filter(s => s.type === "YouTubeライブ配信")
      .map(s => ({
        id: s.id,
        title: s.title,
        date: s.date,
        time: s.time,
        description: s.description,
      }));
    
    try {
      localStorage.setItem('streamSchedules', JSON.stringify(streamSchedules));
    } catch (error) {
      console.error('スケジュール保存エラー:', error);
    }
    
    setIsScheduleDialogOpen(false);
    setEditingSchedule(null);
    setScheduleForm({
      title: "",
      type: "YouTubeライブ配信",
      date: "",
      time: "",
      description: "",
    });
  };

  // Handle event creation/update
  const handleEventSubmit = () => {
    const eventDate = new Date(eventForm.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    eventDate.setHours(0, 0, 0, 0);
    const daysUntil = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (editingEvent) {
      setEvents(
        events.map((e) =>
          e.id === editingEvent.id
            ? { ...eventForm, id: editingEvent.id, daysUntil }
            : e
        )
      );
    } else {
      const newEvent: Event = {
        ...eventForm,
        id: Date.now().toString(),
        daysUntil,
      };
      setEvents([...events, newEvent]);
    }
    setIsEventDialogOpen(false);
    setEditingEvent(null);
    setEventForm({
      title: "",
      date: "",
      type: "記念イベント",
      status: "準備中",
    });
  };

  // Handle reminder creation/update
  const handleReminderSubmit = () => {
    if (editingReminder) {
      setReminders(
        reminders.map((r) =>
          r.id === editingReminder.id
            ? { ...reminderForm, id: editingReminder.id }
            : r
        )
      );
    } else {
      const newReminder: Reminder = {
        ...reminderForm,
        id: Date.now().toString(),
      };
      setReminders([...reminders, newReminder]);
    }
    setIsReminderDialogOpen(false);
    setEditingReminder(null);
    setReminderForm({
      scheduleId: "",
      scheduleTitle: "",
      scheduleDate: "",
      scheduleTime: "",
      reminderTime: "02:00",
      enabled: true,
    });
  };

  // Handle delete
  const handleDeleteSchedule = (id: string) => {
    const updatedSchedules = schedules.filter((s) => s.id !== id);
    setSchedules(updatedSchedules);
    
    // ローカルストレージも更新
    const streamSchedules = updatedSchedules
      .filter(s => s.type === "YouTubeライブ配信")
      .map(s => ({
        id: s.id,
        title: s.title,
        date: s.date,
        time: s.time,
        description: s.description,
      }));
    
    try {
      localStorage.setItem('streamSchedules', JSON.stringify(streamSchedules));
    } catch (error) {
      console.error('スケジュール削除エラー:', error);
    }
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(events.filter((e) => e.id !== id));
  };

  const handleDeleteReminder = (id: string) => {
    setReminders(reminders.filter((r) => r.id !== id));
  };

  // Open edit dialogs
  const openEditSchedule = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setScheduleForm({
      title: schedule.title,
      type: schedule.type,
      date: schedule.date,
      time: schedule.time,
      description: schedule.description || "",
    });
    setIsScheduleDialogOpen(true);
  };

  const openEditEvent = (event: Event) => {
    setEditingEvent(event);
    setEventForm({
      title: event.title,
      date: event.date,
      type: event.type,
      status: event.status,
    });
    setIsEventDialogOpen(true);
  };

  const openEditReminder = (reminder: Reminder) => {
    setEditingReminder(reminder);
    setReminderForm({
      scheduleId: reminder.scheduleId,
      scheduleTitle: reminder.scheduleTitle,
      scheduleDate: reminder.scheduleDate,
      scheduleTime: reminder.scheduleTime,
      reminderTime: reminder.reminderTime,
      enabled: reminder.enabled,
    });
    setIsReminderDialogOpen(true);
  };

  // Tab button handlers
  const handleTabClick = (value: string) => {
    setActiveTab(value);
    console.log(`タブ切り替え: ${value}`);
  };

  // Navigation handlers
  const handleWeekNavigation = (direction: "prev" | "next" | "today") => {
    if (direction === "prev") {
      setCurrentWeek(currentWeek - 1);
      console.log("前週へ移動");
    } else if (direction === "next") {
      setCurrentWeek(currentWeek + 1);
      console.log("次週へ移動");
    } else {
      setCurrentWeek(0);
      console.log("今週へ移動");
    }
  };

  const handleMonthNavigation = (direction: "prev" | "next" | "today") => {
    const newMonth = new Date(currentMonth);
    if (direction === "prev") {
      newMonth.setMonth(newMonth.getMonth() - 1);
      console.log("前月へ移動");
    } else if (direction === "next") {
      newMonth.setMonth(newMonth.getMonth() + 1);
      console.log("次月へ移動");
    } else {
      newMonth.setTime(Date.now());
      console.log("今月へ移動");
    }
    setCurrentMonth(newMonth);
  };

  // Get month calendar days
  const getMonthDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    // Empty cells for days before month starts
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    return days;
  };

  const monthDays = getMonthDays();
  const weekDates = getWeekDates();
  const dayNames = ["日", "月", "火", "水", "木", "金", "土"];
  const weekDayNames = ["日曜日", "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"];

  // Get schedules count for statistics
  const getScheduleStats = () => {
    const currentMonthSchedules = schedules.filter((s) => {
      const scheduleDate = new Date(s.date);
      return (
        scheduleDate.getMonth() === currentMonth.getMonth() &&
        scheduleDate.getFullYear() === currentMonth.getFullYear()
      );
    });
    return {
      streaming: currentMonthSchedules.filter((s) => s.type === "YouTubeライブ配信").length,
      posting: currentMonthSchedules.filter((s) => s.type === "X定期投稿" || s.type === "YouTube定期投稿" || s.type === "ショート動画制作").length,
      total: currentMonthSchedules.length,
    };
  };

  const stats = getScheduleStats();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">スケジューラー</h1>
          <p className="text-muted-foreground mt-2">
            配信スケジュールを管理し、リマインダーを設定します
          </p>
        </div>

        <Button
          className="bg-primary hover:bg-primary-hover"
          onClick={() => {
            setEditingSchedule(null);
            setScheduleForm({
              title: "",
              type: "YouTubeライブ配信",
              date: "",
              time: "",
              description: "",
            });
            setIsScheduleDialogOpen(true);
            console.log("新規スケジュール作成ダイアログを開く");
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          新規スケジュール
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabClick} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 bg-muted/30 p-1.5 rounded-lg border border-border shadow-sm">
          <TabsTrigger
            value="week"
            className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-md data-[state=active]:text-primary data-[state=active]:font-semibold transition-all font-medium"
            onClick={() => handleTabClick("week")}
          >
            <CalendarDays className="h-4 w-4" />
            <span>週間</span>
          </TabsTrigger>
          <TabsTrigger
            value="month"
            className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-md data-[state=active]:text-primary data-[state=active]:font-semibold transition-all font-medium"
            onClick={() => handleTabClick("month")}
          >
            <CalendarRange className="h-4 w-4" />
            <span>月間</span>
          </TabsTrigger>
          <TabsTrigger
            value="events"
            className="flex items-center gap-2 data-[state=active]:bg-background data-[state=active]:shadow-md data-[state=active]:text-primary data-[state=active]:font-semibold transition-all font-medium"
            onClick={() => handleTabClick("events")}
          >
            <Calendar className="h-4 w-4" />
            <span>重要イベント</span>
          </TabsTrigger>

        </TabsList>

        <TabsContent value="week" className="space-y-4">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {weekDates[0].toLocaleDateString("ja-JP", {
                    month: "long",
                    year: "numeric",
                  })}
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleWeekNavigation("prev")}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleWeekNavigation("today")}
                  >
                    今週
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleWeekNavigation("next")}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {weekDates.map((date, index) => {
                  const daySchedules = getSchedulesForDate(date);
                  return (
                  <div
                    key={index}
                      className="grid grid-cols-[120px_1fr] gap-4 border-b border-border last:border-0 pb-3 last:pb-0"
                  >
                      <div className="flex flex-col">
                        <p
                          className={`font-semibold text-sm ${
                            index === 0
                              ? "text-red-600 dark:text-red-400"
                              : index === 6
                                ? "text-blue-600 dark:text-blue-400"
                                : ""
                          }`}
                        >
                          {weekDayNames[index]}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {date.toLocaleDateString("ja-JP", { month: "short", day: "numeric" })}
                        </p>
                    </div>
                    <div className="space-y-2">
                        {daySchedules.length === 0 ? (
                        <p className="text-sm text-muted-foreground">予定なし</p>
                      ) : (
                          daySchedules.map((schedule) => (
                          <div
                              key={schedule.id}
                              className="flex items-center gap-2 rounded-lg border border-border bg-card p-2.5 hover:bg-accent/50 transition-colors group"
                            >
                              <div
                                className={`h-3 w-3 rounded-full ${getScheduleColor(schedule.type)}`}
                              />
                              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-sm font-medium">{schedule.time}</span>
                              <span className="text-sm flex-1">{schedule.title}</span>
                              <Badge variant="secondary" className="text-xs">
                                {schedule.type}
                            </Badge>
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0"
                                  onClick={() => {
                                    openEditSchedule(schedule);
                                    console.log(`スケジュール編集: ${schedule.id}`);
                                  }}
                                >
                                  <Edit className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                                  onClick={() => {
                                    handleDeleteSchedule(schedule.id);
                                    console.log(`スケジュール削除: ${schedule.id}`);
                                  }}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="month" className="space-y-4">
          {/* Statistics at the top - Slightly larger */}
          <div className="grid gap-3 md:grid-cols-3">
            <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
              <div className="h-10 w-10 rounded bg-blue-500/10 flex items-center justify-center flex-shrink-0">
                <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground mb-0.5">配信予定</p>
                <p className="text-xl font-bold text-foreground">{stats.streaming}回</p>
                </div>
              </div>
            <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
              <div className="h-10 w-10 rounded bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                <Plus className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground mb-0.5">投稿予定</p>
                <p className="text-xl font-bold text-foreground">{stats.posting}件</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 shadow-sm">
              <div className="h-10 w-10 rounded bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                <CalendarRange className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-muted-foreground mb-0.5">合計</p>
                <p className="text-xl font-bold text-foreground">{stats.total}件</p>
              </div>
            </div>
          </div>

          <Card className="border-border shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">
                  {currentMonth.toLocaleDateString("ja-JP", {
                    year: "numeric",
                    month: "long",
                  })}
                </CardTitle>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMonthNavigation("prev")}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMonthNavigation("today")}
                    className="h-8 px-3"
                  >
                    今月
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleMonthNavigation("next")}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="grid grid-cols-7 gap-1">
                {/* Weekday headers - Japanese style with navy blue */}
                {dayNames.map((day, index) => {
                  const isSunday = index === 0;
                  return (
                    <div
                      key={index}
                      className={`text-center text-xs font-bold py-2.5 px-1 ${
                        isSunday
                          ? "bg-red-800/80 dark:bg-red-900/80 text-white"
                          : "bg-blue-800/80 dark:bg-blue-900/80 text-white"
                      }`}
                    >
                    {day}
                  </div>
                  );
                })}
                {/* Calendar days - Compact */}
                {monthDays.map((day, index) => {
                  if (day === null) {
                    return <div key={`empty-${index}`} className="h-16" />;
                  }
                  const date = new Date(
                    currentMonth.getFullYear(),
                    currentMonth.getMonth(),
                    day
                  );
                  const daySchedules = getSchedulesForDate(date);
                  const dayEvents = getEventsForDate(date);
                  const isToday =
                    date.toDateString() === new Date().toDateString();
                  const dayOfWeek = date.getDay();
                  const isSunday = dayOfWeek === 0;
                  const isSaturday = dayOfWeek === 6;
                  return (
                  <div
                    key={day}
                      className={`h-16 border-2 border-border p-1 text-xs hover:bg-accent/50 hover:border-primary/50 transition-all cursor-pointer relative ${
                        isToday
                          ? "bg-primary/10 border-primary ring-1 ring-primary/30"
                          : ""
                      } ${dayEvents.length > 0 ? "border-amber-400/50 bg-amber-50/30 dark:bg-amber-950/20" : ""}`}
                      onClick={() => {
                        setSelectedDate(date);
                        setIsDayViewDialogOpen(true);
                        console.log(`日付クリック: ${date.toISOString().split("T")[0]}`);
                      }}
                  >
                      <div className="flex items-center justify-between mb-0.5">
                        <p
                          className={`font-semibold text-[11px] ${
                            isToday
                              ? "text-primary"
                              : isSunday
                                ? "text-red-600 dark:text-red-400"
                                : isSaturday
                                  ? "text-blue-700 dark:text-blue-400"
                                  : "text-foreground"
                          }`}
                        >
                          {day}
                        </p>
                        {dayEvents.length > 0 && (
                          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold" title="重要イベント">
                            ★
                          </span>
                        )}
                      </div>
                      <div className="space-y-0.5 overflow-hidden">
                        {dayEvents.length > 0 && (
                          <div className="text-[8px] px-0.5 py-0.5 rounded truncate bg-amber-500 text-white font-medium leading-tight">
                            重要
                      </div>
                    )}
                        {daySchedules.slice(0, dayEvents.length > 0 ? 1 : 2).map((schedule) => (
                          <div
                            key={schedule.id}
                            className={`text-[8px] px-0.5 py-0.5 rounded truncate ${getScheduleColor(schedule.type)} text-white font-medium leading-tight`}
                            title={`${schedule.time} ${schedule.title}`}
                          >
                            {schedule.time}
                          </div>
                        ))}
                        {daySchedules.length > (dayEvents.length > 0 ? 1 : 2) && (
                          <div className="text-[10px] text-primary font-bold">
                            +{daySchedules.length - (dayEvents.length > 0 ? 1 : 2)}
              </div>
                        )}
                </div>
                </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events" className="space-y-4">
          <Card className="border-border shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
              <CardTitle className="text-lg">年間イベント</CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  重要イベントは2ヶ月前に通知されます
                </p>
              </div>
              <Button
                className="bg-primary hover:bg-primary-hover"
                onClick={() => {
                  setEditingEvent(null);
                  setEventForm({
                    title: "",
                    date: "",
                    type: "記念イベント",
                    status: "準備中",
                  });
                  setIsEventDialogOpen(true);
                  console.log("新規イベント作成ダイアログを開く");
                }}
              >
                <Plus className="h-4 w-4 mr-2" />
                イベント追加
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {events.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    イベントがありません
                  </p>
                ) : (
                  events.map((event) => (
                  <div
                      key={event.id}
                      className="flex items-center justify-between border-b border-border last:border-0 pb-4 last:pb-0 group"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-medium text-sm">{event.title}</h3>
                        <Badge variant="secondary">{event.type}</Badge>
                      </div>
                        <div className="flex items-center gap-4 text-xs">
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            <span>{event.date}</span>
                      </div>
                          <Badge className="bg-amber-500 text-white font-semibold px-2 py-0.5">
                            2ヶ月前に通知
                          </Badge>
                    </div>
                      </div>
                      <div className="flex gap-2 ml-4 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            openEditEvent(event);
                            console.log(`イベント編集: ${event.id}`);
                          }}
                        >
                          <Edit className="h-3 w-3 mr-1" />
                        編集
                      </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => {
                            handleDeleteEvent(event.id);
                            console.log(`イベント削除: ${event.id}`);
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

      </Tabs>


      {/* Schedule Dialog */}
      <Dialog open={isScheduleDialogOpen} onOpenChange={setIsScheduleDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingSchedule ? "スケジュールを編集" : "新規スケジュールを作成"}
            </DialogTitle>
            <DialogDescription>
              配信や投稿のスケジュールを設定します
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="schedule-title">タイトル</Label>
              <Input
                id="schedule-title"
                value={scheduleForm.title}
                onChange={(e) =>
                  setScheduleForm({ ...scheduleForm, title: e.target.value })
                }
                placeholder="例: 雑談配信"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="schedule-type">種類</Label>
              <Select
                value={scheduleForm.type}
                onValueChange={(value: ScheduleType) =>
                  setScheduleForm({ ...scheduleForm, type: value })
                }
              >
                <SelectTrigger id="schedule-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="YouTubeライブ配信">
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-4 rounded-full ${getScheduleColor("YouTubeライブ配信")}`} />
                      <span>YouTubeライブ配信</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="ショート動画制作">
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-4 rounded-full ${getScheduleColor("ショート動画制作")}`} />
                      <span>ショート動画制作</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="X定期投稿">
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-4 rounded-full ${getScheduleColor("X定期投稿")}`} />
                      <span>X定期投稿</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="YouTube定期投稿">
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-4 rounded-full ${getScheduleColor("YouTube定期投稿")}`} />
                      <span>YouTube定期投稿</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="企画">
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-4 rounded-full ${getScheduleColor("企画")}`} />
                      <span>企画</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="会議">
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-4 rounded-full ${getScheduleColor("会議")}`} />
                      <span>会議</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="外部委託">
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-4 rounded-full ${getScheduleColor("外部委託")}`} />
                      <span>外部委託</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="記念イベント">
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-4 rounded-full ${getScheduleColor("記念イベント")}`} />
                      <span>記念イベント</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="schedule-date">日付</Label>
                <Input
                  id="schedule-date"
                  type="date"
                  value={scheduleForm.date}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, date: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="schedule-time">時間</Label>
                <Input
                  id="schedule-time"
                  type="time"
                  value={scheduleForm.time}
                  onChange={(e) =>
                    setScheduleForm({ ...scheduleForm, time: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="schedule-description">説明（任意）</Label>
              <Textarea
                id="schedule-description"
                value={scheduleForm.description}
                onChange={(e) =>
                  setScheduleForm({ ...scheduleForm, description: e.target.value })
                }
                placeholder="スケジュールの詳細を入力..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsScheduleDialogOpen(false);
                setEditingSchedule(null);
              }}
            >
              キャンセル
            </Button>
            <Button
              onClick={handleScheduleSubmit}
              disabled={!scheduleForm.title || !scheduleForm.date || !scheduleForm.time}
            >
              {editingSchedule ? "更新" : "作成"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Event Dialog */}
      <Dialog open={isEventDialogOpen} onOpenChange={setIsEventDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingEvent ? "イベントを編集" : "新規イベントを作成"}
            </DialogTitle>
            <DialogDescription>
              重要なイベントを登録します
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="event-title">タイトル</Label>
              <Input
                id="event-title"
                value={eventForm.title}
                onChange={(e) =>
                  setEventForm({ ...eventForm, title: e.target.value })
                }
                placeholder="例: 1周年記念配信"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="event-date">日付</Label>
                <Input
                  id="event-date"
                  type="date"
                  value={eventForm.date}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, date: e.target.value })
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="event-type">種類</Label>
                <Select
                  value={eventForm.type}
                  onValueChange={(value: EventType) =>
                    setEventForm({ ...eventForm, type: value })
                  }
                >
                  <SelectTrigger id="event-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="企画">企画</SelectItem>
                    <SelectItem value="会議">会議</SelectItem>
                    <SelectItem value="外部委託">外部委託</SelectItem>
                    <SelectItem value="記念イベント">記念イベント</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsEventDialogOpen(false);
                setEditingEvent(null);
              }}
            >
              キャンセル
            </Button>
            <Button
              onClick={handleEventSubmit}
              disabled={!eventForm.title || !eventForm.date}
            >
              {editingEvent ? "更新" : "作成"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Day View Dialog */}
      <Dialog open={isDayViewDialogOpen} onOpenChange={setIsDayViewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">
              {selectedDate
                ? selectedDate.toLocaleDateString("ja-JP", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    weekday: "long",
                  })
                : ""}
            </DialogTitle>
            <DialogDescription>
              この日の予定を管理します
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedDate && (
              <>
                {(() => {
                  const daySchedules = getSchedulesForDate(selectedDate);
                  const dayEvents = getEventsForDate(selectedDate);
                  const totalItems = daySchedules.length + dayEvents.length;
                  
                  return totalItems === 0 ? (
                    <div className="text-center py-12">
                      <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground mb-4">この日には予定がありません</p>
                      <Button
                        onClick={() => {
                          const dateStr = selectedDate.toISOString().split("T")[0];
                          setScheduleForm({
                            title: "",
                            type: "YouTubeライブ配信",
                            date: dateStr,
                            time: "",
                            description: "",
                          });
                          setIsDayViewDialogOpen(false);
                          setIsScheduleDialogOpen(true);
                          console.log(`新規スケジュール作成: ${dateStr}`);
                        }}
                        className="bg-primary hover:bg-primary-hover"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        新規予定を追加
                      </Button>
                    </div>
                  ) : (
                    <>
              <div className="flex items-center justify-between mb-4">
                        <p className="text-sm font-medium text-muted-foreground">
                          {daySchedules.length}件の予定
                          {dayEvents.length > 0 && `、${dayEvents.length}件の重要イベント`}
                        </p>
                        <Button
                          onClick={() => {
                            const dateStr = selectedDate.toISOString().split("T")[0];
                            setScheduleForm({
                              title: "",
                              type: "YouTubeライブ配信",
                              date: dateStr,
                              time: "",
                              description: "",
                            });
                            setIsDayViewDialogOpen(false);
                            setIsScheduleDialogOpen(true);
                            console.log(`新規スケジュール作成: ${dateStr}`);
                          }}
                          size="sm"
                          className="bg-primary hover:bg-primary-hover"
                        >
                          <Plus className="h-4 w-4 mr-1.5" />
                          予定を追加
                        </Button>
                </div>
                      <div className="space-y-3">
                        {/* Important Events */}
                        {dayEvents.map((event) => (
                          <div
                            key={event.id}
                            className="flex items-start gap-3 p-4 rounded-lg border border-amber-400/50 bg-amber-50/50 dark:bg-amber-950/20 hover:bg-amber-100/50 dark:hover:bg-amber-950/30 transition-colors group"
                          >
                            <div className="h-4 w-4 rounded-full mt-1 flex-shrink-0 bg-amber-500" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-semibold text-amber-900 dark:text-amber-100">
                                  重要イベント
                                </span>
                                <Badge variant="secondary">{event.type}</Badge>
                              </div>
                              <h3 className="font-medium text-base mb-2">{event.title}</h3>
                              <Badge className="bg-amber-500 text-white font-semibold px-2 py-1">
                                2ヶ月前に通知
                </Badge>
              </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => {
                                  openEditEvent(event);
                                  setIsDayViewDialogOpen(false);
                                  console.log(`イベント編集: ${event.id}`);
                                }}
                              >
                                <Edit className="h-4 w-4" />
                </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                onClick={() => {
                                  handleDeleteEvent(event.id);
                                  console.log(`イベント削除: ${event.id}`);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                </Button>
              </div>
                          </div>
                        ))}
                        {/* Schedules */}
                        {daySchedules
                          .sort((a, b) => a.time.localeCompare(b.time))
                          .map((schedule) => (
                          <div
                            key={schedule.id}
                            className="flex items-start gap-3 p-4 rounded-lg border border-border bg-card hover:bg-accent/30 transition-colors group"
                          >
                            <div
                              className={`h-4 w-4 rounded-full mt-1 flex-shrink-0 ${getScheduleColor(schedule.type)}`}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                <span className="text-sm font-semibold">{schedule.time}</span>
                                <Badge variant="secondary" className="text-xs">
                                  {schedule.type}
                                </Badge>
                              </div>
                              <h3 className="font-medium text-base mb-1">{schedule.title}</h3>
                              {schedule.description && (
                                <p className="text-sm text-muted-foreground line-clamp-2">
                                  {schedule.description}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() => {
                                  openEditSchedule(schedule);
                                  setIsDayViewDialogOpen(false);
                                  console.log(`スケジュール編集: ${schedule.id}`);
                                }}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                onClick={() => {
                                  handleDeleteSchedule(schedule.id);
                                  console.log(`スケジュール削除: ${schedule.id}`);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  );
                })()}
              </>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsDayViewDialogOpen(false);
                setSelectedDate(null);
              }}
            >
              閉じる
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      
{/* Color Legend */}
<Card className="border-border shadow-sm">
        <CardContent>
          <div className="grid grid-cols-1 mt-4 md:grid-cols-8 gap-3">
            {([
              { type: "YouTubeライブ配信", color: getScheduleColor("YouTubeライブ配信") },
              { type: "ショート動画制作", color: getScheduleColor("ショート動画制作") },
              { type: "X定期投稿", color: getScheduleColor("X定期投稿") },
              { type: "YouTube定期投稿", color: getScheduleColor("YouTube定期投稿") },
              { type: "企画", color: getScheduleColor("企画") },
              { type: "会議", color: getScheduleColor("会議") },
              { type: "外部委託", color: getScheduleColor("外部委託") },
              { type: "記念イベント", color: getScheduleColor("記念イベント") },
            ] as const).map((item) => (
              <div key={item.type} className="flex items-center gap-2">
                <div className={`h-4 w-4 rounded-full ${item.color} flex-shrink-0`} />
                <span className="text-sm text-foreground">{item.type}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
