<template>
  <div class="g-page">
    <div class="g-hero">
      <PageHero title="关于 NovaBlog" subtitle="一个用来安放想法的地方" />
    </div>

    <div class="g-surface">

    <section class="ga-card g-glass">
      <div class="ga-mark">N</div>
      <div class="ga-intro">
        <p>
          你好，我是 Nova。这里记录我在工程、生活、旅行与设计之间来回走动的痕迹。
          比起教程，更想留下的是“当时为什么这么想”的过程。
        </p>
        <p>
          站点前端用 Vue 3 + TypeScript + Vite 搭建，首页的分类卡片用 three.js 渲染成一条向内收拢的螺旋；
          后端是 Spring Boot + MySQL，写作与审核在管理端完成。
        </p>
      </div>
    </section>

    <section class="ga-stack">
      <div class="gd-section-title"><Cpu :size="13" /> 技术栈</div>
      <div class="g-chips">
        <span v-for="s in stack" :key="s" class="g-chip">{{ s }}</span>
      </div>
    </section>

    <section class="ga-stats">
      <div v-for="s in stats" :key="s.label" class="ga-stat g-glass">
        <span class="ga-stat-value">{{ s.value }}</span>
        <span class="ga-stat-label">{{ s.label }}</span>
      </div>
    </section>

    <section class="ga-contact g-glass">
      <div class="gd-section-title"><Mail :size="13" /> 联系我</div>
      <p>想聊点什么，或者发现了文章里的错误，都欢迎写信给我。</p>
      <a class="g-btn primary" href="mailto:hello@novablog.dev">
        <Mail :size="12" /> hello@novablog.dev
      </a>
    </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Cpu, Mail } from 'lucide-vue-next'
import PageHero from '@/components/guest/PageHero.vue'
import { fetchArticles } from '@/api/articles'
import { fetchTags } from '@/api/tags'

const stack = ['Vue 3', 'TypeScript', 'Vite', 'Pinia', 'Vue Router', 'three.js', 'Spring Boot', 'MySQL', 'Markdown']
const articleCount = ref(0)
const tagCount = ref(0)

const stats = computed(() => [
  { label: '已发布文章', value: articleCount.value },
  { label: '标签', value: tagCount.value },
  { label: '开始写作', value: '2026' },
])

onMounted(async () => {
  try {
    const res = await fetchArticles({ page: 1, pageSize: 1 })
    articleCount.value = res.total ?? 0
  } catch {
    articleCount.value = 0
  }
  try {
    tagCount.value = (await fetchTags()).length
  } catch {
    tagCount.value = 0
  }
})
</script>

<style scoped>
.gd-section-title { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 800; color: #3b2f63; }
.gd-section-title svg { color: #a45fdc; }

.ga-card { display: flex; gap: 18px; padding: 20px 22px; align-items: flex-start; }
.ga-mark {
  width: 52px;
  height: 52px;
  flex-shrink: 0;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(135deg, #c084fc, #f9a8d4);
  box-shadow: 0 8px 20px rgba(192, 132, 252, 0.3);
}
.ga-intro p { margin: 0 0 8px; font-size: 13px; line-height: 1.9; color: #5b4a86; }
.ga-intro p:last-child { margin-bottom: 0; }

.ga-stack { display: flex; flex-direction: column; gap: 10px; }

.ga-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 12px; }
.ga-stat { padding: 16px 18px; display: flex; flex-direction: column; gap: 4px; }
.ga-stat-value { font-size: 22px; font-weight: 800; color: #3b2f63; }
.ga-stat-label { font-size: 11px; color: #8e7cb8; }

.ga-contact { padding: 18px 20px; display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
.ga-contact p { margin: 0; font-size: 12.5px; color: #6b5996; }
.ga-contact a { text-decoration: none; }
</style>
