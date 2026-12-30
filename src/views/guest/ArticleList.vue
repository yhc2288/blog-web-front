<template>
  <div class="g-page">
    <div class="g-hero">
      <PageHero title="欢迎来到 NovaBlog" subtitle="在文字里记录技术与生活，分享灵感与热爱" />
    </div>

    <div class="g-surface">
    <div class="g-tabs">
      <div class="g-chips">
        <button class="g-chip" :class="{ active: !categoryId }" @click="pickCategory(0)">全部</button>
        <button
          v-for="c in categories"
          :key="c.id"
          class="g-chip"
          :class="{ active: categoryId === c.id }"
          @click="pickCategory(c.id)"
        >
          {{ c.name }}
        </button>
      </div>
      <span class="g-pill">全部文章 · 共 {{ total }} 篇</span>
    </div>

    <StateBlock v-if="loading" state="loading" text="文章加载中…" />
    <StateBlock v-else-if="error" state="error" @retry="load" />
    <StateBlock v-else-if="!articles.length" state="empty" title="没有找到文章" text="换个关键词或分类再试试。" />
    <div v-else class="g-list">
      <ArticleCard v-for="a in articles" :key="a.id" :article="a" />
    </div>

    <PaginationBar :page="page" :page-size="pageSize" :total="total" @change="goPage" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ArticleCard from '@/components/guest/ArticleCard.vue'
import PageHero from '@/components/guest/PageHero.vue'
import PaginationBar from '@/components/guest/PaginationBar.vue'
import StateBlock from '@/components/guest/StateBlock.vue'
import { fetchArticles } from '@/api/articles'
import { fetchCategories } from '@/api/categories'
import type { Article, Category } from '@/types/blog'

const route = useRoute()
const router = useRouter()

const pageSize = 9
const categories = ref<Category[]>([])
const articles = ref<Article[]>([])
const total = ref(0)
const page = ref(1)
const categoryId = ref(0)
const keyword = ref('')
const loading = ref(true)
const error = ref(false)

function readQuery() {
  page.value = Number(route.query.page ?? 1) || 1
  categoryId.value = Number(route.query.categoryId ?? 0) || 0
  keyword.value = String(route.query.keyword ?? '')
}

function syncQuery() {
  router.replace({
    path: '/articles',
    query: {
      ...(categoryId.value ? { categoryId: String(categoryId.value) } : {}),
      ...(keyword.value ? { keyword: keyword.value } : {}),
      ...(page.value > 1 ? { page: String(page.value) } : {}),
    },
  })
}

async function load() {
  loading.value = true
  error.value = false
  try {
    const res = await fetchArticles({
      page: page.value,
      pageSize,
      categoryId: categoryId.value || undefined,
      keyword: keyword.value || undefined,
    })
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

function pickCategory(id: number) {
  if (categoryId.value === id) return
  categoryId.value = id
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

// 组件被复用时（例如从顶栏搜索跳到 /articles?keyword=xxx），参数变化要重新加载
watch(
  () => [route.query.keyword, route.query.categoryId, route.query.page],
  () => {
    const q = String(route.query.keyword ?? '')
    const c = Number(route.query.categoryId ?? 0) || 0
    const p = Number(route.query.page ?? 1) || 1
    if (q === keyword.value && c === categoryId.value && p === page.value) return
    readQuery()
    load()
    document.querySelector('.g-surface')?.scrollTo({ top: 0 })
  },
)

onMounted(async () => {
  readQuery()
  load()
  try {
    categories.value = await fetchCategories()
  } catch {
    categories.value = []
  }
})
</script>
