<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-100">
    <el-card class="w-96">
      <template #header><div class="text-xl font-bold text-center">博客后台登录</div></template>
      <el-form :model="form" label-width="70px">
        <el-form-item label="用户名"><el-input v-model="form.username" /></el-form-item>
        <el-form-item label="密码"><el-input v-model="form.password" type="password" show-password /></el-form-item>
        <el-button type="primary" class="w-full" :loading="loading" @click="onSubmit">登录</el-button>
      </el-form>
    </el-card>
  </div>
</template>
<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
const form = reactive({ username: 'admin', password: '123456' })
const loading = ref(false)
const userStore = useUserStore()
const router = useRouter()
const route = useRoute()
async function onSubmit() {
  loading.value = true
  try {
    await userStore.login(form.username, form.password)
    router.replace((route.query.redirect as string) || '/dashboard')
  } catch {
    // 失败提示已在 axios 拦截器统一处理，这里只需结束 loading
  } finally { loading.value = false }
}
</script>
