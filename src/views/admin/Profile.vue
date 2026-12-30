<template>
  <div class="admin-page">
    <div class="admin-page-head">
      <div>
        <h2 class="admin-page-title"><el-icon class="admin-title-icon"><User /></el-icon>个人资料</h2>
        <p class="admin-page-desc">修改昵称、头像、简介与爱好擅长，游客端「关于我」会同步展示</p>
      </div>
    </div>

    <el-row v-loading="loading" :gutter="18">
      <el-col :span="8">
        <el-card shadow="never" class="profile-card">
          <el-avatar :size="96" :src="form.avatar || undefined" class="profile-avatar">
            {{ avatarText }}
          </el-avatar>
          <h3 class="profile-name">{{ form.nickname || '未设置昵称' }}</h3>
          <p class="profile-username">@{{ form.username || 'admin' }}</p>
          <p class="profile-bio">{{ form.bio || '这个人很懒，什么都没写～' }}</p>
          <div class="profile-skills">
            <el-tag v-for="skill in form.skills" :key="skill" effect="plain" round size="small">
              {{ skill }}
            </el-tag>
            <span v-if="!form.skills.length" class="profile-empty">还没有填写爱好 / 擅长</span>
          </div>
          <div class="profile-join">加入于 {{ formatDateTime(profile.createTime) }}</div>
        </el-card>
      </el-col>

      <el-col :span="16">
        <el-card shadow="never">
          <template #header>
            <span class="font-semibold text-gray-700">修改资料</span>
          </template>
          <el-form ref="formRef" :model="form" :rules="rules" label-width="96px">
            <el-form-item label="头像">
              <div class="avatar-row">
                <el-avatar :size="64" :src="form.avatar || undefined">{{ avatarText }}</el-avatar>
                <el-upload :show-file-list="false" :http-request="handleAvatarUpload" accept="image/*">
                  <el-button plain :loading="uploading">上传新头像</el-button>
                </el-upload>
                <el-button v-if="form.avatar" link type="danger" @click="form.avatar = ''">移除头像</el-button>
              </div>
            </el-form-item>

            <el-form-item label="用户名">
              <el-input v-model="form.username" disabled />
              <div class="form-tip">登录用户名不可修改</div>
            </el-form-item>

            <el-form-item label="昵称" prop="nickname">
              <el-input v-model="form.nickname" maxlength="50" show-word-limit placeholder="展示在博客站点的名字" />
            </el-form-item>

            <el-form-item label="个人简介" prop="bio">
              <el-input
                v-model="form.bio"
                type="textarea"
                :rows="4"
                maxlength="500"
                show-word-limit
                placeholder="介绍一下自己吧"
              />
            </el-form-item>

            <el-form-item label="爱好 / 擅长">
              <el-select
                v-model="form.skills"
                multiple
                filterable
                allow-create
                default-first-option
                :reserve-keyword="false"
                placeholder="输入后按回车添加，如：Java、摄影"
                style="width: 100%"
              >
                <el-option v-for="skill in skillOptions" :key="skill" :label="skill" :value="skill" />
              </el-select>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="saving" @click="handleSave">保存资料</el-button>
              <el-button @click="loadProfile">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules, UploadRequestOptions } from 'element-plus'
import { getProfile, updateProfile } from '@/api/users'
import { uploadFile } from '@/api/uploads'
import { useUserStore } from '@/stores/user'
import type { UserProfile } from '@/types/blog'
import { formatDateTime } from '@/utils/format'

const userStore = useUserStore()
const loading = ref(false)
const saving = ref(false)
const uploading = ref(false)
const formRef = ref<FormInstance>()
const profile = ref<UserProfile>({})

const skillOptions = ['Java', 'Spring Boot', 'Vue', 'TypeScript', 'MySQL', '设计', '摄影', '写作']

const form = reactive({
  username: '',
  nickname: '',
  avatar: '',
  bio: '',
  skills: [] as string[],
})

const rules: FormRules = {
  nickname: [{ required: true, message: '请输入昵称', trigger: 'blur' }],
}

const avatarText = computed(() => (form.nickname || form.username || 'A').slice(0, 1).toUpperCase())

function fillForm(data: UserProfile) {
  form.username = data.username ?? ''
  form.nickname = data.nickname ?? ''
  form.avatar = data.avatar ?? ''
  form.bio = data.bio ?? ''
  form.skills = (data.skills ?? '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

async function loadProfile() {
  loading.value = true
  try {
    const data = await getProfile()
    profile.value = data
    fillForm(data)
  } finally {
    loading.value = false
  }
}

async function handleAvatarUpload(options: UploadRequestOptions) {
  uploading.value = true
  try {
    const url = await uploadFile(options.file as File)
    form.avatar = url
    ElMessage.success('头像上传成功，保存后生效')
  } finally {
    uploading.value = false
  }
}

async function handleSave() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  saving.value = true
  try {
    await updateProfile({
      nickname: form.nickname,
      avatar: form.avatar,
      bio: form.bio,
      skills: form.skills.join(','),
    })
    ElMessage.success('资料已保存')
    await userStore.fetchProfile()
    await loadProfile()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  } finally {
    saving.value = false
  }
}

onMounted(loadProfile)
</script>

<style scoped>
.profile-card {
  text-align: center;
}
.profile-card :deep(.el-card__body) {
  padding: 32px 22px;
}
.profile-avatar {
  background: linear-gradient(135deg, #c084fc, #f9a8d4);
  font-size: 32px;
  font-weight: 600;
  color: #fff;
}
.profile-name {
  margin: 14px 0 4px;
  font-size: 18px;
  font-weight: 700;
  color: #3b2f55;
}
.profile-username {
  font-size: 12.5px;
  color: #9a8fb2;
}
.profile-bio {
  margin: 14px 0;
  font-size: 13px;
  line-height: 1.7;
  color: #6b6182;
}
.profile-skills {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.profile-empty {
  font-size: 12px;
  color: #b3a8c9;
}
.profile-join {
  margin-top: 20px;
  padding-top: 14px;
  border-top: 1px dashed #eee7f8;
  font-size: 12px;
  color: #a99dc0;
}
.avatar-row {
  display: flex;
  align-items: center;
  gap: 14px;
}
.avatar-row .el-avatar {
  background: linear-gradient(135deg, #c084fc, #f9a8d4);
  color: #fff;
  font-weight: 600;
}
.form-tip {
  font-size: 12px;
  color: #a99dc0;
  margin-top: 4px;
}
</style>
