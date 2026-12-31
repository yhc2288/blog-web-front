<template>
  <aside class="nova-sidebar">
    <!-- Logo -->
    <div class="nova-brand">
      <span class="nova-brand-mark"><Sparkles :size="16" /></span>
      <span class="nova-brand-text">
        <span class="nova-brand-name">NovaBlog</span>
        <span class="nova-brand-sub">Explore · Create · Share</span>
      </span>
      <span class="nova-collapse" @click="$emit('toggle')">
        <ChevronsLeft :size="13" />
      </span>
    </div>

    <!-- 头像 -->
    <div class="nova-avatar-block">
      <div class="nova-avatar-wrap">
        <div class="nova-avatar">N</div>
        <span class="nova-online"></span>
      </div>
      <div class="nova-avatar-name">Nova</div>
      <div class="nova-avatar-sub">Developer · Writer · Dreamer</div>
      <div class="nova-social-row">
        <a
          class="nova-social-btn"
          :href="GITHUB_URL"
          target="_blank"
          rel="noopener"
          title="GitHub"
        >
          <Github :size="13" />
        </a>
        <button class="nova-social-btn" type="button" title="复制邮箱" @click="copyEmail">
          <Mail :size="13" />
        </button>
        <router-link class="nova-social-btn" to="/archive" title="归档">
          <Calendar :size="13" />
        </router-link>
      </div>
      <span v-if="copied" class="nova-social-tip">邮箱已复制</span>
    </div>

    <!-- 导航 -->
    <nav class="nova-nav">
      <router-link
        v-for="item in menus"
        :key="item.label"
        :to="item.to"
        class="nova-nav-item"
        :class="{ 'is-active': isActive(item.to) }"
      >
        <component :is="item.icon" :size="17" />
        <span class="nova-nav-label">{{ item.label }}</span>
        <span v-if="item.withCount" class="nova-nav-count">{{ total }}</span>
      </router-link>
    </nav>

    <!-- 标签云 -->
    <div class="nova-tags-block">
      <div class="nova-tags-title">
        <Tag :size="12" />
        标签云
        <router-link to="/search" class="nova-tags-more">查看全部 <ArrowRight :size="10" /></router-link>
      </div>
      <div class="nova-tag-cloud">
        <router-link
          v-for="t in tags"
          :key="t.id"
          :to="`/tags/${t.id}`"
          class="nova-tag"
        >{{ t.name }}</router-link>
      </div>
    </div>

    <!-- 底部 -->
    <div class="nova-foot">
      <Heart :size="13" fill="#f7b8d4" stroke="#f7b8d4" />
      <span class="nova-cat"><Cat :size="20" /></span>
    </div>
  </aside>
</template>

<script setup lang="ts">
import {
  Sparkles, ChevronsLeft, Github, Mail, Calendar,
  Home, FileText, User, Tag, ArrowRight, Heart, Cat,
} from 'lucide-vue-next'
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchArticles } from '@/api/articles'
import { fetchTags } from '@/api/tags'
import type { Tag as TagItem } from '@/types/blog'

defineEmits<{ toggle: [] }>()

const route = useRoute()

// 判断某导航项是否为当前所在页面
//   '/' 仅精确匹配（避免它高亮所有页面）
//   其余项：路径完全相等，或处于其下一级子路径时高亮（如 /articles/5 → 全部文章）
function isActive(to: string): boolean {
  if (to === '/') return route.path === '/'
  return route.path === to || route.path.startsWith(to + '/')
}

const GITHUB_URL = 'https://github.com/yhc2288'
const CONTACT_EMAIL = 'hello@novablog.dev'

const copied = ref(false)

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(CONTACT_EMAIL)
  } catch {
    // 剪贴板不可用时静默失败，仍然给出提示
  }
  copied.value = true
  setTimeout(() => (copied.value = false), 1600)
}

// 分类不写死在侧边栏：数量不可控，交由文章列表页的 tab 呈现
const menus = [
  { label: '首页', to: '/', icon: Home, withCount: true },
  { label: '全部文章', to: '/articles', icon: FileText, withCount: true },
  { label: '归档', to: '/archive', icon: Calendar },
  { label: '关于我', to: '/about', icon: User },
]

const total = ref(0)
const tags = ref<TagItem[]>([])

onMounted(async () => {
  try {
    total.value = (await fetchArticles({ page: 1, pageSize: 1 })).total ?? 0
  } catch {
    total.value = 0
  }
  try {
    tags.value = (await fetchTags()).slice(0, 8)
  } catch {
    tags.value = []
  }
})
</script>

<style scoped>
.nova-brand-text { display: flex; flex-direction: column; min-width: 0; }
.nova-social-tip {
  display: block;
  margin-top: 6px;
  text-align: center;
  font-size: 10px;
  color: #8b7cb0;
}
</style>
