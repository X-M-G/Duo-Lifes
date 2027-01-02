<script setup lang="ts">
import { provideDuoApp } from "./composables/useDuoApp";
import HomeTab from "./components/tabs/HomeTab.vue";
import CalendarTab from "./components/tabs/CalendarTab.vue";
import SportTab from "./components/tabs/SportTab.vue";
import ReadingTab from "./components/tabs/ReadingTab.vue";
import NotebookTab from "./components/tabs/NotebookTab.vue";
import LifeFinanceTab from "./components/tabs/LifeFinanceTab.vue";

const {
  isReorderingNav,
  dragNavIndex,
  navAsideRef,
  navItems,
  moveNavItem,
  onNavPointerDown,
  onNavItemClick,
  resetNavOrder,
  getTabBgClass,
  activeTab,
  members,
  selectedDate,
  planTemplates,
  isEditingName,
  editingNameInput,
  showAvatarModal,
  avatarColorOptions,
  setAvatarColor,
  handleAvatarUpload,
  clearCustomAvatar,
  showExerciseModal,
  editingExId,
  exFormName,
  exFormCategory,
  exFormUnit,
  exFormDefaultVal,
  showTemplateModal,
  newTemplateName,
  toastMessage,
  showToast,
  currentMember,
  myExercises,
  isToday,
  myUnreadPoke,
  myDatePlans,
  showPinModal,
  newPinInput,
  saveMyNotebookPin,
  taskBatches,
  showTaskUndoModal,
  undoTaskBatch,
  getThemeBadgeStyle,
  appVersion,
  availableUpdate,
  isUpdating,
  installAppUpdate,
  selectMember,
  switchMember,
  startEditName,
  saveEditName,
  shiftDate,
  resetToToday,
  resetExForm,
  startEditExercise,
  saveExerciseForm,
  deleteExercise,
  importTemplate,
  saveCurrentPlansAsTemplate,
  deleteTemplate,
  dismissPoke,
  exportBackup,
  hasSupabaseConfig,
  authLoading,
  isAuthenticated,
  authEmail,
  authPassword,
  authError,
  authSubmitting,
  loginWithEmail,
  logoutAuth
} = provideDuoApp();
</script>

<template>
  <Transition name="fade" mode="out-in">
    <!-- 验证云端登录状态 -->
    <div
      v-if="authLoading"
      key="auth-loading"
      class="min-h-screen bg-gradient-to-br from-pink-50 via-white to-sky-50 flex flex-col items-center justify-center p-6 text-slate-600"
    >
      <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-300 to-sky-300 text-white flex items-center justify-center shadow-sm animate-pulse mb-3">
        ♥
      </div>
      <p class="text-xs text-slate-400">正在验证专属账号...</p>
    </div>

    <!-- 云端账号登录界面 -->
    <div
      v-else-if="!isAuthenticated"
      key="auth-login"
      class="min-h-screen bg-gradient-to-br from-pink-50 via-white to-sky-50 flex flex-col items-center justify-center p-6 text-slate-800"
    >
      <div
        class="w-full max-w-sm bg-white/95 backdrop-blur rounded-3xl shadow-lg shadow-pink-100/70 border border-pink-100 p-8 animate-pop-in"
      >
        <div class="text-center mb-6">
          <div class="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-300 to-sky-300 text-white mb-3 shadow-sm">
            <svg class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">OurDays</h1>
          <p class="mt-1.5 text-xs text-slate-400">请使用专属账号登录以同步你们的日常数据</p>
        </div>

        <form @submit.prevent="loginWithEmail" class="space-y-3.5">
          <div>
            <label class="block text-xs font-medium text-slate-600 mb-1">邮箱</label>
            <input
              v-model="authEmail"
              type="email"
              autocomplete="email"
              placeholder="输入账号邮箱..."
              class="w-full px-3.5 py-2.5 text-sm border border-pink-100 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-pink-200"
            />
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-600 mb-1">密码</label>
            <input
              v-model="authPassword"
              type="password"
              autocomplete="current-password"
              placeholder="输入密码..."
              class="w-full px-3.5 py-2.5 text-sm border border-pink-100 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-pink-200"
            />
          </div>

          <p v-if="authError" class="text-xs text-rose-500 bg-rose-50 border border-rose-100 rounded-xl px-3 py-2">
            {{ authError }}
          </p>

          <button
            type="submit"
            :disabled="authSubmitting"
            class="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-400 to-sky-400 hover:from-pink-500 hover:to-sky-500 text-white text-sm font-semibold shadow-sm active:scale-95 transition cursor-pointer disabled:opacity-60"
          >
            {{ authSubmitting ? '登录中...' : '登录 OurDays' }}
          </button>
        </form>
      </div>
    </div>

    <!-- 身份选择界面 -->
    <div
      v-else-if="!currentMember"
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

          <button
            v-if="hasSupabaseConfig"
            @click="logoutAuth"
            class="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-400 hover:text-rose-500 hover:border-rose-200 transition cursor-pointer"
            title="退出云端账号登录"
          >
            退出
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
        <!-- 电脑端左侧任务栏（支持指针拖拽或点击上下调整顺序） -->
        <aside
          :ref="(el) => (navAsideRef = el as HTMLElement | null)"
          class="hidden md:flex w-44 shrink-0 p-4 border-r border-pink-100/70 bg-white/50 backdrop-blur-xs flex-col gap-1.5"
        >
          <div
            v-for="(item, idx) in navItems"
            :key="item.id"
            :data-nav-idx="idx"
            @pointerdown="onNavPointerDown($event, idx)"
            @click="onNavItemClick(item.id)"
            :class="[
              activeTab === item.id
                ? 'bg-white text-slate-900 font-semibold shadow-2xs border border-pink-200/60'
                : 'text-slate-600 hover:bg-white/80 hover:text-slate-900 border border-transparent',
              dragNavIndex === idx ? 'ring-2 ring-pink-300 bg-pink-50/80 scale-[1.03] shadow-sm z-10' : '',
              'flex items-center justify-between gap-1.5 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 cursor-grab active:cursor-grabbing text-left select-none touch-none',
            ]"
            :title="isReorderingNav ? '上下按住拖拽或点击箭头调整顺序' : '点击切换，按住上下拖拽即可调整顺序'"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="text-base shrink-0">{{ item.icon }}</span>
              <span class="truncate">{{ item.label }}</span>
            </div>
            <div v-if="isReorderingNav" class="flex items-center gap-0.5 shrink-0" @click.stop>
              <button
                @click="moveNavItem(idx, -1)"
                :disabled="idx === 0"
                class="w-5 h-5 rounded hover:bg-slate-100 text-[11px] text-slate-500 disabled:opacity-30 cursor-pointer flex items-center justify-center"
                title="上移"
              >
                ↑
              </button>
              <button
                @click="moveNavItem(idx, 1)"
                :disabled="idx === navItems.length - 1"
                class="w-5 h-5 rounded hover:bg-slate-100 text-[11px] text-slate-500 disabled:opacity-30 cursor-pointer flex items-center justify-center"
                title="下移"
              >
                ↓
              </button>
            </div>
          </div>

          <div class="mt-auto pt-3 border-t border-pink-100/60 flex items-center justify-between gap-1">
            <button
              @click="isReorderingNav = !isReorderingNav"
              :class="[
                isReorderingNav ? 'bg-pink-400 text-white font-semibold' : 'text-slate-400 hover:text-slate-600 hover:bg-white/70',
                'flex-1 text-[11px] py-1.5 px-2 rounded-lg transition cursor-pointer text-center',
              ]"
            >
              {{ isReorderingNav ? '✓ 完成排序' : '↕ 调整顺序' }}
            </button>
            <button
              v-if="isReorderingNav"
              @click="resetNavOrder"
              class="text-[11px] py-1.5 px-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/70 transition cursor-pointer"
              title="恢复默认顺序"
            >
              重置
            </button>
          </div>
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
          <HomeTab v-if="activeTab === 'home'" />
          <CalendarTab v-else-if="activeTab === 'calendar'" />
          <SportTab v-else-if="activeTab === 'sport'" />
          <ReadingTab v-else-if="activeTab === 'reading'" />
          <NotebookTab v-else-if="activeTab === 'diary' || activeTab === 'success'" />
          <LifeFinanceTab v-else />
        </main>
      </div>

      <!-- 设置个人日记本密码弹窗 -->
      <Transition name="fade">
        <div
          v-if="showPinModal"
          class="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4"
          @click.self="showPinModal = false"
        >
          <div class="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-pink-100 p-6 animate-pop-in">
            <div class="flex items-center justify-between mb-3">
              <h3 class="text-base font-bold text-slate-900">设置日记本密码 ({{ currentMember.name }})</h3>
              <button @click="showPinModal = false" class="text-xs text-slate-400 hover:text-slate-700 cursor-pointer">关闭</button>
            </div>
            <p class="text-xs text-slate-500 mb-4">输入你自己的密码（留空保存即可取消密码保护）。</p>
            <input
              v-model="newPinInput"
              @keyup.enter="saveMyNotebookPin"
              type="password"
              placeholder="输入新密码..."
              class="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-200 mb-4"
            />
            <div class="flex justify-end gap-2">
              <button @click="showPinModal = false" class="text-xs px-3 py-1.5 text-slate-500 cursor-pointer">取消</button>
              <button @click="saveMyNotebookPin" class="text-xs px-4 py-1.5 bg-slate-900 text-white rounded-xl hover:bg-slate-700 cursor-pointer">保存密码</button>
            </div>
          </div>
        </div>
      </Transition>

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
