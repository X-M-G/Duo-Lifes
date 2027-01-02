<script setup lang="ts">
import { useDuoApp } from "../../composables/useDuoApp";

const {
  activeTab,
  currentKey,
  selectedDate,
  currentMember,
  partnerMember,
  notebookOwner,
  notebookWeather,
  notebookPaperOptions,
  notebookPaperColor,
  currentPaperBorder,
  getPaperBorderByBg,
  notebookFont,
  toggleNotebookFont,
  notebookPins,
  pinUnlockInput,
  pinUnlockError,
  showPinModal,
  newPinInput,
  isResettingPin,
  isCurrentNotebookLocked,
  unlockCurrentNotebook,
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
  submitNotebookEntry,
  toggleNotebookLike,
  deleteNotebookEntry
} = useDuoApp();
</script>

<template>
<div class="max-w-5xl mx-auto space-y-4">
  <!-- 顶部手账切换栏 -->
  <div class="flex flex-wrap items-center justify-between gap-3">
    <div class="flex items-center gap-2">
      <span class="text-xl">{{ activeTab === 'diary' ? '📔' : '🌟' }}</span>
      <h2 class="text-base font-bold text-slate-900">
        {{ activeTab === 'diary' ? '双人日常手账本' : '每日成功日记本' }}
      </h2>
      <span class="text-xs text-slate-400">
        {{ activeTab === 'diary' ? '记下每天的小故事与心情' : '每天记录小成就，自信会慢慢生长' }}
      </span>
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <!-- 字体切换：电脑字体 vs 手绘字体 -->
      <div class="inline-flex bg-white/90 p-0.5 rounded-xl border border-slate-200 text-xs">
        <button
          @click="toggleNotebookFont('system')"
          :class="[notebookFont === 'system' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-500', 'px-2.5 py-1 rounded-lg transition cursor-pointer']"
        >
          💻 电脑字体
        </button>
        <button
          @click="toggleNotebookFont('handwriting')"
          :class="[notebookFont === 'handwriting' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-500', 'px-2.5 py-1 rounded-lg transition cursor-pointer']"
        >
          ✍️ 手绘字体
        </button>
      </div>

      <!-- 密码锁设置按钮 -->
      <button
        @click="showPinModal = true; newPinInput = notebookPins[currentKey!] || ''"
        class="text-xs px-2.5 py-1 rounded-xl bg-white/90 border border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
        title="设置或修改个人日记本密码"
      >
        {{ notebookPins[currentKey!] ? '🔒 改密码' : '🔓 设密码' }}
      </button>

      <div class="inline-flex bg-white/90 p-0.5 rounded-xl border border-slate-200 text-xs">
      <button
        @click="notebookOwner = 'me'; notebookPageIdx = 0"
        :class="[
          notebookOwner === 'me'
            ? (currentKey === 'user_a' ? 'bg-sky-400 text-white font-semibold' : 'bg-pink-400 text-white font-semibold')
            : 'text-slate-500',
          'px-3 py-1 rounded-lg transition cursor-pointer',
        ]"
      >
        {{ currentMember?.name }} 的本子
      </button>
      <button
        @click="notebookOwner = 'partner'; notebookPageIdx = 0"
        :class="[
          notebookOwner === 'partner'
            ? (partnerMember?.key === 'user_a' ? 'bg-sky-400 text-white font-semibold' : 'bg-pink-400 text-white font-semibold')
            : 'text-slate-500',
          'px-3 py-1 rounded-lg transition cursor-pointer',
        ]"
      >
        {{ partnerMember?.name }} 的本子
      </button>
    </div>
    </div>
  </div>

  <!-- 日记本锁屏界面（当设置了密码且未解锁时显示） -->
  <div
    v-if="isCurrentNotebookLocked"
    class="bg-white/90 rounded-3xl border-2 border-slate-200 p-10 text-center shadow-lg max-w-md mx-auto my-6 space-y-4"
  >
    <div class="text-4xl">🔒</div>
    <h3 class="text-base font-bold text-slate-800">
      {{ activeNotebookKey === currentKey ? currentMember?.name : partnerMember?.name }} 的笔记本已上锁
    </h3>

    <template v-if="!isResettingPin">
      <p class="text-xs text-slate-400">请输入密码解锁查看或书写</p>
      <div class="flex gap-2 justify-center">
        <input
          v-model="pinUnlockInput"
          @keyup.enter="unlockCurrentNotebook"
          type="password"
          placeholder="输入密码..."
          class="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 w-44"
        />
        <button
          @click="unlockCurrentNotebook"
          class="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-700 cursor-pointer"
        >
          解锁
        </button>
      </div>
      <p v-if="pinUnlockError" class="text-xs text-rose-500">{{ pinUnlockError }}</p>
      <button
        @click="isResettingPin = true; newPinInput = ''"
        class="text-xs text-slate-400 hover:text-slate-600 underline cursor-pointer"
      >
        忘记密码？重新设置
      </button>
    </template>

    <template v-else>
      <p class="text-xs text-slate-500">请输入新密码（留空则清除密码）：</p>
      <div class="flex gap-2 justify-center">
        <input
          v-model="newPinInput"
          @keyup.enter="resetLockedNotebookPin"
          type="password"
          placeholder="设置新密码..."
          class="px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none w-44"
        />
        <button
          @click="resetLockedNotebookPin"
          class="px-4 py-2 rounded-xl bg-rose-400 text-white text-sm font-medium hover:bg-rose-500 cursor-pointer"
        >
          确认重置
        </button>
      </div>
      <button
        @click="isResettingPin = false"
        class="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
      >
        返回输入原密码
      </button>
    </template>
  </div>

  <!-- 精装硬壳封面（按人区分专属颜色：RmmR 晴空蓝 / YmmY 樱花粉） -->
  <div
    v-else
    :class="[
      activeNotebookKey === 'user_a'
        ? 'bg-sky-200/80 border-sky-300/70'
        : 'bg-pink-200/80 border-pink-300/70',
      'relative p-3 sm:p-4 rounded-3xl border-2 shadow-xl transition-colors duration-300',
    ]"
  >
    <!-- 顶部丝带书签 -->
    <div
      :class="[
        activeNotebookKey === 'user_a' ? 'bg-sky-400' : 'bg-pink-400',
        'absolute -top-1 right-12 w-5 h-9 rounded-b-md shadow-sm z-10 flex items-end justify-center pb-1 text-[10px] text-white transition-colors duration-300',
      ]"
    >
      ♥
    </div>

    <div
      :class="[
        notebookFont === 'handwriting' ? 'font-handwriting' : '',
        isTurningPage ? 'animate-page-turn' : '',
        'grid grid-cols-1 lg:grid-cols-2 rounded-2xl shadow-inner border-2 overflow-hidden relative transition-colors duration-300',
      ]"
      :style="{ borderColor: currentPaperBorder }"
    >
      <!-- 中间装订线与金属活页环（桌面端显示） -->
      <div class="hidden lg:flex flex-col justify-evenly items-center absolute inset-y-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
        <div v-for="ring in 6" :key="ring" class="w-6 h-2.5 rounded-full bg-gradient-to-r from-slate-300 via-white to-slate-400 border border-slate-400/50 shadow-xs"></div>
      </div>

      <!-- 左页：书写页（支持自定义当天纸张颜色，边框随颜色变化） -->
      <div
        class="notebook-paper p-6 sm:p-7 lg:pr-9 border-b lg:border-b-0 lg:border-r flex flex-col justify-between min-h-[380px] transition-colors duration-300"
        :style="{ backgroundColor: notebookPaperColor, borderColor: currentPaperBorder }"
      >
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-rose-200/70 mb-4">
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold text-slate-600">📅 {{ selectedDate }}</span>
              <!-- 当天纸张颜色选择 -->
              <div v-if="notebookOwner === 'me'" class="flex items-center gap-1 ml-1" title="修改当天日记页面颜色">
                <button
                  v-for="pc in notebookPaperOptions"
                  :key="pc.id"
                  @click="notebookPaperColor = pc.bg"
                  :title="pc.label"
                  :class="[
                    notebookPaperColor === pc.bg ? 'ring-2 ring-slate-500 scale-110' : 'border-slate-300',
                    'w-3.5 h-3.5 rounded-full border transition cursor-pointer',
                  ]"
                  :style="{ backgroundColor: pc.bg }"
                ></button>
              </div>
            </div>
            <div class="flex items-center gap-1">
              <button
                v-for="w in ['☀️ 晴', '☁️ 云', '🌧️ 雨', '✨ 棒']"
                :key="w"
                @click="notebookWeather = w"
                :class="[
                  notebookWeather === w ? 'bg-amber-100 text-amber-800 border-amber-300' : 'text-slate-400 border-transparent hover:bg-amber-50',
                  'text-[11px] px-2 py-0.5 rounded-full border transition cursor-pointer',
                ]"
              >
                {{ w }}
              </button>
            </div>
          </div>

          <template v-if="notebookOwner === 'me' && (activeTab === 'success' || notebookWriteMode === 'write')">
            <template v-if="activeTab === 'diary'">
              <input
                v-model="notebookTitle"
                type="text"
                placeholder="给今天起个标题（可选）..."
                class="w-full bg-transparent text-sm font-bold text-slate-800 placeholder:text-slate-400/80 border-b border-dashed border-amber-300/80 pb-1.5 mb-3 focus:outline-none"
              />
              <textarea
                v-model="notebookContent"
                @input="handleLeftDiaryInput"
                rows="8"
                maxlength="260"
                placeholder="先从左页开始写，写满后会自动跳转到右页继续写..."
                class="w-full bg-transparent text-sm leading-7 text-slate-700 placeholder:text-slate-400/80 focus:outline-none resize-none"
              ></textarea>
              <div class="text-[10px] text-slate-400 text-right mt-1">
                左页 {{ notebookContent.length }} / 260 字
              </div>
            </template>

            <template v-else>
              <p class="text-xs font-semibold text-orange-600/90 mb-3">🏆 今天我做成了这几件小事：</p>
              <div class="space-y-3">
                <div class="flex items-center gap-2">
                  <span class="w-5 h-5 rounded-full bg-orange-100 text-orange-600 text-xs font-bold flex items-center justify-center shrink-0">1</span>
                  <input
                    v-model="successWin1"
                    type="text"
                    placeholder="第一件值得夸夸自己的事..."
                    class="flex-1 bg-transparent text-sm text-slate-700 border-b border-amber-300/70 pb-1 focus:outline-none"
                  />
                </div>
                <div class="flex items-center gap-2">
                  <span class="w-5 h-5 rounded-full bg-orange-100 text-orange-600 text-xs font-bold flex items-center justify-center shrink-0">2</span>
                  <input
                    v-model="successWin2"
                    type="text"
                    placeholder="第二件小成就..."
                    class="flex-1 bg-transparent text-sm text-slate-700 border-b border-amber-300/70 pb-1 focus:outline-none"
                  />
                </div>
                <div class="flex items-center gap-2">
                  <span class="w-5 h-5 rounded-full bg-orange-100 text-orange-600 text-xs font-bold flex items-center justify-center shrink-0">3</span>
                  <input
                    v-model="successWin3"
                    type="text"
                    placeholder="第三件进步或开心瞬间..."
                    class="flex-1 bg-transparent text-sm text-slate-700 border-b border-amber-300/70 pb-1 focus:outline-none"
                  />
                </div>
                <textarea
                  v-model="notebookContent"
                  rows="3"
                  placeholder="补充一点今日感悟（可选）..."
                  class="w-full mt-2 bg-transparent text-xs leading-6 text-slate-600 placeholder:text-slate-400/80 focus:outline-none resize-none"
                ></textarea>
              </div>
            </template>
          </template>
          <div v-else-if="notebookOwner === 'me' && notebookWriteMode === 'history'" class="py-16 text-center space-y-3">
            <p class="text-xs text-slate-400">正在翻阅我的过往日记，右侧可查看每一页内容 📖</p>
            <button
              @click="notebookWriteMode = 'write'"
              class="px-4 py-1.5 rounded-xl bg-rose-400 hover:bg-rose-500 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
            >
              ✍️ 回到写日记
            </button>
          </div>
          <div v-else class="py-16 text-center text-xs text-slate-400">
            正在翻阅 {{ partnerMember?.name }} 的笔记本，右侧可查看每一页内容 📖
          </div>
        </div>

        <div v-if="notebookOwner === 'me' && activeTab === 'success'" class="pt-4 flex justify-end">
          <button
            @click="submitNotebookEntry"
            class="px-5 py-2 rounded-xl bg-orange-400 hover:bg-orange-500 text-white text-xs font-semibold shadow-sm active:scale-95 transition cursor-pointer"
          >
            🌟 盖章保存
          </button>
        </div>
      </div>

      <!-- 右页：日记写满续写页 OR 翻阅历史手账页 -->
      <div
        class="notebook-paper p-6 sm:p-7 lg:pl-9 flex flex-col justify-between min-h-[380px] relative transition-colors duration-300 border-l-0 lg:border-l"
        :style="{
          backgroundColor: (activeTab === 'diary' && notebookOwner === 'me' && notebookWriteMode === 'write') ? notebookPaperColor : (currentDisplayEntry?.paperColor || '#fdfbf7'),
          borderColor: (activeTab === 'diary' && notebookOwner === 'me' && notebookWriteMode === 'write') ? currentPaperBorder : getPaperBorderByBg(currentDisplayEntry?.paperColor),
        }"
      >
        <!-- 日记右页续写模式 -->
        <template v-if="activeTab === 'diary' && notebookOwner === 'me' && notebookWriteMode === 'write'">
          <div>
            <div class="flex items-center justify-between pb-2 border-b border-rose-200/70 mb-4">
              <span class="text-xs font-semibold text-slate-500">右页续写区</span>
              <span class="text-[10px] text-slate-400">写完后点击下方按钮翻页</span>
            </div>
            <textarea
              :ref="(el) => (rightTextareaRef = el as HTMLTextAreaElement | null)"
              v-model="notebookRightContent"
              rows="9"
              placeholder="左页写满后继续在这里写..."
              class="w-full bg-transparent text-sm leading-7 text-slate-700 placeholder:text-slate-400/80 focus:outline-none resize-none"
            ></textarea>
          </div>
          <div class="pt-4 flex items-center justify-between gap-2">
            <button
              @click="notebookWriteMode = 'history'"
              class="px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white border border-rose-200 text-slate-600 text-xs transition cursor-pointer"
            >
              📖 翻阅 ({{ currentNotebookList.length }})
            </button>
            <button
              @click="submitNotebookEntry"
              :disabled="isTurningPage"
              class="px-5 py-2 rounded-xl bg-rose-400 hover:bg-rose-500 text-white text-xs font-semibold shadow-sm active:scale-95 transition cursor-pointer disabled:opacity-60"
            >
              {{ isTurningPage ? '翻页中...' : '✍️ 写完翻页保存' }}
            </button>
          </div>
        </template>

        <!-- 翻阅历史手账模式 -->
        <template v-else>
          <div v-if="!currentDisplayEntry" class="flex-1 flex flex-col items-center justify-center text-center text-slate-400">
          <span class="text-3xl mb-2">📜</span>
          <p class="text-xs">这本笔记本还是空白的，快在左页写下第一篇吧！</p>
        </div>

        <div v-else class="space-y-3">
          <div class="flex items-center justify-between border-b border-rose-200/70 pb-2">
            <div>
              <span class="text-xs font-bold text-slate-700">{{ currentDisplayEntry.date }}</span>
              <span class="ml-2 text-xs text-slate-500">{{ currentDisplayEntry.weather }}</span>
            </div>
            <div class="flex items-center gap-2">
              <button
                @click="toggleNotebookLike(currentDisplayEntry.id)"
                class="text-xs px-2 py-0.5 rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100 transition cursor-pointer"
                title="给这一页贴小红花"
              >
                {{ currentDisplayEntry.likedByPartner ? '🌸 已点赞' : '🤍 点赞' }}
              </button>
              <button
                v-if="notebookOwner === 'me'"
                @click="deleteNotebookEntry(currentDisplayEntry.id)"
                class="text-xs text-slate-400 hover:text-rose-500 cursor-pointer"
              >
                撕掉
              </button>
            </div>
          </div>

          <h3 class="text-sm font-bold text-slate-800">{{ currentDisplayEntry.title }}</h3>

          <ul v-if="currentDisplayEntry.wins && currentDisplayEntry.wins.length > 0" class="space-y-2 my-2">
            <li
              v-for="(w, idx) in currentDisplayEntry.wins"
              :key="idx"
              class="text-xs text-slate-700 flex items-start gap-2 bg-amber-50/70 px-3 py-2 rounded-lg border border-amber-100"
            >
              <span class="text-orange-500 font-bold">✓</span>
              <span>{{ w }}</span>
            </li>
          </ul>

          <p v-if="currentDisplayEntry.content" class="text-sm leading-7 text-slate-700 whitespace-pre-wrap">
            {{ currentDisplayEntry.content }}
          </p>

          <!-- 成功日记专属印章 -->
          <div
            v-if="currentDisplayEntry.stamped"
            class="inline-block mt-2 px-3 py-1 border-2 border-orange-400/70 text-orange-500 rounded-lg text-xs font-extrabold tracking-wider -rotate-6 opacity-85"
          >
            🏆 GOOD JOB!
          </div>
        </div>

        <!-- 底部翻页控件 -->
        <div v-if="currentNotebookList.length > 0" class="pt-4 mt-4 border-t border-amber-200/60 flex items-center justify-between text-xs text-slate-500">
          <button
            @click="notebookPageIdx = Math.max(0, notebookPageIdx - 1)"
            :disabled="notebookPageIdx === 0"
            class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 disabled:opacity-40 transition cursor-pointer"
          >
            &larr; 上一页
          </button>
          <span>第 {{ notebookPageIdx + 1 }} / {{ currentNotebookList.length }} 页</span>
          <button
            @click="notebookPageIdx = Math.min(currentNotebookList.length - 1, notebookPageIdx + 1)"
            :disabled="notebookPageIdx >= currentNotebookList.length - 1"
            class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 disabled:opacity-40 transition cursor-pointer"
          >
            下一页 &rarr;
          </button>
        </div>
        </template>
      </div>
    </div>
  </div>
</div>
</template>

<style scoped>
.notebook-paper {
  background-image:
    linear-gradient(90deg, transparent 36px, rgba(244, 114, 182, 0.25) 36px, rgba(244, 114, 182, 0.25) 37px, transparent 37px),
    repeating-linear-gradient(transparent, transparent 27px, rgba(148, 163, 184, 0.16) 27px, rgba(148, 163, 184, 0.16) 28px);
}

.font-handwriting {
  font-family: "Long Cang", "ZCOOL KuaiLe", "Caveat", "YouYuan", "STXingkai", "Comic Sans MS", cursive, sans-serif;
  letter-spacing: 0.03em;
}
.font-handwriting textarea,
.font-handwriting input,
.font-handwriting p,
.font-handwriting h3 {
  font-size: 1.08em;
}

@keyframes page-turn {
  0% {
    transform: perspective(1200px) rotateY(0deg);
    opacity: 1;
  }
  45% {
    transform: perspective(1200px) rotateY(-18deg) scale(0.98);
    opacity: 0.65;
  }
  100% {
    transform: perspective(1200px) rotateY(0deg);
    opacity: 1;
  }
}
.animate-page-turn {
  animation: page-turn 0.55s ease-in-out;
}
</style>
