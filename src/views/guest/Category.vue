<template>
  <div class="g-page">
    <div class="g-hero">
      <PageHero
        :title="category?.name || '分类'"
        :subtitle="category?.description || `该分类下共 ${total} 篇文章`"
      />
    </div>

    <div class="g-surface">

    <section v-if="seriesList.length" class="gc-series">
      <div class="gc-series-title"><Layers :size="13" /> 本分类的合集</div>
      <div class="gc-series-grid">
        <div v-for="s in seriesList" :key="s.id" class="gc-series-card" @click="openSeries(s)">
          <div v-if="s.coverImage" class="gc-series-cover">
            <img :src="s.coverImage" :alt="s.name" />
          </div>
          <div v-else class="gc-series-cover gc-series-cover--empty"><Layers :size="18" /></div>
          <div class="gc-series-body">
            <div class="gc-series-name">{{ s.name }}</div>
            <div class="gc-series-desc">{{ s.description || '——' }}</div>
            <div class="gc-series-count">连载 {{ s.articleCount ?? 0 }} 篇</div>
          </div>
        </div>
      </div>
    </section>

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
import { Layers } from 'lucide-vue-next'
import ArticleCard from '@/components/guest/ArticleCard.vue'
import PageHero from '@/components/guest/PageHero.vue'
import PaginationBar from '@/components/guest/PaginationBar.vue'
import StateBlock from '@/components/guest/StateBlock.vue'
import { fetchArticles } from '@/api/articles'
import { fetchCategory } from '@/api/categories'
import { fetchSeries } from '@/api/series'
import type { Article, Category, Series } from '@/types/blog'

const route = useRoute()
const router = useRouter()
const pageSize = 9

const category = ref<Category | null>(null)
const articles = ref<Article[]>([])
const seriesList = ref<Series[]>([])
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

async function loadSeries() {
  try {
    seriesList.value = await fetchSeries(categoryId.value)
  } catch {
    seriesList.value = []
  }
}

function openSeries(s: Series) {
  router.push(`/series/${s.id}`)
}

// 侧边栏在分类之间跳转时会复用同一个组件，必须监听参数变化重新加载
watch(categoryId, () => {
  page.value = 1
  loadCategory()
  loadSeries()
  load()
})

onMounted(() => {
  load()
  loadCategory()
  loadSeries()
})
</script>

<style scoped>
.gc-series {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.gc-series-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 800;
  color: #3b2f63;
}
.gc-series-title svg {
  color: #a45fdc;
}
.gc-series-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(238px, 1fr));
  gap: 12px;
}
.gc-series-card {
  display: flex;
  gap: 12px;
  padding: 12px;
  border-radius: 16px;
  background: linear-gradient(140deg, #fdf9f4 0%, #f8f1fb 100%);
  border: 1px solid rgba(176, 148, 210, 0.22);
  cursor: pointer;
  transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}
.gc-series-card:hover {
  transform: translateY(-1px);
  border-color: rgba(192, 132, 252, 0.5);
  box-shadow: 0 8px 20px rgba(170, 140, 210, 0.14);
}
.gc-series-cover {
  width: 62px;
  height: 62px;
  border-radius: 12px;
  overflow: hidden;
  flex-shrink: 0;
}
.gc-series-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.gc-series-cover--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: linear-gradient(135deg, #a5b4fc, #f9a8d4);
}
.gc-series-body {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.gc-series-name {
  font-size: 13px;
  font-weight: 700;
  color: #3b2f63;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gc-series-desc {
  font-size: 11.5px;
  color: #8b7fae;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.gc-series-count {
  font-size: 11px;
  font-weight: 600;
  color: #a45fdc;
}
</style>
