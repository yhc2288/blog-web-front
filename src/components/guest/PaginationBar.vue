<template>
  <div v-if="totalPages > 1" class="g-pager">
    <button class="g-page-btn" :disabled="page <= 1" @click="change(page - 1)">上一页</button>
    <button
      v-for="p in shown"
      :key="p"
      class="g-page-btn"
      :class="{ active: p === page }"
      @click="change(p)"
    >
      {{ p }}
    </button>
    <button class="g-page-btn" :disabled="page >= totalPages" @click="change(page + 1)">下一页</button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ page: number; pageSize: number; total: number }>()
const emit = defineEmits<{ change: [page: number] }>()

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))

const shown = computed(() => {
  const pages: number[] = []
  const start = Math.max(1, Math.min(props.page - 2, totalPages.value - 4))
  for (let p = start; p < start + 5 && p <= totalPages.value; p++) pages.push(p)
  return pages
})

function change(p: number) {
  if (p < 1 || p > totalPages.value || p === props.page) return
  emit('change', p)
}
</script>
