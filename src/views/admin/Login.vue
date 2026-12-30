<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-brand">
        <span class="login-mark">
          <el-icon :size="20"><MagicStick /></el-icon>
        </span>
        <div>
          <h1 class="login-title">NovaBlog</h1>
          <p class="login-sub">Explore · Create · Share</p>
        </div>
      </div>

      <el-form :model="form" label-position="top" @submit.prevent="onSubmit">
        <el-form-item label="用户名">
          <el-input v-model="form.username" size="large" placeholder="请输入用户名">
            <template #prefix><el-icon><User /></el-icon></template>
          </el-input>
        </el-form-item>
        <el-form-item label="密码">
          <el-input
            v-model="form.password"
            type="password"
            size="large"
            show-password
            placeholder="请输入密码"
            @keyup.enter="onSubmit"
          >
            <template #prefix><el-icon><Lock /></el-icon></template>
          </el-input>
        </el-form-item>
        <el-button type="primary" size="large" class="w-full" :loading="loading" @click="onSubmit">登录</el-button>
      </el-form>

      <p class="login-tip">博客管理后台 · 仅博主本人可登录</p>
    </div>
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
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at 18% 20%, rgba(249, 168, 212, 0.35), transparent 42%),
    radial-gradient(circle at 82% 76%, rgba(147, 197, 253, 0.35), transparent 45%),
    linear-gradient(135deg, #fdf5f7 0%, #f0e8f8 50%, #e0e8f5 100%);
}
.login-card {
  width: 380px;
  padding: 34px 34px 26px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(24px) saturate(140%);
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 20px 60px rgba(150, 120, 200, 0.22);
}
.login-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 26px;
}
.login-mark {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  background: linear-gradient(135deg, #c084fc, #f9a8d4);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  box-shadow: 0 8px 20px rgba(192, 132, 252, 0.35);
}
.login-title {
  font-size: 20px;
  font-weight: 700;
  color: #3b2f55;
  line-height: 1.2;
}
.login-sub {
  font-size: 11px;
  letter-spacing: 0.06em;
  color: #9a86c4;
  margin-top: 2px;
}
.login-card :deep(.el-form-item__label) {
  color: #6b5b8a;
  font-size: 12.5px;
  padding-bottom: 4px;
}
.login-card :deep(.el-button) {
  margin-top: 6px;
  height: 42px;
  border-radius: 11px;
  font-weight: 600;
}
.login-tip {
  margin-top: 18px;
  text-align: center;
  font-size: 11.5px;
  color: #ada1c4;
}
</style>
