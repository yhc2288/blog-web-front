<template>
  <div class="bg-white rounded-lg shadow-sm p-8 text-center">
    <h1 class="text-2xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-2">
      <Search :size="22" class="text-purple-500" />
      搜索结果
    </h1>
    <p class="text-gray-500">全文搜索 title + content</p>
  </div>
</template>
<script setup lang="ts">
import { Search } from 'lucide-vue-next'
</script>
