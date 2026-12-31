<template>
  <div class="g-page">
    <div class="g-hero">
      <PageHero :title="series?.name || '合集'" :subtitle="subtitle" />
    </div>

    <div class="g-surface">
      <StateBlock v-if="loading" state="loading" text="合集加载中…" />
      <StateBlock v-else-if="error" state="error" title="合集打开失败" text="合集不存在或后端服务未启动。" @retry="load" />

      <template v-else-if="series">
        <section class="gs-head g-glass">
          <div v-if="series.coverImage" class="gs-cover">
            <img :src="series.coverImage" :alt="series.name" />
          </div>
          <div v-else class="gs-cover gs-cover--empty">
            <Layers :size="22" />
          </div>
          <div class="gs-info">
            <div class="gs-badges">
              <router-link
                v-if="series.categoryId"
                :to="`/categories/${series.categoryId}`"
                class="g-chip"
              >
                {{ series.categoryName || '未分类' }}
              </router-link>
              <span class="g-pill">连载 {{ chapters.length }} 篇</span>
            </div>
            <p class="gs-desc">{{ series.description || '这个合集还没有简介。' }}</p>
          </div>
        </section>

        <div class="gs-section-title"><ListOrdered :size="13" /> 章节目录</div>

        <StateBlock v-if="!chapters.length" state="empty" text="这个合集下还没有已发布的文章。" />
        <ol v-else class="gs-chapters">
          <li v-for="(a, i) in chapters" :key="a.id" class="gs-chapter" @click="open(a)">
            <span class="gs-index">{{ a.chapterOrder ?? i + 1 }}</span>
            <span class="gs-chapter-main">
              <span class="gs-chapter-title">{{ a.title }}</span>
              <span class="gs-chapter-summary">{{ a.summary || '——' }}</span>
            </span>
            <span class="gs-chapter-meta">
              <span class="gs-views"><Eye :size="11" /> {{ a.viewCount ?? 0 }}</span>
              <ChevronRight :size="14" class="gs-arrow" />
            </span>
          </li>
        </ol>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ChevronRight, Eye, Layers, ListOrdered } from 'lucide-vue-next'
import PageHero from '@/components/guest/PageHero.vue'
import StateBlock from '@/components/guest/StateBlock.vue'
import { fetchSeriesDetail } from '@/api/series'
import type { Article, Series } from '@/types/blog'

const route = useRoute()
const router = useRouter()

const series = ref<Series | null>(null)
const loading = ref(true)
const error = ref(false)

const chapters = computed<Article[]>(() => series.value?.articles ?? [])
const subtitle = computed(() =>
  series.value ? `${series.value.categoryName || '未分类'} · 共 ${chapters.value.length} 篇连载` : '',
)

async function load() {
  loading.value = true
  error.value = false
  try {
    series.value = await fetchSeriesDetail(Number(route.params.seriesId))
    document.title = `${series.value.name} - NovaBlog`
  } catch {
    error.value = true
    series.value = null
  } finally {
    loading.value = false
  }
}

function open(a: Article) {
  router.push(`/articles/${a.id}`)
}

onMounted(load)

watch(
  () => route.params.seriesId,
  () => {
    if (!route.params.seriesId) return
    series.value = null
    load()
    document.querySelector('.g-surface')?.scrollTo({ top: 0 })
  },
)
</script>

<style scoped>
.gs-head {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 16px 18px;
}
.gs-cover {
  width: 108px;
  height: 76px;
  border-radius: 14px;
  overflow: hidden;
  flex-shrink: 0;
}
.gs-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.gs-cover--empty {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: linear-gradient(135deg, #a5b4fc, #f9a8d4);
}
.gs-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}
.gs-badges {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.gs-desc {
  font-size: 12.5px;
  line-height: 1.7;
  color: #6b5996;
}
.gs-section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 800;
  color: #3b2f63;
}
.gs-section-title svg {
  color: #a45fdc;
}
.gs-chapters {
  display: flex;
  flex-direction: column;
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 0;
}
.gs-chapter {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 16px;
  border-radius: 14px;
  background: linear-gradient(140deg, #fdf9f4 0%, #f8f1fb 100%);
  border: 1px solid rgba(176, 148, 210, 0.22);
  cursor: pointer;
  transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}
.gs-chapter:hover {
  transform: translateY(-1px);
  border-color: rgba(192, 132, 252, 0.5);
  box-shadow: 0 8px 20px rgba(170, 140, 210, 0.14);
}
.gs-index {
  width: 26px;
  height: 26px;
  border-radius: 9px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11.5px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, #c084fc, #f9a8d4);
}
.gs-chapter-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.gs-chapter-title {
  font-size: 13px;
  font-weight: 700;
  color: #3b2f63;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gs-chapter-summary {
  font-size: 11.5px;
  color: #8b7fae;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gs-chapter-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  color: #a093bd;
  flex-shrink: 0;
}
.gs-views {
  display: flex;
  align-items: center;
  gap: 3px;
}
.gs-arrow {
  color: #b6a6d6;
  transition: transform 0.16s ease, color 0.16s ease;
}
.gs-chapter:hover .gs-arrow {
  color: #a45fdc;
  transform: translateX(2px);
}
</style>
