<template>
  <div class="admin-page">
    <div class="admin-page-head">
      <div>
        <h2 class="admin-page-title"><el-icon class="admin-title-icon"><ChatDotRound /></el-icon>评论管理</h2>
        <p class="admin-page-desc">审核游客评论，通过后才会在文章详情页展示</p>
      </div>
    </div>

    <el-card shadow="never">
      <div class="admin-toolbar admin-toolbar--wrap">
        <el-radio-group v-model="query.status" @change="handleSearch">
          <el-radio-button :value="-1">全部</el-radio-button>
          <el-radio-button :value="0">待审核</el-radio-button>
          <el-radio-button :value="1">已通过</el-radio-button>
          <el-radio-button :value="2">已拒绝</el-radio-button>
        </el-radio-group>
        <el-input
          v-model="query.nickname"
          placeholder="搜索评论人昵称"
          clearable
          style="width: 220px"
          @keyup.enter="handleSearch"
          @clear="handleSearch"
        >
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
      </div>

      <el-table v-loading="loading" :data="list" row-key="id">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column label="所属文章" min-width="180">
          <template #default="{ row }">
            <span class="text-gray-700">{{ row.articleTitle || `文章 #${row.articleId}` }}</span>
          </template>
        </el-table-column>
        <el-table-column label="评论人" width="160">
          <template #default="{ row }">
            <div class="comment-user">{{ row.nickname }}</div>
            <div class="comment-email">{{ row.email || '未留邮箱' }}</div>
          </template>
        </el-table-column>
        <el-table-column label="评论内容" min-width="280">
          <template #default="{ row }">
            <span class="comment-content" :title="row.content">{{ row.content }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMeta(row.status).type" effect="light" round>
              {{ statusMeta(row.status).label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="评论时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button v-if="row.status !== 1" link type="success" @click="handleAudit(row, 1)">通过</el-button>
            <el-button v-if="row.status !== 2" link type="warning" @click="handleAudit(row, 2)">拒绝</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无评论" :image-size="90" />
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
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { auditComment, deleteComment, pageComments } from '@/api/comment'
import type { CommentItem } from '@/api/types'
import { formatDateTime } from '@/utils/format'

const loading = ref(false)
const list = ref<CommentItem[]>([])
const total = ref(0)

const query = reactive({
  page: 1,
  pageSize: 10,
  nickname: '',
  status: -1,
})

const statusMap: Record<number, { label: string; type: 'warning' | 'success' | 'danger' }> = {
  0: { label: '待审核', type: 'warning' },
  1: { label: '已通过', type: 'success' },
  2: { label: '已拒绝', type: 'danger' },
}

function statusMeta(status: number) {
  return statusMap[status] ?? { label: '未知', type: 'warning' as const }
}

async function fetchList() {
  loading.value = true
  try {
    const data = await pageComments({
      page: query.page,
      pageSize: query.pageSize,
      nickname: query.nickname || undefined,
      status: query.status === -1 ? undefined : query.status,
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

function handleSizeChange() {
  query.page = 1
  fetchList()
}

async function handleAudit(row: CommentItem, status: number) {
  try {
    await auditComment({ id: row.id, status })
    ElMessage.success(status === 1 ? '评论已通过' : '评论已拒绝')
    fetchList()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

async function handleDelete(row: CommentItem) {
  try {
    await ElMessageBox.confirm('确定删除这条评论吗？删除后不可恢复。', '删除评论', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
  } catch {
    return
  }
  try {
    await deleteComment(row.id)
    ElMessage.success('删除成功')
    fetchList()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

onMounted(fetchList)
</script>

<style scoped>
.admin-toolbar--wrap {
  flex-wrap: wrap;
  gap: 12px;
}
.comment-user {
  font-size: 13px;
  font-weight: 600;
  color: #3b2f55;
}
.comment-email {
  font-size: 11.5px;
  color: #9a8fb2;
  margin-top: 2px;
}
.comment-content {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: #5c5273;
  line-height: 1.55;
}
</style>
