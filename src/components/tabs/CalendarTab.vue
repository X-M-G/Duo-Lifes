<script setup lang="ts">
import { useDuoApp } from "../../composables/useDuoApp";

const {
  selectedDate,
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
  addCalendarTask,
  toggleCalendarTask,
  deleteCalendarTask,
  getThemeBadgeStyle,
  currentMonthLabel,
  calendarCells,
  shiftMonth
} = useDuoApp();
</script>

<template>
<div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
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
</template>
