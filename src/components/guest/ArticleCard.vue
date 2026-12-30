<template>
  <article class="gc" @click="go">
    <div class="gc-thumb" :class="`c${theme}`">
      <img v-if="article.coverImage" :src="article.coverImage" :alt="article.title" />
      <component :is="icon" v-else :size="28" />
    </div>

    <div class="gc-main">
      <span class="gc-cat">{{ article.categoryName || '未分类' }}</span>
      <h3 class="gc-title">{{ article.title }}</h3>
      <p class="gc-summary">{{ article.summary || '——' }}</p>
      <div class="gc-meta">
        <span><Eye :size="11" /> {{ article.viewCount ?? 0 }}</span>
        <span><Heart :size="11" /> {{ article.likeCount ?? 0 }}</span>
        <span v-for="t in (article.tags ?? []).slice(0, 3)" :key="t.id" class="gc-tag">#{{ t.name }}</span>
      </div>
    </div>

    <div class="gc-side">
      <span class="gc-date">{{ dateText }}</span>
      <ChevronRight :size="16" class="gc-arrow" />
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'
import { useRouter } from 'vue-router'
import { ChevronRight, Eye, Heart, Laptop, Sprout, MapPin, Palette, Box, FileText } from 'lucide-vue-next'
import dayjs from 'dayjs'
import type { Article } from '@/types/blog'

const props = defineProps<{ article: Article }>()
const router = useRouter()

const icons: Record<number, Component> = { 1: Laptop, 2: Sprout, 3: MapPin, 4: Palette, 5: Box }
const icon = computed<Component>(() => icons[props.article.categoryId] ?? FileText)
const theme = computed(() => ((props.article.categoryId - 1) % 3) + 1)
const dateText = computed(() => (props.article.createTime ? dayjs(props.article.createTime).format('YYYY-MM-DD') : ''))

function go() {
  router.push(`/articles/${props.article.id}`)
}
</script>

<style scoped>
.gc {
  display: grid;
  grid-template-columns: 152px minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
  padding: 12px 18px 12px 12px;
  border-radius: 16px;
  background: linear-gradient(140deg, #fdf9f4 0%, #f8f1fb 100%);
  border: 1px solid rgba(176, 148, 210, 0.22);
  box-shadow: 0 4px 14px rgba(170, 145, 205, 0.1);
  cursor: pointer;
  transition: transform 0.16s ease, border-color 0.16s ease, box-shadow 0.16s ease;
}
.gc:hover {
  transform: translateY(-1px);
  border-color: rgba(192, 132, 252, 0.5);
  box-shadow: 0 8px 20px rgba(170, 140, 210, 0.14);
}

.gc-thumb {
  height: 92px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.92);
  overflow: hidden;
}
.gc-thumb img { width: 100%; height: 100%; object-fit: cover; }
.gc-thumb.c1 { background: linear-gradient(135deg, #a5b4fc, #c084fc); }
.gc-thumb.c2 { background: linear-gradient(135deg, #f9a8d4, #fcd34d); }
.gc-thumb.c3 { background: linear-gradient(135deg, #93c5fd, #86efac); }

.gc-main { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.gc-cat {
  align-self: flex-start;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  color: #8b4fc0;
  background: rgba(192, 132, 252, 0.12);
}
.gc-title {
  font-size: 15px;
  font-weight: 700;
  color: #352a5c;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gc-summary {
  font-size: 12px;
  color: #7a689f;
  line-height: 1.6;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.gc-meta { display: flex; align-items: center; gap: 12px; font-size: 10.5px; color: #a093bd; }
.gc-meta span { display: flex; align-items: center; gap: 3px; }
.gc-tag { color: #a45fdc; }

.gc-side { display: flex; flex-direction: column; align-items: flex-end; justify-content: center; gap: 12px; }
.gc-date { font-size: 10.5px; color: #a093bd; white-space: nowrap; }
.gc-arrow { color: #c3b6dd; transition: transform 0.16s ease, color 0.16s ease; }
.gc:hover .gc-arrow { transform: translateX(3px); color: #a45fdc; }

@media (max-width: 760px) {
  .gc { grid-template-columns: minmax(0, 1fr) auto; }
  .gc-thumb { display: none; }
}
</style>
