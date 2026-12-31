<template>
  <aside class="nova-panel nova-glass">
    <div class="nova-panel-head">
      <div class="nova-panel-title">
        <Sparkles :size="13" />
        {{ panelTitle }}
      </div>
      <div class="nova-panel-more" @click="goCategory">
        {{ active ? '查看分类' : 'View all' }}
        <ArrowRight :size="11" />
      </div>
    </div>

    <div :key="activeKey" class="nova-panel-body">
      <div v-if="!featured" class="nova-feed-tip">
        {{ loading ? '加载中…' : '这里还没有已发布的文章' }}
      </div>

      <template v-else>
        <!-- 大图精选 -->
        <div class="nova-featured" @click="$router.push(`/articles/${featured.id}`)">
          <div class="nova-featured-cover">
            <ImageIcon :size="26" />
          </div>
          <div class="nova-featured-body">
            <div class="nova-featured-title">{{ featured.title }}</div>
            <div class="nova-featured-desc">{{ featured.desc || '——' }}</div>
            <div class="nova-meta">
              <span><Calendar :size="10" /> {{ featured.date }}</span>
              <span><Eye :size="10" /> {{ featured.views }}</span>
              <span><Heart :size="10" /> {{ featured.likes }}</span>
            </div>
          </div>
        </div>

        <!-- 列表 -->
        <div class="nova-article-list">
          <div
            v-for="(a, i) in list"
            :key="a.id"
            class="nova-article"
            @click="$router.push(`/articles/${a.id}`)"
          >
            <div class="nova-article-thumb" :class="`t${(i % 3) + 1}`">
              <FileText :size="16" />
            </div>
            <div class="nova-article-info">
              <div class="nova-article-title">{{ a.title }}</div>
              <div class="nova-article-meta">
                <span><Calendar :size="10" /> {{ a.date }}</span>
                <span><Eye :size="10" /> {{ a.views }}</span>
                <span><Heart :size="10" /> {{ a.likes }}</span>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  Sparkles, ArrowRight, Image as ImageIcon,
  Calendar, Eye, Heart, FileText,
} from 'lucide-vue-next'
import dayjs from 'dayjs'
import { fetchArticles } from '@/api/articles'
import type { Article } from '@/types/blog'
import { novaCategoryState } from './categoryState'

interface FeedItem {
  id: number
  title: string
  desc: string
  date: string
  views: string
  likes: number
}

interface Feed {
  featured: FeedItem | null
  list: FeedItem[]
}

const router = useRouter()

// 选中优先，其次悬停预览，都没有则回落到默认精选
const active = computed(() => novaCategoryState.selected ?? novaCategoryState.hovered)
const panelTitle = computed(() => (active.value ? `${active.value.name} · 精选` : '精选文章'))
const activeKey = computed(() => active.value?.id ?? 'default')

const loading = ref(false)
const featured = ref<FeedItem | null>(null)
const list = ref<FeedItem[]>([])

/** 同一分类只需请求一次，悬停来回切换时复用结果 */
const cache = new Map<string, Feed>()

function formatCount(n?: number) {
  const v = n ?? 0
  return v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)
}

function toItem(a: Article): FeedItem {
  return {
    id: a.id,
    title: a.title,
    desc: a.summary || '',
    date: a.createTime ? dayjs(a.createTime).format('MMM D, YYYY') : '',
    views: formatCount(a.viewCount),
    likes: a.likeCount ?? 0,
  }
}

/** 精选规则：点赞数优先，其次按发布时间倒序 */
function pickTop(rows: Article[]): Feed {
  const sorted = [...rows].sort((a, b) => {
    const diff = (b.likeCount ?? 0) - (a.likeCount ?? 0)
    if (diff) return diff
    return (b.createTime ?? '').localeCompare(a.createTime ?? '')
  })
  const top = sorted.slice(0, 5).map(toItem)
  return { featured: top[0] ?? null, list: top.slice(1) }
}

async function load() {
  const key = String(active.value?.id ?? 'default')
  const cached = cache.get(key)
  if (cached) {
    featured.value = cached.featured
    list.value = cached.list
    return
  }
  loading.value = true
  featured.value = null
  list.value = []
  try {
    const res = await fetchArticles({
      page: 1,
      pageSize: 20,
      categoryId: active.value?.id,
    })
    const feed = pickTop(res.rows ?? [])
    cache.set(key, feed)
    featured.value = feed.featured
    list.value = feed.list
  } catch {
    featured.value = null
    list.value = []
  } finally {
    loading.value = false
  }
}

watch(active, load, { immediate: true })

function goCategory() {
  if (active.value) router.push(`/categories/${active.value.id}`)
  else router.push('/articles')
}
</script>

<style scoped>
.nova-panel-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  animation: novaFeedIn 0.34s ease;
}

.nova-feed-tip {
  padding: 18px 8px;
  font-size: 11.5px;
  color: #8e7cb8;
  text-align: center;
}

@keyframes novaFeedIn {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
</style>
