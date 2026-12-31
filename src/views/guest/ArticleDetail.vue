<template>
  <div class="g-page">
    <StateBlock v-if="loading" state="loading" text="文章加载中…" />
    <StateBlock v-else-if="error" state="error" title="文章打开失败" :text="errorText" @retry="load" />

    <template v-else-if="article">
      <div class="g-hero gd-hero">
        <nav class="gd-crumb">
          <router-link to="/" class="gd-crumb-link">首页</router-link>
          <ChevronRight :size="11" class="gd-crumb-sep" />
          <router-link to="/articles" class="gd-crumb-link">全部文章</router-link>
          <ChevronRight :size="11" class="gd-crumb-sep" />
          <router-link :to="`/categories/${article.categoryId}`" class="gd-crumb-link">
            {{ article.categoryName || '未分类' }}
          </router-link>
          <ChevronRight :size="11" class="gd-crumb-sep" />
          <span class="gd-crumb-cur" :title="article.title">{{ article.title }}</span>
        </nav>
      </div>

      <div class="g-surface plain">

      <div class="gd-wrap">
        <article class="gd-main g-glass">
          <header class="gd-head">
            <h1 class="gd-title">{{ article.title }}</h1>
            <div class="gd-meta">
              <span><Calendar :size="11" /> {{ dateText }}</span>
              <span><Eye :size="11" /> {{ article.viewCount ?? 0 }} 次浏览</span>
              <span><MessageCircle :size="11" /> {{ commentCount }} 条评论</span>
            </div>
            <div v-if="article.seriesId" class="gd-series-bar">
              <router-link :to="`/series/${article.seriesId}`" class="gd-series-link">
                <Layers :size="12" />
                {{ article.seriesName || '所属合集' }}
                <span v-if="article.chapterOrder" class="gd-series-order">第 {{ article.chapterOrder }} 篇</span>
              </router-link>
              <span v-if="chapters.length" class="gd-series-total">共 {{ chapters.length }} 篇</span>
            </div>
            <div v-if="article.tags?.length" class="gd-tags">
              <button
                v-for="t in article.tags"
                :key="t.id"
                class="g-chip"
                @click="router.push(`/tags/${t.id}`)"
              >
                # {{ t.name }}
              </button>
            </div>
          </header>

          <MarkdownView :html="html" />

          <div class="gd-actions">
            <p class="gd-end-tip">读到这里啦，喜欢的话点个赞</p>
            <button class="gd-like" :class="{ liked: article.liked }" @click="onLike">
              <Heart :size="15" :fill="article.liked ? 'currentColor' : 'none'" />
              {{ article.liked ? '已点赞' : '点个赞' }}
              <span class="gd-like-count">{{ article.likeCount ?? 0 }}</span>
            </button>
            <span v-if="likeTip" class="gd-tip">{{ likeTip }}</span>
          </div>

          <section v-if="article.seriesId && chapters.length" class="gd-series-box">
            <div class="gd-series-box-title">
              <ListOrdered :size="12" />
              本合集目录
              <span class="gd-series-box-sub">{{ article.seriesName }}</span>
            </div>
            <ol class="gd-series-list">
              <li
                v-for="(c, i) in chapters"
                :key="c.id"
                class="gd-series-item"
                :class="{ current: c.id === article.id }"
                @click="open(c)"
              >
                <span class="gd-series-index">{{ c.chapterOrder ?? i + 1 }}</span>
                <span class="gd-series-name">{{ c.title }}</span>
                <span v-if="c.id === article.id" class="gd-series-cur">正在阅读</span>
              </li>
            </ol>
          </section>
        </article>

        <aside v-if="toc.length" class="gd-side">
          <div class="gd-toc g-glass">
            <div class="gd-toc-title"><ListTree :size="12" /> 目录</div>
            <button
              v-for="item in toc"
              :key="item.id"
              class="gd-toc-item"
              :class="{ sub: item.level === 3 }"
              @click="scrollTo(item.id)"
            >
              {{ item.text }}
            </button>
          </div>
        </aside>
      </div>

      <nav class="gd-nav">
        <div class="gd-nav-item" :class="{ disabled: !navigation.prev }" @click="open(navigation.prev)">
          <span class="gd-nav-label"><ArrowLeft :size="11" /> 上一篇</span>
          <span class="gd-nav-title">{{ navigation.prev?.title || '没有了' }}</span>
        </div>
        <div class="gd-nav-item next" :class="{ disabled: !navigation.next }" @click="open(navigation.next)">
          <span class="gd-nav-label">下一篇 <ArrowRight :size="11" /></span>
          <span class="gd-nav-title">{{ navigation.next?.title || '没有了' }}</span>
        </div>
      </nav>

      <section v-if="navigation.related.length" class="gd-related">
        <div class="gd-section-title"><Sparkles :size="13" /> 相关文章</div>
        <div class="gd-rel">
          <button
            v-for="a in navigation.related"
            :key="a.id"
            class="gd-rel-item"
            @click="open(a)"
          >
            <span class="gd-rel-main">
              <span class="gd-rel-title">{{ a.title }}</span>
              <span class="gd-rel-summary">{{ a.summary || '——' }}</span>
            </span>
            <ChevronRight :size="15" class="gd-rel-arrow" />
          </button>
        </div>
      </section>

      <CommentSection :key="article.id" :article-id="article.id" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronRight,
  Eye,
  Heart,
  Layers,
  ListOrdered,
  ListTree,
  MessageCircle,
  Sparkles,
} from 'lucide-vue-next'
import dayjs from 'dayjs'
import MarkdownView from '@/components/guest/MarkdownView.vue'
import StateBlock from '@/components/guest/StateBlock.vue'
import CommentSection from '@/components/guest/CommentSection.vue'
import { fetchArticle, fetchNavigation, toggleLike } from '@/api/articles'
import { fetchComments } from '@/api/comments'
import { fetchSeriesDetail } from '@/api/series'
import { renderMarkdown } from '@/utils/markdown'
import type { TocItem } from '@/utils/markdown'
import type { Article, ArticleNavigation, Series } from '@/types/blog'

const route = useRoute()
const router = useRouter()

const article = ref<Article | null>(null)
const navigation = ref<ArticleNavigation>({ prev: null, next: null, related: [] })
const series = ref<Series | null>(null)
const html = ref('')
const toc = ref<TocItem[]>([])
const loading = ref(true)
const error = ref(false)
const errorText = ref('')
const likeTip = ref('')
const commentCount = ref(0)
const chapters = computed(() => series.value?.articles ?? [])
const dateText = computed(() =>
  article.value?.createTime ? dayjs(article.value.createTime).format('YYYY-MM-DD') : '',
)

async function load() {
  loading.value = true
  error.value = false
  likeTip.value = ''
  series.value = null
  const id = Number(route.params.id)
  if (!id) {
    error.value = true
    errorText.value = '文章 ID 不合法'
    loading.value = false
    return
  }
  try {
    const data = await fetchArticle(id)
    article.value = data
    const rendered = renderMarkdown(data.content ?? '')
    html.value = rendered.html
    toc.value = rendered.toc
    navigation.value = await fetchNavigation(id).catch(() => ({ prev: null, next: null, related: [] }))
    commentCount.value = (await fetchComments(id).catch(() => [])).length
    if (data.seriesId) {
      series.value = await fetchSeriesDetail(data.seriesId).catch(() => null)
    }
    document.title = `${data.title} - NovaBlog`
  } catch (e) {
    error.value = true
    errorText.value = e instanceof Error ? e.message : '文章不存在或未发布'
  } finally {
    loading.value = false
  }
}

async function onLike() {
  if (!article.value) return
  try {
    const res = await toggleLike(article.value.id)
    article.value.likeCount = res.likeCount
    article.value.liked = res.liked
    likeTip.value = res.liked ? '谢谢你的喜欢' : '已取消点赞'
    setTimeout(() => (likeTip.value = ''), 1800)
  } catch {
    likeTip.value = '操作失败，请稍后再试'
  }
}

function scrollTo(id: string) {
  const el = document.getElementById(id)
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function open(a: Article | null) {
  if (!a) return
  router.push(`/articles/${a.id}`)
}

onMounted(load)

// 上一篇/下一篇、相关文章、合集目录跳转会复用组件，监听 id 变化重新加载并回到顶部
watch(
  () => route.params.id,
  () => {
    article.value = null
    html.value = ''
    toc.value = []
    series.value = null
    load()
    document.querySelector('.g-surface')?.scrollTo({ top: 0 })
  },
)
</script>

<style scoped>
.gd-hero { height: 6vh; min-height: 46px; }
.gd-crumb { display: flex; align-items: center; gap: 6px; max-width: 100%; font-size: 12px; color: rgba(255, 255, 255, 0.9); text-shadow: 0 1px 6px rgba(94, 62, 140, 0.35); }
.gd-crumb-link {
  color: rgba(255, 255, 255, 0.88);
  text-decoration: none;
  white-space: nowrap;
  transition: color 0.2s ease;
}
.gd-crumb-link:hover { color: #fff; text-decoration: underline; }
.gd-crumb-sep { opacity: 0.6; flex-shrink: 0; }
.gd-crumb-cur {
  color: #fff;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.gd-wrap { display: grid; grid-template-columns: minmax(0, 1fr) 200px; gap: 16px; align-items: start; }
@media (max-width: 1080px) { .gd-wrap { grid-template-columns: 1fr; } .gd-side { display: none; } }

.gd-main { padding: 24px 26px 20px; }
.gd-head { display: flex; flex-direction: column; gap: 10px; padding-bottom: 16px; margin-bottom: 6px; border-bottom: 1px dashed rgba(140, 120, 190, 0.22); }
.gd-title { font-size: 24px; font-weight: 800; color: #3b2f63; line-height: 1.45; }
.gd-meta { display: flex; align-items: center; gap: 14px; font-size: 11px; color: #8e7cb8; flex-wrap: wrap; }
.gd-meta span { display: flex; align-items: center; gap: 4px; }
.gd-tags { display: flex; gap: 8px; flex-wrap: wrap; }

.gd-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-top: 26px;
  padding-top: 20px;
  border-top: 1px dashed rgba(140, 120, 190, 0.22);
}
.gd-end-tip { font-size: 12px; color: #8e7cb8; }
.gd-like {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.85);
  background: rgba(255, 255, 255, 0.62);
  color: #8b4fc0;
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.18s ease, background 0.18s ease;
}
.gd-like:hover { transform: translateY(-1px); background: rgba(255, 255, 255, 0.85); }
.gd-like.liked { color: #fff; border-color: transparent; background: linear-gradient(135deg, #f472b6, #f9a8d4); }
.gd-like-count { font-weight: 600; opacity: 0.85; }
.gd-tip { font-size: 11.5px; color: #8e7cb8; }

.gd-series-bar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.gd-series-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
  color: #8b4fc0;
  background: rgba(192, 132, 252, 0.12);
  border: 1px solid rgba(192, 132, 252, 0.24);
  text-decoration: none;
  transition: background 0.18s ease, transform 0.18s ease;
}
.gd-series-link:hover { background: rgba(192, 132, 252, 0.2); transform: translateY(-1px); }
.gd-series-order { font-weight: 600; opacity: 0.85; }
.gd-series-total { font-size: 11px; color: #9583bd; }

.gd-series-box {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px dashed rgba(140, 120, 190, 0.22);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.gd-series-box-title { display: flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 800; color: #3b2f63; }
.gd-series-box-title svg { color: #a45fdc; }
.gd-series-box-sub { font-weight: 600; color: #9583bd; }
.gd-series-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }
.gd-series-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 12px;
  background: rgba(252, 247, 252, 0.75);
  border: 1px solid rgba(176, 148, 210, 0.18);
  cursor: pointer;
  transition: transform 0.16s ease, border-color 0.16s ease, background 0.16s ease;
}
.gd-series-item:hover { transform: translateY(-1px); border-color: rgba(192, 132, 252, 0.45); background: rgba(252, 247, 252, 0.98); }
.gd-series-item.current { background: linear-gradient(135deg, rgba(192, 132, 252, 0.16), rgba(249, 168, 212, 0.14)); border-color: rgba(192, 132, 252, 0.38); }
.gd-series-index {
  width: 22px;
  height: 22px;
  border-radius: 8px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  background: linear-gradient(135deg, #c084fc, #f9a8d4);
}
.gd-series-name {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  font-weight: 600;
  color: #4a3c73;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gd-series-cur { font-size: 10.5px; font-weight: 700; color: #8b4fc0; flex-shrink: 0; }

.gd-side { position: sticky; top: 4px; }
.gd-toc { padding: 12px 12px 10px; display: flex; flex-direction: column; gap: 3px; max-height: 60vh; overflow-y: auto; }
.gd-toc-title { display: flex; align-items: center; gap: 5px; font-size: 11.5px; font-weight: 700; color: #3b2f63; margin-bottom: 6px; }
.gd-toc-item {
  text-align: left;
  border: 0;
  background: transparent;
  padding: 4px 6px;
  border-radius: 7px;
  font-size: 11.5px;
  color: #6b5996;
  cursor: pointer;
  line-height: 1.5;
  transition: background 0.16s ease, color 0.16s ease;
}
.gd-toc-item:hover { background: rgba(255, 255, 255, 0.7); color: #8b4fc0; }
.gd-toc-item.sub { padding-left: 16px; font-size: 11px; color: #8e7cb8; }

.gd-nav { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.gd-nav-item {
  padding: 12px 14px;
  border-radius: 14px;
  background: #f4ecfb;
  border: 1px solid rgba(176, 148, 210, 0.32);
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}
.gd-nav-item:hover { transform: translateY(-2px); border-color: rgba(192, 132, 252, 0.5); box-shadow: 0 8px 20px rgba(170, 140, 210, 0.14); }
.gd-nav-item.next { flex-direction: row-reverse; justify-content: flex-start; }
.gd-nav-item.disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
.gd-nav-label { display: flex; align-items: center; gap: 4px; font-size: 10.5px; color: #9583bd; white-space: nowrap; flex-shrink: 0; }
.gd-nav-title {
  font-size: 12.5px;
  font-weight: 700;
  color: #4a3c73;
  line-height: 1.5;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gd-related { display: flex; flex-direction: column; gap: 10px; }
.gd-rel { display: flex; flex-direction: column; gap: 8px; }
.gd-rel-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 11px 16px;
  border-radius: 14px;
  background: linear-gradient(140deg, #fdf9f4 0%, #f8f1fb 100%);
  border: 1px solid rgba(176, 148, 210, 0.22);
  cursor: pointer;
  text-align: left;
  transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}
.gd-rel-item:hover {
  transform: translateY(-1px);
  border-color: rgba(192, 132, 252, 0.5);
  box-shadow: 0 8px 20px rgba(170, 140, 210, 0.14);
}
.gd-rel-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.gd-rel-title {
  font-size: 13px;
  font-weight: 700;
  color: #3b2f63;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gd-rel-summary {
  font-size: 11.5px;
  color: #8b7fae;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gd-rel-arrow { color: #b6a6d6; flex-shrink: 0; }
.gd-rel-item:hover .gd-rel-arrow { color: #a45fdc; transform: translateX(2px); }
.gd-section-title { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 800; color: #3b2f63; }
.gd-section-title svg { color: #a45fdc; }
</style>
