<template>
  <div class="bg-white rounded-lg shadow-sm p-8 text-center">
    <h1 class="text-2xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-2">
      <FileText :size="22" class="text-purple-500" />
      文章列表
    </h1>
    <p class="text-gray-500">分页浏览所有已发布文章，支持按分类、标签、关键字筛选</p>
  </div>
</template>
<script setup lang="ts">
import { FileText } from 'lucide-vue-next'
</script>
