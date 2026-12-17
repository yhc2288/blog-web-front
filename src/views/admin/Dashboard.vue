<template>
  <div>
    <h2 class="text-xl font-bold mb-4">📊 仪表盘</h2>
    <el-row :gutter="16">
      <el-col :span="6"><el-card><div class="text-center"><div class="text-3xl font-bold text-brand-600">0</div><div class="text-gray-500 text-sm mt-1">文章总数</div></div></el-card></el-col>
      <el-col :span="6"><el-card><div class="text-center"><div class="text-3xl font-bold text-green-600">0</div><div class="text-gray-500 text-sm mt-1">评论总数</div></div></el-card></el-col>
      <el-col :span="6"><el-card><div class="text-center"><div class="text-3xl font-bold text-orange-600">0</div><div class="text-gray-500 text-sm mt-1">待审核</div></div></el-card></el-col>
      <el-col :span="6"><el-card><div class="text-center"><div class="text-3xl font-bold text-purple-600">0</div><div class="text-gray-500 text-sm mt-1">总浏览</div></div></el-card></el-col>
    </el-row>
    <el-card class="text-center text-gray-500 mt-4">数据统计面板 · 后续对接后端</el-card>
  </div>
</template>
<script setup lang="ts"></script>
