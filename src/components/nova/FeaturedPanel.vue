<template>
  <aside class="nova-panel nova-glass">
    <div class="nova-panel-head">
      <div class="nova-panel-title">
        <Sparkles :size="13" />
        精选文章
      </div>
      <div class="nova-panel-more" @click="$router.push('/articles')">
        View all
        <ArrowRight :size="11" />
      </div>
    </div>

    <!-- 大图精选 -->
    <div class="nova-featured" @click="$router.push('/articles/1')">
      <div class="nova-featured-cover">
        <ImageIcon :size="26" />
      </div>
      <div class="nova-featured-body">
        <div class="nova-featured-title">在樱花与星空之间，寻找生活的意义</div>
        <div class="nova-featured-desc">有时候，停下脚步，才能看见更远的风景。</div>
        <div class="nova-meta">
          <span><Calendar :size="10" /> Mar 28, 2025</span>
          <span><Eye :size="10" /> 2.8k</span>
          <span><MessageCircle :size="10" /> 36</span>
        </div>
      </div>
    </div>

    <!-- 列表 -->
    <div class="nova-article-list">
      <div
        v-for="a in articles"
        :key="a.title"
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
  </aside>
</template>

<script setup lang="ts">
import {
  Sparkles, ArrowRight, Image as ImageIcon,
  Calendar, Eye, MessageCircle, MapPin, Sun, Code2,
} from 'lucide-vue-next'

const articles = [
  { id: 2, title: '一场说走就走的列车之旅', date: 'Mar 20', views: '1.9k', comments: 24, theme: 't1', icon: MapPin },
  { id: 3, title: '热气球下的浪漫时光', date: 'Mar 15', views: '1.2k', comments: 18, theme: 't2', icon: Sun },
  { id: 4, title: '如何打造一个高性能的个人博客', date: 'Mar 10', views: '1.6k', comments: 32, theme: 't3', icon: Code2 },
]
</script>
