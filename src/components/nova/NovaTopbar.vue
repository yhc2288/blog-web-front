<template>
  <div class="nova-topbar">
    <div class="nova-search">
      <Search :size="13" />
      <input v-model="keyword" type="text" placeholder="搜索文章、标签..." @keyup.enter="onSearch" />
    </div>
    <div class="nova-topbar-right">
      <span class="nova-icon-btn" title="日间模式"><Sun :size="13" /></span>
      <span class="nova-icon-btn" title="夜间模式"><Moon :size="13" /></span>
      <span class="nova-follow"><Sparkles :size="13" /> Follow Me</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Sun, Moon, Sparkles } from 'lucide-vue-next'

const router = useRouter()
const keyword = ref('')

function onSearch() {
  const q = keyword.value.trim()
  if (q) router.push({ path: '/search', query: { keyword: q } })
}
</script>
