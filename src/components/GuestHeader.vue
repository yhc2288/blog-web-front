<template>
  <header class="bg-white border-b sticky top-0 z-10">
    <div class="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
      <router-link to="/" class="text-xl font-bold text-gray-900 hover:text-brand-600">
        ✨ 个人博客
      </router-link>
      <nav class="hidden md:flex items-center gap-6 text-gray-600">
        <router-link to="/" class="hover:text-brand-600">首页</router-link>
        <router-link to="/articles" class="hover:text-brand-600">文章</router-link>
        <router-link to="/archive" class="hover:text-brand-600">归档</router-link>
        <router-link to="/about" class="hover:text-brand-600">关于</router-link>
        <router-link to="/search" class="hover:text-brand-600">搜索</router-link>
      </nav>
      <router-link to="/admin.html" class="text-sm text-gray-400 hover:text-brand-600">后台入口</router-link>
    </div>
  </header>
</template>

<script setup lang="ts">
// 游客端顶栏
</script>
