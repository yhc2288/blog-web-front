<template>
  <div class="admin-page">
    <div class="admin-page-head">
      <div>
        <h2 class="admin-page-title"><el-icon class="admin-title-icon"><PriceTag /></el-icon>标签管理</h2>
        <p class="admin-page-desc">维护文章标签，删除标签会同时移除文章上的该标签关联</p>
      </div>
      <el-button type="primary" @click="openCreate">
        <el-icon class="mr-1"><Plus /></el-icon>新增标签
      </el-button>
    </div>

    <el-card shadow="never">
      <div class="admin-toolbar">
        <span class="text-sm text-gray-500">共 {{ list.length }} 个标签</span>
        <el-input v-model="keyword" placeholder="筛选标签名称" clearable style="width: 220px">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
      </div>

      <div v-if="list.length" class="tag-cloud">
        <el-tag
          v-for="tag in list"
          :key="tag.id"
          effect="plain"
          round
          class="tag-chip"
          @click="openEdit(tag)"
        >
          {{ tag.name }}
        </el-tag>
      </div>

      <el-table v-loading="loading" :data="filteredList" row-key="id">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="标签名称" min-width="200">
          <template #default="{ row }">
            <span class="font-medium text-gray-700">#{{ row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="更新时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.updateTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="130" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无标签" :image-size="90" />
        </template>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="editingId ? '编辑标签' : '新增标签'"
      width="440px"
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="标签名称" prop="name">
          <el-input v-model="form.name" maxlength="50" show-word-limit placeholder="例如：Vue" />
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
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { createTag, deleteTag, listTags, updateTag } from '@/api/tags'
import type { Tag } from '@/types/blog'
import { formatDateTime } from '@/utils/format'

const loading = ref(false)
const saving = ref(false)
const list = ref<Tag[]>([])
const keyword = ref('')
const dialogVisible = ref(false)
const editingId = ref<number | null>(null)
const formRef = ref<FormInstance>()
const form = reactive({ name: '' })

const rules: FormRules = {
  name: [{ required: true, message: '请输入标签名称', trigger: 'blur' }],
}

const filteredList = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return list.value
  return list.value.filter((item) => item.name.toLowerCase().includes(k))
})

async function fetchList() {
  loading.value = true
  try {
    list.value = await listTags()
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  form.name = ''
  dialogVisible.value = true
}

function openEdit(row: Tag) {
  editingId.value = row.id
  form.name = row.name
  dialogVisible.value = true
}

function resetForm() {
  formRef.value?.clearValidate()
  form.name = ''
  editingId.value = null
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
      await updateTag({ id: editingId.value, name: form.name })
      ElMessage.success('标签已更新')
    } else {
      await createTag({ name: form.name })
      ElMessage.success('标签已新增')
    }
    dialogVisible.value = false
    fetchList()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  } finally {
    saving.value = false
  }
}

async function handleDelete(row: Tag) {
  try {
    await ElMessageBox.confirm(`确定删除标签「${row.name}」吗？文章中的该标签关联也会被移除。`, '删除标签', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
  } catch {
    return
  }
  try {
    await deleteTag(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

onMounted(fetchList)
</script>

<style scoped>
.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 4px 0 16px;
}
.tag-chip {
  cursor: pointer;
  transition: all 0.18s;
}
.tag-chip:hover {
  background: #f3ecff;
  border-color: #c4b5fd;
}
</style>
