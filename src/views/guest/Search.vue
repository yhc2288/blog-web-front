<template>
  <div class="g-page">
    <div class="g-hero">
      <PageHero title="搜索" subtitle="在标题与正文里找找看" />
    </div>

    <div class="g-surface">

    <form class="gs-box g-glass" @submit.prevent="doSearch">
      <Search :size="18" />
      <input v-model="keywordInput" placeholder="输入关键词，回车搜索…" autofocus />
      <button class="g-btn primary" type="submit" :disabled="!keywordInput.trim()">搜索</button>
    </form>

    <div v-if="hintTags.length" class="g-chips">
      <span class="gs-hint">试试：</span>
      <button v-for="t in hintTags" :key="t.id" class="g-chip" @click="searchTag(t.name)">#{{ t.name }}</button>
    </div>

    <template v-if="keyword">
      <div class="gs-result-title">
        “{{ keyword }}” 的搜索结果 <span>· {{ total }} 篇</span>
      </div>
      <StateBlock v-if="loading" state="loading" text="正在搜索…" />
      <StateBlock v-else-if="error" state="error" @retry="load" />
      <StateBlock v-else-if="!articles.length" state="empty" title="没有找到相关文章" text="换个更短的关键词试试。" />
      <div v-else class="g-list">
        <ArticleCard v-for="a in articles" :key="a.id" :article="a" />
      </div>
      <PaginationBar :page="page" :page-size="pageSize" :total="total" @change="goPage" />
    </template>

    <StateBlock v-else state="empty" title="输入关键词开始搜索" text="也可以点上面的标签快速看看。" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search } from 'lucide-vue-next'
import ArticleCard from '@/components/guest/ArticleCard.vue'
import PageHero from '@/components/guest/PageHero.vue'
import PaginationBar from '@/components/guest/PaginationBar.vue'
import StateBlock from '@/components/guest/StateBlock.vue'
import { fetchArticles } from '@/api/articles'
import { fetchTags } from '@/api/tags'
import type { Article, Tag } from '@/types/blog'

const route = useRoute()
const router = useRouter()
const pageSize = 9

const keyword = ref(String(route.query.q ?? ''))
const keywordInput = ref(keyword.value)
const articles = ref<Article[]>([])
const total = ref(0)
const page = ref(1)
const loading = ref(false)
const error = ref(false)
const hintTags = ref<Tag[]>([])

function syncQuery() {
  router.replace({
    path: '/search',
    query: {
      ...(keyword.value ? { q: keyword.value } : {}),
      ...(page.value > 1 ? { page: String(page.value) } : {}),
    },
  })
}

async function load() {
  if (!keyword.value) {
    articles.value = []
    total.value = 0
    return
  }
  loading.value = true
  error.value = false
  try {
    const res = await fetchArticles({ page: page.value, pageSize, keyword: keyword.value })
    articles.value = res.rows ?? []
    total.value = res.total ?? 0
  } catch {
    error.value = true
    articles.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

function doSearch() {
  keyword.value = keywordInput.value.trim()
  page.value = 1
  syncQuery()
  load()
}

function searchTag(name: string) {
  keywordInput.value = name
  keyword.value = name
  page.value = 1
  syncQuery()
  load()
}

function goPage(p: number) {
  page.value = p
  syncQuery()
  load()
  document.querySelector('.g-surface')?.scrollTo({ top: 0, behavior: 'smooth' })
}

// 顶栏搜索会复用本组件，参数变了要重新查询
watch(
  () => [route.query.q, route.query.page],
  () => {
    const q = String(route.query.q ?? '')
    const p = Number(route.query.page ?? 1) || 1
    if (q === keyword.value && p === page.value) return
    keyword.value = q
    keywordInput.value = q
    page.value = p
    load()
    document.querySelector('.g-surface')?.scrollTo({ top: 0 })
  },
)

onMounted(async () => {
  if (keyword.value) load()
  try {
    hintTags.value = (await fetchTags()).slice(0, 6)
  } catch {
    hintTags.value = []
  }
})
</script>

<style scoped>
.gs-head { display: flex; flex-direction: column; gap: 4px; }
.gs-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px 10px 18px;
  color: #8e7cb8;
}
.gs-box input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  font: inherit;
  font-size: 14px;
  color: #3b2f63;
}
.gs-box input::placeholder { color: #a99ec4; }
.gs-hint { font-size: 11.5px; color: #9583bd; align-self: center; }
.gs-result-title { font-size: 13px; font-weight: 800; color: #3b2f63; }
.gs-result-title span { font-weight: 500; font-size: 11.5px; color: #8e7cb8; }
</style>
