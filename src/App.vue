<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import { supabase } from "./lib/supabase";
import CatPet3D, { type CatBreedId } from "./components/CatPet3D.vue";

type NavTab = "home" | "calendar" | "sport" | "reading" | "travel" | "food" | "finance";

interface MemberProfile {
  key: "user_a" | "user_b";
  name: string;
  color: string;
  ringColor: string;
  avatar?: string;
}

type ExerciseCategory = "力量" | "有氧" | "核心" | "拉伸";

interface ExerciseItem {
  id: string;
  name: string;
  category: ExerciseCategory;
  unit: string;
  defaultVal: number;
}

interface WorkoutLog {
  id: string;
  userKey: "user_a" | "user_b";
  exerciseId: string;
  exerciseName: string;
  category: string;
  unit: string;
  sets: number;
  value: number;
  note: string;
  date: string;
  createdAt: number;
  likedByPartner?: boolean;
  linkedPlanId?: string;
}

interface WorkoutPlan {
  id: string;
  userKey: "user_a" | "user_b";
  exerciseId: string;
  exerciseName: string;
  category: string;
  unit: string;
  sets: number;
  value: number;
  date: string;
  completed: boolean;
  createdAt: number;
}

interface PlanTemplateItem {
  exerciseName: string;
  category: ExerciseCategory;
  unit: string;
  sets: number;
  value: number;
}

interface PlanTemplate {
  id: string;
  name: string;
  items: PlanTemplateItem[];
}

interface LifeRecord {
  id: string;
  userKey: "user_a" | "user_b";
  tab: "reading" | "travel" | "food" | "finance";
  title: string;
  detail: string;
  amount?: number;
  date: string;
  createdAt: number;
}

const STORAGE_MEMBERS_KEY = "duo_lifes_members";
const STORAGE_CURRENT_KEY = "duo_lifes_current_member";
const STORAGE_LOGS_KEY = "duo_lifes_logs";
const STORAGE_PLANS_KEY = "duo_lifes_plans";
const STORAGE_EXERCISES_KEY = "duo_lifes_exercises_by_user";
const STORAGE_TEMPLATES_KEY = "duo_lifes_plan_templates";
const STORAGE_POKES_KEY = "duo_lifes_pokes";
const STORAGE_LIFE_KEY = "duo_lifes_life_records";

const defaultMembers: MemberProfile[] = [
  {
    key: "user_a",
    name: "RmmR",
    color: "bg-sky-300",
    ringColor: "ring-sky-200",
  },
  {
    key: "user_b",
    name: "YmmY",
    color: "bg-pink-300",
    ringColor: "ring-pink-200",
  },
];

const defaultExercises: ExerciseItem[] = [
  { id: "ex-1", name: "俯卧撑", category: "力量", unit: "次", defaultVal: 20 },
  { id: "ex-2", name: "深蹲", category: "力量", unit: "次", defaultVal: 30 },
  { id: "ex-3", name: "引体向上", category: "力量", unit: "次", defaultVal: 8 },
  { id: "ex-4", name: "平板支撑", category: "核心", unit: "秒", defaultVal: 60 },
  { id: "ex-5", name: "跑步", category: "有氧", unit: "公里", defaultVal: 3 },
  { id: "ex-6", name: "跳绳", category: "有氧", unit: "次", defaultVal: 200 },
  { id: "ex-7", name: "拉伸放松", category: "拉伸", unit: "分钟", defaultVal: 10 },
];

const defaultTemplates: PlanTemplate[] = [
  {
    id: "tpl-1",
    name: "上肢力量日",
    items: [
      { exerciseName: "俯卧撑", category: "力量", unit: "次", sets: 3, value: 20 },
      { exerciseName: "引体向上", category: "力量", unit: "次", sets: 3, value: 8 },
      { exerciseName: "平板支撑", category: "核心", unit: "秒", sets: 2, value: 60 },
    ],
  },
  {
    id: "tpl-2",
    name: "有氧燃脂日",
    items: [
      { exerciseName: "跑步", category: "有氧", unit: "公里", sets: 1, value: 3 },
      { exerciseName: "跳绳", category: "有氧", unit: "次", sets: 3, value: 200 },
      { exerciseName: "拉伸放松", category: "拉伸", unit: "分钟", sets: 1, value: 10 },
    ],
  },
];

const navItems: { id: NavTab; label: string; icon: string; bgClass: string }[] = [
  { id: "home", label: "首页", icon: "🏠", bgClass: "from-pink-50 via-white to-sky-50" },
  { id: "calendar", label: "日历", icon: "📅", bgClass: "from-violet-50/70 via-white to-sky-50/50" },
  { id: "sport", label: "运动", icon: "⚡", bgClass: "from-sky-50/70 via-white to-pink-50/70" },
  { id: "reading", label: "阅读", icon: "📖", bgClass: "from-amber-50/70 via-white to-orange-50/40" },
  { id: "travel", label: "旅行", icon: "✈️", bgClass: "from-cyan-50/70 via-white to-sky-50/50" },
  { id: "food", label: "佳肴", icon: "🍜", bgClass: "from-orange-50/70 via-white to-rose-50/40" },
  { id: "finance", label: "记账", icon: "💰", bgClass: "from-emerald-50/70 via-white to-teal-50/40" },
];

const lightThemes = [
  { id: "pink", label: "樱花粉", dot: "bg-pink-300", bgClass: "from-pink-100/75 via-pink-50/40 to-rose-100/60" },
  { id: "sky", label: "晴空蓝", dot: "bg-sky-300", bgClass: "from-sky-100/75 via-sky-50/40 to-cyan-100/60" },
  { id: "violet", label: "薰衣紫", dot: "bg-violet-300", bgClass: "from-violet-100/75 via-violet-50/40 to-purple-100/60" },
  { id: "emerald", label: "薄荷绿", dot: "bg-emerald-300", bgClass: "from-emerald-100/75 via-emerald-50/40 to-teal-100/60" },
  { id: "amber", label: "暖杏黄", dot: "bg-amber-300", bgClass: "from-amber-100/75 via-amber-50/40 to-orange-100/60" },
  { id: "stone", label: "奶油白", dot: "bg-slate-300", bgClass: "from-slate-100/80 via-white to-stone-100/70" },
];

const tabThemeMap = ref<Record<NavTab, string>>({
  home: "pink",
  calendar: "violet",
  sport: "sky",
  reading: "amber",
  travel: "sky",
  food: "pink",
  finance: "emerald",
});

function getTabBgClass(tab: NavTab) {
  const tid = tabThemeMap.value[tab];
  return lightThemes.find((t) => t.id === tid)?.bgClass ?? lightThemes[0].bgClass;
}

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const todayStr = formatDate(new Date());

const activeTab = ref<NavTab>("home");
const members = ref<MemberProfile[]>([...defaultMembers]);
const currentKey = ref<"user_a" | "user_b" | null>(null);
const logs = ref<WorkoutLog[]>([]);
const plans = ref<WorkoutPlan[]>([]);
const lifeRecords = ref<LifeRecord[]>([]);
const selectedDate = ref<string>(todayStr);
const currentMonthDate = ref<Date>(new Date(new Date().getFullYear(), new Date().getMonth(), 1));

const exercisesByUser = ref<Record<"user_a" | "user_b", ExerciseItem[]>>({
  user_a: [...defaultExercises],
  user_b: [...defaultExercises],
});

const planTemplates = ref<PlanTemplate[]>([...defaultTemplates]);

// 改名与自定义头像状态
const isEditingName = ref(false);
const editingNameInput = ref("");
const showAvatarModal = ref(false);
const avatarColorOptions = [
  "bg-sky-300",
  "bg-pink-300",
  "bg-violet-300",
  "bg-emerald-300",
  "bg-amber-300",
  "bg-rose-400",
];

function saveMembersToStorage() {
  localStorage.setItem(STORAGE_MEMBERS_KEY, JSON.stringify(members.value));
  syncToCloud(STORAGE_MEMBERS_KEY, members.value);
}

function setAvatarColor(colorClass: string) {
  if (!currentMember.value) return;
  members.value = members.value.map((m) =>
    m.key === currentMember.value?.key ? { ...m, color: colorClass, avatar: undefined } : m
  );
  saveMembersToStorage();
  triggerToast("已更新默认头像颜色");
}

function handleAvatarUpload(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file || !currentMember.value) return;

  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      // 自动居中裁剪并压缩为 128x128 轻量头像，便于云端同步
      const size = 128;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;
      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

      const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
      members.value = members.value.map((m) =>
        m.key === currentMember.value?.key ? { ...m, avatar: dataUrl } : m
      );
      saveMembersToStorage();
      showAvatarModal.value = false;
      triggerToast("已更新自定义头像");
    };
    img.src = reader.result as string;
  };
  reader.readAsDataURL(file);
  input.value = "";
}

function clearCustomAvatar() {
  if (!currentMember.value) return;
  members.value = members.value.map((m) =>
    m.key === currentMember.value?.key ? { ...m, avatar: undefined } : m
  );
  saveMembersToStorage();
  triggerToast("已恢复默认头像");
}

// 快速录入 / 计划模式切换
const entryMode = ref<"log" | "plan">("log");
const planRepeat = ref<"once" | "daily" | "workday" | "weekend">("once");
const selectedExerciseId = ref<string>(defaultExercises[0].id);
const inputSets = ref<number>(1);
const inputValue = ref<number>(defaultExercises[0].defaultVal);
const inputNote = ref<string>("");
const valueInputRef = ref<HTMLInputElement | null>(null);

// 原地编辑记录状态
const editingLogId = ref<string | null>(null);
const editLogValue = ref<number>(0);
const editLogSets = ref<number>(1);
const editLogNote = ref<string>("");

// 动作库管理弹窗
const showExerciseModal = ref(false);
const editingExId = ref<string | null>(null);
const exFormName = ref("");
const exFormCategory = ref<ExerciseCategory>("力量");
const exFormUnit = ref("次");
const exFormDefaultVal = ref(20);

// 计划模版弹窗
const showTemplateModal = ref(false);
const newTemplateName = ref("");

// 戳一下提醒
const pokes = ref<Record<string, { fromName: string; date: string }>>({});

// 其他生活模块录入表单
const lifeTitle = ref("");
const lifeDetail = ref("");
const lifeAmount = ref<number | undefined>(undefined);

// 轻提示
const toastMessage = ref<string>("");
const showToast = ref(false);

function triggerToast(msg: string) {
  toastMessage.value = msg;
  showToast.value = true;
  setTimeout(() => {
    showToast.value = false;
  }, 1600);
}

const currentNavConfig = computed(
  () => navItems.find((n) => n.id === activeTab.value) ?? navItems[0]
);

const currentMember = computed(
  () => members.value.find((m) => m.key === currentKey.value) ?? null
);

const partnerMember = computed(
  () => members.value.find((m) => m.key !== currentKey.value) ?? null
);

const myExercises = computed(() => {
  if (!currentKey.value) return defaultExercises;
  return exercisesByUser.value[currentKey.value] ?? defaultExercises;
});

const selectedExercise = computed(
  () => myExercises.value.find((e) => e.id === selectedExerciseId.value) ?? myExercises.value[0]
);

const isToday = computed(() => selectedDate.value === todayStr);

const myUnreadPoke = computed(() => {
  if (!currentKey.value) return null;
  const p = pokes.value[currentKey.value];
  if (p && p.date === todayStr) return p;
  return null;
});

const myDateLogs = computed(() =>
  logs.value
    .filter((l) => l.userKey === currentKey.value && l.date === selectedDate.value)
    .sort((a, b) => b.createdAt - a.createdAt)
);

const myDatePlans = computed(() =>
  plans.value
    .filter((p) => p.userKey === currentKey.value && p.date === selectedDate.value)
    .sort((a, b) => Number(a.completed) - Number(b.completed) || b.createdAt - a.createdAt)
);

const partnerDateLogs = computed(() =>
  logs.value
    .filter((l) => l.userKey === partnerMember.value?.key && l.date === selectedDate.value)
    .sort((a, b) => b.createdAt - a.createdAt)
);

const myDateCount = computed(() => myDateLogs.value.length);
const partnerDateCount = computed(() => partnerDateLogs.value.length);
const totalDateCount = computed(() => myDateCount.value + partnerDateCount.value);
const myProgressPercent = computed(() => {
  if (totalDateCount.value === 0) return 50;
  return Math.round((myDateCount.value / totalDateCount.value) * 100);
});

// 首页双猫养成状态（左边 RmmR 小公猫，右边 YmmY 小母猫，支持更换品种）
const STORAGE_CAT_BREEDS_KEY = "duo_lifes_cat_breeds";
const catBreedOptions: { id: CatBreedId; label: string; furHex: string; eyeHex: string }[] = [
  { id: "silver", label: "银渐层", furHex: "#cbd5e1", eyeHex: "#34d399" },
  { id: "black", label: "小黑猫", furHex: "#18181b", eyeHex: "#facc15" },
  { id: "ragdoll", label: "布偶猫", furHex: "#cbb9a8", eyeHex: "#3b82f6" },
  { id: "orange", label: "大橘猫", furHex: "#f59e0b", eyeHex: "#fbbf24" },
  { id: "calico", label: "三花猫", furHex: "#fb923c", eyeHex: "#84cc16" },
  { id: "tuxedo", label: "奶牛猫", furHex: "#27272a", eyeHex: "#a3e635" },
  { id: "siamese", label: "暹罗猫", furHex: "#6b503e", eyeHex: "#60a5fa" },
];
const catBreedByUser = ref<Record<"user_a" | "user_b", CatBreedId>>({
  user_a: "silver",
  user_b: "ragdoll",
});
const openBreedMenuUser = ref<"user_a" | "user_b" | null>(null);

function getCatBreedMeta(breed: CatBreedId) {
  return catBreedOptions.find((o) => o.id === breed) ?? catBreedOptions[0];
}

function setUserCatBreed(userKey: "user_a" | "user_b", breed: CatBreedId) {
  catBreedByUser.value = { ...catBreedByUser.value, [userKey]: breed };
  openBreedMenuUser.value = null;
  localStorage.setItem(STORAGE_CAT_BREEDS_KEY, JSON.stringify(catBreedByUser.value));
  syncToCloud(STORAGE_CAT_BREEDS_KEY, catBreedByUser.value);
}

function closeBreedMenu() {
  openBreedMenuUser.value = null;
}

const catFedBonusByUser = ref<Record<"user_a" | "user_b", number>>({ user_a: 0, user_b: 0 });
const catTalkByUser = ref<Record<"user_a" | "user_b", string>>({ user_a: "", user_b: "" });
const catActionByUser = ref<Record<"user_a" | "user_b", { seq: number; type: "pet" | "feed" | "" }>>({
  user_a: { seq: 0, type: "" },
  user_b: { seq: 0, type: "" },
});

function getUserRecent3DaysSport(userKey: "user_a" | "user_b") {
  const recentDates = new Set<string>();
  const now = new Date();
  for (let i = 0; i < 3; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    recentDates.add(formatDate(d));
  }
  return logs.value.filter((l) => l.userKey === userKey && recentDates.has(l.date)).length;
}

function getCatMood(userKey: "user_a" | "user_b"): "happy" | "normal" | "hungry" {
  const score = getUserRecent3DaysSport(userKey) + catFedBonusByUser.value[userKey];
  if (score >= 3) return "happy";
  if (score >= 1) return "normal";
  return "hungry";
}

function getCatComfort(userKey: "user_a" | "user_b"): number {
  const score = getUserRecent3DaysSport(userKey) + catFedBonusByUser.value[userKey];
  return Math.min(100, Math.max(15, score * 25));
}

function getCatFoodGrams(userKey: "user_a" | "user_b"): number {
  return logs.value.filter((l) => l.userKey === userKey).length * 10;
}

function petUserCat(userKey: "user_a" | "user_b") {
  catActionByUser.value[userKey] = {
    seq: catActionByUser.value[userKey].seq + 1,
    type: "pet",
  };
  const mood = getCatMood(userKey);
  const lines =
    mood === "happy"
      ? ["喵呜~ 蹭蹭主人，今天也超自律！", "呼噜呼噜~ 最喜欢爱运动的你啦！", "本喵今天干净又香香，快夸我！"]
      : mood === "normal"
      ? ["哼，再多运动一次，本喵就给你翻肚皮~", "勉强让你摸一下吧，记得去打卡哦！"]
      : ["别摸了！本喵饿得前胸贴后背，快去运动赚猫粮！", "脏兮兮了啦，再不运动我就要挠沙发咯！"];
  catTalkByUser.value[userKey] = lines[Math.floor(Math.random() * lines.length)];
}

function feedUserCat(userKey: "user_a" | "user_b") {
  if (getCatFoodGrams(userKey) <= 0) {
    catTalkByUser.value[userKey] = "猫粮罐空空如也！快去运动打卡赚猫粮吧~";
    return;
  }
  catFedBonusByUser.value[userKey] += 1;
  catActionByUser.value[userKey] = {
    seq: catActionByUser.value[userKey].seq + 1,
    type: "feed",
  };
  catTalkByUser.value[userKey] = "啊呜啊呜~ 低头干饭真香！本喵瞬间恢复元气！";
}
// 首页统计：当年运动天数、当年阅读天数、当年个人消费总数
const currentYearPrefix = todayStr.slice(0, 4);
const yearSportDays = computed(
  () =>
    new Set(
      logs.value
        .filter((l) => l.date.startsWith(currentYearPrefix))
        .map((l) => l.date)
    ).size
);
const yearReadingDays = computed(
  () =>
    new Set(
      books.value
        .map((b) => formatDate(new Date(b.updatedAt)))
        .filter((dt) => dt.startsWith(currentYearPrefix))
    ).size
);
const yearFinanceTotal = computed(() =>
  financeRecords.value
    .filter((r) => r.userKey === currentKey.value && r.date.startsWith(currentYearPrefix))
    .reduce((sum, r) => sum + (Number(r.amount) || 0), 0)
);

const currentLifeRecords = computed(() =>
  lifeRecords.value
    .filter((r) => r.tab === activeTab.value)
    .sort((a, b) => b.createdAt - a.createdAt)
);

// 记账模块：按人分开记账 + 当日/本周/本月/本年范围切换
const financeOwner = ref<"me" | "partner">("me");
const financeRange = ref<"day" | "week" | "month" | "year">("day");
const financeQuickItems = ["早餐", "午餐", "晚餐"];
const lifeAmountInputRef = ref<HTMLInputElement | null>(null);

function chooseFinanceQuickItem(name: string) {
  lifeTitle.value = name;
  lifeAmountInputRef.value?.focus();
}

function getWeekRange(dateStr: string): { start: string; end: string; dates: string[] } {
  const d = new Date(dateStr + "T00:00:00");
  const day = (d.getDay() + 6) % 7; // 周一=0 .. 周日=6
  const monday = new Date(d);
  monday.setDate(d.getDate() - day);
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(monday);
    cur.setDate(monday.getDate() + i);
    dates.push(formatDate(cur));
  }
  return { start: dates[0], end: dates[6], dates };
}

const financeRecords = computed(() =>
  lifeRecords.value.filter((r) => r.tab === "finance")
);

const activeFinanceKey = computed(() =>
  financeOwner.value === "me" ? currentKey.value : partnerMember.value?.key
);

const scopedFinanceRecords = computed(() =>
  financeRecords.value
    .filter((r) => r.userKey === activeFinanceKey.value)
    .sort((a, b) => b.createdAt - a.createdAt)
);

const financeFilteredRecords = computed(() => {
  const anchor = selectedDate.value;
  const { start: wStart, end: wEnd } = getWeekRange(anchor);
  const monthPrefix = anchor.slice(0, 7);
  const yearPrefix = anchor.slice(0, 4);

  return scopedFinanceRecords.value.filter((r) => {
    if (financeRange.value === "day") return r.date === anchor;
    if (financeRange.value === "week") return r.date >= wStart && r.date <= wEnd;
    if (financeRange.value === "month") return r.date.startsWith(monthPrefix);
    return r.date.startsWith(yearPrefix);
  });
});

const financeFilteredTotal = computed(() =>
  financeFilteredRecords.value.reduce((sum, r) => sum + (Number(r.amount) || 0), 0)
);

// 阅读模块：专属书架与进度管理
interface BookNote {
  id: string;
  page: number;
  content: string;
  date: string;
}

interface BookItem {
  id: string;
  userKey: "user_a" | "user_b";
  title: string;
  author: string;
  status: "reading" | "done" | "wish";
  currentPage: number;
  totalPage: number;
  note: string;
  notes?: BookNote[];
  updatedAt: number;
}

const STORAGE_BOOKS_KEY = "duo_lifes_books";
const STORAGE_CALENDAR_TASKS_KEY = "duo_lifes_calendar_tasks";

interface CalendarTask {
  id: string;
  userKey: "user_a" | "user_b";
  date: string;
  title: string;
  theme: string;
  completed: boolean;
  createdAt: number;
}

const calendarTasks = ref<CalendarTask[]>([]);
const newCalendarTaskTitle = ref("");
const newCalendarTaskTheme = ref("日常");
const calendarTaskRepeat = ref<"once" | "daily" | "workday" | "weekend">("once");
interface TaskBatch {
  id: string;
  title: string;
  theme: string;
  count: number;
  taskIds: string[];
  createdAt: number;
}

const calendarTaskSpan = ref<"week" | "month" | "year">("week");
const taskBatches = ref<TaskBatch[]>([]);
const showTaskUndoModal = ref(false);
const calendarThemes = ref<string[]>(["日常", "工作", "学习", "约会", "重要"]);
const newCustomTheme = ref("");

function addCustomCalendarTheme() {
  const th = newCustomTheme.value.trim();
  if (!th) return;
  if (!calendarThemes.value.includes(th)) {
    calendarThemes.value.push(th);
    localStorage.setItem("duo_lifes_calendar_themes", JSON.stringify(calendarThemes.value));
  }
  newCalendarTaskTheme.value = th;
  newCustomTheme.value = "";
}

const selectedDateTasks = computed(() =>
  calendarTasks.value
    .filter((t) => t.date === selectedDate.value)
    .sort((a, b) => Number(a.completed) - Number(b.completed) || b.createdAt - a.createdAt)
);

function getDateTaskCount(dateStr: string) {
  return calendarTasks.value.filter((t) => t.date === dateStr).length;
}

function saveCalendarTasksToStorage() {
  localStorage.setItem(STORAGE_CALENDAR_TASKS_KEY, JSON.stringify(calendarTasks.value));
  syncToCloud(STORAGE_CALENDAR_TASKS_KEY, calendarTasks.value);
}

function addCalendarTask() {
  if (!currentKey.value) return;
  const title = newCalendarTaskTitle.value.trim();
  if (!title) return;

  const targetDates: string[] = [];
  const base = new Date(selectedDate.value + "T00:00:00");
  if (calendarTaskRepeat.value === "once") {
    targetDates.push(selectedDate.value);
  } else {
    const end = new Date(base);
    if (calendarTaskSpan.value === "week") {
      end.setDate(base.getDate() + 6);
    } else if (calendarTaskSpan.value === "month") {
      end.setFullYear(base.getFullYear(), base.getMonth() + 1, 0);
    } else {
      end.setFullYear(base.getFullYear(), 11, 31);
    }

    const cur = new Date(base);
    while (cur <= end) {
      const wd = cur.getDay();
      const match =
        calendarTaskRepeat.value === "daily" ||
        (calendarTaskRepeat.value === "workday" && wd >= 1 && wd <= 5) ||
        (calendarTaskRepeat.value === "weekend" && (wd === 0 || wd === 6));
      if (match) targetDates.push(formatDate(cur));
      cur.setDate(cur.getDate() + 1);
    }
  }

  const now = Date.now();
  const newTasks: CalendarTask[] = targetDates.map((dStr, idx) => ({
    id: `ct-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    userKey: currentKey.value!,
    date: dStr,
    title,
    theme: newCalendarTaskTheme.value.trim() || "日常",
    completed: false,
    createdAt: now + idx,
  }));

  const batchId = `batch-${now}`;
  taskBatches.value.unshift({
    id: batchId,
    title,
    theme: newCalendarTaskTheme.value.trim() || "日常",
    count: newTasks.length,
    taskIds: newTasks.map((t) => t.id),
    createdAt: now,
  });
  calendarTasks.value = [...newTasks, ...calendarTasks.value];
  saveCalendarTasksToStorage();
  newCalendarTaskTitle.value = "";
  triggerToast(
    targetDates.length > 1
      ? `已批量添加 ${targetDates.length} 天子任务`
      : "已添加当日子任务"
  );
}

function toggleCalendarTask(id: string) {
  calendarTasks.value = calendarTasks.value.map((t) =>
    t.id === id ? { ...t, completed: !t.completed } : t
  );
  saveCalendarTasksToStorage();
}

function deleteCalendarTask(id: string) {
  calendarTasks.value = calendarTasks.value.filter((t) => t.id !== id);
  saveCalendarTasksToStorage();
}

function undoTaskBatch(batchId: string) {
  const batch = taskBatches.value.find((b) => b.id === batchId);
  if (!batch) return;
  const idSet = new Set(batch.taskIds);
  calendarTasks.value = calendarTasks.value.filter((t) => !idSet.has(t.id));
  taskBatches.value = taskBatches.value.filter((b) => b.id !== batchId);
  saveCalendarTasksToStorage();
  triggerToast(`已撤销「${batch.title}」(${batch.count} 项)`);
}

function getThemeBadgeStyle(theme: string) {
  const map: Record<string, string> = {
    日常: "bg-slate-100 text-slate-600 border-slate-200",
    工作: "bg-sky-50 text-sky-600 border-sky-200",
    学习: "bg-amber-50 text-amber-600 border-amber-200",
    约会: "bg-pink-50 text-pink-600 border-pink-200",
    重要: "bg-rose-50 text-rose-600 border-rose-200",
  };
  if (map[theme]) return map[theme];
  const palette = [
    "bg-violet-50 text-violet-600 border-violet-200",
    "bg-emerald-50 text-emerald-600 border-emerald-200",
    "bg-orange-50 text-orange-600 border-orange-200",
    "bg-cyan-50 text-cyan-600 border-cyan-200",
  ];
  let hash = 0;
  for (let i = 0; i < theme.length; i++) hash += theme.charCodeAt(i);
  return palette[hash % palette.length];
}
const books = ref<BookItem[]>([]);
const bookOwner = ref<"me" | "partner">("me");
const bookFilter = ref<"all" | "reading" | "done" | "wish">("all");
const bookTitle = ref("");
const bookAuthor = ref("");
const bookTotalPage = ref<number>(200);
const bookStatus = ref<"reading" | "done" | "wish">("reading");

// 单本书籍更新页数与感想
const editingBookId = ref<string | null>(null);
const editBookPage = ref<number>(0);
const editBookNote = ref<string>("");

function startUpdateBook(book: BookItem) {
  editingBookId.value = book.id;
  editBookPage.value = book.currentPage;
  editBookNote.value = "";
}

function saveUpdateBook(book: BookItem) {
  const nextPage = Math.min(book.totalPage, Math.max(0, Number(editBookPage.value) || 0));
  const noteText = editBookNote.value.trim();
  books.value = books.value.map((b) => {
    if (b.id !== book.id) return b;
    const prevNotes = Array.isArray(b.notes) ? b.notes : [];
    const nextNotes = noteText
      ? [
          {
            id: `bn-${Date.now()}`,
            page: nextPage,
            content: noteText,
            date: todayStr,
          },
          ...prevNotes,
        ]
      : prevNotes;
    return {
      ...b,
      currentPage: nextPage,
      status: nextPage >= b.totalPage ? "done" : nextPage > 0 ? "reading" : b.status,
      notes: nextNotes,
      updatedAt: Date.now(),
    };
  });
  saveBooksToStorage();
  editingBookId.value = null;
  triggerToast("已更新阅读进度与感想");
}

const activeBookKey = computed(() =>
  bookOwner.value === "me" ? currentKey.value : partnerMember.value?.key
);

const filteredBooks = computed(() =>
  books.value
    .filter(
      (b) =>
        b.userKey === activeBookKey.value &&
        (bookFilter.value === "all" ? true : b.status === bookFilter.value)
    )
    .sort((a, b) => b.updatedAt - a.updatedAt)
);

function saveBooksToStorage() {
  localStorage.setItem(STORAGE_BOOKS_KEY, JSON.stringify(books.value));
  syncToCloud(STORAGE_BOOKS_KEY, books.value);
}

function addBook() {
  if (!currentKey.value) return;
  const title = bookTitle.value.trim();
  if (!title) return;
  const total = Math.max(1, Number(bookTotalPage.value) || 200);
  const newBook: BookItem = {
    id: `book-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userKey: currentKey.value,
    title,
    author: bookAuthor.value.trim(),
    status: bookStatus.value,
    currentPage: bookStatus.value === "done" ? total : 0,
    totalPage: total,
    note: "",
    updatedAt: Date.now(),
  };
  books.value.unshift(newBook);
  saveBooksToStorage();
  bookTitle.value = "";
  bookAuthor.value = "";
  triggerToast("已加入书架");
}

function addBookPages(id: string, delta: number) {
  books.value = books.value.map((b) => {
    if (b.id !== id) return b;
    const next = Math.min(b.totalPage, Math.max(0, b.currentPage + delta));
    return {
      ...b,
      currentPage: next,
      status: next >= b.totalPage ? "done" : "reading",
      updatedAt: Date.now(),
    };
  });
  saveBooksToStorage();
}

function toggleBookDone(id: string) {
  books.value = books.value.map((b) => {
    if (b.id !== id) return b;
    const isDone = b.status === "done";
    return {
      ...b,
      status: isDone ? "reading" : "done",
      currentPage: isDone ? 0 : b.totalPage,
      updatedAt: Date.now(),
    };
  });
  saveBooksToStorage();
}

function deleteBook(id: string) {
  books.value = books.value.filter((b) => b.id !== id);
  saveBooksToStorage();
}

// 首页多维度统计（当天、当周、当月、当年）与图表切换
const homeChartMode = ref<"week" | "month" | "year">("week");
const homeAnchorDate = ref<string>(todayStr);

function shiftHomeAnchor(delta: number) {
  const d = new Date(homeAnchorDate.value + "T00:00:00");
  if (homeChartMode.value === "week") {
    d.setDate(d.getDate() + delta * 7);
  } else if (homeChartMode.value === "month") {
    d.setMonth(d.getMonth() + delta);
  } else {
    d.setFullYear(d.getFullYear() + delta);
  }
  homeAnchorDate.value = formatDate(d);
}

const homeAnchorLabel = computed(() => {
  const d = new Date(homeAnchorDate.value + "T00:00:00");
  if (homeChartMode.value === "week") {
    const { start, end } = getWeekRange(homeAnchorDate.value);
    return `${start.slice(5)} ~ ${end.slice(5)}`;
  }
  if (homeChartMode.value === "month") {
    return `${d.getFullYear()}年${d.getMonth() + 1}月`;
  }
  return `${d.getFullYear()}年`;
});

const homeSummaryCards = computed(() => {
  const anchor = homeAnchorDate.value;
  const { start: wStart, end: wEnd } = getWeekRange(anchor);
  const monthPrefix = anchor.slice(0, 7);
  const yearPrefix = anchor.slice(0, 4);

  const calc = (rangeKey: "day" | "week" | "month" | "year", pred: (date: string) => boolean) => ({
    rangeKey,
    sport: new Set(logs.value.filter((l) => pred(l.date)).map((l) => l.date)).size,
    // 首页记账只统计当前登录人自己的消费
    finance: financeRecords.value
      .filter((r) => r.userKey === currentKey.value && pred(r.date))
      .reduce((s, r) => s + (Number(r.amount) || 0), 0),
  });

  return [
    { label: "当天", ...calc("day", (d) => d === anchor) },
    { label: "当周", ...calc("week", (d) => d >= wStart && d <= wEnd) },
    { label: "当月", ...calc("month", (d) => d.startsWith(monthPrefix)) },
    { label: "当年", ...calc("year", (d) => d.startsWith(yearPrefix)) },
  ];
});

// 首页点击汇总卡片查看消费明细
const homeDetailRange = ref<"day" | "week" | "month" | "year" | null>(null);
const homeDetailRecords = computed(() => {
  if (!homeDetailRange.value) return [];
  const anchor = homeAnchorDate.value;
  const { start: wStart, end: wEnd } = getWeekRange(anchor);
  const monthPrefix = anchor.slice(0, 7);
  const yearPrefix = anchor.slice(0, 4);

  return financeRecords.value
    .filter((r) => {
      if (r.userKey !== currentKey.value) return false;
      if (homeDetailRange.value === "day") return r.date === anchor;
      if (homeDetailRange.value === "week") return r.date >= wStart && r.date <= wEnd;
      if (homeDetailRange.value === "month") return r.date.startsWith(monthPrefix);
      return r.date.startsWith(yearPrefix);
    })
    .sort((a, b) => b.createdAt - a.createdAt);
});

const homeChartBars = computed(() => {
  const d = new Date(homeAnchorDate.value + "T00:00:00");
  const items: { label: string; sport: number; reading: number; finance: number }[] = [];

  if (homeChartMode.value === "week") {
    const weekNames = ["一", "二", "三", "四", "五", "六", "日"];
    const { dates } = getWeekRange(homeAnchorDate.value);
    dates.forEach((dateStr, idx) => {
      items.push({
        label: `周${weekNames[idx]}`,
        sport: logs.value.some((l) => l.date === dateStr) ? 1 : 0,
        reading: books.value.some((b) => formatDate(new Date(b.updatedAt)) === dateStr) ? 1 : 0,
        finance: financeRecords.value
          .filter((r) => r.userKey === currentKey.value && r.date === dateStr)
          .reduce((s, r) => s + (Number(r.amount) || 0), 0),
      });
    });
  } else if (homeChartMode.value === "month") {
    const y = d.getFullYear();
    const m = d.getMonth();
    const days = new Date(y, m + 1, 0).getDate();
    for (let day = 1; day <= days; day++) {
      const dateStr = formatDate(new Date(y, m, day));
      items.push({
        label: String(day),
        sport: logs.value.some((l) => l.date === dateStr) ? 1 : 0,
        reading: books.value.some((b) => formatDate(new Date(b.updatedAt)) === dateStr) ? 1 : 0,
        finance: financeRecords.value
          .filter((r) => r.userKey === currentKey.value && r.date === dateStr)
          .reduce((s, r) => s + (Number(r.amount) || 0), 0),
      });
    }
  } else {
    const y = d.getFullYear();
    for (let m = 1; m <= 12; m++) {
      const prefix = `${y}-${String(m).padStart(2, "0")}`;
      items.push({
        label: `${m}月`,
        sport: new Set(logs.value.filter((l) => l.date.startsWith(prefix)).map((l) => l.date)).size,
        reading: new Set(
          books.value
            .map((b) => formatDate(new Date(b.updatedAt)))
            .filter((dt) => dt.startsWith(prefix))
        ).size,
        finance: financeRecords.value
          .filter((r) => r.userKey === currentKey.value && r.date.startsWith(prefix))
          .reduce((s, r) => s + (Number(r.amount) || 0), 0),
      });
    }
  }

  const maxSport = Math.max(1, ...items.map((i) => i.sport));
  const maxFinance = Math.max(1, ...items.map((i) => i.finance));

  return items.map((i) => ({
    ...i,
    sportPct: Math.round((i.sport / maxSport) * 100),
    financePct: Math.round((i.finance / maxFinance) * 100),
  }));
});

// 消费折线图 SVG 坐标点与数据点
const financeLineCoords = computed(() => {
  const bars = homeChartBars.value;
  if (bars.length === 0) return [];
  return bars.map((b, idx) => {
    const x = bars.length === 1 ? 50 : (idx / (bars.length - 1)) * 100;
    const y = 86 - b.financePct * 0.72;
    return { x, y, finance: b.finance, label: b.label };
  });
});

const financeLinePoints = computed(() =>
  financeLineCoords.value.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ")
);

function calcStreak(userKey: "user_a" | "user_b" | undefined): number {
  if (!userKey) return 0;
  const activeDates = new Set(
    logs.value.filter((l) => l.userKey === userKey).map((l) => l.date)
  );
  let streak = 0;
  const d = new Date();
  if (!activeDates.has(formatDate(d))) {
    d.setDate(d.getDate() - 1);
  }
  while (activeDates.has(formatDate(d))) {
    streak++;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

const myStreak = computed(() => calcStreak(currentKey.value ?? undefined));
const partnerStreak = computed(() => calcStreak(partnerMember.value?.key));

// 运动量统计
const statsTarget = ref<"me" | "partner">("me");
const statsRange = ref<"today" | "month" | "all">("month");

const volumeStats = computed(() => {
  const targetKey =
    statsTarget.value === "me" ? currentKey.value : partnerMember.value?.key;
  if (!targetKey) return [];

  const monthPrefix = `${currentMonthDate.value.getFullYear()}-${String(
    currentMonthDate.value.getMonth() + 1
  ).padStart(2, "0")}`;

  const filtered = logs.value.filter((l) => {
    if (l.userKey !== targetKey) return false;
    if (statsRange.value === "today") return l.date === selectedDate.value;
    if (statsRange.value === "month") return l.date.startsWith(monthPrefix);
    return true;
  });

  const map = new Map<
    string,
    { name: string; unit: string; totalValue: number; totalSets: number; count: number }
  >();

  for (const l of filtered) {
    const key = `${l.exerciseName}__${l.unit}`;
    const existing = map.get(key);
    const total = l.value * l.sets;
    if (existing) {
      existing.totalValue += total;
      existing.totalSets += l.sets;
      existing.count += 1;
    } else {
      map.set(key, {
        name: l.exerciseName,
        unit: l.unit,
        totalValue: total,
        totalSets: l.sets,
        count: 1,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => b.count - a.count || b.totalValue - a.totalValue);
});

const currentMonthLabel = computed(() => {
  const y = currentMonthDate.value.getFullYear();
  const m = currentMonthDate.value.getMonth() + 1;
  return `${y}年${m}月`;
});

const calendarCells = computed(() => {
  const year = currentMonthDate.value.getFullYear();
  const month = currentMonthDate.value.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = (firstDay.getDay() + 6) % 7;

  const cells: Array<{
    key: string;
    empty?: boolean;
    date?: string;
    dayNum?: number;
    myCount?: number;
    partnerCount?: number;
  }> = [];

  for (let i = 0; i < startOffset; i++) {
    cells.push({ key: `empty-${i}`, empty: true });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = formatDate(new Date(year, month, d));
    const myCount = logs.value.filter(
      (l) => l.date === dateStr && l.userKey === currentKey.value
    ).length;
    const partnerCount = logs.value.filter(
      (l) => l.date === dateStr && l.userKey === partnerMember.value?.key
    ).length;
    cells.push({
      key: dateStr,
      date: dateStr,
      dayNum: d,
      myCount,
      partnerCount,
    });
  }
  return cells;
});

function shiftMonth(delta: number) {
  const y = currentMonthDate.value.getFullYear();
  const m = currentMonthDate.value.getMonth();
  currentMonthDate.value = new Date(y, m + delta, 1);
}

function handleKeydown(e: KeyboardEvent) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    valueInputRef.value?.focus();
    valueInputRef.value?.select();
  }
}

// 自动更新状态
const appVersion = ref<string>("0.1.4");
const availableUpdate = ref<{ version: string; downloadAndInstall: () => Promise<void> } | null>(null);
const isUpdating = ref(false);

async function checkForAppUpdate() {
  try {
    const { getVersion } = await import("@tauri-apps/api/app");
    appVersion.value = await getVersion();
  } catch {
    // ignore in browser
  }
  try {
    const { check } = await import("@tauri-apps/plugin-updater");
    const update = await check();
    if (update) {
      availableUpdate.value = {
        version: update.version,
        downloadAndInstall: async () => {
          await update.downloadAndInstall();
        },
      };
    }
  } catch {
    // 非 Tauri 环境或网络异常时静默忽略
  }
}

async function installAppUpdate() {
  if (!availableUpdate.value || isUpdating.value) return;
  isUpdating.value = true;
  try {
    await availableUpdate.value.downloadAndInstall();
  } catch {
    isUpdating.value = false;
    triggerToast("更新下载失败，请稍后重试");
  }
}

// 云端同步辅助函数（同时写入 localStorage 和 Supabase）
async function syncToCloud(key: string, value: unknown) {
  try {
    await supabase
      .from("duo_data")
      .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  } catch {
    // 离线时静默降级为本地存储
  }
}

function applyCloudRecord(key: string, val: unknown) {
  if (!val) return;
  if (key === STORAGE_MEMBERS_KEY && Array.isArray(val) && val.length === 2) {
    members.value = val;
    localStorage.setItem(STORAGE_MEMBERS_KEY, JSON.stringify(val));
  } else if (key === STORAGE_EXERCISES_KEY && typeof val === "object") {
    exercisesByUser.value = val as Record<"user_a" | "user_b", ExerciseItem[]>;
    localStorage.setItem(STORAGE_EXERCISES_KEY, JSON.stringify(val));
  } else if (key === STORAGE_TEMPLATES_KEY && Array.isArray(val)) {
    planTemplates.value = val;
    localStorage.setItem(STORAGE_TEMPLATES_KEY, JSON.stringify(val));
  } else if (key === STORAGE_LOGS_KEY && Array.isArray(val)) {
    logs.value = val;
    localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(val));
  } else if (key === STORAGE_PLANS_KEY && Array.isArray(val)) {
    plans.value = val;
    localStorage.setItem(STORAGE_PLANS_KEY, JSON.stringify(val));
  } else if (key === STORAGE_POKES_KEY && typeof val === "object") {
    pokes.value = val as Record<string, { fromName: string; date: string }>;
    localStorage.setItem(STORAGE_POKES_KEY, JSON.stringify(val));
  } else if (key === STORAGE_LIFE_KEY && Array.isArray(val)) {
    lifeRecords.value = val;
    localStorage.setItem(STORAGE_LIFE_KEY, JSON.stringify(val));
  } else if (key === STORAGE_BOOKS_KEY && Array.isArray(val)) {
    books.value = val;
    localStorage.setItem(STORAGE_BOOKS_KEY, JSON.stringify(val));
  } else if (key === STORAGE_CALENDAR_TASKS_KEY && Array.isArray(val)) {
    calendarTasks.value = val;
    localStorage.setItem(STORAGE_CALENDAR_TASKS_KEY, JSON.stringify(val));
  } else if (key === STORAGE_CAT_BREEDS_KEY && typeof val === "object" && val !== null) {
    catBreedByUser.value = val as Record<"user_a" | "user_b", CatBreedId>;
    localStorage.setItem(STORAGE_CAT_BREEDS_KEY, JSON.stringify(val));
  }
}

async function initCloudSync() {
  try {
    const { data, error } = await supabase.from("duo_data").select("key, value");
    if (!error && Array.isArray(data)) {
      for (const row of data) {
        applyCloudRecord(row.key, row.value);
      }
    }

    supabase
      .channel("duo_data_realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "duo_data" },
        (payload) => {
          const row = payload.new as { key?: string; value?: unknown } | undefined;
          if (row?.key) {
            applyCloudRecord(row.key, row.value);
          }
        }
      )
      .subscribe();
  } catch {
    // ignore offline
  }
}

onMounted(() => {
  window.addEventListener("keydown", handleKeydown);
  checkForAppUpdate();
  initCloudSync();

  const savedMembers = localStorage.getItem(STORAGE_MEMBERS_KEY);
  if (savedMembers) {
    try {
      const parsed = JSON.parse(savedMembers);
      if (Array.isArray(parsed) && parsed.length === 2) members.value = parsed;
    } catch {
      // ignore
    }
  }

  const savedCurrent = localStorage.getItem(STORAGE_CURRENT_KEY);
  if (savedCurrent === "user_a" || savedCurrent === "user_b") {
    currentKey.value = savedCurrent;
  }

  const savedExercises = localStorage.getItem(STORAGE_EXERCISES_KEY);
  if (savedExercises) {
    try {
      const parsed = JSON.parse(savedExercises);
      if (parsed?.user_a && parsed?.user_b) exercisesByUser.value = parsed;
    } catch {
      // ignore
    }
  }

  const savedTemplates = localStorage.getItem(STORAGE_TEMPLATES_KEY);
  if (savedTemplates) {
    try {
      const parsed = JSON.parse(savedTemplates);
      if (Array.isArray(parsed)) planTemplates.value = parsed;
    } catch {
      // ignore
    }
  }

  const savedLogs = localStorage.getItem(STORAGE_LOGS_KEY);
  if (savedLogs) {
    try {
      const parsed = JSON.parse(savedLogs);
      if (Array.isArray(parsed)) logs.value = parsed;
    } catch {
      // ignore
    }
  }

  const savedPlans = localStorage.getItem(STORAGE_PLANS_KEY);
  if (savedPlans) {
    try {
      const parsed = JSON.parse(savedPlans);
      if (Array.isArray(parsed)) plans.value = parsed;
    } catch {
      // ignore
    }
  }

  const savedPokes = localStorage.getItem(STORAGE_POKES_KEY);
  if (savedPokes) {
    try {
      const parsed = JSON.parse(savedPokes);
      if (parsed && typeof parsed === "object") pokes.value = parsed;
    } catch {
      // ignore
    }
  }

  const savedLife = localStorage.getItem(STORAGE_LIFE_KEY);
  if (savedLife) {
    try {
      const parsed = JSON.parse(savedLife);
      if (Array.isArray(parsed)) lifeRecords.value = parsed;
    } catch {
      // ignore
    }
  }

  const savedBooks = localStorage.getItem(STORAGE_BOOKS_KEY);
  if (savedBooks) {
    try {
      const parsed = JSON.parse(savedBooks);
      if (Array.isArray(parsed)) books.value = parsed;
    } catch {
      // ignore
    }
  }

  const savedCalendarTasks = localStorage.getItem(STORAGE_CALENDAR_TASKS_KEY);
  if (savedCalendarTasks) {
    try {
      const parsed = JSON.parse(savedCalendarTasks);
      if (Array.isArray(parsed)) calendarTasks.value = parsed;
    } catch {
      // ignore
    }
  }

  const savedCatBreeds = localStorage.getItem(STORAGE_CAT_BREEDS_KEY);
  if (savedCatBreeds) {
    try {
      const parsed = JSON.parse(savedCatBreeds);
      if (parsed?.user_a && parsed?.user_b) catBreedByUser.value = parsed;
    } catch {
      // ignore
    }
  }

  if (myExercises.value.length > 0) {
    selectedExerciseId.value = myExercises.value[0].id;
    inputValue.value = myExercises.value[0].defaultVal;
  }
  window.addEventListener("click", closeBreedMenu);
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeydown);
  window.removeEventListener("click", closeBreedMenu);
});

function selectMember(key: "user_a" | "user_b") {
  currentKey.value = key;
  localStorage.setItem(STORAGE_CURRENT_KEY, key);
  const firstEx = exercisesByUser.value[key]?.[0];
  if (firstEx) {
    selectedExerciseId.value = firstEx.id;
    inputValue.value = firstEx.defaultVal;
  }
}

function switchMember() {
  currentKey.value = null;
  localStorage.removeItem(STORAGE_CURRENT_KEY);
}

function startEditName() {
  if (!currentMember.value) return;
  editingNameInput.value = currentMember.value.name;
  isEditingName.value = true;
}

function saveEditName() {
  const trimmed = editingNameInput.value.trim();
  if (!trimmed || !currentMember.value) return;
  members.value = members.value.map((m) =>
    m.key === currentMember.value?.key ? { ...m, name: trimmed } : m
  );
  saveMembersToStorage();
  isEditingName.value = false;
}

function shiftDate(days: number) {
  const d = new Date(selectedDate.value + "T00:00:00");
  d.setDate(d.getDate() + days);
  selectedDate.value = formatDate(d);
}

function resetToToday() {
  selectedDate.value = todayStr;
}

function chooseExercise(ex: ExerciseItem) {
  selectedExerciseId.value = ex.id;
  inputValue.value = ex.defaultVal;
}

function addQuickValue(delta: number) {
  inputValue.value = Math.max(1, (Number(inputValue.value) || 0) + delta);
}

function saveLogsToStorage() {
  localStorage.setItem(STORAGE_LOGS_KEY, JSON.stringify(logs.value));
  syncToCloud(STORAGE_LOGS_KEY, logs.value);
}

function savePlansToStorage() {
  localStorage.setItem(STORAGE_PLANS_KEY, JSON.stringify(plans.value));
  syncToCloud(STORAGE_PLANS_KEY, plans.value);
}

function saveExercisesToStorage() {
  localStorage.setItem(STORAGE_EXERCISES_KEY, JSON.stringify(exercisesByUser.value));
  syncToCloud(STORAGE_EXERCISES_KEY, exercisesByUser.value);
}

function saveTemplatesToStorage() {
  localStorage.setItem(STORAGE_TEMPLATES_KEY, JSON.stringify(planTemplates.value));
  syncToCloud(STORAGE_TEMPLATES_KEY, planTemplates.value);
}

function saveLifeToStorage() {
  localStorage.setItem(STORAGE_LIFE_KEY, JSON.stringify(lifeRecords.value));
  syncToCloud(STORAGE_LIFE_KEY, lifeRecords.value);
}

function submitEntry() {
  if (!currentKey.value || !inputValue.value || inputValue.value <= 0 || !selectedExercise.value) return;

  if (entryMode.value === "log") {
    const newLog: WorkoutLog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userKey: currentKey.value,
      exerciseId: selectedExercise.value.id,
      exerciseName: selectedExercise.value.name,
      category: selectedExercise.value.category,
      unit: selectedExercise.value.unit,
      sets: Math.max(1, Number(inputSets.value) || 1),
      value: Number(inputValue.value),
      note: inputNote.value.trim(),
      date: selectedDate.value,
      createdAt: Date.now(),
    };
    logs.value.unshift(newLog);
    saveLogsToStorage();
    inputNote.value = "";
    triggerToast("已记录一次运动");
  } else {
    const targetDates: string[] = [];
    const base = new Date(selectedDate.value + "T00:00:00");
    if (planRepeat.value === "once") {
      targetDates.push(selectedDate.value);
    } else if (planRepeat.value === "daily") {
      for (let i = 0; i < 7; i++) {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        targetDates.push(formatDate(d));
      }
    } else if (planRepeat.value === "workday") {
      for (let i = 0; i < 14; i++) {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        const wd = d.getDay();
        if (wd >= 1 && wd <= 5) targetDates.push(formatDate(d));
      }
    } else if (planRepeat.value === "weekend") {
      for (let i = 0; i < 28; i++) {
        const d = new Date(base);
        d.setDate(base.getDate() + i);
        const wd = d.getDay();
        if (wd === 0 || wd === 6) targetDates.push(formatDate(d));
      }
    }

    const now = Date.now();
    const newPlans: WorkoutPlan[] = targetDates.map((dStr, idx) => ({
      id: `plan-${now}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      userKey: currentKey.value!,
      exerciseId: selectedExercise.value!.id,
      exerciseName: selectedExercise.value!.name,
      category: selectedExercise.value!.category,
      unit: selectedExercise.value!.unit,
      sets: Math.max(1, Number(inputSets.value) || 1),
      value: Number(inputValue.value),
      date: dStr,
      completed: false,
      createdAt: now + idx,
    }));
    plans.value = [...newPlans, ...plans.value];
    savePlansToStorage();
    triggerToast(
      targetDates.length > 1
        ? `已批量添加 ${targetDates.length} 天运动计划`
        : "已添加到运动计划"
    );
  }
}

// 动作库管理
function openExerciseModal() {
  resetExForm();
  showExerciseModal.value = true;
}

function resetExForm() {
  editingExId.value = null;
  exFormName.value = "";
  exFormCategory.value = "力量";
  exFormUnit.value = "次";
  exFormDefaultVal.value = 20;
}

function startEditExercise(ex: ExerciseItem) {
  editingExId.value = ex.id;
  exFormName.value = ex.name;
  exFormCategory.value = ex.category;
  exFormUnit.value = ex.unit;
  exFormDefaultVal.value = ex.defaultVal;
}

function saveExerciseForm() {
  if (!currentKey.value) return;
  const name = exFormName.value.trim();
  const unit = exFormUnit.value.trim() || "次";
  const defaultVal = Math.max(1, Number(exFormDefaultVal.value) || 1);
  if (!name) return;

  const list = exercisesByUser.value[currentKey.value];
  if (editingExId.value) {
    exercisesByUser.value[currentKey.value] = list.map((ex) =>
      ex.id === editingExId.value
        ? { ...ex, name, category: exFormCategory.value, unit, defaultVal }
        : ex
    );
    triggerToast("已更新动作");
  } else {
    const newEx: ExerciseItem = {
      id: `ex-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      category: exFormCategory.value,
      unit,
      defaultVal,
    };
    exercisesByUser.value[currentKey.value] = [...list, newEx];
    selectedExerciseId.value = newEx.id;
    inputValue.value = newEx.defaultVal;
    triggerToast("已添加新动作");
  }
  saveExercisesToStorage();
  resetExForm();
}

function deleteExercise(id: string) {
  if (!currentKey.value) return;
  const list = exercisesByUser.value[currentKey.value];
  if (list.length <= 1) {
    triggerToast("至少保留一个动作");
    return;
  }
  exercisesByUser.value[currentKey.value] = list.filter((ex) => ex.id !== id);
  saveExercisesToStorage();
  if (selectedExerciseId.value === id) {
    const first = exercisesByUser.value[currentKey.value][0];
    selectedExerciseId.value = first.id;
    inputValue.value = first.defaultVal;
  }
  triggerToast("已删除动作");
}

// 计划模版
function importTemplate(tpl: PlanTemplate) {
  if (!currentKey.value) return;
  const now = Date.now();
  const newPlans: WorkoutPlan[] = tpl.items.map((item, idx) => ({
    id: `plan-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    userKey: currentKey.value!,
    exerciseId: `tpl-ex-${idx}`,
    exerciseName: item.exerciseName,
    category: item.category,
    unit: item.unit,
    sets: item.sets,
    value: item.value,
    date: selectedDate.value,
    completed: false,
    createdAt: now + idx,
  }));
  plans.value = [...newPlans, ...plans.value];
  savePlansToStorage();
  showTemplateModal.value = false;
  triggerToast(`已导入模版：${tpl.name}`);
}

function saveCurrentPlansAsTemplate() {
  const name = newTemplateName.value.trim();
  if (!name || myDatePlans.value.length === 0) return;
  const newTpl: PlanTemplate = {
    id: `tpl-${Date.now()}`,
    name,
    items: myDatePlans.value.map((p) => ({
      exerciseName: p.exerciseName,
      category: (p.category as ExerciseCategory) || "力量",
      unit: p.unit,
      sets: p.sets,
      value: p.value,
    })),
  };
  planTemplates.value.unshift(newTpl);
  saveTemplatesToStorage();
  newTemplateName.value = "";
  triggerToast("已保存为新模版");
}

function deleteTemplate(id: string) {
  planTemplates.value = planTemplates.value.filter((t) => t.id !== id);
  saveTemplatesToStorage();
}

// 原地编辑记录
function startEditLog(log: WorkoutLog) {
  editingLogId.value = log.id;
  editLogValue.value = log.value;
  editLogSets.value = log.sets;
  editLogNote.value = log.note;
}

function saveEditLog(id: string) {
  if (!editLogValue.value || editLogValue.value <= 0) return;
  logs.value = logs.value.map((l) =>
    l.id === id
      ? {
          ...l,
          value: Number(editLogValue.value),
          sets: Math.max(1, Number(editLogSets.value) || 1),
          note: editLogNote.value.trim(),
        }
      : l
  );
  saveLogsToStorage();
  editingLogId.value = null;
  triggerToast("已更新运动记录");
}

function cancelEditLog() {
  editingLogId.value = null;
}

function deleteLog(id: string) {
  logs.value = logs.value.filter((l) => l.id !== id);
  saveLogsToStorage();
}

function toggleLikeLog(id: string) {
  let nowLiked = false;
  logs.value = logs.value.map((l) => {
    if (l.id === id) {
      nowLiked = !l.likedByPartner;
      return { ...l, likedByPartner: nowLiked };
    }
    return l;
  });
  saveLogsToStorage();
  if (nowLiked) triggerToast("已给 TA 送出小红心");
}

function pokePartner() {
  if (!partnerMember.value || !currentMember.value) return;
  pokes.value = {
    ...pokes.value,
    [partnerMember.value.key]: {
      fromName: currentMember.value.name,
      date: todayStr,
    },
  };
  localStorage.setItem(STORAGE_POKES_KEY, JSON.stringify(pokes.value));
  triggerToast(`已戳一下 ${partnerMember.value.name}`);
}

function dismissPoke() {
  if (!currentKey.value) return;
  const copy = { ...pokes.value };
  delete copy[currentKey.value];
  pokes.value = copy;
  localStorage.setItem(STORAGE_POKES_KEY, JSON.stringify(pokes.value));
}

// 计划打钩 / 取消打钩（支持防误触）
function togglePlan(plan: WorkoutPlan) {
  if (!currentKey.value) return;
  if (!plan.completed) {
    plans.value = plans.value.map((p) =>
      p.id === plan.id ? { ...p, completed: true } : p
    );
    savePlansToStorage();

    const newLog: WorkoutLog = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userKey: currentKey.value,
      exerciseId: plan.exerciseId,
      exerciseName: plan.exerciseName,
      category: plan.category,
      unit: plan.unit,
      sets: plan.sets,
      value: plan.value,
      note: "完成计划",
      date: plan.date,
      createdAt: Date.now(),
      linkedPlanId: plan.id,
    };
    logs.value.unshift(newLog);
    saveLogsToStorage();
    triggerToast(`已完成计划：${plan.exerciseName}`);
  } else {
    // 取消打钩并移除关联的运动记录
    plans.value = plans.value.map((p) =>
      p.id === plan.id ? { ...p, completed: false } : p
    );
    savePlansToStorage();
    logs.value = logs.value.filter((l) => l.linkedPlanId !== plan.id);
    saveLogsToStorage();
    triggerToast(`已取消完成：${plan.exerciseName}`);
  }
}

function deletePlan(id: string) {
  plans.value = plans.value.filter((p) => p.id !== id);
  savePlansToStorage();
}

function completeAllPlans() {
  const pending = myDatePlans.value.filter((p) => !p.completed);
  if (pending.length === 0 || !currentKey.value) return;
  const pendingIds = new Set(pending.map((p) => p.id));
  plans.value = plans.value.map((p) =>
    pendingIds.has(p.id) ? { ...p, completed: true } : p
  );
  savePlansToStorage();

  const now = Date.now();
  const newLogs: WorkoutLog[] = pending.map((plan, idx) => ({
    id: `${now}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
    userKey: currentKey.value!,
    exerciseId: plan.exerciseId,
    exerciseName: plan.exerciseName,
    category: plan.category,
    unit: plan.unit,
    sets: plan.sets,
    value: plan.value,
    note: "完成计划",
    date: plan.date,
    createdAt: now + idx,
    linkedPlanId: plan.id,
  }));
  logs.value = [...newLogs, ...logs.value];
  saveLogsToStorage();
  triggerToast(`已全部完成 ${pending.length} 项计划`);
}

function clearDatePlans() {
  plans.value = plans.value.filter(
    (p) => !(p.userKey === currentKey.value && p.date === selectedDate.value)
  );
  savePlansToStorage();
  triggerToast("已清空当日计划");
}

// 其他生活模块新增/删除
function addLifeRecord() {
  if (!currentKey.value || activeTab.value === "home" || activeTab.value === "sport" || activeTab.value === "calendar" || activeTab.value === "reading") return;
  const title = lifeTitle.value.trim();
  if (!title) return;
  const newRec: LifeRecord = {
    id: `life-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userKey: currentKey.value,
    tab: activeTab.value,
    title,
    detail: lifeDetail.value.trim(),
    amount: lifeAmount.value,
    date: selectedDate.value,
    createdAt: Date.now(),
  };
  lifeRecords.value.unshift(newRec);
  saveLifeToStorage();
  lifeTitle.value = "";
  lifeDetail.value = "";
  lifeAmount.value = undefined;
  triggerToast("已保存记录");
}

function deleteLifeRecord(id: string) {
  lifeRecords.value = lifeRecords.value.filter((r) => r.id !== id);
  saveLifeToStorage();
}

function exportBackup() {
  const data = {
    members: members.value,
    exercisesByUser: exercisesByUser.value,
    planTemplates: planTemplates.value,
    plans: plans.value,
    logs: logs.value,
    lifeRecords: lifeRecords.value,
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `duo-lifes-backup-${todayStr}.json`;
  a.click();
  URL.revokeObjectURL(url);
  triggerToast("已导出数据备份");
}

function getCategoryStyle(category: string) {
  switch (category) {
    case "力量":
      return "bg-pink-50 text-pink-600 border-pink-200/70";
    case "有氧":
      return "bg-sky-50 text-sky-600 border-sky-200/70";
    case "核心":
      return "bg-orange-50 text-orange-600 border-orange-200/70";
    default:
      return "bg-teal-50 text-teal-600 border-teal-200/70";
  }
}

function getDuoHeatmapColor(myCount = 0, partnerCount = 0) {
  if (myCount > 0 && partnerCount > 0) {
    return "bg-purple-300 text-purple-950 font-semibold shadow-xs";
  }
  if (myCount > 0 || partnerCount > 0) {
    return "bg-emerald-200 text-emerald-900 font-medium";
  }
  return "bg-slate-100 text-slate-400";
}
</script>

<template>
  <Transition name="fade" mode="out-in">
    <!-- 身份选择界面 -->
    <div
      v-if="!currentMember"
      key="welcome"
      class="min-h-screen bg-gradient-to-br from-pink-50 via-white to-sky-50 flex flex-col items-center justify-center p-6 text-slate-800"
    >
      <div
        class="w-full max-w-md bg-white/90 backdrop-blur rounded-3xl shadow-lg shadow-pink-100/70 border border-pink-100 p-8 text-center animate-pop-in"
      >
        <div class="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-300 to-sky-300 text-white mb-4 shadow-sm">
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">OurDays</h1>
        <p class="mt-2 text-sm text-slate-500">选择你的身份，开启我们的日常记录</p>

        <div class="mt-8 grid grid-cols-2 gap-4">
          <button
            v-for="member in members"
            :key="member.key"
            @click="selectMember(member.key)"
            class="group flex flex-col items-center p-6 rounded-2xl border border-pink-100 bg-white hover:border-sky-200 hover:shadow-md hover:-translate-y-1 active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <div
              :class="[
                member.color,
                member.ringColor,
                'w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-sm ring-4 group-hover:scale-110 transition-transform duration-200 overflow-hidden',
              ]"
            >
              <img v-if="member.avatar" :src="member.avatar" :alt="member.name" class="w-full h-full object-cover" />
              <span v-else>{{ member.name.slice(0, 1).toUpperCase() }}</span>
            </div>
            <span class="mt-3 font-semibold text-slate-800">{{ member.name }}</span>
            <span class="mt-1 text-xs text-slate-400 group-hover:text-slate-600 transition-colors">
              点击进入 &rarr;
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- 主界面（含左侧任务栏） -->
    <div
      v-else
      key="dashboard"
      :class="['min-h-screen bg-gradient-to-br text-slate-800 flex flex-col transition-colors duration-500', getTabBgClass(activeTab)]"
    >
      <!-- 顶部栏 -->
      <header class="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-pink-100/80 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-pink-300 to-sky-300 text-white flex items-center justify-center shadow-xs">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
          <span class="text-lg font-bold tracking-tight text-slate-900">OurDays</span>
          <span class="text-[11px] px-2 py-0.5 rounded-full bg-pink-50 text-pink-500 font-medium border border-pink-100">
            v{{ appVersion }}
          </span>
        </div>

        <!-- 日期选择器 -->
        <div class="flex items-center gap-1.5 bg-white/90 p-1 rounded-xl border border-sky-100 shadow-2xs">
          <button
            @click="shiftDate(-1)"
            class="px-2 py-1 text-xs text-slate-600 hover:bg-sky-50 rounded-lg transition cursor-pointer"
            title="前一天"
          >
            &larr;
          </button>
          <input
            v-model="selectedDate"
            type="date"
            class="bg-transparent text-xs font-semibold text-slate-700 px-1.5 py-0.5 focus:outline-none cursor-pointer"
          />
          <button
            @click="shiftDate(1)"
            class="px-2 py-1 text-xs text-slate-600 hover:bg-sky-50 rounded-lg transition cursor-pointer"
            title="后一天"
          >
            &rarr;
          </button>
          <button
            v-if="!isToday"
            @click="resetToToday"
            class="ml-1 px-2 py-1 text-[11px] font-medium bg-sky-400 text-white rounded-lg hover:bg-sky-500 transition cursor-pointer"
          >
            回今天
          </button>
        </div>

        <div class="flex items-center gap-3">
          <div class="flex items-center gap-2">
            <button
              @click="showAvatarModal = true"
              :class="[
                currentMember.color,
                'w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-xs overflow-hidden hover:ring-2 hover:ring-pink-300 transition cursor-pointer',
              ]"
              title="点击自定义头像"
            >
              <img v-if="currentMember.avatar" :src="currentMember.avatar" :alt="currentMember.name" class="w-full h-full object-cover" />
              <span v-else>{{ currentMember.name.slice(0, 1).toUpperCase() }}</span>
            </button>

            <template v-if="isEditingName">
              <input
                v-model="editingNameInput"
                @keyup.enter="saveEditName"
                @keyup.esc="isEditingName = false"
                type="text"
                maxlength="16"
                class="px-2 py-1 text-sm border border-pink-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-200 w-28"
                autofocus
              />
              <button
                @click="saveEditName"
                class="text-xs px-2.5 py-1 bg-pink-400 text-white rounded-lg hover:bg-pink-500 active:scale-95 transition cursor-pointer"
              >
                保存
              </button>
            </template>
            <template v-else>
              <span class="text-sm font-semibold text-slate-700">{{ currentMember.name }}</span>
              <button
                @click="startEditName"
                class="text-xs text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                改名
              </button>
              <button
                @click="showAvatarModal = true"
                class="text-xs text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                换头像
              </button>
            </template>
          </div>

          <div class="h-4 w-px bg-slate-200"></div>

          <button
            @click="exportBackup"
            class="text-xs px-3 py-1.5 rounded-lg border border-sky-100 bg-white text-slate-600 hover:bg-sky-50 active:scale-95 transition cursor-pointer"
            title="导出 JSON 备份"
          >
            备份
          </button>

          <button
            @click="switchMember"
            class="text-xs px-3 py-1.5 rounded-lg border border-pink-100 bg-white text-slate-600 hover:bg-pink-50 active:scale-95 transition cursor-pointer"
          >
            切换身份
          </button>
        </div>
      </header>

      <!-- 轻提示 -->
      <Transition name="toast">
        <div
          v-if="showToast"
          class="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 text-white text-sm font-medium shadow-lg"
        >
          <span class="w-2 h-2 rounded-full bg-orange-400"></span>
          <span>{{ toastMessage }}</span>
        </div>
      </Transition>

      <!-- 主体：左侧任务栏 + 右侧内容区 -->
      <div class="flex-1 flex max-w-7xl w-full mx-auto">
        <!-- 电脑端左侧任务栏 -->
        <aside class="hidden md:flex w-44 shrink-0 p-4 border-r border-pink-100/70 bg-white/50 backdrop-blur-xs flex-col gap-1.5">
          <button
            v-for="item in navItems"
            :key="item.id"
            @click="activeTab = item.id"
            :class="[
              activeTab === item.id
                ? 'bg-white text-slate-900 font-semibold shadow-2xs border border-pink-200/60'
                : 'text-slate-600 hover:bg-white/80 hover:text-slate-900 border border-transparent',
              'flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-150 cursor-pointer text-left',
            ]"
          >
            <span class="text-base">{{ item.icon }}</span>
            <span>{{ item.label }}</span>
          </button>
        </aside>

        <!-- 手机端底部导航栏 -->
        <nav class="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-pink-100 px-2 py-1.5 flex items-center justify-around shadow-sm">
          <button
            v-for="item in navItems"
            :key="item.id"
            @click="activeTab = item.id"
            :class="[
              activeTab === item.id
                ? 'text-pink-500 font-semibold'
                : 'text-slate-500',
              'flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[11px] transition cursor-pointer',
            ]"
          >
            <span class="text-base leading-none">{{ item.icon }}</span>
            <span>{{ item.label }}</span>
          </button>
        </nav>

        <!-- 右侧内容区 -->
        <main class="flex-1 p-4 md:p-6 pb-24 md:pb-6 overflow-y-auto">
          <!-- 发现新版本自动更新横幅 -->
          <Transition name="fade">
            <div
              v-if="availableUpdate"
              class="mb-4 bg-gradient-to-r from-sky-50 to-pink-50 border border-sky-200 rounded-2xl px-5 py-3 flex items-center justify-between shadow-xs"
            >
              <span class="text-sm text-slate-700">
                🎉 发现新版本 <strong class="text-sky-600">v{{ availableUpdate.version }}</strong>，点击即可自动更新
              </span>
              <button
                @click="installAppUpdate"
                :disabled="isUpdating"
                class="text-xs px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-sky-400 to-pink-400 text-white font-medium hover:from-sky-500 hover:to-pink-500 transition cursor-pointer disabled:opacity-60"
              >
                {{ isUpdating ? '正在更新...' : '立即更新' }}
              </button>
            </div>
          </Transition>
          <!-- 收到对方的戳一戳提醒横幅 -->
          <Transition name="fade">
            <div
              v-if="myUnreadPoke"
              class="mb-6 bg-gradient-to-r from-pink-50 to-sky-50 border border-pink-200/80 rounded-2xl px-5 py-3 flex items-center justify-between shadow-xs"
            >
              <div class="flex items-center gap-2.5 text-sm text-slate-700">
                <span class="text-base">💕</span>
                <span>
                  <strong class="font-semibold text-pink-600">{{ myUnreadPoke.fromName }}</strong>
                  戳了戳你：今天记得一起动一动哦！
                </span>
              </div>
              <button
                @click="dismissPoke"
                class="text-xs px-3 py-1 rounded-lg bg-white text-pink-500 border border-pink-200 hover:bg-pink-50 transition cursor-pointer"
              >
                知道啦
              </button>
            </div>
          </Transition>

          <!-- 1. 首页 -->
          <div v-if="activeTab === 'home'" class="space-y-6">
            <div class="bg-white/90 rounded-2xl border border-pink-100 p-6 shadow-xs space-y-5">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 class="text-lg font-bold text-slate-900">欢迎回来，{{ currentMember.name }}</h2>
                  <p class="text-xs text-slate-500 mt-1">今天也要和 {{ partnerMember?.name }} 一起好好生活呀</p>
                </div>
                <span class="text-xs px-2.5 py-1 rounded-full bg-pink-50 text-pink-500 font-medium">
                  {{ currentYearPrefix }} 年度总览
                </span>
              </div>

              <!-- 当年核心数据放大明显展示 -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  @click="activeTab = 'sport'"
                  class="rounded-2xl bg-sky-50/70 border border-sky-100 p-4 text-left hover:bg-sky-50 transition cursor-pointer"
                >
                  <div class="text-xs text-sky-600/80 font-medium">⚡ 当年运动天数</div>
                  <div class="mt-2 flex items-baseline gap-1.5">
                    <span class="text-3xl font-extrabold text-sky-500">{{ yearSportDays }}</span>
                    <span class="text-xs text-slate-400">天</span>
                  </div>
                </button>

                <button
                  @click="activeTab = 'reading'"
                  class="rounded-2xl bg-amber-50/70 border border-amber-100 p-4 text-left hover:bg-amber-50 transition cursor-pointer"
                >
                  <div class="text-xs text-amber-600/80 font-medium">📖 当年阅读天数</div>
                  <div class="mt-2 flex items-baseline gap-1.5">
                    <span class="text-3xl font-extrabold text-amber-500">{{ yearReadingDays }}</span>
                    <span class="text-xs text-slate-400">天</span>
                  </div>
                </button>

                <button
                  @click="activeTab = 'finance'"
                  class="rounded-2xl bg-pink-50/70 border border-pink-100 p-4 text-left hover:bg-pink-50 transition cursor-pointer"
                >
                  <div class="text-xs text-pink-600/80 font-medium">💰 当年消费总数</div>
                  <div class="mt-2 flex items-baseline gap-1">
                    <span class="text-3xl font-extrabold text-pink-500">¥{{ yearFinanceTotal }}</span>
                  </div>
                </button>
              </div>
            </div>


            <!-- 双人 3D 桌面宠物小猫养成区（左：RmmR 小公猫，右：YmmY 小母猫） -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                v-for="catUser in ([{ key: 'user_a', label: '♂ 公猫', gender: 'male' }, { key: 'user_b', label: '♀ 母猫', gender: 'female' }] as const)"
                :key="catUser.key"
                :class="[
                  getCatMood(catUser.key) === 'happy'
                    ? (catUser.gender === 'female' ? 'border-pink-200 bg-gradient-to-b from-white to-pink-50/70' : 'border-sky-200 bg-gradient-to-b from-white to-sky-50/70')
                    : getCatMood(catUser.key) === 'normal'
                    ? 'border-slate-200 bg-white/95'
                    : 'border-slate-300 bg-gradient-to-b from-slate-100/90 to-stone-100/90',
                  'rounded-2xl border p-3 shadow-xs flex flex-col gap-2 transition-colors duration-500',
                ]"
              >
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span class="text-sm font-bold text-slate-900">
                      {{ members.find((m) => m.key === catUser.key)?.name }} 的小猫
                    </span>
                    <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">
                      {{ catUser.label }}
                    </span>

                    <!-- 精致胶囊式小猫品种选择器 -->
                    <div class="relative" @click.stop>
                      <button
                        type="button"
                        @click="openBreedMenuUser = openBreedMenuUser === catUser.key ? null : catUser.key"
                        :class="[
                          catUser.gender === 'female'
                            ? 'border-pink-200/90 bg-pink-50/70 text-pink-700 hover:bg-pink-100/80'
                            : 'border-sky-200/90 bg-sky-50/70 text-sky-700 hover:bg-sky-100/80',
                          'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-medium shadow-2xs transition cursor-pointer',
                        ]"
                        title="更换小猫品种"
                      >
                        <span
                          class="w-2.5 h-2.5 rounded-full flex items-center justify-center ring-1 ring-black/10 shrink-0"
                          :style="{ backgroundColor: getCatBreedMeta(catBreedByUser[catUser.key]).furHex }"
                        >
                          <span
                            class="w-1 h-1 rounded-full"
                            :style="{ backgroundColor: getCatBreedMeta(catBreedByUser[catUser.key]).eyeHex }"
                          ></span>
                        </span>
                        <span>{{ getCatBreedMeta(catBreedByUser[catUser.key]).label }}</span>
                        <svg
                          :class="[
                            openBreedMenuUser === catUser.key ? 'rotate-180' : '',
                            'w-3 h-3 opacity-70 transition-transform duration-200',
                          ]"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fill-rule="evenodd"
                            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                            clip-rule="evenodd"
                          />
                        </svg>
                      </button>

                      <Transition name="fade">
                        <div
                          v-if="openBreedMenuUser === catUser.key"
                          class="absolute left-0 top-full mt-1.5 z-30 w-48 p-1.5 rounded-2xl bg-white/95 backdrop-blur-md border border-pink-100/90 shadow-lg shadow-slate-200/70 grid grid-cols-2 gap-1"
                        >
                          <button
                            v-for="opt in catBreedOptions"
                            :key="opt.id"
                            type="button"
                            @click="setUserCatBreed(catUser.key, opt.id)"
                            :class="[
                              catBreedByUser[catUser.key] === opt.id
                                ? (catUser.gender === 'female'
                                    ? 'bg-pink-50 text-pink-700 border-pink-200 font-semibold'
                                    : 'bg-sky-50 text-sky-700 border-sky-200 font-semibold')
                                : 'bg-transparent text-slate-600 border-transparent hover:bg-slate-50',
                              'flex items-center gap-1.5 px-2 py-1.5 rounded-xl border text-[11px] transition cursor-pointer text-left',
                            ]"
                          >
                            <span
                              class="w-3 h-3 rounded-full flex items-center justify-center ring-1 ring-black/10 shrink-0"
                              :style="{ backgroundColor: opt.furHex }"
                            >
                              <span
                                class="w-1.5 h-1.5 rounded-full"
                                :style="{ backgroundColor: opt.eyeHex }"
                              ></span>
                            </span>
                            <span class="truncate">{{ opt.label }}</span>
                          </button>
                        </div>
                      </Transition>
                    </div>
                  </div>
                  <span
                    :class="[
                      getCatMood(catUser.key) === 'happy'
                        ? 'bg-pink-100 text-pink-600'
                        : getCatMood(catUser.key) === 'normal'
                        ? 'bg-sky-100 text-sky-600'
                        : 'bg-slate-200 text-slate-600',
                      'text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0',
                    ]"
                  >
                    {{ getCatMood(catUser.key) === 'happy' ? '干净粘人' : getCatMood(catUser.key) === 'normal' ? '傲娇待喂' : '脏兮兮饿扁了' }}
                  </span>
                </div>

                <!-- Three.js 实时 3D 桌面宠物渲染区 -->
                <div class="rounded-xl bg-white/60 border border-slate-100 overflow-hidden">
                  <CatPet3D
                    :breed="catBreedByUser[catUser.key]"
                    :mood="getCatMood(catUser.key)"
                    :gender="catUser.gender"
                    :action-seq="catActionByUser[catUser.key].seq"
                    :action-type="catActionByUser[catUser.key].type"
                    @pet="petUserCat(catUser.key)"
                  />
                </div>

                <!-- 气泡台词与舒适度 -->
                <div class="space-y-1.5">
                  <p class="text-[11px] text-slate-600 bg-white/80 rounded-lg px-2.5 py-1 border border-slate-100 truncate">
                    💬
                    {{
                      catTalkByUser[catUser.key] ||
                      (getCatMood(catUser.key) === 'happy'
                        ? '主人坚持运动，本喵干净又开心，快来摸摸我~'
                        : getCatMood(catUser.key) === 'normal'
                        ? '再多运动一次，本喵就给你翻肚皮哦！'
                        : '好几天没运动啦！本喵饿得脏兮兮的，快去运动赚猫粮！')
                    }}
                  </p>

                  <div class="flex items-center gap-2">
                    <span class="text-[11px] text-slate-400">舒适度</span>
                    <div class="flex-1 h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                      <div
                        :class="[getCatMood(catUser.key) === 'hungry' ? 'bg-slate-400' : (catUser.gender === 'female' ? 'bg-pink-400' : 'bg-sky-400'), 'h-full transition-all duration-500']"
                        :style="{ width: `${getCatComfort(catUser.key)}%` }"
                      ></div>
                    </div>
                    <span class="text-[11px] font-semibold text-slate-500">{{ getCatComfort(catUser.key) }}%</span>
                  </div>
                </div>

                <div class="flex items-center justify-between pt-1.5 border-t border-slate-100">
                  <span class="text-[11px] text-slate-500">
                    猫粮库存：<strong class="text-amber-500">{{ getCatFoodGrams(catUser.key) }}g</strong>
                  </span>
                  <div class="flex gap-1.5">
                    <button
                      @click="petUserCat(catUser.key)"
                      class="text-[11px] px-2.5 py-0.5 rounded-lg bg-pink-50 text-pink-600 hover:bg-pink-100 active:scale-95 transition cursor-pointer"
                    >
                      摸摸头
                    </button>
                    <button
                      @click="feedUserCat(catUser.key)"
                      class="text-[11px] px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-600 hover:bg-amber-100 active:scale-95 transition cursor-pointer"
                    >
                      喂小鱼干
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 当天、当周、当月、当年汇总卡片（点击查看消费明细） -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button
                v-for="card in homeSummaryCards"
                :key="card.label"
                @click="homeDetailRange = homeDetailRange === card.rangeKey ? null : card.rangeKey"
                :class="[
                  homeDetailRange === card.rangeKey ? 'ring-2 ring-pink-300 border-pink-200' : 'border-sky-100 hover:border-pink-200',
                  'bg-white/90 rounded-2xl border p-4 shadow-xs text-left transition cursor-pointer',
                ]"
              >
                <div class="flex items-center justify-between text-xs font-medium text-slate-400">
                  <span>{{ card.label }}</span>
                  <span class="text-[10px] text-pink-400">明细 &rarr;</span>
                </div>
                <div class="mt-2 flex items-baseline justify-between">
                  <span class="text-lg font-bold text-sky-500">{{ card.sport }} <span class="text-[11px] font-normal text-slate-400">天运动</span></span>
                  <span class="text-sm font-bold text-pink-500">¥{{ card.finance }}</span>
                </div>
              </button>
            </div>

            <!-- 首页点击卡片展开的个人消费明细 -->
            <div v-if="homeDetailRange" class="bg-white/90 rounded-2xl border border-pink-100 p-5 shadow-xs">
              <div class="flex items-center justify-between mb-3">
                <h4 class="text-sm font-semibold text-slate-800">
                  {{ currentMember.name }} 的消费明细（{{ homeSummaryCards.find(c => c.rangeKey === homeDetailRange)?.label }}）
                </h4>
                <button @click="homeDetailRange = null" class="text-xs text-slate-400 hover:text-slate-600 cursor-pointer">收起</button>
              </div>
              <div v-if="homeDetailRecords.length === 0" class="text-xs text-slate-400 py-3 text-center">该时间段暂无消费记录</div>
              <ul v-else class="space-y-1.5 max-h-48 overflow-y-auto">
                <li v-for="rec in homeDetailRecords" :key="rec.id" class="flex items-center justify-between text-xs bg-pink-50/40 px-3 py-2 rounded-lg">
                  <span><strong class="text-slate-700">{{ rec.title }}</strong> <span class="text-slate-400 ml-1">{{ rec.date }}</span></span>
                  <span class="font-bold text-pink-500">¥{{ rec.amount ?? 0 }}</span>
                </li>
              </ul>
            </div>

            <!-- 多维度趋势图表（支持切换其他周/月/年） -->
            <div class="bg-white/90 rounded-2xl border border-pink-100 p-6 shadow-xs">
              <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div class="flex items-center gap-3">
                  <h3 class="text-base font-semibold text-slate-900">运动与消费趋势</h3>
                  <div class="inline-flex bg-slate-100 p-0.5 rounded-lg text-xs">
                    <button
                      @click="homeChartMode = 'week'"
                      :class="[homeChartMode === 'week' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500', 'px-2.5 py-1 rounded-md transition cursor-pointer']"
                    >
                      周
                    </button>
                    <button
                      @click="homeChartMode = 'month'"
                      :class="[homeChartMode === 'month' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500', 'px-2.5 py-1 rounded-md transition cursor-pointer']"
                    >
                      月
                    </button>
                    <button
                      @click="homeChartMode = 'year'"
                      :class="[homeChartMode === 'year' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500', 'px-2.5 py-1 rounded-md transition cursor-pointer']"
                    >
                      年
                    </button>
                  </div>
                </div>

                <div class="flex items-center gap-2">
                  <button
                    @click="shiftHomeAnchor(-1)"
                    class="px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
                  >
                    &larr;
                  </button>
                  <span class="text-xs font-semibold text-slate-700 min-w-24 text-center">
                    {{ homeAnchorLabel }}
                  </span>
                  <button
                    @click="shiftHomeAnchor(1)"
                    class="px-2.5 py-1 text-xs bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
                  >
                    &rarr;
                  </button>
                </div>
              </div>

              <!-- 1. 运动与阅读打卡状态图（按天） -->
              <div class="mb-6 pb-5 border-b border-slate-100">
                <div class="flex items-center justify-between mb-3">
                  <span class="text-xs font-medium text-slate-500">运动 &amp; 阅读打卡（按天）</span>
                  <div class="flex items-center gap-3 text-[11px] text-slate-400">
                    <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block"></span>运动</span>
                    <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span>阅读</span>
                  </div>
                </div>
                <div class="flex gap-1.5">
                  <div
                    v-for="bar in homeChartBars"
                    :key="`dot-${bar.label}`"
                    class="flex-1 flex flex-col items-center gap-1.5"
                    :title="`${bar.label}：运动 ${bar.sport} 天，阅读 ${bar.reading} 天`"
                  >
                    <div
                      :class="[
                        bar.sport > 0 ? 'bg-sky-400 shadow-2xs' : 'bg-slate-100',
                        'w-3 h-3 rounded-full transition-colors',
                      ]"
                    ></div>
                    <div
                      :class="[
                        bar.reading > 0 ? 'bg-amber-400 shadow-2xs' : 'bg-slate-100',
                        'w-3 h-3 rounded-full transition-colors',
                      ]"
                    ></div>
                  </div>
                </div>
              </div>

              <!-- 2. 个人消费折线图（带每日金额标注） -->
              <div class="relative h-40 pt-4 border-b border-slate-100">
                <svg
                  v-if="financeLinePoints"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  class="w-full h-36 overflow-visible"
                >
                  <polyline
                    fill="none"
                    stroke="#f472b6"
                    stroke-width="2"
                    vector-effect="non-scaling-stroke"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    :points="financeLinePoints"
                  />
                </svg>
                <!-- 数据点与金额标签 -->
                <div
                  v-for="pt in financeLineCoords"
                  :key="`pt-${pt.label}`"
                  class="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
                  :style="{ left: `${pt.x}%`, top: `${pt.y}%` }"
                >
                  <span
                    v-if="pt.finance > 0"
                    class="text-[10px] font-semibold text-pink-500 bg-white/85 px-1 rounded mb-0.5 whitespace-nowrap"
                  >
                    ¥{{ pt.finance }}
                  </span>
                  <span
                    :class="[
                      pt.finance > 0 ? 'bg-pink-500 ring-2 ring-pink-200' : 'bg-pink-200',
                      'w-2 h-2 rounded-full',
                    ]"
                  ></span>
                </div>
              </div>
              <div class="flex gap-1.5 mt-1.5 text-center">
                <span
                  v-for="bar in homeChartBars"
                  :key="bar.label"
                  class="flex-1 text-[10px] text-slate-400 truncate"
                >
                  {{ bar.label }}
                </span>
              </div>

              <div class="mt-3 flex items-center justify-end gap-4 text-[11px] text-slate-400">
                <span class="flex items-center gap-1.5">
                  <span class="w-3 h-0.5 bg-pink-400 inline-block"></span>{{ currentMember.name }}消费趋势（折线）
                </span>
              </div>
            </div>

          </div>

          <!-- 1.5 日历视图（含当日子任务） -->
          <div v-else-if="activeTab === 'calendar'" class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section class="lg:col-span-7 bg-white/90 rounded-2xl border border-violet-100 p-6 shadow-xs">
              <div class="flex items-center justify-between mb-4">
                <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
                  <span>📅</span>
                  <span>{{ currentMonthLabel }}</span>
                </h2>
                <div class="flex items-center gap-1.5">
                  <button
                    @click="shiftMonth(-1)"
                    class="px-2.5 py-1 text-xs bg-violet-50 text-violet-600 hover:bg-violet-100 rounded-lg transition cursor-pointer"
                  >
                    &larr; 上月
                  </button>
                  <button
                    @click="shiftMonth(1)"
                    class="px-2.5 py-1 text-xs bg-violet-50 text-violet-600 hover:bg-violet-100 rounded-lg transition cursor-pointer"
                  >
                    下月 &rarr;
                  </button>
                </div>
              </div>

              <div class="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-medium text-slate-400">
                <span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span>
              </div>

              <div class="grid grid-cols-7 gap-2">
                <template v-for="cell in calendarCells" :key="`cal-${cell.key}`">
                  <div v-if="cell.empty" class="aspect-square"></div>
                  <button
                    v-else
                    @click="selectedDate = cell.date!"
                    :class="[
                      selectedDate === cell.date
                        ? 'bg-violet-400 text-white shadow-sm ring-2 ring-violet-200'
                        : 'bg-slate-50/80 text-slate-700 hover:bg-violet-50',
                      'aspect-square rounded-xl flex flex-col items-center justify-center text-xs font-medium transition cursor-pointer relative',
                    ]"
                  >
                    <span>{{ cell.dayNum }}</span>
                    <span
                      v-if="getDateTaskCount(cell.date!) > 0"
                      :class="[
                        selectedDate === cell.date ? 'bg-white' : 'bg-violet-400',
                        'w-1.5 h-1.5 rounded-full mt-0.5',
                      ]"
                    ></span>
                  </button>
                </template>
              </div>
            </section>

            <aside class="lg:col-span-5 bg-white/90 rounded-2xl border border-violet-100 p-6 shadow-xs flex flex-col gap-4">
              <div class="flex items-center justify-between">
                <h3 class="text-base font-bold text-slate-900">{{ selectedDate }} 子任务</h3>
                <div class="flex items-center gap-2">
                  <button
                    v-if="taskBatches.length > 0"
                    @click="showTaskUndoModal = true"
                    class="text-xs px-2 py-0.5 rounded-md bg-rose-50 text-rose-500 hover:bg-rose-100 transition cursor-pointer"
                  >
                    撤销任务 ({{ taskBatches.length }})
                  </button>
                  <span class="text-xs text-slate-400">共 {{ selectedDateTasks.length }} 项</span>
                </div>
              </div>

              <div class="space-y-2.5">
                <div class="flex gap-2">
                  <input
                    v-model="newCalendarTaskTitle"
                    @keyup.enter="addCalendarTask"
                    type="text"
                    placeholder="添加当日子任务..."
                    class="flex-1 px-3 py-2 text-sm border border-violet-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-200"
                  />
                  <button
                    @click="addCalendarTask"
                    class="px-4 py-2 rounded-xl bg-violet-400 text-white text-sm font-medium hover:bg-violet-500 active:scale-95 transition cursor-pointer"
                  >
                    添加
                  </button>
                </div>

                <!-- 主题选择与自定义 -->
                <div class="flex flex-wrap items-center gap-1.5 text-xs">
                  <span class="text-slate-400">主题：</span>
                  <button
                    v-for="th in calendarThemes"
                    :key="th"
                    @click="newCalendarTaskTheme = th"
                    :class="[
                      newCalendarTaskTheme === th ? 'bg-violet-400 text-white border-violet-400' : 'bg-violet-50/60 text-slate-600 border-violet-100',
                      'px-2 py-0.5 rounded-md border transition cursor-pointer',
                    ]"
                  >
                    {{ th }}
                  </button>
                  <input
                    v-model="newCustomTheme"
                    @keyup.enter="addCustomCalendarTheme"
                    type="text"
                    placeholder="+ 新主题"
                    class="w-16 px-1.5 py-0.5 text-xs border border-violet-200 rounded-md focus:outline-none focus:w-24 transition-all"
                  />
                </div>

                <!-- 重复规则与时间跨度 -->
                <div class="flex flex-wrap items-center gap-1.5 text-xs">
                  <span class="text-slate-400">重复：</span>
                  <button
                    v-for="opt in ([{id:'once',label:'仅当天'},{id:'daily',label:'每天'},{id:'workday',label:'工作日'},{id:'weekend',label:'周末'}] as const)"
                    :key="opt.id"
                    @click="calendarTaskRepeat = opt.id"
                    :class="[
                      calendarTaskRepeat === opt.id ? 'bg-sky-400 text-white border-sky-400' : 'bg-sky-50/60 text-slate-600 border-sky-100',
                      'px-2 py-0.5 rounded-md border transition cursor-pointer',
                    ]"
                  >
                    {{ opt.label }}
                  </button>
                </div>
                <div v-if="calendarTaskRepeat !== 'once'" class="flex flex-wrap items-center gap-1.5 text-xs">
                  <span class="text-slate-400">跨度：</span>
                  <button
                    v-for="sp in ([{id:'week',label:'本周(7天)'},{id:'month',label:'当月'},{id:'year',label:'当年'}] as const)"
                    :key="sp.id"
                    @click="calendarTaskSpan = sp.id"
                    :class="[
                      calendarTaskSpan === sp.id ? 'bg-emerald-400 text-white border-emerald-400' : 'bg-emerald-50/60 text-slate-600 border-emerald-100',
                      'px-2 py-0.5 rounded-md border transition cursor-pointer',
                    ]"
                  >
                    {{ sp.label }}
                  </button>
                </div>
              </div>

              <div v-if="selectedDateTasks.length === 0" class="py-10 text-center text-xs text-slate-400">
                这一天还没有安排子任务
              </div>

              <ul v-else class="space-y-2">
                <li
                  v-for="task in selectedDateTasks"
                  :key="task.id"
                  :class="[
                    task.completed ? 'bg-orange-50/70 border-orange-200/80' : 'bg-slate-50/60 border-slate-100',
                    'group flex items-center justify-between p-3 rounded-xl border transition',
                  ]"
                >
                  <button
                    @click="toggleCalendarTask(task.id)"
                    class="flex items-center gap-2.5 text-left flex-1 cursor-pointer"
                  >
                    <span
                      :class="[
                        task.completed ? 'bg-orange-400 border-orange-400 text-white' : 'border-violet-300 bg-white',
                        'w-4 h-4 rounded flex items-center justify-center border text-[10px]',
                      ]"
                    >
                      <span v-if="task.completed">✓</span>
                    </span>
                    <span :class="[getThemeBadgeStyle(task.theme || '日常'), 'text-[10px] px-1.5 py-0.5 rounded border shrink-0']">
                      {{ task.theme || '日常' }}
                    </span>
                    <span :class="[task.completed ? 'line-through text-orange-600/80' : 'text-slate-800', 'text-sm']">
                      {{ task.title }}
                    </span>
                  </button>
                  <button
                    @click="deleteCalendarTask(task.id)"
                    class="opacity-0 group-hover:opacity-100 text-xs text-slate-400 hover:text-rose-500 transition cursor-pointer"
                  >
                    删除
                  </button>
                </li>
              </ul>
            </aside>
          </div>

          <!-- 2. 运动模块 -->
          <div v-else-if="activeTab === 'sport'" class="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <!-- 左侧：快速录入/计划 + 运动清单 -->
            <section class="lg:col-span-7 flex flex-col gap-6">
              <div class="bg-white/90 rounded-2xl border border-sky-100 shadow-xs p-6">
                <div class="flex items-center justify-between mb-4">
                  <div class="inline-flex bg-sky-50/80 p-1 rounded-xl">
                    <button
                      @click="entryMode = 'log'"
                      :class="[
                        entryMode === 'log' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-700',
                        'px-3 py-1 text-xs font-semibold rounded-lg transition cursor-pointer',
                      ]"
                    >
                      快速打卡
                    </button>
                    <button
                      @click="entryMode = 'plan'"
                      :class="[
                        entryMode === 'plan' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-700',
                        'px-3 py-1 text-xs font-semibold rounded-lg transition cursor-pointer',
                      ]"
                    >
                      制定计划
                    </button>
                  </div>

                  <div class="flex items-center gap-2">
                    <button
                      @click="showTemplateModal = true"
                      class="text-xs px-2.5 py-1 rounded-lg bg-pink-50 text-pink-600 hover:bg-pink-100 transition cursor-pointer"
                    >
                      计划模版
                    </button>
                    <button
                      @click="openExerciseModal"
                      class="text-xs px-2.5 py-1 rounded-lg bg-sky-50 text-sky-600 hover:bg-sky-100 transition cursor-pointer"
                    >
                      管理动作
                    </button>
                  </div>
                </div>

                <!-- 个人专属动作快捷标签 -->
                <div class="flex flex-wrap gap-2 mb-5">
                  <button
                    v-for="ex in myExercises"
                    :key="ex.id"
                    @click="chooseExercise(ex)"
                    :class="[
                      selectedExerciseId === ex.id
                        ? 'bg-gradient-to-r from-pink-400 to-sky-400 text-white border-transparent shadow-xs'
                        : 'bg-pink-50/40 text-slate-600 border-pink-100 hover:bg-pink-50',
                      'px-3 py-1.5 rounded-xl text-xs font-medium border transition-all duration-150 active:scale-95 cursor-pointer',
                    ]"
                  >
                    {{ ex.name }}
                  </button>
                </div>

                <div class="grid grid-cols-12 gap-3 items-end">
                  <div class="col-span-4">
                    <label class="block text-xs text-slate-500 mb-1">
                      数量 ({{ selectedExercise?.unit }})
                    </label>
                    <input
                      ref="valueInputRef"
                      v-model.number="inputValue"
                      @keyup.enter="submitEntry"
                      type="number"
                      min="1"
                      class="w-full px-3 py-2 text-sm font-semibold border border-sky-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-200 transition"
                    />
                  </div>

                  <div class="col-span-3">
                    <label class="block text-xs text-slate-500 mb-1">组数</label>
                    <input
                      v-model.number="inputSets"
                      @keyup.enter="submitEntry"
                      type="number"
                      min="1"
                      class="w-full px-3 py-2 text-sm font-semibold border border-sky-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-200 transition"
                    />
                  </div>

                  <div class="col-span-5 flex gap-2">
                    <button
                      @click="addQuickValue(5)"
                      class="px-2.5 py-2 text-xs font-medium rounded-xl bg-sky-50 text-sky-600 hover:bg-sky-100 active:scale-95 transition cursor-pointer"
                    >
                      +5
                    </button>
                    <button
                      @click="addQuickValue(10)"
                      class="px-2.5 py-2 text-xs font-medium rounded-xl bg-pink-50 text-pink-600 hover:bg-pink-100 active:scale-95 transition cursor-pointer"
                    >
                      +10
                    </button>
                    <button
                      @click="submitEntry"
                      class="flex-1 py-2 px-4 rounded-xl bg-gradient-to-r from-pink-400 to-sky-400 text-white text-sm font-medium hover:from-pink-500 hover:to-sky-500 active:scale-95 transition-all shadow-xs cursor-pointer"
                    >
                      {{ entryMode === 'log' ? '记录' : '加计划' }}
                    </button>
                  </div>
                </div>

                <input
                  v-if="entryMode === 'log'"
                  v-model="inputNote"
                  @keyup.enter="submitEntry"
                  type="text"
                  placeholder="可选备注（如：状态不错、微喘）..."
                  class="mt-3 w-full px-3 py-2 text-xs border border-pink-100 rounded-xl bg-pink-50/30 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-100 transition"
                />
                <div v-else class="mt-3 flex flex-wrap items-center gap-2 text-xs">
                  <span class="text-slate-400">重复规则：</span>
                  <button
                    v-for="opt in ([{id:'once',label:'仅当天'},{id:'daily',label:'每天(7天)'},{id:'workday',label:'工作日'},{id:'weekend',label:'周末'}] as const)"
                    :key="opt.id"
                    @click="planRepeat = opt.id"
                    :class="[
                      planRepeat === opt.id ? 'bg-pink-400 text-white border-pink-400' : 'bg-pink-50/50 text-slate-600 border-pink-100 hover:bg-pink-50',
                      'px-2.5 py-1 rounded-lg border transition cursor-pointer',
                    ]"
                  >
                    {{ opt.label }}
                  </button>
                </div>
              </div>

              <!-- 运动计划清单（已完成用橙色，支持取消打钩） -->
              <div v-if="myDatePlans.length > 0" class="bg-white/90 rounded-2xl border border-pink-100 shadow-xs p-6">
                <div class="flex items-center justify-between mb-3">
                  <h2 class="text-sm font-semibold text-slate-900">
                    {{ isToday ? '今日计划' : `${selectedDate} 计划` }}
                  </h2>
                  <div class="flex items-center gap-2">
                    <button
                      @click="completeAllPlans"
                      class="text-xs px-2 py-0.5 rounded-md bg-orange-50 text-orange-600 hover:bg-orange-100 transition cursor-pointer"
                    >
                      全部完成
                    </button>
                    <button
                      @click="clearDatePlans"
                      class="text-xs px-2 py-0.5 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                    >
                      清空
                    </button>
                  </div>
                </div>

                <TransitionGroup name="list" tag="ul" class="space-y-2">
                  <li
                    v-for="plan in myDatePlans"
                    :key="plan.id"
                    :class="[
                      plan.completed ? 'bg-orange-50/70 border-orange-200/80' : 'bg-slate-50/60 border-slate-100 hover:bg-white',
                      'group flex items-center justify-between p-3 rounded-xl border transition-all',
                    ]"
                  >
                    <button
                      @click="togglePlan(plan)"
                      class="flex items-center gap-3 text-left flex-1 cursor-pointer"
                      :title="plan.completed ? '点击取消完成' : '点击完成打卡'"
                    >
                      <span
                        :class="[
                          plan.completed
                            ? 'bg-orange-400 border-orange-400 text-white'
                            : 'border-sky-300 bg-white group-hover:border-pink-400',
                          'w-5 h-5 rounded-md border flex items-center justify-center transition-colors',
                        ]"
                      >
                        <svg v-if="plan.completed" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                      <span :class="[plan.completed ? 'line-through text-orange-600/80' : 'text-slate-800', 'text-sm font-medium']">
                        {{ plan.exerciseName }} · {{ plan.value }} {{ plan.unit }}
                        <template v-if="plan.sets > 1"> &times; {{ plan.sets }} 组</template>
                      </span>
                    </button>

                    <button
                      @click="deletePlan(plan.id)"
                      class="opacity-0 group-hover:opacity-100 text-xs text-slate-400 hover:text-rose-500 px-2 py-1 rounded-md hover:bg-rose-50 transition-all cursor-pointer"
                    >
                      移除
                    </button>
                  </li>
                </TransitionGroup>
              </div>

              <!-- 运动记录清单 -->
              <div class="bg-white/90 rounded-2xl border border-sky-100 shadow-xs p-6 flex-1">
                <div class="flex items-center justify-between mb-4">
                  <h2 class="text-base font-semibold text-slate-900">
                    {{ isToday ? '今日清单' : `${selectedDate} 清单` }} ({{ currentMember.name }})
                  </h2>
                  <span class="text-xs text-slate-400">共 {{ myDateLogs.length }} 项</span>
                </div>

                <div v-if="myDateLogs.length === 0" class="py-12 text-center text-slate-400">
                  <p class="text-sm">该日期还没有运动记录，快在上方添加吧！</p>
                </div>

                <TransitionGroup name="list" tag="ul" class="space-y-2.5">
                  <li
                    v-for="log in myDateLogs"
                    :key="log.id"
                    class="group p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:border-pink-100 hover:shadow-xs transition-all duration-150"
                  >
                    <div v-if="editingLogId === log.id" class="flex flex-wrap items-center gap-2">
                      <span class="text-sm font-semibold text-slate-800 mr-1">{{ log.exerciseName }}</span>
                      <input
                        v-model.number="editLogValue"
                        @keyup.enter="saveEditLog(log.id)"
                        type="number"
                        min="1"
                        class="w-20 px-2 py-1 text-xs border border-slate-300 rounded-lg focus:outline-none"
                      />
                      <span class="text-xs text-slate-500">{{ log.unit }}</span>
                      <input
                        v-model.number="editLogSets"
                        @keyup.enter="saveEditLog(log.id)"
                        type="number"
                        min="1"
                        class="w-14 px-2 py-1 text-xs border border-slate-300 rounded-lg focus:outline-none"
                      />
                      <span class="text-xs text-slate-500">组</span>
                      <input
                        v-model="editLogNote"
                        @keyup.enter="saveEditLog(log.id)"
                        type="text"
                        placeholder="备注"
                        class="flex-1 min-w-24 px-2 py-1 text-xs border border-slate-300 rounded-lg focus:outline-none"
                      />
                      <button
                        @click="saveEditLog(log.id)"
                        class="text-xs px-2.5 py-1 bg-sky-400 text-white rounded-lg hover:bg-sky-500 cursor-pointer"
                      >
                        保存
                      </button>
                      <button
                        @click="cancelEditLog"
                        class="text-xs px-2 py-1 text-slate-500 hover:text-slate-700 cursor-pointer"
                      >
                        取消
                      </button>
                    </div>

                    <div v-else class="flex items-center justify-between">
                      <div class="flex items-center gap-3">
                        <span
                          :class="[
                            getCategoryStyle(log.category),
                            'text-[11px] font-medium px-2 py-0.5 rounded-md border',
                          ]"
                        >
                          {{ log.category }}
                        </span>
                        <div>
                          <div class="text-sm font-semibold text-slate-800 flex items-center gap-2">
                            <span>{{ log.exerciseName }}</span>
                            <span class="text-slate-500 font-normal">
                              {{ log.value }} {{ log.unit }}
                              <template v-if="log.sets > 1"> &times; {{ log.sets }} 组</template>
                            </span>
                            <span
                              v-if="log.likedByPartner"
                              class="text-[11px] px-1.5 py-0.5 rounded-full bg-pink-50 text-pink-500 font-medium"
                            >
                              ❤️ {{ partnerMember?.name }} 赞了
                            </span>
                          </div>
                          <p v-if="log.note" class="text-xs text-slate-400 mt-0.5">{{ log.note }}</p>
                        </div>
                      </div>

                      <div class="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-all">
                        <button
                          @click="startEditLog(log)"
                          class="text-xs text-slate-400 hover:text-slate-700 px-2 py-1 rounded-md hover:bg-slate-100 cursor-pointer"
                        >
                          修改
                        </button>
                        <button
                          @click="deleteLog(log.id)"
                          class="text-xs text-slate-400 hover:text-rose-500 px-2 py-1 rounded-md hover:bg-rose-50 cursor-pointer"
                        >
                          删除
                        </button>
                      </div>
                    </div>
                  </li>
                </TransitionGroup>
              </div>
            </section>

            <!-- 右侧：双人看板与热力图 -->
            <aside class="lg:col-span-5 flex flex-col gap-6">
              <div class="bg-white/90 rounded-2xl border border-pink-100 shadow-xs p-6">
                <h2 class="text-base font-semibold text-slate-900 mb-4">
                  {{ isToday ? '双人今日对比' : `${selectedDate} 对比` }}
                </h2>

                <div class="flex items-center justify-between text-sm mb-2">
                  <div class="flex items-center gap-2">
                    <span :class="[currentMember.color, 'w-2.5 h-2.5 rounded-full']"></span>
                    <span class="font-medium text-slate-700">{{ currentMember.name }}</span>
                    <span class="font-bold text-slate-900">{{ myDateCount }} 项</span>
                    <span class="text-[11px] px-1.5 py-0.5 rounded-full bg-pink-50 text-pink-500 font-medium">
                      连续打卡 {{ myStreak }} 天
                    </span>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="text-[11px] px-1.5 py-0.5 rounded-full bg-sky-50 text-sky-600 font-medium">
                      连续打卡 {{ partnerStreak }} 天
                    </span>
                    <span class="font-bold text-slate-900">{{ partnerDateCount }} 项</span>
                    <span class="font-medium text-slate-700">{{ partnerMember?.name }}</span>
                    <span :class="[partnerMember?.color, 'w-2.5 h-2.5 rounded-full']"></span>
                  </div>
                </div>

                <div class="h-3 w-full rounded-full bg-slate-100 overflow-hidden flex">
                  <div
                    :class="[currentMember.color, 'h-full transition-all duration-500 ease-out']"
                    :style="{ width: `${myProgressPercent}%` }"
                  ></div>
                  <div
                    :class="[partnerMember?.color, 'h-full transition-all duration-500 ease-out flex-1']"
                  ></div>
                </div>

                <div class="mt-5 pt-4 border-t border-slate-100">
                  <h3 class="text-xs font-medium text-slate-400 mb-2.5">
                    {{ partnerMember?.name }} 的{{ isToday ? '今日' : '当日' }}动态
                  </h3>
                  <div v-if="partnerDateLogs.length === 0" class="flex items-center justify-between py-2">
                    <span class="text-xs text-slate-400">TA 该日还没有打卡记录</span>
                    <button
                      v-if="isToday"
                      @click="pokePartner"
                      class="text-xs px-2.5 py-1 rounded-lg bg-pink-50 text-pink-600 border border-pink-200 hover:bg-pink-100 active:scale-95 transition cursor-pointer"
                    >
                      👆 戳一下 {{ partnerMember?.name }}
                    </button>
                  </div>
                  <ul v-else class="space-y-1.5">
                    <li
                      v-for="log in partnerDateLogs.slice(0, 6)"
                      :key="log.id"
                      class="text-xs text-slate-600 flex items-center justify-between bg-slate-50 px-3 py-2 rounded-lg"
                    >
                      <span class="font-medium text-slate-800">{{ log.exerciseName }}</span>
                      <div class="flex items-center gap-2 text-slate-500">
                        <span>{{ log.value }}{{ log.unit }} &times; {{ log.sets }}组</span>
                        <span class="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-semibold text-slate-700">
                          总数 {{ log.value * log.sets }} {{ log.unit }}
                        </span>
                        <button
                          @click="toggleLikeLog(log.id)"
                          :class="[
                            log.likedByPartner ? 'text-pink-500 scale-110' : 'text-slate-300 hover:text-pink-400',
                            'transition-all duration-150 active:scale-125 cursor-pointer pl-1',
                          ]"
                        >
                          {{ log.likedByPartner ? '❤️' : '🤍' }}
                        </button>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>

              <!-- 双人月历活跃度 -->
              <div class="bg-white/90 rounded-2xl border border-sky-100 shadow-xs p-6">
                <div class="flex items-center justify-between mb-4">
                  <h2 class="text-base font-semibold text-slate-900">双人活跃度</h2>
                  <div class="flex items-center gap-1.5">
                    <button
                      @click="shiftMonth(-1)"
                      class="px-2 py-0.5 text-xs text-slate-500 hover:bg-slate-100 rounded-md transition cursor-pointer"
                    >
                      &larr;
                    </button>
                    <span class="text-xs font-semibold text-slate-700 min-w-16 text-center">
                      {{ currentMonthLabel }}
                    </span>
                    <button
                      @click="shiftMonth(1)"
                      class="px-2 py-0.5 text-xs text-slate-500 hover:bg-slate-100 rounded-md transition cursor-pointer"
                    >
                      &rarr;
                    </button>
                  </div>
                </div>

                <div class="grid grid-cols-7 gap-2 mb-2 text-center text-[11px] font-medium text-slate-400">
                  <span>一</span>
                  <span>二</span>
                  <span>三</span>
                  <span>四</span>
                  <span>五</span>
                  <span>六</span>
                  <span>日</span>
                </div>

                <div class="grid grid-cols-7 gap-2">
                  <template v-for="cell in calendarCells" :key="cell.key">
                    <div v-if="cell.empty" class="aspect-square"></div>
                    <button
                      v-else
                      @click="selectedDate = cell.date!"
                      :title="`${cell.date}：${currentMember.name} ${cell.myCount}项，${partnerMember?.name} ${cell.partnerCount}项`"
                      :class="[
                        getDuoHeatmapColor(cell.myCount, cell.partnerCount),
                        selectedDate === cell.date ? 'ring-2 ring-pink-400 ring-offset-1' : '',
                        'aspect-square rounded-lg transition-all duration-200 hover:scale-110 cursor-pointer flex items-center justify-center text-xs',
                      ]"
                    >
                      {{ cell.dayNum }}
                    </button>
                  </template>
                </div>

                <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-3 text-[11px] text-slate-400">
                  <span class="flex items-center gap-1">
                    <span class="w-2.5 h-2.5 rounded-xs bg-slate-100 inline-block"></span>未运动
                  </span>
                  <span class="flex items-center gap-1">
                    <span class="w-2.5 h-2.5 rounded-xs bg-emerald-200 inline-block"></span>单人运动
                  </span>
                  <span class="flex items-center gap-1">
                    <span class="w-2.5 h-2.5 rounded-xs bg-purple-300 inline-block"></span>双人打卡
                  </span>
                </div>
              </div>

              <!-- 运动量统计卡片 -->
              <div class="bg-white/90 rounded-2xl border border-pink-100 shadow-xs p-6">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 class="text-base font-semibold text-slate-900">运动量统计</h2>
                  <div class="flex items-center gap-1.5">
                    <div class="inline-flex bg-slate-100 p-0.5 rounded-lg text-[11px]">
                      <button
                        @click="statsTarget = 'me'"
                        :class="[
                          statsTarget === 'me' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500',
                          'px-2 py-0.5 rounded-md transition cursor-pointer',
                        ]"
                      >
                        {{ currentMember.name }}
                      </button>
                      <button
                        @click="statsTarget = 'partner'"
                        :class="[
                          statsTarget === 'partner' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500',
                          'px-2 py-0.5 rounded-md transition cursor-pointer',
                        ]"
                      >
                        {{ partnerMember?.name }}
                      </button>
                    </div>

                    <div class="inline-flex bg-slate-100 p-0.5 rounded-lg text-[11px]">
                      <button
                        @click="statsRange = 'today'"
                        :class="[
                          statsRange === 'today' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500',
                          'px-2 py-0.5 rounded-md transition cursor-pointer',
                        ]"
                      >
                        当日
                      </button>
                      <button
                        @click="statsRange = 'month'"
                        :class="[
                          statsRange === 'month' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500',
                          'px-2 py-0.5 rounded-md transition cursor-pointer',
                        ]"
                      >
                        本月
                      </button>
                      <button
                        @click="statsRange = 'all'"
                        :class="[
                          statsRange === 'all' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500',
                          'px-2 py-0.5 rounded-md transition cursor-pointer',
                        ]"
                      >
                        全部
                      </button>
                    </div>
                  </div>
                </div>

                <div v-if="volumeStats.length === 0" class="text-xs text-slate-400 py-4 text-center">
                  该时间段内暂无运动记录
                </div>
                <ul v-else class="space-y-2">
                  <li
                    v-for="item in volumeStats"
                    :key="`${item.name}-${item.unit}`"
                    class="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50/80 border border-slate-100 text-xs"
                  >
                    <div class="flex items-center gap-2">
                      <span class="font-semibold text-slate-800">{{ item.name }}</span>
                      <span class="text-slate-400">{{ item.count }}次打卡 · {{ item.totalSets }}组</span>
                    </div>
                    <span class="font-bold text-pink-500">
                      {{ item.totalValue }} {{ item.unit }}
                    </span>
                  </li>
                </ul>
              </div>
            </aside>
          </div>

          <!-- 3. 专属阅读界面 -->
          <div v-else-if="activeTab === 'reading'" class="max-w-4xl space-y-6">
            <div class="bg-white/90 rounded-2xl border border-amber-100 p-6 shadow-xs">
              <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div class="flex items-center gap-3">
                  <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
                    <span>📖</span>
                    <span>{{ bookOwner === 'me' ? `${currentMember.name} 的书架` : `${partnerMember?.name} 的书架` }}</span>
                  </h2>
                  <div class="inline-flex bg-amber-50 p-0.5 rounded-lg text-xs">
                    <button
                      @click="bookOwner = 'me'"
                      :class="[bookOwner === 'me' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500', 'px-2.5 py-1 rounded-md transition cursor-pointer']"
                    >
                      我的书架
                    </button>
                    <button
                      @click="bookOwner = 'partner'"
                      :class="[bookOwner === 'partner' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500', 'px-2.5 py-1 rounded-md transition cursor-pointer']"
                    >
                      {{ partnerMember?.name }} 的书架
                    </button>
                  </div>
                </div>
                <div class="inline-flex bg-amber-50 p-0.5 rounded-lg text-xs">
                  <button
                    v-for="f in ([{id:'all',label:'全部'},{id:'reading',label:'在读'},{id:'done',label:'已读完'},{id:'wish',label:'想读'}] as const)"
                    :key="f.id"
                    @click="bookFilter = f.id"
                    :class="[bookFilter === f.id ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'text-slate-500', 'px-2.5 py-1 rounded-md transition cursor-pointer']"
                  >
                    {{ f.label }}
                  </button>
                </div>
              </div>

              <div v-if="bookOwner === 'me'" class="grid grid-cols-12 gap-3">
                <input
                  v-model="bookTitle"
                  @keyup.enter="addBook"
                  type="text"
                  placeholder="书名..."
                  class="col-span-4 px-3 py-2 text-sm border border-amber-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-200"
                />
                <input
                  v-model="bookAuthor"
                  @keyup.enter="addBook"
                  type="text"
                  placeholder="作者（可选）"
                  class="col-span-3 px-3 py-2 text-sm border border-amber-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-200"
                />
                <input
                  v-model.number="bookTotalPage"
                  type="number"
                  min="1"
                  placeholder="总页数"
                  class="col-span-2 px-3 py-2 text-sm border border-amber-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-200"
                />
                <select
                  v-model="bookStatus"
                  class="col-span-2 px-2 py-2 text-xs border border-amber-100 rounded-xl bg-white focus:outline-none"
                >
                  <option value="reading">在读</option>
                  <option value="wish">想读</option>
                  <option value="done">已读完</option>
                </select>
                <button
                  @click="addBook"
                  class="col-span-1 py-2 rounded-xl bg-amber-400 text-white text-sm font-medium hover:bg-amber-500 active:scale-95 transition cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>


            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div
                v-for="book in filteredBooks"
                :key="book.id"
                :class="[
                  book.status === 'done' ? 'border-orange-200 bg-orange-50/40' : 'border-amber-100 bg-white/90',
                  'group rounded-2xl border p-5 shadow-xs flex flex-col justify-between gap-3',
                ]"
              >
                <div>
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <h3 class="text-sm font-bold text-slate-900">{{ book.title }}</h3>
                      <p class="text-xs text-slate-400 mt-0.5">
                        {{ book.author || '未知作者' }} · {{ members.find((m) => m.key === book.userKey)?.name }}
                      </p>
                    </div>
                    <span
                      :class="[
                        book.status === 'done'
                          ? 'bg-orange-100 text-orange-600'
                          : book.status === 'reading'
                          ? 'bg-sky-100 text-sky-600'
                          : 'bg-slate-100 text-slate-500',
                        'text-[11px] px-2 py-0.5 rounded-full font-medium',
                      ]"
                    >
                      {{ book.status === 'done' ? '已读完' : book.status === 'reading' ? '在读' : '想读' }}
                    </span>
                  </div>

                  <div class="mt-3">
                    <div class="flex justify-between text-[11px] text-slate-500 mb-1">
                      <span>进度 {{ book.currentPage }} / {{ book.totalPage }} 页</span>
                      <span>{{ Math.round((book.currentPage / book.totalPage) * 100) }}%</span>
                    </div>
                    <div class="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        :class="[book.status === 'done' ? 'bg-orange-400' : 'bg-amber-400', 'h-full transition-all duration-300']"
                        :style="{ width: `${Math.min(100, Math.round((book.currentPage / book.totalPage) * 100))}%` }"
                      ></div>
                    </div>
                  </div>
                </div>

                <div v-if="bookOwner === 'me'" class="flex items-center justify-between pt-2 border-t border-slate-100">
                  <div class="flex items-center gap-1">
                    <button
                      @click="addBookPages(book.id, -5)"
                      class="text-xs px-1.5 py-1 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                      title="减5页"
                    >
                      -5
                    </button>
                    <button
                      @click="addBookPages(book.id, -1)"
                      class="text-xs px-1.5 py-1 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                      title="减1页"
                    >
                      -1
                    </button>
                    <button
                      @click="addBookPages(book.id, 1)"
                      class="text-xs px-1.5 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 transition cursor-pointer"
                      title="加1页"
                    >
                      +1
                    </button>
                    <button
                      @click="addBookPages(book.id, 5)"
                      class="text-xs px-1.5 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 transition cursor-pointer"
                      title="加5页"
                    >
                      +5
                    </button>
                    <button
                      @click="addBookPages(book.id, 10)"
                      class="text-xs px-1.5 py-1 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 transition cursor-pointer"
                      title="加10页"
                    >
                      +10
                    </button>
                    <button
                      @click="startUpdateBook(book)"
                      class="text-xs px-2 py-1 rounded-lg bg-sky-50 text-sky-600 hover:bg-sky-100 transition cursor-pointer"
                    >
                      更新/感想
                    </button>
                    <button
                      @click="toggleBookDone(book.id)"
                      class="text-xs px-2 py-1 rounded-lg bg-orange-50 text-orange-600 hover:bg-orange-100 transition cursor-pointer"
                    >
                      {{ book.status === 'done' ? '重读' : '读完' }}
                    </button>
                  </div>
                  <button
                    @click="deleteBook(book.id)"
                    class="opacity-0 group-hover:opacity-100 text-xs text-slate-400 hover:text-rose-500 transition cursor-pointer"
                  >
                    删除
                  </button>
                </div>

                <!-- 更新页数与感想表单 -->
                <div v-if="editingBookId === book.id" class="pt-2 border-t border-amber-100 space-y-2">
                  <div class="flex items-center gap-2">
                    <span class="text-xs text-slate-500">当前页数：</span>
                    <input
                      v-model.number="editBookPage"
                      type="number"
                      min="0"
                      :max="book.totalPage"
                      class="w-20 px-2 py-1 text-xs border border-amber-200 rounded-lg focus:outline-none"
                    />
                    <span class="text-xs text-slate-400">/ {{ book.totalPage }}</span>
                  </div>
                  <textarea
                    v-model="editBookNote"
                    @keyup.ctrl.enter="saveUpdateBook(book)"
                    rows="3"
                    placeholder="记录这一次的阅读感想（右下角可拖拽调节大小，Ctrl+Enter 保存）..."
                    class="w-full px-2.5 py-1.5 text-xs border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-200 resize-y min-h-16"
                  ></textarea>
                  <div class="flex justify-end gap-2">
                    <button
                      @click="editingBookId = null"
                      class="text-xs px-2 py-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      取消
                    </button>
                    <button
                      @click="saveUpdateBook(book)"
                      class="text-xs px-3 py-1 bg-amber-400 text-white rounded-lg hover:bg-amber-500 cursor-pointer"
                    >
                      保存
                    </button>
                  </div>
                </div>

                <!-- 历史感想列表 -->
                <ul v-if="book.notes && book.notes.length > 0" class="pt-2 border-t border-slate-100 space-y-1.5 max-h-28 overflow-y-auto">
                  <li
                    v-for="n in book.notes"
                    :key="n.id"
                    class="text-xs bg-amber-50/50 rounded-lg px-2.5 py-1.5 text-slate-600 flex items-start justify-between gap-2"
                  >
                    <span>
                      <strong class="text-amber-600 font-medium mr-1">P.{{ n.page }}</strong>
                      {{ n.content }}
                    </span>
                    <span class="text-[10px] text-slate-400 shrink-0">{{ n.date.slice(5) }}</span>
                  </li>
                </ul>
              </div>
            </div>

          </div>

          <!-- 4. 旅行 / 佳肴 / 记账 轻量记录页 -->
          <div v-else class="max-w-3xl space-y-6">
            <!-- 记账专属：默认显示当日消费，支持切换单周/单月/当年明细 -->
            <div v-if="activeTab === 'finance'" class="space-y-4">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="inline-flex bg-white p-0.5 rounded-xl border border-emerald-100 text-xs">
                  <button
                    @click="financeOwner = 'me'"
                    :class="[financeOwner === 'me' ? 'bg-emerald-500 text-white font-semibold' : 'text-slate-500', 'px-3 py-1 rounded-lg transition cursor-pointer']"
                  >
                    {{ currentMember.name }} 的账本
                  </button>
                  <button
                    @click="financeOwner = 'partner'"
                    :class="[financeOwner === 'partner' ? 'bg-emerald-500 text-white font-semibold' : 'text-slate-500', 'px-3 py-1 rounded-lg transition cursor-pointer']"
                  >
                    {{ partnerMember?.name }} 的账本
                  </button>
                </div>

                <div class="inline-flex bg-white p-0.5 rounded-xl border border-emerald-100 text-xs">
                  <button
                    v-for="r in ([{id:'day',label:'当日'},{id:'week',label:'单周'},{id:'month',label:'单月'},{id:'year',label:'当年'}] as const)"
                    :key="r.id"
                    @click="financeRange = r.id"
                    :class="[financeRange === r.id ? 'bg-emerald-500 text-white font-semibold' : 'text-slate-500', 'px-2.5 py-1 rounded-lg transition cursor-pointer']"
                  >
                    {{ r.label }}
                  </button>
                </div>
              </div>

              <div class="bg-white/90 rounded-2xl border border-emerald-100 p-5 shadow-xs flex items-center justify-between">
                <div>
                  <div class="text-xs text-slate-400">
                    {{ financeRange === 'day' ? `${selectedDate} 当日消费` : financeRange === 'week' ? '当前周消费' : financeRange === 'month' ? '当前月消费' : '当前年消费' }}
                  </div>
                  <div class="mt-1 text-2xl font-bold text-emerald-600">¥{{ financeFilteredTotal }}</div>
                </div>
                <span class="text-xs text-slate-400">共 {{ financeFilteredRecords.length }} 笔</span>
              </div>
            </div>


            <div class="bg-white/90 rounded-2xl border border-slate-200/70 p-6 shadow-xs">
              <h2 class="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
                <span>{{ currentNavConfig.icon }}</span>
                <span>{{ currentNavConfig.label }}记录</span>
              </h2>

              <!-- 记账专属：默认三餐快捷按钮 -->
              <div v-if="activeTab === 'finance'" class="flex items-center gap-2 mb-3">
                <span class="text-xs text-slate-400">默认项目：</span>
                <button
                  v-for="item in financeQuickItems"
                  :key="item"
                  @click="chooseFinanceQuickItem(item)"
                  :class="[
                    lifeTitle === item
                      ? 'bg-emerald-500 text-white border-emerald-500'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
                    'px-3 py-1 rounded-lg text-xs font-medium border transition cursor-pointer',
                  ]"
                >
                  {{ item }}
                </button>
              </div>

              <div v-if="bookOwner === 'me'" class="grid grid-cols-12 gap-3">
                <input
                  v-model="lifeTitle"
                  @keyup.enter="addLifeRecord"
                  type="text"
                  :placeholder="activeTab === 'travel' ? '目的地 / 景点...' : activeTab === 'food' ? '菜品 / 餐厅...' : '消费项目...'"
                  class="col-span-5 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-200"
                />
                <input
                  v-model="lifeDetail"
                  @keyup.enter="addLifeRecord"
                  type="text"
                  :placeholder="activeTab === 'finance' ? '备注...' : '感想 / 详情...'"
                  class="col-span-5 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-200"
                />
                <input
                  v-if="activeTab === 'finance'"
                  ref="lifeAmountInputRef"
                  v-model.number="lifeAmount"
                  @keyup.enter="addLifeRecord"
                  type="number"
                  placeholder="金额"
                  class="col-span-2 px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-200"
                />
                <button
                  @click="addLifeRecord"
                  :class="[
                    activeTab === 'finance' ? 'col-span-12' : 'col-span-2',
                    'py-2 px-4 rounded-xl bg-gradient-to-r from-pink-400 to-sky-400 text-white text-sm font-medium hover:from-pink-500 hover:to-sky-500 active:scale-95 transition cursor-pointer',
                  ]"
                >
                  记录
                </button>
              </div>
            </div>


            <div class="bg-white/90 rounded-2xl border border-slate-200/70 p-6 shadow-xs">
              <div v-if="(activeTab === 'finance' ? financeFilteredRecords : currentLifeRecords).length === 0" class="py-10 text-center text-sm text-slate-400">
                还没有{{ currentNavConfig.label }}记录，快来记下第一笔吧！
              </div>
              <ul v-else class="space-y-2.5">
                <li
                  v-for="rec in (activeTab === 'finance' ? financeFilteredRecords : currentLifeRecords)"
                  :key="rec.id"
                  class="group flex items-center justify-between p-3.5 rounded-xl bg-slate-50/70 border border-slate-100"
                >
                  <div>
                    <div class="text-sm font-semibold text-slate-800 flex items-center gap-2">
                      <span>{{ rec.title }}</span>
                      <span v-if="rec.amount !== undefined" class="text-orange-500 font-bold">
                        ¥{{ rec.amount }}
                      </span>
                      <span class="text-[11px] text-slate-400 font-normal">
                        {{ members.find((m) => m.key === rec.userKey)?.name }} · {{ rec.date }}
                      </span>
                    </div>
                    <p v-if="rec.detail" class="text-xs text-slate-500 mt-0.5">{{ rec.detail }}</p>
                  </div>
                  <button
                    @click="deleteLifeRecord(rec.id)"
                    class="opacity-0 group-hover:opacity-100 text-xs text-slate-400 hover:text-rose-500 px-2 py-1 rounded-md hover:bg-rose-50 transition cursor-pointer"
                  >
                    删除
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </main>
      </div>

      <!-- 自定义头像弹窗 -->
      <Transition name="fade">
        <div
          v-if="showAvatarModal"
          class="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4"
          @click.self="showAvatarModal = false"
        >
          <div class="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-pink-100 p-6 animate-pop-in text-center">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-base font-bold text-slate-900">自定义头像 ({{ currentMember.name }})</h3>
              <button
                @click="showAvatarModal = false"
                class="text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                关闭
              </button>
            </div>

            <div class="flex justify-center my-4">
              <div
                :class="[
                  currentMember.color,
                  'w-20 h-20 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-md overflow-hidden ring-4 ring-pink-100',
                ]"
              >
                <img v-if="currentMember.avatar" :src="currentMember.avatar" :alt="currentMember.name" class="w-full h-full object-cover" />
                <span v-else>{{ currentMember.name.slice(0, 1).toUpperCase() }}</span>
              </div>
            </div>

            <div class="space-y-4">
              <label class="block w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-pink-400 to-sky-400 text-white text-xs font-medium hover:from-pink-500 hover:to-sky-500 transition cursor-pointer shadow-xs">
                上传本地图片作为头像
                <input
                  type="file"
                  accept="image/*"
                  class="hidden"
                  @change="handleAvatarUpload"
                />
              </label>

              <div>
                <p class="text-xs text-slate-400 mb-2">或选择默认纯色底色：</p>
                <div class="flex justify-center gap-2">
                  <button
                    v-for="c in avatarColorOptions"
                    :key="c"
                    @click="setAvatarColor(c)"
                    :class="[c, 'w-7 h-7 rounded-full border-2 border-white shadow-xs hover:scale-110 transition cursor-pointer']"
                  ></button>
                </div>
              </div>

              <button
                v-if="currentMember.avatar"
                @click="clearCustomAvatar"
                class="text-xs text-slate-400 hover:text-rose-500 transition cursor-pointer"
              >
                恢复默认字母头像
              </button>
            </div>
          </div>
        </div>
      </Transition>

      <!-- 撤销任务管理弹窗 -->
      <Transition name="fade">
        <div
          v-if="showTaskUndoModal"
          class="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4"
          @click.self="showTaskUndoModal = false"
        >
          <div class="w-full max-w-md bg-white rounded-2xl shadow-xl border border-violet-100 p-6 animate-pop-in">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-base font-bold text-slate-900">选择要撤销的任务</h3>
              <button
                @click="showTaskUndoModal = false"
                class="text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                关闭
              </button>
            </div>

            <div v-if="taskBatches.length === 0" class="py-8 text-center text-xs text-slate-400">
              暂无可撤销的任务记录
            </div>
            <ul v-else class="max-h-72 overflow-y-auto space-y-2">
              <li
                v-for="batch in taskBatches"
                :key="batch.id"
                class="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/70"
              >
                <div class="flex items-center gap-2">
                  <span :class="[getThemeBadgeStyle(batch.theme), 'text-[10px] px-1.5 py-0.5 rounded border']">
                    {{ batch.theme }}
                  </span>
                  <span class="text-sm font-medium text-slate-800">{{ batch.title }}</span>
                  <span class="text-xs text-slate-400">({{ batch.count }} 天)</span>
                </div>
                <button
                  @click="undoTaskBatch(batch.id)"
                  class="text-xs px-2.5 py-1 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-100 transition cursor-pointer"
                >
                  撤销
                </button>
              </li>
            </ul>
          </div>
        </div>
      </Transition>

      <!-- 动作库管理弹窗 -->
      <Transition name="fade">
        <div
          v-if="showExerciseModal"
          class="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4"
          @click.self="showExerciseModal = false"
        >
          <div class="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-pink-100 p-6 animate-pop-in">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-base font-bold text-slate-900">
                {{ currentMember.name }} 的专属动作库
              </h3>
              <button
                @click="showExerciseModal = false"
                class="text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                关闭
              </button>
            </div>

            <div class="grid grid-cols-12 gap-2 mb-4 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
              <input
                v-model="exFormName"
                type="text"
                placeholder="动作名称"
                class="col-span-4 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none"
              />
              <select
                v-model="exFormCategory"
                class="col-span-3 px-2 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none"
              >
                <option value="力量">力量</option>
                <option value="有氧">有氧</option>
                <option value="核心">核心</option>
                <option value="拉伸">拉伸</option>
              </select>
              <input
                v-model="exFormUnit"
                type="text"
                placeholder="单位"
                class="col-span-2 px-2 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none"
              />
              <input
                v-model.number="exFormDefaultVal"
                type="number"
                min="1"
                placeholder="默认"
                class="col-span-3 px-2 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none"
              />
              <div class="col-span-12 flex justify-end gap-2 mt-1">
                <button
                  v-if="editingExId"
                  @click="resetExForm"
                  class="text-xs px-3 py-1 text-slate-500 hover:text-slate-700 cursor-pointer"
                >
                  取消编辑
                </button>
                <button
                  @click="saveExerciseForm"
                  class="text-xs px-3 py-1.5 bg-sky-400 text-white rounded-lg hover:bg-sky-500 cursor-pointer"
                >
                  {{ editingExId ? '保存修改' : '添加动作' }}
                </button>
              </div>
            </div>


            <ul class="max-h-60 overflow-y-auto space-y-1.5">
              <li
                v-for="ex in myExercises"
                :key="ex.id"
                class="flex items-center justify-between px-3 py-2 rounded-xl border border-slate-100 hover:bg-slate-50"
              >
                <div class="text-xs">
                  <span class="font-semibold text-slate-800">{{ ex.name }}</span>
                  <span class="ml-2 text-slate-400">{{ ex.category }} · 默认 {{ ex.defaultVal }} {{ ex.unit }}</span>
                </div>
                <div class="flex gap-2">
                  <button
                    @click="startEditExercise(ex)"
                    class="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    修改
                  </button>
                  <button
                    @click="deleteExercise(ex.id)"
                    class="text-xs text-rose-400 hover:text-rose-600 cursor-pointer"
                  >
                    删除
                  </button>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </Transition>

      <!-- 计划模版弹窗 -->
      <Transition name="fade">
        <div
          v-if="showTemplateModal"
          class="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4"
          @click.self="showTemplateModal = false"
        >
          <div class="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-pink-100 p-6 animate-pop-in">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-base font-bold text-slate-900">运动计划模版</h3>
              <button
                @click="showTemplateModal = false"
                class="text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                关闭
              </button>
            </div>

            <div v-if="myDatePlans.length > 0" class="flex gap-2 mb-4 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
              <input
                v-model="newTemplateName"
                @keyup.enter="saveCurrentPlansAsTemplate"
                type="text"
                placeholder="输入新模版名称（将保存当前日期的计划）..."
                class="flex-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none"
              />
              <button
                @click="saveCurrentPlansAsTemplate"
                class="text-xs px-3 py-1.5 bg-pink-400 text-white rounded-lg hover:bg-pink-500 cursor-pointer"
              >
                存为模版
              </button>
            </div>

            <ul class="max-h-72 overflow-y-auto space-y-2.5">
              <li
                v-for="tpl in planTemplates"
                :key="tpl.id"
                class="p-3.5 rounded-xl border border-slate-200/80 hover:border-pink-200 transition"
              >
                <div class="flex items-center justify-between mb-1.5">
                  <span class="text-sm font-semibold text-slate-800">{{ tpl.name }}</span>
                  <div class="flex items-center gap-2">
                    <button
                      @click="importTemplate(tpl)"
                      class="text-xs px-2.5 py-1 bg-sky-400 text-white rounded-lg hover:bg-sky-500 cursor-pointer"
                    >
                      导入到 {{ selectedDate }}
                    </button>
                    <button
                      @click="deleteTemplate(tpl.id)"
                      class="text-xs text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      删除
                    </button>
                  </div>
                </div>
                <p class="text-xs text-slate-500">
                  {{ tpl.items.map((i) => `${i.exerciseName} ${i.value}${i.unit}`).join(" · ") }}
                </p>
              </li>
            </ul>
          </div>
        </div>
      </Transition>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: scale(0.98);
}

.list-enter-active,
.list-leave-active {
  transition: all 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}
.list-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}
.list-leave-to {
  opacity: 0;
  transform: translateX(16px);
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.25s ease;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

@keyframes pop-in {
  0% {
    opacity: 0;
    transform: scale(0.94) translateY(8px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
.animate-pop-in {
  animation: pop-in 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes cat-3d {
  0%, 100% {
    transform: perspective(400px) rotateY(-8deg) rotateX(4deg) translateY(0px);
  }
  50% {
    transform: perspective(400px) rotateY(8deg) rotateX(-4deg) translateY(-5px);
  }
}
.animate-cat-3d {
  animation: cat-3d 3.2s ease-in-out infinite;
  transform-style: preserve-3d;
}
.cat-3d-stage:hover {
  transform: perspective(400px) rotateY(12deg) scale(1.08);
}
</style>
