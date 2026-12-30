<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";

interface MemberProfile {
  key: "user_a" | "user_b";
  name: string;
  color: string;
  ringColor: string;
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
  date: string; // YYYY-MM-DD
  createdAt: number;
  likedByPartner?: boolean;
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
  date: string; // YYYY-MM-DD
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

const STORAGE_MEMBERS_KEY = "duo_lifes_members";
const STORAGE_CURRENT_KEY = "duo_lifes_current_member";
const STORAGE_LOGS_KEY = "duo_lifes_logs";
const STORAGE_PLANS_KEY = "duo_lifes_plans";
const STORAGE_EXERCISES_KEY = "duo_lifes_exercises_by_user";
const STORAGE_TEMPLATES_KEY = "duo_lifes_plan_templates";
const STORAGE_POKES_KEY = "duo_lifes_pokes";

const defaultMembers: MemberProfile[] = [
  {
    key: "user_a",
    name: "RmmR",
    color: "bg-sky-400",
    ringColor: "ring-sky-400/30",
  },
  {
    key: "user_b",
    name: "YmmY",
    color: "bg-rose-400",
    ringColor: "ring-rose-400/30",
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

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const todayStr = formatDate(new Date());

const members = ref<MemberProfile[]>([...defaultMembers]);
const currentKey = ref<"user_a" | "user_b" | null>(null);
const logs = ref<WorkoutLog[]>([]);
const plans = ref<WorkoutPlan[]>([]);
const selectedDate = ref<string>(todayStr);
const currentMonthDate = ref<Date>(new Date(new Date().getFullYear(), new Date().getMonth(), 1));

// 每个人的专属动作库
const exercisesByUser = ref<Record<"user_a" | "user_b", ExerciseItem[]>>({
  user_a: [...defaultExercises],
  user_b: [...defaultExercises],
});

// 计划模版
const planTemplates = ref<PlanTemplate[]>([...defaultTemplates]);

// 改名状态
const isEditingName = ref(false);
const editingNameInput = ref("");

// 快速录入 / 计划模式切换
const entryMode = ref<"log" | "plan">("log");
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

const myUnreadPoke = computed(() => {
  if (!currentKey.value) return null;
  const p = pokes.value[currentKey.value];
  if (p && p.date === todayStr) return p;
  return null;
});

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

// 计算连续打卡天数（从今天或昨天开始往前推）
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

// 运动量统计视角与时间范围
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

  // 周一为第一天：0(周日)->6, 1(周一)->0 ... 6(周六)->5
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

onMounted(() => {
  window.addEventListener("keydown", handleKeydown);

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
      if (parsed?.user_a && parsed?.user_b) {
        exercisesByUser.value = parsed;
      }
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

  if (myExercises.value.length > 0) {
    selectedExerciseId.value = myExercises.value[0].id;
    inputValue.value = myExercises.value[0].defaultVal;
  }
});

onUnmounted(() => {
  window.removeEventListener("keydown", handleKeydown);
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
  localStorage.setItem(STORAGE_MEMBERS_KEY, JSON.stringify(members.value));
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
}

function savePlansToStorage() {
  localStorage.setItem(STORAGE_PLANS_KEY, JSON.stringify(plans.value));
}

function saveExercisesToStorage() {
  localStorage.setItem(STORAGE_EXERCISES_KEY, JSON.stringify(exercisesByUser.value));
}

function saveTemplatesToStorage() {
  localStorage.setItem(STORAGE_TEMPLATES_KEY, JSON.stringify(planTemplates.value));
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
    const newPlan: WorkoutPlan = {
      id: `plan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      userKey: currentKey.value,
      exerciseId: selectedExercise.value.id,
      exerciseName: selectedExercise.value.name,
      category: selectedExercise.value.category,
      unit: selectedExercise.value.unit,
      sets: Math.max(1, Number(inputSets.value) || 1),
      value: Number(inputValue.value),
      date: selectedDate.value,
      completed: false,
      createdAt: Date.now(),
    };
    plans.value.unshift(newPlan);
    savePlansToStorage();
    triggerToast("已添加到运动计划");
  }
}

// 动作库管理（增删改）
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

// 计划模版导入与保存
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

// 原地编辑已记录的运动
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
  if (nowLiked) {
    triggerToast("已给 TA 送出小红心");
  }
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

function completePlan(plan: WorkoutPlan) {
  if (plan.completed || !currentKey.value) return;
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
  };
  logs.value.unshift(newLog);
  saveLogsToStorage();
  triggerToast(`已完成计划：${plan.exerciseName}`);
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

function exportBackup() {
  const data = {
    members: members.value,
    exercisesByUser: exercisesByUser.value,
    planTemplates: planTemplates.value,
    plans: plans.value,
    logs: logs.value,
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
      return "bg-amber-50 text-amber-700 border-amber-200/70";
    case "有氧":
      return "bg-sky-50 text-sky-700 border-sky-200/70";
    case "核心":
      return "bg-violet-50 text-violet-700 border-violet-200/70";
    default:
      return "bg-teal-50 text-teal-700 border-teal-200/70";
  }
}

function getDuoHeatmapColor(myCount = 0, partnerCount = 0) {
  if (myCount > 0 && partnerCount > 0) {
    return "bg-emerald-500 text-white font-semibold shadow-xs";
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
      class="min-h-screen bg-gradient-to-br from-rose-50 via-white to-amber-50/60 flex flex-col items-center justify-center p-6 text-slate-800"
    >
      <div
        class="w-full max-w-md bg-white/90 backdrop-blur rounded-3xl shadow-lg shadow-rose-100/80 border border-rose-100 p-8 text-center animate-pop-in"
      >
        <div class="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-400 to-pink-500 text-white mb-4 shadow-sm shadow-rose-200">
          <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900">Duo Lifes</h1>
        <p class="mt-2 text-sm text-rose-400/90">选择你的身份，一起记录每天的心动与汗水</p>

        <div class="mt-8 grid grid-cols-2 gap-4">
          <button
            v-for="member in members"
            :key="member.key"
            @click="selectMember(member.key)"
            class="group flex flex-col items-center p-6 rounded-2xl border border-rose-100 bg-white hover:border-rose-300 hover:shadow-md hover:shadow-rose-100/60 hover:-translate-y-1 active:scale-95 transition-all duration-200 cursor-pointer"
          >
            <div
              :class="[
                member.color,
                member.ringColor,
                'w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-bold shadow-sm ring-4 group-hover:scale-110 transition-transform duration-200',
              ]"
            >
              {{ member.name.slice(0, 1).toUpperCase() }}
            </div>
            <span class="mt-3 font-semibold text-slate-800">{{ member.name }}</span>
            <span class="mt-1 text-xs text-slate-400 group-hover:text-slate-600 transition-colors">
              点击进入 &rarr;
            </span>
          </button>
        </div>
      </div>
    </div>

    <!-- 主界面 -->
    <div v-else key="dashboard" class="min-h-screen bg-gradient-to-br from-rose-50/50 via-slate-50 to-amber-50/30 text-slate-800 flex flex-col">
      <!-- 顶部栏 -->
      <header class="sticky top-0 z-20 bg-white/85 backdrop-blur border-b border-rose-100 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-400 to-pink-500 text-white flex items-center justify-center shadow-xs shadow-rose-200">
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
          <span class="text-lg font-bold tracking-tight text-slate-900">Duo Lifes</span>
        </div>

        <!-- 日期选择器 -->
        <div class="flex items-center gap-1.5 bg-slate-100/80 p-1 rounded-xl border border-slate-200/70">
          <button
            @click="shiftDate(-1)"
            class="px-2 py-1 text-xs text-slate-600 hover:bg-white hover:shadow-xs rounded-lg transition cursor-pointer"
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
            class="px-2 py-1 text-xs text-slate-600 hover:bg-white hover:shadow-xs rounded-lg transition cursor-pointer"
            title="后一天"
          >
            &rarr;
          </button>
          <button
            v-if="!isToday"
            @click="resetToToday"
            class="ml-1 px-2 py-1 text-[11px] font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-700 transition cursor-pointer"
          >
            回今天
          </button>
        </div>

        <div class="flex items-center gap-3">
          <div class="flex items-center gap-2">
            <div
              :class="[
                currentMember.color,
                'w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-xs',
              ]"
            >
              {{ currentMember.name.slice(0, 1).toUpperCase() }}
            </div>

            <template v-if="isEditingName">
              <input
                v-model="editingNameInput"
                @keyup.enter="saveEditName"
                @keyup.esc="isEditingName = false"
                type="text"
                maxlength="16"
                class="px-2 py-1 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 w-28"
                autofocus
              />
              <button
                @click="saveEditName"
                class="text-xs px-2.5 py-1 bg-slate-900 text-white rounded-lg hover:bg-slate-700 active:scale-95 transition cursor-pointer"
              >
                保存
              </button>
            </template>
            <template v-else>
              <span class="text-sm font-semibold text-slate-700">{{ currentMember.name }}</span>
              <button
                @click="startEditName"
                class="text-xs text-slate-400 hover:text-slate-600 transition cursor-pointer"
                title="修改昵称"
              >
                改名
              </button>
            </template>
          </div>

          <div class="h-4 w-px bg-slate-200"></div>

          <button
            @click="exportBackup"
            class="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 active:scale-95 transition cursor-pointer"
            title="导出 JSON 备份"
          >
            备份
          </button>

          <button
            @click="switchMember"
            class="text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 active:scale-95 transition cursor-pointer"
          >
            切换身份
          </button>
        </div>
      </header>

      <!-- 轻提示 -->
      <Transition name="toast">
        <div
          v-if="showToast"
          class="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-lg"
        >
          <svg class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span>{{ toastMessage }}</span>
        </div>
      </Transition>

      <!-- 主内容区 -->
      <main class="flex-1 max-w-6xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- 收到对方的戳一戳提醒横幅 -->
        <Transition name="fade">
          <div
            v-if="myUnreadPoke"
            class="lg:col-span-12 bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-200/80 rounded-2xl px-5 py-3 flex items-center justify-between shadow-xs"
          >
            <div class="flex items-center gap-2.5 text-sm text-rose-700">
              <span class="text-base">💕</span>
              <span>
                <strong class="font-semibold">{{ myUnreadPoke.fromName }}</strong>
                戳了戳你：今天记得一起动一动哦！
              </span>
            </div>
            <button
              @click="dismissPoke"
              class="text-xs px-3 py-1 rounded-lg bg-white text-rose-600 border border-rose-200 hover:bg-rose-100 transition cursor-pointer"
            >
              知道啦
            </button>
          </div>
        </Transition>
        <!-- 左侧：快速录入/计划 + 运动清单 -->
        <section class="lg:col-span-7 flex flex-col gap-6">
          <!-- 快速打卡 / 制定计划卡片 -->
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
            <div class="flex items-center justify-between mb-4">
              <div class="inline-flex bg-slate-100 p-1 rounded-xl">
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
                  class="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
                >
                  计划模版
                </button>
                <button
                  @click="openExerciseModal"
                  class="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition cursor-pointer"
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
                    ? 'bg-rose-500 text-white border-rose-500 shadow-xs shadow-rose-200'
                    : 'bg-rose-50/40 text-slate-600 border-rose-100 hover:bg-rose-50',
                  'px-3 py-1.5 rounded-xl text-xs font-medium border transition-all duration-150 active:scale-95 cursor-pointer',
                ]"
              >
                {{ ex.name }}
              </button>
            </div>

            <!-- 数值与提交 -->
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
                  class="w-full px-3 py-2 text-sm font-semibold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-400 transition"
                />
              </div>

              <div class="col-span-3">
                <label class="block text-xs text-slate-500 mb-1">组数</label>
                <input
                  v-model.number="inputSets"
                  @keyup.enter="submitEntry"
                  type="number"
                  min="1"
                  class="w-full px-3 py-2 text-sm font-semibold border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-400 transition"
                />
              </div>

              <div class="col-span-5 flex gap-2">
                <button
                  @click="addQuickValue(5)"
                  class="px-2.5 py-2 text-xs font-medium rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
                >
                  +5
                </button>
                <button
                  @click="addQuickValue(10)"
                  class="px-2.5 py-2 text-xs font-medium rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 active:scale-95 transition cursor-pointer"
                >
                  +10
                </button>
                <button
                  @click="submitEntry"
                  class="flex-1 py-2 px-4 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 text-white text-sm font-medium hover:from-rose-600 hover:to-pink-600 active:scale-95 transition-all shadow-xs shadow-rose-200 cursor-pointer"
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
              class="mt-3 w-full px-3 py-2 text-xs border border-slate-200/80 rounded-xl bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition"
            />
          </div>

          <!-- 运动计划清单 -->
          <div v-if="myDatePlans.length > 0" class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-sm font-semibold text-slate-900">
                {{ isToday ? '今日计划' : `${selectedDate} 计划` }}
              </h2>
              <div class="flex items-center gap-2">
                <button
                  @click="completeAllPlans"
                  class="text-xs px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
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
                class="group flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:border-slate-200 transition-all"
              >
                <button
                  @click="completePlan(plan)"
                  :disabled="plan.completed"
                  class="flex items-center gap-3 text-left flex-1 cursor-pointer disabled:cursor-default"
                >
                  <span
                    :class="[
                      plan.completed
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 bg-white group-hover:border-slate-500',
                      'w-5 h-5 rounded-md border flex items-center justify-center transition-colors',
                    ]"
                  >
                    <svg v-if="plan.completed" class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span :class="[plan.completed ? 'line-through text-slate-400' : 'text-slate-800', 'text-sm font-medium']">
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
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex-1">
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
                class="group p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:border-slate-200 hover:shadow-xs transition-all duration-150"
              >
                <div v-if="editingLogId === log.id" class="flex flex-wrap items-center gap-2">
                  <span class="text-sm font-semibold text-slate-800 mr-1">{{ log.exerciseName }}</span>
                  <input
                    v-model.number="editLogValue"
                    @keyup.enter="saveEditLog(log.id)"
                    type="number"
                    min="1"
                    class="w-20 px-2 py-1 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-slate-500"
                  />
                  <span class="text-xs text-slate-500">{{ log.unit }}</span>
                  <input
                    v-model.number="editLogSets"
                    @keyup.enter="saveEditLog(log.id)"
                    type="number"
                    min="1"
                    class="w-14 px-2 py-1 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-slate-500"
                  />
                  <span class="text-xs text-slate-500">组</span>
                  <input
                    v-model="editLogNote"
                    @keyup.enter="saveEditLog(log.id)"
                    type="text"
                    placeholder="备注"
                    class="flex-1 min-w-24 px-2 py-1 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-slate-500"
                  />
                  <button
                    @click="saveEditLog(log.id)"
                    class="text-xs px-2.5 py-1 bg-slate-900 text-white rounded-lg hover:bg-slate-700 cursor-pointer"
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
                          class="text-[11px] px-1.5 py-0.5 rounded-full bg-rose-50 text-rose-500 font-medium"
                          title="对方给你点了赞"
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
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
            <h2 class="text-base font-semibold text-slate-900 mb-4">
              {{ isToday ? '双人今日对比' : `${selectedDate} 对比` }}
            </h2>

            <div class="flex items-center justify-between text-sm mb-2">
              <div class="flex items-center gap-2">
                <span :class="[currentMember.color, 'w-2.5 h-2.5 rounded-full']"></span>
                <span class="font-medium text-slate-700">{{ currentMember.name }}</span>
                <span class="font-bold text-slate-900">{{ myDateCount }} 项</span>
                <span class="text-[11px] px-1.5 py-0.5 rounded-full bg-rose-50 text-rose-500 font-medium">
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
                  class="text-xs px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 active:scale-95 transition cursor-pointer"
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
                        log.likedByPartner ? 'text-rose-500 scale-110' : 'text-slate-300 hover:text-rose-400',
                        'transition-all duration-150 active:scale-125 cursor-pointer pl-1',
                      ]"
                      :title="log.likedByPartner ? '取消比心' : '给 TA 比心'"
                    >
                      {{ log.likedByPartner ? '❤️' : '🤍' }}
                    </button>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-base font-semibold text-slate-900">双人活跃度</h2>
              <div class="flex items-center gap-1.5">
                <button
                  @click="shiftMonth(-1)"
                  class="px-2 py-0.5 text-xs text-slate-500 hover:bg-slate-100 rounded-md transition cursor-pointer"
                  title="上个月"
                >
                  &larr;
                </button>
                <span class="text-xs font-semibold text-slate-700 min-w-16 text-center">
                  {{ currentMonthLabel }}
                </span>
                <button
                  @click="shiftMonth(1)"
                  class="px-2 py-0.5 text-xs text-slate-500 hover:bg-slate-100 rounded-md transition cursor-pointer"
                  title="下个月"
                >
                  &rarr;
                </button>
              </div>
            </div>

            <!-- 星期表头 -->
            <div class="grid grid-cols-7 gap-2 mb-2 text-center text-[11px] font-medium text-slate-400">
              <span>一</span>
              <span>二</span>
              <span>三</span>
              <span>四</span>
              <span>五</span>
              <span>六</span>
              <span>日</span>
            </div>

            <!-- 按星期排版的月历格子 -->
            <div class="grid grid-cols-7 gap-2">
              <template v-for="cell in calendarCells" :key="cell.key">
                <div v-if="cell.empty" class="aspect-square"></div>
                <button
                  v-else
                  @click="selectedDate = cell.date!"
                  :title="`${cell.date}：${currentMember.name} ${cell.myCount}项，${partnerMember?.name} ${cell.partnerCount}项`"
                  :class="[
                    getDuoHeatmapColor(cell.myCount, cell.partnerCount),
                    selectedDate === cell.date ? 'ring-2 ring-rose-500 ring-offset-1' : '',
                    'aspect-square rounded-lg transition-all duration-200 hover:scale-110 cursor-pointer flex items-center justify-center text-xs',
                  ]"
                >
                  {{ cell.dayNum }}
                </button>
              </template>
            </div>

            <!-- 图例说明 -->
            <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-3 text-[11px] text-slate-400">
              <span class="flex items-center gap-1">
                <span class="w-2.5 h-2.5 rounded-xs bg-slate-100 inline-block"></span>未运动
              </span>
              <span class="flex items-center gap-1">
                <span class="w-2.5 h-2.5 rounded-xs bg-emerald-200 inline-block"></span>单人运动
              </span>
              <span class="flex items-center gap-1">
                <span class="w-2.5 h-2.5 rounded-xs bg-emerald-500 inline-block"></span>双人打卡
              </span>
            </div>
          </div>

          <!-- 运动量统计卡片 -->
          <div class="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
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
                <span class="font-bold text-rose-500">
                  {{ item.totalValue }} {{ item.unit }}
                </span>
              </li>
            </ul>
          </div>
        </aside>
      </main>

      <!-- 动作库管理弹窗 -->
      <Transition name="fade">
        <div
          v-if="showExerciseModal"
          class="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
          @click.self="showExerciseModal = false"
        >
          <div class="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 p-6 animate-pop-in">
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

            <!-- 新增/编辑表单 -->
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
                  class="text-xs px-3 py-1.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                >
                  {{ editingExId ? '保存修改' : '添加动作' }}
                </button>
              </div>
            </div>

            <!-- 动作列表 -->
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
          class="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4"
          @click.self="showTemplateModal = false"
        >
          <div class="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 p-6 animate-pop-in">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-base font-bold text-slate-900">运动计划模版</h3>
              <button
                @click="showTemplateModal = false"
                class="text-xs text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                关闭
              </button>
            </div>

            <!-- 将当前日期计划存为模版 -->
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
                class="text-xs px-3 py-1.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                存为模版
              </button>
            </div>

            <!-- 模版列表 -->
            <ul class="max-h-72 overflow-y-auto space-y-2.5">
              <li
                v-for="tpl in planTemplates"
                :key="tpl.id"
                class="p-3.5 rounded-xl border border-slate-200/80 hover:border-slate-300 transition"
              >
                <div class="flex items-center justify-between mb-1.5">
                  <span class="text-sm font-semibold text-slate-800">{{ tpl.name }}</span>
                  <div class="flex items-center gap-2">
                    <button
                      @click="importTemplate(tpl)"
                      class="text-xs px-2.5 py-1 bg-slate-900 text-white rounded-lg hover:bg-slate-700 cursor-pointer"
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
</style>
