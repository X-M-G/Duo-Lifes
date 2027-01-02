<script setup lang="ts">
import { useDuoApp } from "../../composables/useDuoApp";

const {
  todayStr,
  members,
  currentMember,
  partnerMember,
  currentYearPrefix,
  bookOwner,
  bookFilter,
  bookTitle,
  bookAuthor,
  bookTotalPage,
  bookStatus,
  supplementReadDate,
  addSupplementReadDate,
  removeUserReadDate,
  getUserReadingDaysSet,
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
  addBook,
  addBookPages,
  toggleBookDone,
  deleteBook
} = useDuoApp();
</script>

<template>
<div class="max-w-4xl space-y-6">
  <div class="bg-white/90 rounded-2xl border border-amber-100 p-6 shadow-xs">
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
      <div class="flex items-center gap-3">
        <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
          <span>📖</span>
          <span>{{ bookOwner === 'me' ? `${currentMember?.name} 的书架` : `${partnerMember?.name} 的书架` }}</span>
          <span
            :class="[
              getUserReadingDaysSet(activeBookKey).has(todayStr)
                ? 'bg-amber-100 text-amber-700 border-amber-200'
                : 'bg-slate-100 text-slate-500 border-slate-200',
              'text-[11px] font-medium px-2 py-0.5 rounded-full border',
            ]"
            title="阅读页数有变化时自动计入当日阅读"
          >
            {{ getUserReadingDaysSet(activeBookKey).has(todayStr) ? '今日已读 ✓' : '今日未翻页' }}
          </span>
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

    <!-- 个人阅读打卡天数展示与历史漏记补卡 -->
    <div class="mt-4 pt-3 border-t border-amber-100/80 flex flex-wrap items-center justify-between gap-2 text-xs">
      <div class="flex flex-wrap items-center gap-1.5">
        <span class="text-slate-500">
          {{ bookOwner === 'me' ? currentMember?.name : partnerMember?.name }} 本年已读
          <strong class="text-amber-600">{{ Array.from(getUserReadingDaysSet(activeBookKey)).filter((d) => d.startsWith(currentYearPrefix)).length }}</strong> 天：
        </span>
        <span
          v-for="rd in Array.from(getUserReadingDaysSet(activeBookKey)).sort().slice(-7)"
          :key="rd"
          class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px]"
        >
          {{ rd.slice(5) }}
          <button
            v-if="bookOwner === 'me'"
            @click="removeUserReadDate(rd)"
            class="text-amber-400 hover:text-rose-500 cursor-pointer"
            title="移除此日阅读记录"
          >
            &times;
          </button>
        </span>
      </div>
      <div v-if="bookOwner === 'me'" class="flex items-center gap-1.5">
        <input
          v-model="supplementReadDate"
          type="date"
          class="px-2 py-1 text-[11px] border border-amber-200 rounded-lg bg-white text-slate-700 focus:outline-none"
        />
        <button
          @click="addSupplementReadDate"
          class="px-2.5 py-1 text-[11px] rounded-lg bg-amber-100 text-amber-800 hover:bg-amber-200 transition cursor-pointer font-medium"
        >
          + 补记阅读日
        </button>
      </div>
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
      <ul v-if="book.notes && book.notes.length > 0" class="pt-2 border-t border-slate-100 space-y-1.5 max-h-44 overflow-y-auto">
        <li
          v-for="n in book.notes"
          :key="n.id"
          class="text-xs bg-amber-50/50 rounded-lg px-2.5 py-1.5 text-slate-600 space-y-1.5"
        >
          <template v-if="editingNoteBookId === book.id && editingNoteId === n.id">
            <textarea
              v-model="editingNoteContent"
              rows="2"
              class="w-full px-2 py-1 text-xs border border-amber-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-amber-200 resize-y min-h-[52px]"
            ></textarea>
            <div class="flex justify-end gap-1.5">
              <button
                @click="cancelEditBookNote"
                class="text-[11px] px-2 py-0.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                取消
              </button>
              <button
                @click="saveEditBookNote(book.id, n.id)"
                class="text-[11px] px-2.5 py-0.5 rounded bg-amber-400 text-white hover:bg-amber-500 cursor-pointer font-medium"
              >
                保存
              </button>
            </div>
          </template>
          <div v-else class="flex items-start justify-between gap-2">
            <span class="whitespace-pre-wrap break-words">
              <strong class="text-amber-600 font-medium mr-1">P.{{ n.page }}</strong>
              {{ n.content }}
            </span>
            <div class="flex items-center gap-1.5 shrink-0">
              <span class="text-[10px] text-slate-400">{{ n.date.slice(5) }}</span>
              <template v-if="bookOwner === 'me'">
                <button
                  @click="startEditBookNote(book.id, n)"
                  class="text-[10px] text-slate-400 hover:text-amber-600 cursor-pointer"
                  title="修改感想"
                >
                  修改
                </button>
                <button
                  @click="deleteBookNote(book.id, n.id)"
                  class="text-[10px] text-slate-400 hover:text-rose-500 cursor-pointer"
                  title="删除感想"
                >
                  删除
                </button>
              </template>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>

</div>
</template>
