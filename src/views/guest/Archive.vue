<template>
  <div class="g-page">
    <div class="g-hero">
      <PageHero title="归档" :subtitle="`按时间收拾旧文字，共 ${totalCount} 篇`" />
    </div>

    <div class="g-surface">

    <StateBlock v-if="loading" state="loading" text="归档加载中…" />
    <StateBlock v-else-if="error" state="error" @retry="loadArchive" />
    <StateBlock v-else-if="!groups.length" state="empty" title="还没有归档" text="发布第一篇文章后，这里会自动出现。" />

    <div v-else class="ga-years">
      <section v-for="g in groups" :key="g.year" class="ga-year">
        <div class="ga-year-label">{{ g.year }}</div>
        <div class="ga-months">
          <button
            v-for="m in g.months"
            :key="m.month"
            class="ga-month"
            :class="{ active: selected?.year === g.year && selected?.month === m.month }"
            @click="pick(g.year, m.month)"
          >
            <span class="ga-month-name">{{ m.month }} 月</span>
            <span class="ga-month-count">{{ m.count }} 篇</span>
          </button>
        </div>
      </section>
    </div>

    <template v-if="selected">
      <div class="ga-result-title">
        {{ selected.year }} 年 {{ selected.month }} 月
        <span>· {{ articles.length }} 篇</span>
      </div>
      <StateBlock v-if="listLoading" state="loading" text="文章加载中…" />
      <StateBlock v-else-if="listError" state="error" @retry="loadMonth" />
      <StateBlock v-else-if="!articles.length" state="empty" text="这个月还没有文章。" />
      <div v-else class="g-list">
        <ArticleCard v-for="a in articles" :key="a.id" :article="a" />
      </div>
    </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import ArticleCard from '@/components/guest/ArticleCard.vue'
import PageHero from '@/components/guest/PageHero.vue'
import StateBlock from '@/components/guest/StateBlock.vue'
import { fetchArchive, fetchArticles } from '@/api/articles'
import type { ArchiveItem, Article } from '@/types/blog'

const items = ref<ArchiveItem[]>([])
const loading = ref(true)
const error = ref(false)
const selected = ref<{ year: number; month: number } | null>(null)
const articles = ref<Article[]>([])
const listLoading = ref(false)
const listError = ref(false)

const totalCount = computed(() => items.value.reduce((sum, i) => sum + i.count, 0))

const groups = computed(() => {
  const map = new Map<number, ArchiveItem[]>()
  items.value.forEach((i) => {
    const list = map.get(i.year) ?? []
    list.push(i)
    map.set(i.year, list)
  })
  return [...map.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, months]) => ({
      year,
      months: months.slice().sort((a, b) => b.month - a.month),
    }))
})

async function loadArchive() {
  loading.value = true
  error.value = false
  try {
    items.value = await fetchArchive()
    if (items.value.length) await pick(items.value[0].year, items.value[0].month)
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

async function pick(year: number, month: number) {
  selected.value = { year, month }
  await loadMonth()
}

function monthRange(year: number, month: number) {
  const begin = `${year}-${String(month).padStart(2, '0')}-01`
  const end = new Date(year, month, 0)
  const endText = `${year}-${String(month).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}`
  return { begin, end: endText }
}

async function loadMonth() {
  if (!selected.value) return
  listLoading.value = true
  listError.value = false
  try {
    const { begin, end } = monthRange(selected.value.year, selected.value.month)
    const res = await fetchArticles({ page: 1, pageSize: 100, begin, end })
    articles.value = res.rows ?? []
  } catch {
    listError.value = true
    articles.value = []
  } finally {
    listLoading.value = false
  }
}

onMounted(loadArchive)
</script>

<style scoped>
.ga-years { display: flex; flex-direction: column; gap: 14px; }
.ga-year { display: flex; gap: 14px; align-items: flex-start; }
.ga-year-label {
  width: 58px;
  flex-shrink: 0;
  font-size: 20px;
  font-weight: 800;
  color: #b39ddb;
  line-height: 1.2;
}
.ga-months { display: flex; gap: 8px; flex-wrap: wrap; flex: 1; }
.ga-month {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 8px 14px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.78);
  background: rgba(255, 255, 255, 0.48);
  cursor: pointer;
  transition: transform 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
}
.ga-month:hover { transform: translateY(-2px); background: rgba(255, 255, 255, 0.75); }
.ga-month.active {
  border-color: transparent;
  background: linear-gradient(135deg, #c084fc, #f9a8d4);
  box-shadow: 0 8px 20px rgba(192, 132, 252, 0.32);
}
.ga-month-name { font-size: 12.5px; font-weight: 700; color: #4a3c73; }
.ga-month-count { font-size: 10.5px; color: #9583bd; }
.ga-month.active .ga-month-name, .ga-month.active .ga-month-count { color: #fff; }

.ga-result-title { font-size: 13px; font-weight: 800; color: #3b2f63; }
.ga-result-title span { font-weight: 500; color: #8e7cb8; font-size: 11.5px; }
</style>
