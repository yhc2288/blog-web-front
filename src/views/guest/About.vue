<template>
  <div class="bg-white rounded-lg shadow-sm p-8 text-center">
    <h1 class="text-2xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-2">
      <User :size="22" class="text-purple-500" />
      关于我
    </h1>
    <p class="text-gray-500">博主个人简介、爱好擅长、联系方式</p>
  </div>
</template>
<script setup lang="ts">
import { User } from 'lucide-vue-next'
</script>
