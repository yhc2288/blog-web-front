<template>
  <el-container class="h-screen">
    <el-aside width="220px" class="bg-gray-900 text-gray-100">
      <div class="h-16 flex items-center justify-center text-lg font-bold border-b border-gray-700">📝 博客后台</div>
      <el-menu :default-active="activeMenu" router background-color="#111827" text-color="#d1d5db" active-text-color="#ffffff" class="border-r-0">
        <el-menu-item index="/dashboard"><el-icon><Odometer /></el-icon><span>仪表盘</span></el-menu-item>
        <el-menu-item index="/articles"><el-icon><Document /></el-icon><span>文章管理</span></el-menu-item>
        <el-menu-item index="/categories"><el-icon><Folder /></el-icon><span>分类管理</span></el-menu-item>
        <el-menu-item index="/tags"><el-icon><PriceTag /></el-icon><span>标签管理</span></el-menu-item>
        <el-menu-item index="/comments"><el-icon><ChatDotRound /></el-icon><span>评论管理</span></el-menu-item>
        <el-menu-item index="/logs"><el-icon><Tickets /></el-icon><span>操作日志</span></el-menu-item>
        <el-menu-item index="/profile"><el-icon><User /></el-icon><span>个人资料</span></el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="bg-white border-b flex items-center justify-between px-6">
        <div class="text-gray-600">当前位置：{{ route.meta.title }}</div>
        <div class="flex items-center gap-4">
          <el-link type="primary" href="/" target="_blank">预览博客</el-link>
          <el-dropdown>
            <span class="cursor-pointer flex items-center gap-2">
              <el-avatar :size="32" />
              {{ userStore.userInfo?.nickname || 'admin' }}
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
      <el-main class="bg-gray-50 p-6"><router-view /></el-main>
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
const activeMenu = computed(() => route.path)

function handleLogout() {
  userStore.logout()
  router.push('/login')
}
</script>
