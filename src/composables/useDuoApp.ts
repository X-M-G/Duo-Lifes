import { ref, computed, onMounted, onUnmounted, provide, inject, type InjectionKey } from "vue";
import { supabase, hasSupabaseConfig } from "../lib/supabase";
import type { CatBreedId } from "../components/CatPet3D.vue";

export type NavTab = "home" | "calendar" | "sport" | "reading" | "diary" | "success" | "travel" | "food" | "finance";

export function createDuoAppContext() {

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

  const defaultNavItems: { id: NavTab; label: string; icon: string; bgClass: string }[] = [
    { id: "home", label: "首页", icon: "🏠", bgClass: "from-pink-50 via-white to-sky-50" },
    { id: "calendar", label: "日历", icon: "📅", bgClass: "from-violet-50/70 via-white to-sky-50/50" },
    { id: "sport", label: "运动", icon: "⚡", bgClass: "from-sky-50/70 via-white to-pink-50/70" },
    { id: "reading", label: "阅读", icon: "📖", bgClass: "from-amber-50/70 via-white to-orange-50/40" },
    { id: "diary", label: "日记", icon: "📔", bgClass: "from-rose-50/70 via-amber-50/40 to-pink-50/60" },
    { id: "success", label: "成功日记", icon: "🌟", bgClass: "from-amber-50/80 via-yellow-50/40 to-orange-50/60" },
    { id: "travel", label: "旅行", icon: "✈️", bgClass: "from-cyan-50/70 via-white to-sky-50/50" },
    { id: "food", label: "佳肴", icon: "🍜", bgClass: "from-orange-50/70 via-white to-rose-50/40" },
    { id: "finance", label: "记账", icon: "💰", bgClass: "from-emerald-50/70 via-white to-teal-50/40" },
  ];

  const STORAGE_NAV_ORDER_KEY = "duo_lifes_nav_order";
  function loadInitialNavOrder(): NavTab[] {
    const fallback = defaultNavItems.map((n) => n.id);
    try {
      const raw = localStorage.getItem(STORAGE_NAV_ORDER_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return fallback;
      const valid = parsed.filter((id): id is NavTab => fallback.includes(id));
      const missing = fallback.filter((id) => !valid.includes(id));
      return [...valid, ...missing];
    } catch {
      return fallback;
    }
  }

  const navOrder = ref<NavTab[]>(loadInitialNavOrder());
  const isReorderingNav = ref(false);
  const dragNavIndex = ref<number | null>(null);
  const navAsideRef = ref<HTMLElement | null>(null);
  let suppressNextNavClick = false;

  const navItems = computed(() =>
    navOrder.value
      .map((id) => defaultNavItems.find((n) => n.id === id))
      .filter((n): n is (typeof defaultNavItems)[number] => Boolean(n))
  );

  function saveNavOrder() {
    localStorage.setItem(STORAGE_NAV_ORDER_KEY, JSON.stringify(navOrder.value));
  }

  function moveNavItem(idx: number, delta: -1 | 1) {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= navOrder.value.length) return;
    const arr = [...navOrder.value];
    const [moved] = arr.splice(idx, 1);
    arr.splice(nextIdx, 0, moved);
    navOrder.value = arr;
    saveNavOrder();
  }

  function onNavPointerDown(e: PointerEvent, idx: number) {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("button")) return;

    const startY = e.clientY;
    let currentIdx = idx;
    let didDrag = false;

    const onPointerMove = (ev: PointerEvent) => {
      if (!didDrag && Math.abs(ev.clientY - startY) < 6) return;
      didDrag = true;
      dragNavIndex.value = currentIdx;

      const container = navAsideRef.value;
      if (!container) return;
      const items = Array.from(container.querySelectorAll<HTMLElement>("[data-nav-idx]"));
      for (let i = 0; i < items.length; i++) {
        const rect = items[i].getBoundingClientRect();
        if (ev.clientY >= rect.top && ev.clientY <= rect.bottom && i !== currentIdx) {
          const arr = [...navOrder.value];
          const [moved] = arr.splice(currentIdx, 1);
          arr.splice(i, 0, moved);
          navOrder.value = arr;
          currentIdx = i;
          dragNavIndex.value = i;
          break;
        }
      }
    };

    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      if (didDrag) {
        saveNavOrder();
        suppressNextNavClick = true;
        setTimeout(() => {
          suppressNextNavClick = false;
        }, 50);
      }
      dragNavIndex.value = null;
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  }

  function onNavItemClick(id: NavTab) {
    if (suppressNextNavClick || isReorderingNav.value) return;
    activeTab.value = id;
  }

  function resetNavOrder() {
    navOrder.value = defaultNavItems.map((n) => n.id);
    saveNavOrder();
    triggerToast("已恢复默认侧边栏顺序");
  }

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
    diary: "pink",
    success: "amber",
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
    () => navItems.value.find((n) => n.id === activeTab.value) ?? navItems.value[0]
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
  const myYearReadingDays = computed(() =>
    Array.from(getUserReadingDaysSet(currentKey.value)).filter((dt) =>
      dt.startsWith(currentYearPrefix)
    ).length
  );
  const partnerYearReadingDays = computed(() =>
    Array.from(getUserReadingDaysSet(partnerMember.value?.key)).filter((dt) =>
      dt.startsWith(currentYearPrefix)
    ).length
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
    readDates?: string[];
    updatedAt: number;
  }

  // 日记 & 成功日记（纸质笔记本）
  interface NotebookEntry {
    id: string;
    userKey: "user_a" | "user_b";
    type: "diary" | "success";
    date: string;
    weather: string;
    paperColor?: string;
    title: string;
    content: string;
    wins?: string[]; // 成功日记的三件小成就
    stamped?: boolean;
    likedByPartner?: boolean;
    createdAt: number;
  }

  const STORAGE_NOTEBOOK_KEY = "duo_lifes_notebook_entries";
  const notebookEntries = ref<NotebookEntry[]>([]);
  const notebookOwner = ref<"me" | "partner">("me");
  const notebookWeather = ref("☀️ 晴");
  const notebookPaperOptions = [
    { id: "cream", label: "米黄信纸", bg: "#fdfbf7", border: "#fde68a" },
    { id: "pink", label: "樱花淡粉", bg: "#fff5f7", border: "#fbcfe8" },
    { id: "blue", label: "晴空淡蓝", bg: "#f2f9ff", border: "#bae6fd" },
    { id: "mint", label: "薄荷浅绿", bg: "#f2fbf7", border: "#a7f3d0" },
    { id: "lavender", label: "淡雅薰衣", bg: "#f8f5ff", border: "#ddd6fe" },
  ];
  const notebookPaperColor = ref("#fdfbf7");
  const currentPaperBorder = computed(
    () => notebookPaperOptions.find((p) => p.bg === notebookPaperColor.value)?.border ?? "#fde68a"
  );
  function getPaperBorderByBg(bg?: string) {
    return notebookPaperOptions.find((p) => p.bg === bg)?.border ?? "#fde68a";
  }

  // 笔记本字体（电脑字体 vs 手绘字体）
  const notebookFont = ref<"system" | "handwriting">("system");
  function toggleNotebookFont(font: "system" | "handwriting") {
    notebookFont.value = font;
    localStorage.setItem("duo_lifes_notebook_font", font);
  }

  // 个人日记本独立密码锁
  const STORAGE_NOTEBOOK_PINS_KEY = "duo_lifes_notebook_pins";
  const notebookPins = ref<Record<"user_a" | "user_b", string>>({ user_a: "", user_b: "" });
  const unlockedNotebooks = ref<Record<"user_a" | "user_b", boolean>>({ user_a: false, user_b: false });
  const pinUnlockInput = ref("");
  const pinUnlockError = ref("");
  const showPinModal = ref(false);
  const newPinInput = ref("");
  const isResettingPin = ref(false);

  const isCurrentNotebookLocked = computed(() => {
    const key = activeNotebookKey.value;
    if (!key) return false;
    const pin = notebookPins.value[key];
    return Boolean(pin) && !unlockedNotebooks.value[key];
  });

  function unlockCurrentNotebook() {
    const key = activeNotebookKey.value;
    if (!key) return;
    if (pinUnlockInput.value === notebookPins.value[key]) {
      unlockedNotebooks.value = { ...unlockedNotebooks.value, [key]: true };
      pinUnlockInput.value = "";
      pinUnlockError.value = "";
      triggerToast("日记本已解锁 🔓");
    } else {
      pinUnlockError.value = "密码不正确，请重试";
    }
  }

  function saveMyNotebookPin() {
    if (!currentKey.value) return;
    const pin = newPinInput.value.trim();
    notebookPins.value = { ...notebookPins.value, [currentKey.value]: pin };
    localStorage.setItem(STORAGE_NOTEBOOK_PINS_KEY, JSON.stringify(notebookPins.value));
    syncToCloud(STORAGE_NOTEBOOK_PINS_KEY, notebookPins.value);
    unlockedNotebooks.value = { ...unlockedNotebooks.value, [currentKey.value]: true };
    newPinInput.value = "";
    showPinModal.value = false;
    isResettingPin.value = false;
    triggerToast(pin ? "已设置日记本密码 🔒" : "已取消日记本密码");
  }

  function resetLockedNotebookPin() {
    const key = activeNotebookKey.value;
    if (!key) return;
    const pin = newPinInput.value.trim();
    notebookPins.value = { ...notebookPins.value, [key]: pin };
    localStorage.setItem(STORAGE_NOTEBOOK_PINS_KEY, JSON.stringify(notebookPins.value));
    syncToCloud(STORAGE_NOTEBOOK_PINS_KEY, notebookPins.value);
    unlockedNotebooks.value = { ...unlockedNotebooks.value, [key]: true };
    newPinInput.value = "";
    isResettingPin.value = false;
    pinUnlockError.value = "";
    triggerToast(pin ? "已重新设置日记本密码 🔒" : "已清除密码并解锁");
  }
  const notebookTitle = ref("");
  const notebookContent = ref("");
  const notebookRightContent = ref("");
  const notebookWriteMode = ref<"write" | "history">("write");
  const isTurningPage = ref(false);
  const rightTextareaRef = ref<HTMLTextAreaElement | null>(null);
  const successWin1 = ref("");
  const successWin2 = ref("");
  const successWin3 = ref("");
  const notebookPageIdx = ref(0);

  function handleLeftDiaryInput() {
    if (activeTab.value !== "diary") return;
    const lineCount = notebookContent.value.split("\n").length;
    if (notebookContent.value.length >= 220 || lineCount > 8) {
      rightTextareaRef.value?.focus();
    }
  }

  const activeNotebookKey = computed(() =>
    notebookOwner.value === "me" ? currentKey.value : partnerMember.value?.key
  );

  const currentNotebookList = computed(() =>
    notebookEntries.value
      .filter(
        (e) =>
          (e.type === "diary" || e.type === "success") &&
          e.type === activeTab.value &&
          e.userKey === activeNotebookKey.value
      )
      .sort((a, b) => b.createdAt - a.createdAt)
  );

  const currentDisplayEntry = computed(
    () => currentNotebookList.value[notebookPageIdx.value] ?? null
  );

  function saveNotebookToStorage() {
    localStorage.setItem(STORAGE_NOTEBOOK_KEY, JSON.stringify(notebookEntries.value));
    syncToCloud(STORAGE_NOTEBOOK_KEY, notebookEntries.value);
  }

  function submitNotebookEntry() {
    if (!currentKey.value) return;
    if (activeTab.value !== "diary" && activeTab.value !== "success") return;

    if (activeTab.value === "diary") {
      const leftText = notebookContent.value.trim();
      const rightText = notebookRightContent.value.trim();
      const combined = [leftText, rightText].filter(Boolean).join("\n\n");
      if (!combined) return;
      isTurningPage.value = true;
      setTimeout(() => {
        notebookEntries.value.unshift({
          id: `nb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          userKey: currentKey.value!,
          type: "diary",
          date: selectedDate.value,
          weather: notebookWeather.value,
          paperColor: notebookPaperColor.value,
          title: notebookTitle.value.trim() || `${selectedDate.value} 的小确幸`,
          content: combined,
          createdAt: Date.now(),
        });
        notebookTitle.value = "";
        notebookContent.value = "";
        notebookRightContent.value = "";
        notebookPageIdx.value = 0;
        saveNotebookToStorage();
        isTurningPage.value = false;
        triggerToast("已翻开新的一页，可以继续写啦 ✍️");
      }, 550);
    } else {
      const wins = [successWin1.value.trim(), successWin2.value.trim(), successWin3.value.trim()].filter(Boolean);
      if (wins.length === 0) return;
      notebookEntries.value.unshift({
        id: `nb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        userKey: currentKey.value,
        type: "success",
        date: selectedDate.value,
        weather: notebookWeather.value,
        paperColor: notebookPaperColor.value,
        title: `${selectedDate.value} 成功时刻`,
        content: notebookContent.value.trim(),
        wins,
        stamped: true,
        createdAt: Date.now(),
      });
      successWin1.value = "";
      successWin2.value = "";
      successWin3.value = "";
      notebookContent.value = "";
      notebookPageIdx.value = 0;
      saveNotebookToStorage();
      triggerToast("已盖上今日成功印章 🌟");
    }
  }

  function toggleNotebookLike(id: string) {
    notebookEntries.value = notebookEntries.value.map((e) =>
      e.id === id ? { ...e, likedByPartner: !e.likedByPartner } : e
    );
    saveNotebookToStorage();
  }

  function deleteNotebookEntry(id: string) {
    notebookEntries.value = notebookEntries.value.filter((e) => e.id !== id);
    if (notebookPageIdx.value >= currentNotebookList.value.length) {
      notebookPageIdx.value = Math.max(0, currentNotebookList.value.length - 1);
    }
    saveNotebookToStorage();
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

  function getBookReadDates(book: BookItem): string[] {
    if (Array.isArray(book.readDates)) return book.readDates;
    // 兼容旧数据：未记录 readDates 且已有阅读页数时，合并感想日期与 updatedAt 所在日期
    const dates = new Set<string>();
    if (Array.isArray(book.notes)) {
      book.notes.forEach((n) => {
        if (n.date) dates.add(n.date);
      });
    }
    if (book.currentPage > 0 && book.updatedAt) {
      dates.add(formatDate(new Date(book.updatedAt)));
    }
    return Array.from(dates);
  }

  const supplementReadDate = ref<string>(todayStr);

  function addSupplementReadDate() {
    if (!currentKey.value || !supplementReadDate.value) return;
    const targetDate = supplementReadDate.value;
    const myBooks = books.value.filter((b) => b.userKey === currentKey.value);
    if (myBooks.length === 0) {
      triggerToast("请先添加一本书籍后再补记阅读日期");
      return;
    }
    const targetBook = myBooks.find((b) => b.status === "reading") || myBooks[0];
    const existing = getBookReadDates(targetBook);
    if (getUserReadingDaysSet(currentKey.value).has(targetDate)) {
      triggerToast(`${targetDate} 已在阅读记录中`);
      return;
    }
    books.value = books.value.map((b) =>
      b.id === targetBook.id
        ? { ...b, readDates: [...existing, targetDate] }
        : b
    );
    saveBooksToStorage();
    triggerToast(`已补记 ${targetDate} 的阅读记录`);
  }

  function removeUserReadDate(dateStr: string) {
    if (!currentKey.value) return;
    let changed = false;
    books.value = books.value.map((b) => {
      if (b.userKey !== currentKey.value) return b;
      const dates = getBookReadDates(b);
      if (!dates.includes(dateStr)) return b;
      changed = true;
      return {
        ...b,
        readDates: dates.filter((d) => d !== dateStr),
      };
    });
    if (changed) {
      saveBooksToStorage();
      triggerToast(`已移除 ${dateStr} 的阅读记录`);
    }
  }

  function appendReadDateIfChanged(book: BookItem, pageChanged: boolean): string[] {
    const existing = getBookReadDates(book);
    if (!pageChanged) return existing;
    const today = formatDate(new Date());
    return existing.includes(today) ? existing : [...existing, today];
  }

  function getUserReadingDaysSet(userKey?: "user_a" | "user_b" | null): Set<string> {
    if (!userKey) return new Set();
    const dates = new Set<string>();
    books.value
      .filter((b) => b.userKey === userKey)
      .forEach((b) => {
        getBookReadDates(b).forEach((d) => dates.add(d));
      });
    return dates;
  }

  const readingComparisonStats = computed(() => {
    const monthPrefix = todayStr.slice(0, 7);
    return members.value.map((m) => {
      const userBooks = books.value.filter((b) => b.userKey === m.key);
      const daySet = getUserReadingDaysSet(m.key);
      const yearDays = Array.from(daySet).filter((d) => d.startsWith(currentYearPrefix)).length;
      const monthDays = Array.from(daySet).filter((d) => d.startsWith(monthPrefix)).length;
      const totalPagesRead = userBooks.reduce((sum, b) => sum + (Number(b.currentPage) || 0), 0);
      const doneCount = userBooks.filter((b) => b.status === "done").length;
      const readingCount = userBooks.filter((b) => b.status === "reading").length;
      return {
        userKey: m.key,
        name: m.name,
        avatar: m.avatar,
        yearDays,
        monthDays,
        totalPagesRead,
        doneCount,
        readingCount,
        hasReadToday: daySet.has(todayStr),
      };
    });
  });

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
    const pageChanged = nextPage !== book.currentPage;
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
              date: formatDate(new Date()),
            },
            ...prevNotes,
          ]
        : prevNotes;
      return {
        ...b,
        currentPage: nextPage,
        status: nextPage >= b.totalPage ? "done" : nextPage > 0 ? "reading" : b.status,
        notes: nextNotes,
        readDates: appendReadDateIfChanged(b, pageChanged),
        updatedAt: Date.now(),
      };
    });
    saveBooksToStorage();
    editingBookId.value = null;
    triggerToast(pageChanged ? "已更新阅读进度与感想" : "已保存感想（页数未变化，不计入当日阅读）");
  }

  // 修改与删除单条阅读感想
  const editingNoteId = ref<string | null>(null);
  const editingNoteBookId = ref<string | null>(null);
  const editingNoteContent = ref<string>("");

  function startEditBookNote(bookId: string, note: BookNote) {
    editingNoteBookId.value = bookId;
    editingNoteId.value = note.id;
    editingNoteContent.value = note.content;
  }

  function cancelEditBookNote() {
    editingNoteBookId.value = null;
    editingNoteId.value = null;
    editingNoteContent.value = "";
  }

  function saveEditBookNote(bookId: string, noteId: string) {
    const content = editingNoteContent.value.trim();
    if (!content) {
      triggerToast("感想内容不能为空");
      return;
    }
    books.value = books.value.map((b) => {
      if (b.id !== bookId || !Array.isArray(b.notes)) return b;
      return {
        ...b,
        notes: b.notes.map((n) => (n.id === noteId ? { ...n, content } : n)),
      };
    });
    saveBooksToStorage();
    cancelEditBookNote();
    triggerToast("已修改阅读感想");
  }

  function deleteBookNote(bookId: string, noteId: string) {
    books.value = books.value.map((b) => {
      if (b.id !== bookId || !Array.isArray(b.notes)) return b;
      return {
        ...b,
        notes: b.notes.filter((n) => n.id !== noteId),
      };
    });
    if (editingNoteBookId.value === bookId && editingNoteId.value === noteId) {
      cancelEditBookNote();
    }
    saveBooksToStorage();
    triggerToast("已删除阅读感想");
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
    const initialPage = bookStatus.value === "done" ? total : 0;
    const newBook: BookItem = {
      id: `book-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userKey: currentKey.value,
      title,
      author: bookAuthor.value.trim(),
      status: bookStatus.value,
      currentPage: initialPage,
      totalPage: total,
      note: "",
      readDates: initialPage > 0 ? [formatDate(new Date())] : [],
      updatedAt: Date.now(),
    };
    books.value.unshift(newBook);
    saveBooksToStorage();
    bookTitle.value = "";
    bookAuthor.value = "";
    triggerToast("已加入书架");
  }

  function addBookPages(id: string, delta: number) {
    let changed = false;
    books.value = books.value.map((b) => {
      if (b.id !== id) return b;
      const next = Math.min(b.totalPage, Math.max(0, b.currentPage + delta));
      if (next === b.currentPage) return b;
      changed = true;
      return {
        ...b,
        currentPage: next,
        status: next >= b.totalPage ? "done" : "reading",
        readDates: appendReadDateIfChanged(b, true),
        updatedAt: Date.now(),
      };
    });
    if (changed) saveBooksToStorage();
  }

  function toggleBookDone(id: string) {
    books.value = books.value.map((b) => {
      if (b.id !== id) return b;
      const isDone = b.status === "done";
      const nextPage = isDone ? 0 : b.totalPage;
      // 只有从非读完切到读完且页数有变化时才算当日阅读
      const countedAsRead = !isDone && nextPage !== b.currentPage;
      return {
        ...b,
        status: isDone ? "reading" : "done",
        currentPage: nextPage,
        readDates: appendReadDateIfChanged(b, countedAsRead),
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
    const myReadSet = getUserReadingDaysSet(currentKey.value);
    const partnerReadSet = getUserReadingDaysSet(partnerMember.value?.key);
    const items: {
      label: string;
      sport: number;
      reading: number;
      myReading: number;
      partnerReading: number;
      finance: number;
    }[] = [];

    if (homeChartMode.value === "week") {
      const weekNames = ["一", "二", "三", "四", "五", "六", "日"];
      const { dates } = getWeekRange(homeAnchorDate.value);
      dates.forEach((dateStr, idx) => {
        const myR = myReadSet.has(dateStr) ? 1 : 0;
        const partnerR = partnerReadSet.has(dateStr) ? 1 : 0;
        items.push({
          label: `周${weekNames[idx]}`,
          sport: logs.value.some((l) => l.date === dateStr) ? 1 : 0,
          reading: myR,
          myReading: myR,
          partnerReading: partnerR,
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
        const myR = myReadSet.has(dateStr) ? 1 : 0;
        const partnerR = partnerReadSet.has(dateStr) ? 1 : 0;
        items.push({
          label: String(day),
          sport: logs.value.some((l) => l.date === dateStr) ? 1 : 0,
          reading: myR,
          myReading: myR,
          partnerReading: partnerR,
          finance: financeRecords.value
            .filter((r) => r.userKey === currentKey.value && r.date === dateStr)
            .reduce((s, r) => s + (Number(r.amount) || 0), 0),
        });
      }
    } else {
      const y = d.getFullYear();
      const myReadDates = Array.from(myReadSet);
      const partnerReadDates = Array.from(partnerReadSet);
      for (let m = 1; m <= 12; m++) {
        const prefix = `${y}-${String(m).padStart(2, "0")}`;
        const myR = myReadDates.filter((dt) => dt.startsWith(prefix)).length;
        const partnerR = partnerReadDates.filter((dt) => dt.startsWith(prefix)).length;
        items.push({
          label: `${m}月`,
          sport: new Set(logs.value.filter((l) => l.date.startsWith(prefix)).map((l) => l.date)).size,
          reading: myR,
          myReading: myR,
          partnerReading: partnerR,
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
    } else if (key === STORAGE_NOTEBOOK_KEY && Array.isArray(val)) {
      notebookEntries.value = val;
      localStorage.setItem(STORAGE_NOTEBOOK_KEY, JSON.stringify(val));
    } else if (key === STORAGE_NOTEBOOK_PINS_KEY && typeof val === "object" && val !== null) {
      notebookPins.value = val as Record<"user_a" | "user_b", string>;
      localStorage.setItem(STORAGE_NOTEBOOK_PINS_KEY, JSON.stringify(val));
    }
  }

  const authLoading = ref(hasSupabaseConfig);
  const isAuthenticated = ref(!hasSupabaseConfig);
  const authEmail = ref("");
  const authPassword = ref("");
  const authError = ref("");
  const authSubmitting = ref(false);
  const authUserEmail = ref("");
  let cloudSyncStarted = false;

  async function loginWithEmail() {
    const email = authEmail.value.trim();
    const password = authPassword.value;
    if (!email || !password) {
      authError.value = "请输入邮箱和密码";
      return;
    }
    authSubmitting.value = true;
    authError.value = "";
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        authError.value = error.message.includes("Invalid login credentials")
          ? "邮箱或密码错误，请重试"
          : error.message;
        return;
      }
      isAuthenticated.value = true;
      authUserEmail.value = data.user?.email ?? email;
      authPassword.value = "";
      await initCloudSync();
      triggerToast("登录成功");
    } catch {
      authError.value = "登录请求失败，请检查网络连接";
    } finally {
      authSubmitting.value = false;
    }
  }

  async function logoutAuth() {
    if (!hasSupabaseConfig) return;
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore
    }
    isAuthenticated.value = false;
    authUserEmail.value = "";
    cloudSyncStarted = false;
    triggerToast("已退出账号登录");
  }

  async function initCloudSync() {
    if (!hasSupabaseConfig || !isAuthenticated.value) return;
    try {
      const { data, error } = await supabase.from("duo_data").select("key, value");
      if (!error && Array.isArray(data)) {
        for (const row of data) {
          applyCloudRecord(row.key, row.value);
        }
      }

      if (!cloudSyncStarted) {
        cloudSyncStarted = true;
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
      }
    } catch {
      // ignore offline
    }
  }

  onMounted(async () => {
    window.addEventListener("keydown", handleKeydown);
    checkForAppUpdate();

    if (hasSupabaseConfig) {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
          isAuthenticated.value = true;
          authUserEmail.value = data.session.user.email ?? "";
          await initCloudSync();
        }
      } catch {
        // ignore network error while checking session
      } finally {
        authLoading.value = false;
      }

      supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          isAuthenticated.value = true;
          authUserEmail.value = session.user.email ?? "";
          initCloudSync();
        } else {
          isAuthenticated.value = false;
          authUserEmail.value = "";
          cloudSyncStarted = false;
        }
      });
    }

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

    const savedNotebook = localStorage.getItem(STORAGE_NOTEBOOK_KEY);
    if (savedNotebook) {
      try {
        const parsed = JSON.parse(savedNotebook);
        if (Array.isArray(parsed)) notebookEntries.value = parsed;
      } catch {
        // ignore
      }
    }

    const savedPins = localStorage.getItem(STORAGE_NOTEBOOK_PINS_KEY);
    if (savedPins) {
      try {
        const parsed = JSON.parse(savedPins);
        if (parsed && typeof parsed === "object") notebookPins.value = parsed;
      } catch {
        // ignore
      }
    }

    const savedFont = localStorage.getItem("duo_lifes_notebook_font");
    if (savedFont === "system" || savedFont === "handwriting") {
      notebookFont.value = savedFont;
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
    if (!currentKey.value || activeTab.value === "home" || activeTab.value === "sport" || activeTab.value === "calendar" || activeTab.value === "reading" || activeTab.value === "diary" || activeTab.value === "success") return;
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

  return {
    STORAGE_MEMBERS_KEY,
    STORAGE_CURRENT_KEY,
    STORAGE_LOGS_KEY,
    STORAGE_PLANS_KEY,
    STORAGE_EXERCISES_KEY,
    STORAGE_TEMPLATES_KEY,
    STORAGE_POKES_KEY,
    STORAGE_LIFE_KEY,
    defaultMembers,
    defaultExercises,
    defaultTemplates,
    defaultNavItems,
    STORAGE_NAV_ORDER_KEY,
    loadInitialNavOrder,
    navOrder,
    isReorderingNav,
    dragNavIndex,
    navAsideRef,
    suppressNextNavClick,
    navItems,
    saveNavOrder,
    moveNavItem,
    onNavPointerDown,
    onNavItemClick,
    resetNavOrder,
    lightThemes,
    tabThemeMap,
    getTabBgClass,
    formatDate,
    todayStr,
    activeTab,
    members,
    currentKey,
    logs,
    plans,
    lifeRecords,
    selectedDate,
    currentMonthDate,
    exercisesByUser,
    planTemplates,
    isEditingName,
    editingNameInput,
    showAvatarModal,
    avatarColorOptions,
    saveMembersToStorage,
    setAvatarColor,
    handleAvatarUpload,
    clearCustomAvatar,
    entryMode,
    planRepeat,
    selectedExerciseId,
    inputSets,
    inputValue,
    inputNote,
    valueInputRef,
    editingLogId,
    editLogValue,
    editLogSets,
    editLogNote,
    showExerciseModal,
    editingExId,
    exFormName,
    exFormCategory,
    exFormUnit,
    exFormDefaultVal,
    showTemplateModal,
    newTemplateName,
    pokes,
    lifeTitle,
    lifeDetail,
    lifeAmount,
    toastMessage,
    showToast,
    triggerToast,
    currentNavConfig,
    currentMember,
    partnerMember,
    myExercises,
    selectedExercise,
    isToday,
    myUnreadPoke,
    myDateLogs,
    myDatePlans,
    partnerDateLogs,
    myDateCount,
    partnerDateCount,
    totalDateCount,
    myProgressPercent,
    STORAGE_CAT_BREEDS_KEY,
    catBreedOptions,
    catBreedByUser,
    openBreedMenuUser,
    getCatBreedMeta,
    setUserCatBreed,
    closeBreedMenu,
    catFedBonusByUser,
    catTalkByUser,
    catActionByUser,
    getUserRecent3DaysSport,
    getCatMood,
    getCatComfort,
    getCatFoodGrams,
    petUserCat,
    feedUserCat,
    currentYearPrefix,
    yearSportDays,
    myYearReadingDays,
    partnerYearReadingDays,
    yearFinanceTotal,
    currentLifeRecords,
    financeOwner,
    financeRange,
    financeQuickItems,
    lifeAmountInputRef,
    chooseFinanceQuickItem,
    getWeekRange,
    financeRecords,
    activeFinanceKey,
    scopedFinanceRecords,
    financeFilteredRecords,
    financeFilteredTotal,
    STORAGE_NOTEBOOK_KEY,
    notebookEntries,
    notebookOwner,
    notebookWeather,
    notebookPaperOptions,
    notebookPaperColor,
    currentPaperBorder,
    getPaperBorderByBg,
    notebookFont,
    toggleNotebookFont,
    STORAGE_NOTEBOOK_PINS_KEY,
    notebookPins,
    unlockedNotebooks,
    pinUnlockInput,
    pinUnlockError,
    showPinModal,
    newPinInput,
    isResettingPin,
    isCurrentNotebookLocked,
    unlockCurrentNotebook,
    saveMyNotebookPin,
    resetLockedNotebookPin,
    notebookTitle,
    notebookContent,
    notebookRightContent,
    notebookWriteMode,
    isTurningPage,
    rightTextareaRef,
    successWin1,
    successWin2,
    successWin3,
    notebookPageIdx,
    handleLeftDiaryInput,
    activeNotebookKey,
    currentNotebookList,
    currentDisplayEntry,
    saveNotebookToStorage,
    submitNotebookEntry,
    toggleNotebookLike,
    deleteNotebookEntry,
    STORAGE_BOOKS_KEY,
    STORAGE_CALENDAR_TASKS_KEY,
    calendarTasks,
    newCalendarTaskTitle,
    newCalendarTaskTheme,
    calendarTaskRepeat,
    calendarTaskSpan,
    taskBatches,
    showTaskUndoModal,
    calendarThemes,
    newCustomTheme,
    addCustomCalendarTheme,
    selectedDateTasks,
    getDateTaskCount,
    saveCalendarTasksToStorage,
    addCalendarTask,
    toggleCalendarTask,
    deleteCalendarTask,
    undoTaskBatch,
    getThemeBadgeStyle,
    books,
    bookOwner,
    bookFilter,
    bookTitle,
    bookAuthor,
    bookTotalPage,
    bookStatus,
    getBookReadDates,
    supplementReadDate,
    addSupplementReadDate,
    removeUserReadDate,
    appendReadDateIfChanged,
    getUserReadingDaysSet,
    readingComparisonStats,
    editingBookId,
    editBookPage,
    editBookNote,
    startUpdateBook,
    saveUpdateBook,
    editingNoteId,
    editingNoteBookId,
    editingNoteContent,
    startEditBookNote,
    cancelEditBookNote,
    saveEditBookNote,
    deleteBookNote,
    activeBookKey,
    filteredBooks,
    saveBooksToStorage,
    addBook,
    addBookPages,
    toggleBookDone,
    deleteBook,
    homeChartMode,
    homeAnchorDate,
    shiftHomeAnchor,
    homeAnchorLabel,
    homeSummaryCards,
    homeDetailRange,
    homeDetailRecords,
    homeChartBars,
    financeLineCoords,
    financeLinePoints,
    calcStreak,
    myStreak,
    partnerStreak,
    statsTarget,
    statsRange,
    volumeStats,
    currentMonthLabel,
    calendarCells,
    shiftMonth,
    handleKeydown,
    appVersion,
    availableUpdate,
    isUpdating,
    checkForAppUpdate,
    installAppUpdate,
    syncToCloud,
    applyCloudRecord,
    initCloudSync,
    selectMember,
    switchMember,
    startEditName,
    saveEditName,
    shiftDate,
    resetToToday,
    chooseExercise,
    addQuickValue,
    saveLogsToStorage,
    savePlansToStorage,
    saveExercisesToStorage,
    saveTemplatesToStorage,
    saveLifeToStorage,
    submitEntry,
    openExerciseModal,
    resetExForm,
    startEditExercise,
    saveExerciseForm,
    deleteExercise,
    importTemplate,
    saveCurrentPlansAsTemplate,
    deleteTemplate,
    startEditLog,
    saveEditLog,
    cancelEditLog,
    deleteLog,
    toggleLikeLog,
    pokePartner,
    dismissPoke,
    togglePlan,
    deletePlan,
    completeAllPlans,
    clearDatePlans,
    addLifeRecord,
    deleteLifeRecord,
    exportBackup,
    getCategoryStyle,
    getDuoHeatmapColor,
    hasSupabaseConfig,
    authLoading,
    isAuthenticated,
    authEmail,
    authPassword,
    authError,
    authSubmitting,
    authUserEmail,
    loginWithEmail,
    logoutAuth
  };
}

export type DuoAppContext = ReturnType<typeof createDuoAppContext>;
export const DUO_APP_KEY: InjectionKey<DuoAppContext> = Symbol("duoApp");

export function provideDuoApp(): DuoAppContext {
  const ctx = createDuoAppContext();
  provide(DUO_APP_KEY, ctx);
  return ctx;
}

export function useDuoApp(): DuoAppContext {
  const ctx = inject(DUO_APP_KEY);
  if (!ctx) throw new Error("useDuoApp must be used inside App.vue");
  return ctx;
}
