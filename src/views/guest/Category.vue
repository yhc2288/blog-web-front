<template>
  <div class="g-page">
    <div class="g-hero">
      <PageHero
        :title="category?.name || '分类'"
        :subtitle="category?.description || `该分类下共 ${total} 篇文章`"
      />
    </div>

    <div class="g-surface">

    <StateBlock v-if="loading" state="loading" text="文章加载中…" />
    <StateBlock v-else-if="error" state="error" @retry="load" />
    <StateBlock v-else-if="!articles.length" state="empty" text="这个分类下还没有文章。" />
    <div v-else class="g-list">
      <ArticleCard v-for="a in articles" :key="a.id" :article="a" />
    </div>

    <PaginationBar :page="page" :page-size="pageSize" :total="total" @change="goPage" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ArticleCard from '@/components/guest/ArticleCard.vue'
import PageHero from '@/components/guest/PageHero.vue'
import PaginationBar from '@/components/guest/PaginationBar.vue'
import StateBlock from '@/components/guest/StateBlock.vue'
import { fetchArticles } from '@/api/articles'
import { fetchCategory } from '@/api/categories'
import type { Article, Category } from '@/types/blog'

const route = useRoute()
const router = useRouter()
const pageSize = 9

const category = ref<Category | null>(null)
const articles = ref<Article[]>([])
const total = ref(0)
const page = ref(Number(route.query.page ?? 1) || 1)
const loading = ref(true)
const error = ref(false)

const categoryId = computed(() => Number(route.params.catId))

async function load() {
  loading.value = true
  error.value = false
  try {
    const res = await fetchArticles({ page: page.value, pageSize, categoryId: categoryId.value })
    articles.value = res.rows ?? []
    total.value = res.total ?? 0
  } catch {
    error.value = true
    articles.value = []
  } finally {
    loading.value = false
  }
}

function goPage(p: number) {
  page.value = p
  router.replace({ path: route.path, query: p > 1 ? { page: String(p) } : {} })
  load()
  document.querySelector('.g-surface')?.scrollTo({ top: 0, behavior: 'smooth' })
}

async function loadCategory() {
  try {
    category.value = await fetchCategory(categoryId.value)
  } catch {
    category.value = null
  }
}

// 侧边栏在分类之间跳转时会复用同一个组件，必须监听参数变化重新加载
watch(categoryId, () => {
  page.value = 1
  loadCategory()
  load()
})

onMounted(() => {
  load()
  loadCategory()
})
</script>
