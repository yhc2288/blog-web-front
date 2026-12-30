<template>
  <div class="nova-spiral">
    <SpiralScene :categories="categories" @hover="onHover" @select="onSelect" />
    <div class="nova-explore" @click="$router.push('/articles')">
      <Sparkles :size="13" />
      探索更多
      <ArrowRight :size="13" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { Laptop, Sprout, MapPin, Palette, Box, Sparkles, ArrowRight } from 'lucide-vue-next'
import SpiralScene from './SpiralScene.vue'
import type { CategoryItem } from './SpiralScene.vue'
import { novaCategoryState, toLite } from './categoryState'

const categories: CategoryItem[] = [
  { id: 1, name: '技术', count: 15, icon: Laptop },
  { id: 2, name: '生活', count: 8, icon: Sprout },
  { id: 3, name: '旅行', count: 7, icon: MapPin },
  { id: 4, name: '设计', count: 6, icon: Palette },
  { id: 5, name: '项目', count: 6, icon: Box },
]

/** 悬停：右侧面板临时预览该分类 */
function onHover(c: CategoryItem | null) {
  novaCategoryState.hovered = c ? toLite(c) : null
}

/** 点击聚焦 / 退出聚焦：右侧面板锁定或回到默认精选 */
function onSelect(c: CategoryItem | null) {
  novaCategoryState.selected = c ? toLite(c) : null
}
</script>
