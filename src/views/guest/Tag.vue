<template>
  <div class="g-page">
    <div class="g-hero">
      <PageHero :title="`# ${tagName || '标签'}`" :subtitle="`该标签下共 ${total} 篇文章`">
        <button class="g-btn" @click="router.push('/articles')">
          <LayoutGrid :size="12" /> 全部文章
        </button>
      </PageHero>
    </div>

    <div class="g-surface">

    <StateBlock v-if="loading" state="loading" text="文章加载中…" />
    <StateBlock v-else-if="error" state="error" @retry="load" />
    <StateBlock v-else-if="!articles.length" state="empty" text="这个标签下还没有文章。" />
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
import { LayoutGrid } from 'lucide-vue-next'
import ArticleCard from '@/components/guest/ArticleCard.vue'
import PageHero from '@/components/guest/PageHero.vue'
import PaginationBar from '@/components/guest/PaginationBar.vue'
import StateBlock from '@/components/guest/StateBlock.vue'
import { fetchArticles } from '@/api/articles'
import { fetchTags } from '@/api/tags'
import type { Article } from '@/types/blog'

const route = useRoute()
const router = useRouter()
const pageSize = 9

const tagId = computed(() => Number(route.params.tagId))
const tagName = ref('')
const articles = ref<Article[]>([])
const total = ref(0)
const page = ref(Number(route.query.page ?? 1) || 1)
const loading = ref(true)
const error = ref(false)

async function load() {
  loading.value = true
  error.value = false
  try {
    const res = await fetchArticles({ page: page.value, pageSize, tagId: tagId.value })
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

async function loadTagName() {
  try {
    const tags = await fetchTags()
    tagName.value = tags.find((t) => t.id === tagId.value)?.name ?? ''
  } catch {
    tagName.value = ''
  }
}

// 标签之间跳转会复用组件，监听参数变化重新加载
watch(tagId, () => {
  page.value = 1
  loadTagName()
  load()
})

onMounted(() => {
  load()
  loadTagName()
})
</script>
