<script setup lang="ts">
import { useDuoApp } from "../../composables/useDuoApp";

const {
  activeTab,
  members,
  selectedDate,
  lifeTitle,
  lifeDetail,
  lifeAmount,
  currentNavConfig,
  currentMember,
  partnerMember,
  currentLifeRecords,
  financeOwner,
  financeRange,
  financeQuickItems,
  lifeAmountInputRef,
  chooseFinanceQuickItem,
  financeFilteredRecords,
  financeFilteredTotal,
  bookOwner,
  addLifeRecord,
  deleteLifeRecord
} = useDuoApp();
</script>

<template>
<div class="max-w-3xl space-y-6">
  <!-- 记账专属：默认显示当日消费，支持切换单周/单月/当年明细 -->
  <div v-if="activeTab === 'finance'" class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="inline-flex bg-white p-0.5 rounded-xl border border-emerald-100 text-xs">
        <button
          @click="financeOwner = 'me'"
          :class="[financeOwner === 'me' ? 'bg-emerald-500 text-white font-semibold' : 'text-slate-500', 'px-3 py-1 rounded-lg transition cursor-pointer']"
        >
          {{ currentMember?.name }} 的账本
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
        :ref="(el) => (lifeAmountInputRef = el as HTMLInputElement | null)"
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
</template>
