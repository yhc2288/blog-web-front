<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-xl font-bold">✍️ {{ isEdit ? '编辑文章' : '写新文章' }}</h2>
      <el-button @click="$router.push('/articles')">← 返回列表</el-button>
    </div>
    <el-card><p class="text-gray-500">Markdown 编辑器 + 标题/分类/标签/摘要/封面图 · 后续实现</p></el-card>
  </div>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
const route = useRoute()
const isEdit = computed(() => !!route.params.id)
</script>
