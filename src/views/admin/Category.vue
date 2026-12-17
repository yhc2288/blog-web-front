<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-xl font-bold">📁 分类管理</h2>
      <el-button type="primary" @click="dialogVisible = true">+ 新增分类</el-button>
    </div>
    <el-card><p class="text-gray-500">分类增删改查 · 后续实现</p></el-card>
    <el-dialog v-model="dialogVisible" title="新增分类"><p class="text-gray-500">表单 · 后续实现</p></el-dialog>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue'
const dialogVisible = ref(false)
</script>
