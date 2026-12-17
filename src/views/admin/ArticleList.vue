<template>
  <div>
    <div class="flex items-center justify-between mb-4">
      <h2 class="text-xl font-bold">📝 文章管理</h2>
      <el-button type="primary" @click="$router.push('/articles/new')">+ 写新文章</el-button>
    </div>
    <el-card><p class="text-gray-500">文章列表 / 搜索 / 分页 / 上下架 / 删除 · 后续实现</p></el-card>
  </div>
</template>
<script setup lang="ts"></script>
