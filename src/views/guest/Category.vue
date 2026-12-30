<template>
  <div class="bg-white rounded-lg shadow-sm p-8 text-center">
    <h1 class="text-2xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-2">
      <Folder :size="22" class="text-purple-500" />
      分类
    </h1>
    <p class="text-gray-500">该分类下所有文章</p>
  </div>
</template>
<script setup lang="ts">
import { Folder } from 'lucide-vue-next'
</script>
