<template>
  <div class="space-y-6">
    <!-- 博主信息卡片 -->
    <div class="bg-white rounded-lg shadow-sm p-5 text-center">
      <div class="w-16 h-16 rounded-full bg-brand-100 mx-auto mb-3 flex items-center justify-center text-2xl">👤</div>
      <h3 class="font-semibold text-gray-800">{{ profile?.nickname || '博主' }}</h3>
      <p class="text-sm text-gray-500 mt-2">{{ profile?.bio || '热爱生活，热爱编程' }}</p>
      <div v-if="profile?.skills" class="mt-3 flex flex-wrap gap-1 justify-center">
        <span
          v-for="skill in profile.skills.split(',').slice(0, 8)"
          :key="skill"
          class="text-xs bg-brand-50 text-brand-700 px-2 py-0.5 rounded"
        >{{ skill.trim() }}</span>
      </div>
    </div>

    <!-- 标签云 -->
    <div class="bg-white rounded-lg shadow-sm p-5">
      <h3 class="font-semibold text-gray-800 mb-3">🏷️ 标签</h3>
      <div class="flex flex-wrap gap-2">
        <router-link
          v-for="tag in tags"
          :key="tag.id"
          :to="`/tags/${tag.id}`"
          class="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded hover:bg-brand-100 hover:text-brand-700"
        >{{ tag.name }}</router-link>
      </div>
    </div>

    <!-- 分类 -->
    <div class="bg-white rounded-lg shadow-sm p-5">
      <h3 class="font-semibold text-gray-800 mb-3">📁 分类</h3>
      <ul class="space-y-2">
        <li v-for="cat in categories" :key="cat.id">
          <router-link
            :to="`/categories/${cat.id}`"
            class="text-sm text-gray-600 hover:text-brand-600 flex justify-between"
          >
            <span>{{ cat.name }}</span>
          </router-link>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import request from '@/api/request'

const profile = ref<any>(null)
const tags = ref<any[]>([])
const categories = ref<any[]>([])

onMounted(async () => {
  try {
    // profile 可能需要 token，游客端暂时可以拉不到就忽略
    profile.value = await request.get('/user/profile').catch(() => null)
  } catch {}
  tags.value = await request.get('/tags').catch(() => [])
  categories.value = await request.get('/categories').catch(() => [])
})
</script>
