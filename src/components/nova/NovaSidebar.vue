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
        <span v-for="s in socials" :key="s.label" class="nova-social-btn" :title="s.label">
          <component :is="s.icon" :size="13" />
        </span>
      </div>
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
        <span v-if="item.count" class="nova-nav-count">{{ item.count }}</span>
      </router-link>
    </nav>

    <!-- 标签云 -->
    <div class="nova-tags-block">
      <div class="nova-tags-title">
        <Tag :size="12" />
        标签云
        <span class="nova-tags-more">查看全部 <ArrowRight :size="10" /></span>
      </div>
      <div class="nova-tag-cloud">
        <span v-for="t in tags" :key="t" class="nova-tag">{{ t }}</span>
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
  Home, FileText, Code2, Leaf, MapPin, Palette, Folder, User, Tag, ArrowRight, Heart, Cat,
} from 'lucide-vue-next'
import { useRoute } from 'vue-router'

defineEmits<{ toggle: [] }>()

const route = useRoute()

// 判断某导航项是否为当前所在页面
//   '/' 仅精确匹配（避免它高亮所有页面）
//   其余项：路径完全相等，或处于其下一级子路径时高亮（如 /articles/5 → 全部文章）
function isActive(to: string): boolean {
  if (to === '/') return route.path === '/'
  return route.path === to || route.path.startsWith(to + '/')
}

const socials = [
  { label: 'GitHub', icon: Github },
  { label: '邮箱', icon: Mail },
  { label: '归档', icon: Calendar },
]

const menus = [
  { label: '首页', to: '/', icon: Home, count: 42 },
  { label: '全部文章', to: '/articles', icon: FileText, count: 42 },
  { label: '技术随笔', to: '/categories/1', icon: Code2, count: 15 },
  { label: '生活记录', to: '/categories/2', icon: Leaf, count: 8 },
  { label: '旅行摄影', to: '/categories/3', icon: MapPin, count: 7 },
  { label: '设计灵感', to: '/categories/4', icon: Palette, count: 6 },
  { label: '项目笔记', to: '/categories/5', icon: Folder, count: 6 },
  { label: '关于我', to: '/about', icon: User },
]

const tags = ['JavaScript', 'Vue', 'React', 'AI', '摄影', '生活', '设计', '思考']
</script>

<style scoped>
.nova-brand-text { display: flex; flex-direction: column; min-width: 0; }
</style>
