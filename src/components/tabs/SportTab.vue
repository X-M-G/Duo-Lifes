<script setup lang="ts">
import { useDuoApp } from "../../composables/useDuoApp";

const {
  selectedDate,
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
  showTemplateModal,
  currentMember,
  partnerMember,
  myExercises,
  selectedExercise,
  isToday,
  myDateLogs,
  myDatePlans,
  partnerDateLogs,
  myDateCount,
  partnerDateCount,
  myProgressPercent,
  myStreak,
  partnerStreak,
  statsTarget,
  statsRange,
  volumeStats,
  currentMonthLabel,
  calendarCells,
  shiftMonth,
  chooseExercise,
  addQuickValue,
  submitEntry,
  openExerciseModal,
  startEditLog,
  saveEditLog,
  cancelEditLog,
  deleteLog,
  toggleLikeLog,
  pokePartner,
  togglePlan,
  deletePlan,
  completeAllPlans,
  clearDatePlans,
  getCategoryStyle,
  getDuoHeatmapColor
} = useDuoApp();
</script>

<template>
<div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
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
            :ref="(el) => (valueInputRef = el as HTMLInputElement | null)"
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
          {{ isToday ? '今日清单' : `${selectedDate} 清单` }} ({{ currentMember?.name }})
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
          <span :class="[currentMember?.color, 'w-2.5 h-2.5 rounded-full']"></span>
          <span class="font-medium text-slate-700">{{ currentMember?.name }}</span>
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
          :class="[currentMember?.color, 'h-full transition-all duration-500 ease-out']"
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
            :title="`${cell.date}：${currentMember?.name} ${cell.myCount}项，${partnerMember?.name} ${cell.partnerCount}项`"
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
              {{ currentMember?.name }}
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
</template>

<style scoped>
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
</style>
