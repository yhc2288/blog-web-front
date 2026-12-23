<template>
  <div class="nova-spiral nova-glass">
    <div class="nova-spiral-bg"></div>
    <div class="nova-orbit o1"></div>
    <div class="nova-orbit o2"></div>
    <div class="nova-orbit o3"></div>

    <div
      v-for="(c, i) in categories"
      :key="c.name"
      class="nova-cat-card nova-glass"
      :class="`c${i + 1}`"
      @click="$router.push(`/categories/${c.id}`)"
    >
      <div class="nova-cat-icon">
        <component :is="c.icon" :size="20" />
      </div>
      <h3>{{ c.name }}</h3>
      <p>{{ c.count }} posts</p>
    </div>

    <div class="nova-explore" @click="$router.push('/articles')">
      <Sparkles :size="13" />
      探索更多
      <ArrowRight :size="13" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Laptop, Sprout, MapPin, Palette, Box, Sparkles, ArrowRight } from 'lucide-vue-next'

const categories = [
  { id: 1, name: '技术', count: 15, icon: Laptop },
  { id: 2, name: '生活', count: 8, icon: Sprout },
  { id: 3, name: '旅行', count: 7, icon: MapPin },
  { id: 4, name: '设计', count: 6, icon: Palette },
  { id: 5, name: '项目', count: 6, icon: Box },
]
</script>
