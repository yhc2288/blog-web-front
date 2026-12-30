<template>
  <div class="g-state">
    <template v-if="state === 'loading'">
      <div class="g-spin" />
      <span>{{ text || '正在加载…' }}</span>
    </template>
    <template v-else-if="state === 'error'">
      <strong>{{ title || '加载失败' }}</strong>
      <span>{{ text || '请检查网络，或确认后端服务是否已启动。' }}</span>
      <button class="g-btn" @click="$emit('retry')">重新加载</button>
    </template>
    <template v-else>
      <strong>{{ title || '这里还空着' }}</strong>
      <span>{{ text || '换个关键词或分类试试。' }}</span>
      <slot />
    </template>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  state: 'loading' | 'empty' | 'error'
  title?: string
  text?: string
}>()
defineEmits<{ retry: [] }>()
</script>
