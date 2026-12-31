<template>
  <div class="admin-page">
    <div class="admin-page-head">
      <div>
        <h2 class="admin-page-title"><el-icon class="admin-title-icon"><Collection /></el-icon>合集管理</h2>
        <p class="admin-page-desc">分类下的一组连载文章，可拖动排序值调整合集展示顺序</p>
      </div>
      <el-button type="primary" @click="openCreate">
        <el-icon class="mr-1"><Plus /></el-icon>新增合集
      </el-button>
    </div>

    <el-card shadow="never">
      <div class="admin-filter">
        <el-input
          v-model="query.keyword"
          placeholder="搜索合集名称"
          clearable
          style="width: 220px"
          @keyup.enter="handleSearch"
          @clear="handleSearch"
        >
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-select
          v-model="query.categoryId"
          placeholder="全部分类"
          clearable
          style="width: 160px"
          @change="handleSearch"
        >
          <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-button type="primary" plain @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </el-card>

    <el-card shadow="never">
      <div class="admin-toolbar">
        <span class="text-sm text-gray-500">共 {{ total }} 个合集</span>
      </div>

      <el-table v-loading="loading" :data="list" row-key="id">
        <el-table-column label="封面" width="90">
          <template #default="{ row }">
            <el-image v-if="row.coverImage" :src="row.coverImage" fit="cover" class="series-cover" />
            <div v-else class="series-cover series-cover--empty">
              <el-icon><Collection /></el-icon>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="合集名称" min-width="180">
          <template #default="{ row }">
            <div class="series-name">{{ row.name }}</div>
            <div class="series-desc">{{ row.description || '暂无简介' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="所属分类" width="120">
          <template #default="{ row }">{{ row.categoryName || '未分类' }}</template>
        </el-table-column>
        <el-table-column label="文章数" width="90">
          <template #default="{ row }">{{ row.articleCount ?? 0 }}</template>
        </el-table-column>
        <el-table-column label="排序" width="150">
          <template #default="{ row }">
            <el-input-number
              v-model="row.sortOrder"
              :min="0"
              :max="9999"
              size="small"
              controls-position="right"
              style="width: 110px"
              @change="handleSortChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="130" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无合集" :image-size="90" />
        </template>
      </el-table>

      <el-pagination
        v-model:current-page="query.page"
        v-model:page-size="query.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="fetchList"
        @size-change="handleSizeChange"
      />
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="editingId ? '编辑合集' : '新增合集'"
      width="540px"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="合集名称" prop="name">
          <el-input v-model="form.name" maxlength="100" show-word-limit placeholder="例如：Spring Boot 实战笔记" />
        </el-form-item>
        <el-form-item label="合集简介" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            maxlength="500"
            show-word-limit
            placeholder="简单介绍这个合集的内容（可选）"
          />
        </el-form-item>
        <el-form-item label="所属分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择分类" style="width: 100%">
            <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="合集封面">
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
        <el-form-item label="排序值" prop="sortOrder">
          <el-input-number v-model="form.sortOrder" :min="0" :max="9999" controls-position="right" />
          <span class="sort-tip">数值越小越靠前</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules, UploadRequestOptions } from 'element-plus'
import {
  createSeries,
  deleteSeries,
  pageAdminSeries,
  updateSeries,
} from '@/api/series'
import { listCategories } from '@/api/categories'
import { uploadFile } from '@/api/uploads'
import type { Category, Series } from '@/types/blog'
import { formatDateTime } from '@/utils/format'

const loading = ref(false)
const saving = ref(false)
const list = ref<Series[]>([])
const total = ref(0)
const categories = ref<Category[]>([])
const dialogVisible = ref(false)
const editingId = ref<number | null>(null)
const formRef = ref<FormInstance>()

const query = reactive({
  page: 1,
  pageSize: 10,
  keyword: '',
  categoryId: undefined as number | undefined,
})

const form = reactive({
  name: '',
  description: '',
  categoryId: undefined as number | undefined,
  coverImage: '',
  sortOrder: 0,
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入合集名称', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择所属分类', trigger: 'change' }],
}

async function fetchList() {
  loading.value = true
  try {
    const data = await pageAdminSeries({
      page: query.page,
      pageSize: query.pageSize,
      keyword: query.keyword || undefined,
      categoryId: query.categoryId ?? undefined,
    })
    list.value = data.rows
    total.value = data.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.page = 1
  fetchList()
}

function handleReset() {
  query.keyword = ''
  query.categoryId = undefined
  handleSearch()
}

function handleSizeChange() {
  query.page = 1
  fetchList()
}

function openCreate() {
  editingId.value = null
  form.name = ''
  form.description = ''
  form.categoryId = query.categoryId
  form.coverImage = ''
  form.sortOrder = 0
  dialogVisible.value = true
}

function openEdit(row: Series) {
  editingId.value = row.id
  form.name = row.name
  form.description = row.description ?? ''
  form.categoryId = row.categoryId
  form.coverImage = row.coverImage ?? ''
  form.sortOrder = row.sortOrder ?? 0
  dialogVisible.value = true
}

function resetForm() {
  formRef.value?.clearValidate()
  editingId.value = null
}

async function handleCoverUpload(options: UploadRequestOptions) {
  form.coverImage = await uploadFile(options.file as File)
  ElMessage.success('封面上传成功')
}

async function handleSubmit() {
  if (!formRef.value) return
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  saving.value = true
  try {
    if (editingId.value) {
      await updateSeries({ id: editingId.value, ...form })
      ElMessage.success('合集已更新')
    } else {
      await createSeries({ ...form })
      ElMessage.success('合集已新增')
    }
    dialogVisible.value = false
    fetchList()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  } finally {
    saving.value = false
  }
}

/** 列表内直接调整排序：只提交 id + sortOrder，保存后刷新保持顺序一致 */
async function handleSortChange(row: Series) {
  try {
    await updateSeries({ id: row.id, sortOrder: row.sortOrder ?? 0 })
    ElMessage.success('排序已更新')
    fetchList()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

async function handleDelete(row: Series) {
  try {
    await ElMessageBox.confirm(`确定删除合集「${row.name}」吗？`, '删除合集', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
  } catch {
    return
  }
  try {
    await deleteSeries(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch {
    /* 合集下有文章时后端会返回业务提示 */
  }
}

onMounted(async () => {
  const [, cats] = await Promise.all([fetchList(), listCategories()])
  categories.value = cats
})
</script>

<style scoped>
.series-cover {
  width: 56px;
  height: 40px;
  border-radius: 8px;
  flex-shrink: 0;
}
.series-cover--empty {
  background: linear-gradient(135deg, #ede9fe, #fce7f3);
  color: #a78bfa;
  display: flex;
  align-items: center;
  justify-content: center;
}
.series-name {
  font-size: 13.5px;
  font-weight: 600;
  color: #3b2f55;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.series-desc {
  font-size: 12px;
  color: #9a8fb2;
  margin-top: 3px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 380px;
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
  height: 110px;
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
.sort-tip {
  margin-left: 10px;
  font-size: 12px;
  color: #9a8fb2;
}
</style>
