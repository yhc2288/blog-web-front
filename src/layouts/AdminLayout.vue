<template>
  <el-container class="h-screen admin-shell">
    <el-aside width="220px" class="admin-sidebar">
      <div class="admin-brand">
        <span class="admin-brand-mark">
          <el-icon :size="16"><MagicStick /></el-icon>
        </span>
        <span class="admin-brand-text">
          NovaBlog
          <span>管理后台</span>
        </span>
      </div>
      <el-menu :default-active="activeMenu" router class="admin-menu">
        <el-menu-item index="/dashboard"><el-icon><Odometer /></el-icon><span>仪表盘</span></el-menu-item>
        <el-menu-item index="/articles"><el-icon><Document /></el-icon><span>文章管理</span></el-menu-item>
        <el-menu-item index="/categories"><el-icon><Folder /></el-icon><span>分类管理</span></el-menu-item>
        <el-menu-item index="/series"><el-icon><Collection /></el-icon><span>合集管理</span></el-menu-item>
        <el-menu-item index="/music"><el-icon><Headset /></el-icon><span>音乐管理</span></el-menu-item>
        <el-menu-item index="/tags"><el-icon><PriceTag /></el-icon><span>标签管理</span></el-menu-item>
        <el-menu-item index="/comments"><el-icon><ChatDotRound /></el-icon><span>评论管理</span></el-menu-item>
        <el-menu-item index="/logs"><el-icon><Tickets /></el-icon><span>操作日志</span></el-menu-item>
        <el-menu-item index="/profile"><el-icon><User /></el-icon><span>个人资料</span></el-menu-item>
      </el-menu>
      <div class="admin-sidebar-foot">Explore · Create · Share</div>
    </el-aside>

    <el-container>
      <el-header class="admin-header" height="64px">
        <div class="admin-crumb">
          <el-icon><Location /></el-icon>
          <span>当前位置</span>
          <span class="admin-crumb-current">/ {{ route.meta.title }}</span>
        </div>
        <div class="flex items-center gap-4">
          <el-link type="primary" href="/" target="_blank" :underline="false">预览博客</el-link>
          <el-dropdown>
            <span class="admin-user">
              <el-avatar :size="32" :src="userStore.userInfo?.avatar || undefined">{{ avatarText }}</el-avatar>
              <span>{{ userStore.userInfo?.nickname || 'admin' }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="$router.push('/profile')">个人资料</el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="admin-main"><router-view /></el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 文章新建 / 编辑都归到「文章管理」菜单高亮
const activeMenu = computed(() => (route.path.startsWith('/articles') ? '/articles' : route.path))
const avatarText = computed(() => (userStore.userInfo?.nickname || 'A').slice(0, 1).toUpperCase())

function handleLogout() {
  userStore.logout()
  router.push('/login')
}
</script>
