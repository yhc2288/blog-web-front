<template>
  <div class="bg-white rounded-lg shadow-sm p-8 text-center">
    <h1 class="text-2xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-2">
      <Tag :size="22" class="text-purple-500" />
      标签
    </h1>
    <p class="text-gray-500">该标签下所有文章</p>
  </div>
</template>
<script setup lang="ts">
import { Tag } from 'lucide-vue-next'
</script>
