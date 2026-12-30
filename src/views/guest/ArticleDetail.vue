<template>
  <div class="bg-white rounded-lg shadow-sm p-8 text-center">
    <h1 class="text-2xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-2">
      <BookOpen :size="22" class="text-purple-500" />
      文章详情
    </h1>
    <p class="text-gray-500">Markdown 渲染正文 + 点赞 + 评论 + 上/下一篇 + 相关文章</p>
  </div>
</template>
<script setup lang="ts">
import { BookOpen } from 'lucide-vue-next'
</script>
