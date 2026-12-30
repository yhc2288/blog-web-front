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
      <!-- 大图精选 -->
      <div class="nova-featured" @click="$router.push(`/articles/${feed.featured.id}`)">
        <div class="nova-featured-cover">
          <ImageIcon :size="26" />
        </div>
        <div class="nova-featured-body">
          <div class="nova-featured-title">{{ feed.featured.title }}</div>
          <div class="nova-featured-desc">{{ feed.featured.desc }}</div>
          <div class="nova-meta">
            <span><Calendar :size="10" /> {{ feed.featured.date }}</span>
            <span><Eye :size="10" /> {{ feed.featured.views }}</span>
            <span><MessageCircle :size="10" /> {{ feed.featured.comments }}</span>
          </div>
        </div>
      </div>

      <!-- 列表 -->
      <div class="nova-article-list">
        <div
          v-for="a in feed.list"
          :key="a.id"
          class="nova-article"
          @click="$router.push(`/articles/${a.id}`)"
        >
          <div class="nova-article-thumb" :class="a.theme">
            <component :is="a.icon" :size="16" />
          </div>
          <div class="nova-article-info">
            <div class="nova-article-title">{{ a.title }}</div>
            <div class="nova-article-meta">
              <span><Calendar :size="10" /> {{ a.date }}</span>
              <span><Eye :size="10" /> {{ a.views }}</span>
              <span><MessageCircle :size="10" /> {{ a.comments }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'
import { useRouter } from 'vue-router'
import {
  Sparkles, ArrowRight, Image as ImageIcon,
  Calendar, Eye, MessageCircle, MapPin, Sun, Code2,
  Coffee, Camera, PenTool, Box, Leaf,
} from 'lucide-vue-next'
import { novaCategoryState } from './categoryState'

const router = useRouter()

interface ArticleMeta {
  id: number
  title: string
  date: string
  views: string
  comments: number
  theme: string
  icon: Component
}

interface Feed {
  featured: ArticleMeta & { desc: string }
  list: ArticleMeta[]
}

/** 默认（未选中任何分类）的精选 */
const defaultFeed: Feed = {
  featured: {
    id: 1,
    title: '在樱花与星空之间，寻找生活的意义',
    desc: '有时候，停下脚步，才能看见更远的风景。',
    date: 'Mar 28, 2025',
    views: '2.8k',
    comments: 36,
    theme: 't1',
    icon: Sun,
  },
  list: [
    { id: 2, title: '一场说走就走的列车之旅', date: 'Mar 20', views: '1.9k', comments: 24, theme: 't1', icon: MapPin },
    { id: 3, title: '热气球下的浪漫时光', date: 'Mar 15', views: '1.2k', comments: 18, theme: 't2', icon: Sun },
    { id: 4, title: '如何打造一个高性能的个人博客', date: 'Mar 10', views: '1.6k', comments: 32, theme: 't3', icon: Code2 },
  ],
}

/** 每个分类对应一组精选内容，切换分类时整块面板随之变化 */
const feeds: Record<string, Feed> = {
  技术: {
    featured: {
      id: 11,
      title: '从零搭建 Vue 3 + Vite 的多入口工程',
      desc: '游客站与后台共用一套源码，却各自独立启动、独立打包。',
      date: 'Mar 26',
      views: '3.1k',
      comments: 42,
      theme: 't3',
      icon: Code2,
    },
    list: [
      { id: 12, title: 'TypeScript 类型体操：从泛型到条件类型', date: 'Mar 22', views: '1.4k', comments: 19, theme: 't3', icon: Code2 },
      { id: 13, title: 'three.js 场景里的射线拾取实践', date: 'Mar 18', views: '986', comments: 12, theme: 't1', icon: Box },
      { id: 14, title: 'Pinia 状态设计的三个经验', date: 'Mar 12', views: '742', comments: 9, theme: 't1', icon: Code2 },
    ],
  },
  生活: {
    featured: {
      id: 21,
      title: '把周末过成一个小长假',
      desc: '不必远行，把日常的节奏调慢一点，就已经在旅行了。',
      date: 'Mar 24',
      views: '2.2k',
      comments: 31,
      theme: 't2',
      icon: Coffee,
    },
    list: [
      { id: 22, title: '阳台上的四季：一盆薄荷的观察日记', date: 'Mar 19', views: '1.1k', comments: 16, theme: 't2', icon: Leaf },
      { id: 23, title: '早起的第 100 天', date: 'Mar 14', views: '1.5k', comments: 27, theme: 't2', icon: Sun },
      { id: 24, title: '一个人吃饭也要认真', date: 'Mar 8', views: '860', comments: 11, theme: 't2', icon: Coffee },
    ],
  },
  旅行: {
    featured: {
      id: 31,
      title: '沿着海岸线，坐一列慢车',
      desc: '车窗外的海一闪一闪，像有人在地平线上撒了一把盐。',
      date: 'Mar 21',
      views: '2.6k',
      comments: 35,
      theme: 't1',
      icon: MapPin,
    },
    list: [
      { id: 32, title: '在京都的雨里走了三天', date: 'Mar 17', views: '1.8k', comments: 22, theme: 't1', icon: MapPin },
      { id: 33, title: '高原上的第一缕晨光', date: 'Mar 11', views: '1.3k', comments: 15, theme: 't1', icon: Camera },
      { id: 34, title: '旅行摄影的轻装清单', date: 'Mar 5', views: '920', comments: 8, theme: 't3', icon: Camera },
    ],
  },
  设计: {
    featured: {
      id: 41,
      title: '玻璃拟态的边界：什么时候该用模糊',
      desc: '模糊是氛围，不是答案；可读性永远排在质感前面。',
      date: 'Mar 23',
      views: '2.0k',
      comments: 26,
      theme: 't3',
      icon: PenTool,
    },
    list: [
      { id: 42, title: '从色卡到界面：一套配色的落地过程', date: 'Mar 16', views: '1.2k', comments: 13, theme: 't3', icon: PenTool },
      { id: 43, title: '留白不是空白', date: 'Mar 9', views: '980', comments: 10, theme: 't1', icon: PenTool },
      { id: 44, title: '动效的节奏感从哪里来', date: 'Mar 2', views: '760', comments: 7, theme: 't2', icon: Sparkles },
    ],
  },
  项目: {
    featured: {
      id: 51,
      title: 'NovaBlog：一个博客系统的前端拆解',
      desc: '双入口、3D 首页、后台管理，把想法一点点变成能跑的东西。',
      date: 'Mar 25',
      views: '2.4k',
      comments: 28,
      theme: 't1',
      icon: Box,
    },
    list: [
      { id: 52, title: '个人知识库的目录结构设计', date: 'Mar 18', views: '1.1k', comments: 14, theme: 't1', icon: Box },
      { id: 53, title: '把灵感放进一个可以被搜索的地方', date: 'Mar 10', views: '830', comments: 9, theme: 't3', icon: Code2 },
      { id: 54, title: '毕业设计进度复盘', date: 'Mar 3', views: '640', comments: 6, theme: 't2', icon: Sparkles },
    ],
  },
}

// 选中优先，其次悬停预览，都没有则回落到默认精选
const active = computed(() => novaCategoryState.selected ?? novaCategoryState.hovered)
const feed = computed<Feed>(() => (active.value ? feeds[active.value.name] ?? defaultFeed : defaultFeed))
const panelTitle = computed(() => (active.value ? `${active.value.name} · 精选` : '精选文章'))
const activeKey = computed(() => active.value?.id ?? 'default')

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
