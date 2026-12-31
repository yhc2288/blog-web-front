<template>
  <div class="admin-page">
    <div class="admin-page-head">
      <div>
        <h2 class="admin-page-title"><el-icon class="admin-title-icon"><EditPen /></el-icon>{{ isEdit ? '编辑文章' : '写新文章' }}</h2>
        <p class="admin-page-desc">支持 Markdown 正文、分类与多标签，可保存草稿或直接发布</p>
      </div>
      <el-button @click="router.push('/articles')">
        <el-icon class="mr-1"><Back /></el-icon>返回列表
      </el-button>
    </div>

    <el-form ref="formRef" v-loading="loading" :model="form" :rules="rules" label-position="top">
      <el-row :gutter="18">
        <el-col :span="17">
          <el-card shadow="never">
            <el-form-item label="文章标题" prop="title">
              <el-input v-model="form.title" maxlength="100" show-word-limit placeholder="请输入文章标题" />
            </el-form-item>
            <el-form-item label="文章摘要" prop="summary">
              <el-input
                v-model="form.summary"
                type="textarea"
                :rows="2"
                maxlength="300"
                show-word-limit
                placeholder="一句话概括文章内容，展示在列表与卡片中（可选）"
              />
            </el-form-item>
            <el-form-item label="正文（Markdown）" prop="content" class="editor-item">
              <MdEditor v-model="form.content" language="zh-CN" :style="{ height: '480px', width: '100%' }" />
            </el-form-item>
          </el-card>
        </el-col>

        <el-col :span="7">
          <el-card shadow="never" class="side-card">
            <el-form-item label="发布状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio-button :value="0">草稿</el-radio-button>
                <el-radio-button :value="1">发布</el-radio-button>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="所属分类" prop="categoryId">
              <el-select
                v-model="form.categoryId"
                placeholder="请选择分类"
                style="width: 100%"
                @change="handleCategoryChange"
              >
                <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
              </el-select>
            </el-form-item>

            <el-form-item label="所属合集">
              <el-select
                v-model="form.seriesId"
                clearable
                placeholder="不属于任何合集"
                style="width: 100%"
                @change="handleSeriesChange"
              >
                <el-option v-for="s in seriesList" :key="s.id" :label="s.name" :value="s.id" />
              </el-select>
              <p v-if="form.categoryId && !seriesList.length" class="side-tip">
                该分类下还没有合集，可先到「合集管理」创建
              </p>
            </el-form-item>

            <el-form-item v-if="form.seriesId" label="连载顺序">
              <el-input-number
                v-model="form.chapterOrder"
                :min="1"
                :max="999"
                controls-position="right"
                style="width: 100%"
              />
              <p class="side-tip">同一合集内按此数值从小到大排列</p>
            </el-form-item>

            <el-form-item label="文章标签">
              <el-select
                v-model="form.tagIds"
                multiple
                filterable
                clearable
                placeholder="选择标签"
                style="width: 100%"
              >
                <el-option v-for="t in tags" :key="t.id" :label="t.name" :value="t.id" />
              </el-select>
            </el-form-item>

            <el-form-item label="封面图">
              <el-upload
                class="cover-upload"
                :show-file-list="false"
                :http-request="handleCoverUpload"
                accept="image/*"
              >
                <div v-if="form.coverImage" class="cover-preview">
                  <img :src="form.coverImage" alt="封面" />
                  <span class="cover-mask">更换封面</span>
                </div>
                <div v-else class="cover-empty">
                  <el-icon :size="20"><Plus /></el-icon>
                  <span>上传封面</span>
                </div>
              </el-upload>
              <el-button v-if="form.coverImage" link type="danger" size="small" @click="form.coverImage = ''">
                移除封面
              </el-button>
            </el-form-item>

            <div class="side-actions">
              <el-button type="primary" class="w-full" :loading="saving" @click="handleSave">
                {{ form.status === 1 ? '保存并发布' : '保存草稿' }}
              </el-button>
              <el-button class="w-full" @click="router.push('/articles')">取消</el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules, UploadRequestOptions } from 'element-plus'
import { MdEditor } from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'
import { createArticle, getAdminArticle, updateArticle } from '@/api/articles'
import { listCategories } from '@/api/categories'
import { fetchSeries } from '@/api/series'
import { listTags } from '@/api/tags'
import { uploadFile } from '@/api/uploads'
import type { Category, Series, Tag } from '@/types/blog'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => Boolean(route.params.id))
const loading = ref(false)
const saving = ref(false)
const formRef = ref<FormInstance>()
const categories = ref<Category[]>([])
const tags = ref<Tag[]>([])
const seriesList = ref<Series[]>([])

const form = reactive({
  id: undefined as number | undefined,
  title: '',
  summary: '',
  content: '',
  coverImage: '',
  categoryId: undefined as number | undefined,
  seriesId: undefined as number | undefined,
  chapterOrder: undefined as number | undefined,
  tagIds: [] as number[],
  status: 0,
})

const rules: FormRules = {
  title: [{ required: true, message: '请输入文章标题', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择所属分类', trigger: 'change' }],
  content: [{ required: true, message: '请输入文章正文', trigger: 'blur' }],
}

async function handleCoverUpload(options: UploadRequestOptions) {
  const url = await uploadFile(options.file as File)
  form.coverImage = url
  ElMessage.success('封面上传成功')
}

/** 加载当前分类下可选合集 */
async function loadSeries() {
  if (!form.categoryId) {
    seriesList.value = []
    return
  }
  seriesList.value = await fetchSeries(form.categoryId).catch(() => [])
}

/** 切换分类后，原合集不再适用，清空合集与章节顺序并重新拉取可选合集 */
function handleCategoryChange() {
  form.seriesId = undefined
  form.chapterOrder = undefined
  loadSeries()
}

/** 清空合集时一并清空章节顺序 */
function handleSeriesChange(value?: number) {
  if (!value) {
    form.seriesId = undefined
    form.chapterOrder = undefined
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
    // syncSeries: 让后端全量覆盖合集与章节顺序（取消合集时才能置空）
    const payload = { ...form, syncSeries: true }
    if (isEdit.value) {
      await updateArticle(payload)
    } else {
      await createArticle(payload)
    }
    ElMessage.success(form.status === 1 ? '文章已发布' : '草稿已保存')
    router.push('/articles')
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  const [cats, tagList] = await Promise.all([listCategories(), listTags()])
  categories.value = cats
  tags.value = tagList

  if (!isEdit.value) return
  loading.value = true
  try {
    const article = await getAdminArticle(Number(route.params.id))
    Object.assign(form, {
      id: article.id,
      title: article.title ?? '',
      summary: article.summary ?? '',
      content: article.content ?? '',
      coverImage: article.coverImage ?? '',
      categoryId: article.categoryId,
      seriesId: article.seriesId,
      chapterOrder: article.chapterOrder,
      status: article.status ?? 0,
      tagIds: (article.tags ?? []).map((t) => t.id).filter((id) => id != null),
    })
    await loadSeries()
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.editor-item :deep(.el-form-item__content) {
  display: block;
  line-height: normal;
}
.side-card :deep(.el-card__body) {
  padding: 20px 18px;
}
.cover-upload {
  width: 100%;
}
.cover-upload :deep(.el-upload) {
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
}
.cover-empty,
.cover-preview {
  width: 100%;
  height: 120px;
  border-radius: 12px;
  border: 1px dashed #d8cdea;
  background: #faf7ff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #9a86c4;
  font-size: 12.5px;
  transition: all 0.18s;
}
.cover-empty:hover {
  border-color: #b69ae8;
  color: #7c5ac0;
  background: #f5efff;
}
.cover-preview {
  position: relative;
  border-style: solid;
  border-color: #eee7f8;
}
.cover-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cover-mask {
  position: absolute;
  inset: 0;
  background: rgba(59, 43, 85, 0.45);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12.5px;
  opacity: 0;
  transition: opacity 0.18s;
}
.cover-preview:hover .cover-mask {
  opacity: 1;
}
.side-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 6px;
}
.side-actions .el-button {
  margin-left: 0;
}
.side-tip {
  margin-top: 4px;
  font-size: 11.5px;
  line-height: 1.5;
  color: #9a8fb2;
}
</style>
