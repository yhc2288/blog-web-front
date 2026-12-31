<template>
  <div class="nova-spiral">
    <SpiralScene
      v-if="categories.length"
      :categories="categories"
      @hover="onHover"
      @select="onSelect"
    />
    <div v-else class="nova-spiral-empty">
      {{ loading ? '分类加载中…' : '还没有分类，去后台添加第一个吧' }}
    </div>
    <div class="nova-explore" @click="$router.push('/articles')">
      <Sparkles :size="13" />
      探索更多
      <ArrowRight :size="13" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Component } from 'vue'
import {
  Laptop, Sprout, MapPin, Palette, Box, Folder, Sparkles, ArrowRight,
} from 'lucide-vue-next'
import SpiralScene from './SpiralScene.vue'
import type { CategoryItem } from './SpiralScene.vue'
import { novaCategoryState, toLite } from './categoryState'
import { fetchCategories } from '@/api/categories'
import { fetchArticles } from '@/api/articles'

/** 螺旋上最多摆 8 张卡，再多会挤在一起；其余分类在文章列表页的 tab 里可见 */
const MAX_CARDS = 8

const iconRules: Array<[RegExp, Component]> = [
  [/技术|代码|编程|前端|后端|开发/, Laptop],
  [/生活|日常|随笔|记录/, Sprout],
  [/旅行|摄影|风景|游记/, MapPin],
  [/设计|美学|视觉|配色/, Palette],
  [/项目|工程|笔记/, Box],
]
const fallbackIcons: Component[] = [Laptop, Sprout, MapPin, Palette, Box, Folder]

function pickIcon(name: string, index: number): Component {
  for (const [re, icon] of iconRules) {
    if (re.test(name)) return icon
  }
  return fallbackIcons[index % fallbackIcons.length]
}

const categories = ref<CategoryItem[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const list = (await fetchCategories()).slice(0, MAX_CARDS)
    const counts = await Promise.all(
      list.map((c) =>
        fetchArticles({ page: 1, pageSize: 1, categoryId: c.id })
          .then((res) => res.total ?? 0)
          .catch(() => 0),
      ),
    )
    categories.value = list.map((c, i) => ({
      id: c.id,
      name: c.name,
      count: counts[i],
      icon: pickIcon(c.name, i),
    }))
  } catch {
    categories.value = []
  } finally {
    loading.value = false
  }
})

/** 悬停：右侧面板临时预览该分类 */
function onHover(c: CategoryItem | null) {
  novaCategoryState.hovered = c ? toLite(c) : null
}

/** 点击聚焦 / 退出聚焦：右侧面板锁定或回到默认精选 */
function onSelect(c: CategoryItem | null) {
  novaCategoryState.selected = c ? toLite(c) : null
}
</script>

<style scoped>
.nova-spiral-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.82);
  text-shadow: 0 1px 6px rgba(120, 92, 170, 0.4);
}
</style>
