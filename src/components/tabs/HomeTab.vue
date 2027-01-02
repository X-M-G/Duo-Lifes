<script setup lang="ts">
import CatPet3D from "../CatPet3D.vue";
import { useDuoApp } from "../../composables/useDuoApp";

const {
  activeTab,
  members,
  currentKey,
  currentMember,
  partnerMember,
  catBreedOptions,
  catBreedByUser,
  openBreedMenuUser,
  getCatBreedMeta,
  setUserCatBreed,
  catTalkByUser,
  catActionByUser,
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
  readingComparisonStats,
  homeChartMode,
  shiftHomeAnchor,
  homeAnchorLabel,
  homeSummaryCards,
  homeDetailRange,
  homeDetailRecords,
  homeChartBars,
  financeLineCoords,
  financeLinePoints
} = useDuoApp();
</script>

<template>
<div class="space-y-6">
  <div class="bg-white/90 rounded-2xl border border-pink-100 p-6 shadow-xs space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-lg font-bold text-slate-900">欢迎回来，{{ currentMember?.name }}</h2>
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
        <div class="text-xs text-amber-600/80 font-medium">📖 {{ currentMember?.name }}当年阅读天数</div>
        <div class="mt-2 flex items-baseline justify-between gap-2">
          <div class="flex items-baseline gap-1.5">
            <span class="text-3xl font-extrabold text-amber-500">{{ myYearReadingDays }}</span>
            <span class="text-xs text-slate-400">天</span>
          </div>
          <span class="text-[11px] text-slate-400">{{ partnerMember?.name }} {{ partnerYearReadingDays }} 天</span>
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


  <!-- 双人阅读对比 -->
  <div class="bg-white/90 rounded-2xl border border-amber-100 p-5 shadow-xs space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="text-lg">📖</span>
        <h2 class="text-sm font-bold text-slate-900">双人阅读对比</h2>
        <span class="text-[11px] text-slate-400">页数有变化才计入当日阅读</span>
      </div>
      <button
        @click="activeTab = 'reading'"
        class="text-xs text-amber-600 hover:text-amber-700 font-medium cursor-pointer"
      >
        进入书架 &rarr;
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
      <div
        v-for="rs in readingComparisonStats"
        :key="rs.userKey"
        :class="[
          rs.userKey === 'user_a'
            ? 'bg-sky-50/60 border-sky-100'
            : 'bg-pink-50/60 border-pink-100',
          'rounded-xl border p-4 space-y-2.5',
        ]"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="text-sm font-bold text-slate-900">{{ rs.name }}</span>
            <span
              v-if="rs.userKey === currentKey"
              class="text-[10px] px-1.5 py-0.5 rounded bg-white/80 text-slate-500 border border-slate-200"
            >
              当前
            </span>
          </div>
          <span
            :class="[
              rs.hasReadToday
                ? 'bg-amber-100 text-amber-700 border-amber-200'
                : 'bg-white/80 text-slate-400 border-slate-200',
              'text-[11px] px-2 py-0.5 rounded-full border font-medium',
            ]"
          >
            {{ rs.hasReadToday ? '今日已读 ✓' : '今日未读' }}
          </span>
        </div>

        <div class="grid grid-cols-3 gap-2 text-center">
          <div class="bg-white/80 rounded-lg p-2">
            <div class="text-[10px] text-slate-400">本年阅读</div>
            <div :class="[rs.userKey === 'user_a' ? 'text-sky-600' : 'text-pink-600', 'text-base font-bold']">
              {{ rs.yearDays }}<span class="text-[10px] font-normal text-slate-400 ml-0.5">天</span>
            </div>
          </div>
          <div class="bg-white/80 rounded-lg p-2">
            <div class="text-[10px] text-slate-400">本月阅读</div>
            <div class="text-base font-bold text-slate-700">
              {{ rs.monthDays }}<span class="text-[10px] font-normal text-slate-400 ml-0.5">天</span>
            </div>
          </div>
          <div class="bg-white/80 rounded-lg p-2">
            <div class="text-[10px] text-slate-400">累计已读</div>
            <div class="text-base font-bold text-amber-600">
              {{ rs.totalPagesRead }}<span class="text-[10px] font-normal text-slate-400 ml-0.5">页</span>
            </div>
          </div>
        </div>

        <div class="space-y-1">
          <div class="flex items-center justify-between text-[11px] text-slate-500">
            <span>在读 {{ rs.readingCount }} 本 · 已读完 {{ rs.doneCount }} 本</span>
            <span>
              {{
                Math.round(
                  (rs.yearDays / Math.max(1, ...readingComparisonStats.map((x) => x.yearDays))) * 100
                )
              }}%
            </span>
          </div>
          <div class="h-1.5 rounded-full bg-white/90 overflow-hidden">
            <div
              :class="[
                rs.userKey === 'user_a' ? 'bg-sky-400' : 'bg-pink-400',
                'h-full rounded-full transition-all duration-300',
              ]"
              :style="{
                width: `${Math.round(
                  (rs.yearDays / Math.max(1, ...readingComparisonStats.map((x) => x.yearDays))) * 100
                )}%`,
              }"
            ></div>
          </div>
        </div>
      </div>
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
        {{ currentMember?.name }} 的消费明细（{{ homeSummaryCards.find(c => c.rangeKey === homeDetailRange)?.label }}）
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
      <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span class="text-xs font-medium text-slate-500">运动 &amp; 双人阅读打卡（按天）</span>
        <div class="flex items-center gap-3 text-[11px] text-slate-400">
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block"></span>运动</span>
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block"></span>{{ currentMember?.name }} 阅读</span>
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-full bg-rose-400 inline-block"></span>{{ partnerMember?.name }} 阅读</span>
        </div>
      </div>
      <div class="flex gap-1.5">
        <div
          v-for="bar in homeChartBars"
          :key="`dot-${bar.label}`"
          class="flex-1 flex flex-col items-center gap-1.5"
          :title="`${bar.label}：运动 ${bar.sport} 天，${currentMember?.name}阅读 ${bar.myReading} 天，${partnerMember?.name}阅读 ${bar.partnerReading} 天`"
        >
          <div
            :class="[
              bar.sport > 0 ? 'bg-sky-400 shadow-2xs' : 'bg-slate-100',
              'w-3 h-3 rounded-full transition-colors',
            ]"
          ></div>
          <div
            :class="[
              bar.myReading > 0 ? 'bg-amber-400 shadow-2xs' : 'bg-slate-100',
              'w-3 h-3 rounded-full transition-colors',
            ]"
          ></div>
          <div
            :class="[
              bar.partnerReading > 0 ? 'bg-rose-400 shadow-2xs' : 'bg-slate-100',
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
        <span class="w-3 h-0.5 bg-pink-400 inline-block"></span>{{ currentMember?.name }}消费趋势（折线）
      </span>
    </div>
  </div>

</div>
</template>

<style scoped>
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
