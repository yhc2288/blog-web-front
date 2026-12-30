<template>
  <div class="admin-page">
    <div class="admin-page-head">
      <div>
        <h2 class="admin-page-title"><el-icon class="admin-title-icon"><Odometer /></el-icon>仪表盘</h2>
        <p class="admin-page-desc">博客内容概览，快速进入待办事项</p>
      </div>
      <el-button :loading="loading" @click="fetchData">
        <el-icon class="mr-1"><Refresh /></el-icon>刷新
      </el-button>
    </div>

    <el-row :gutter="16">
      <el-col v-for="card in statCards" :key="card.label" :xs="12" :sm="12" :md="6">
        <el-card shadow="never" class="stat-card">
          <div class="stat-icon" :class="card.tone">
            <el-icon :size="20"><component :is="card.icon" /></el-icon>
          </div>
          <div>
            <div class="stat-value">{{ card.value }}</div>
            <div class="stat-label">{{ card.label }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <el-col :span="14">
        <el-card shadow="never">
          <template #header>
            <div class="card-head">
              <span>最近文章</span>
              <el-button link type="primary" @click="router.push('/articles')">查看全部</el-button>
            </div>
          </template>
          <el-table v-loading="loading" :data="recentArticles" size="small" row-key="id">
            <el-table-column label="标题" min-width="180">
              <template #default="{ row }">
                <span class="recent-title" @click="router.push(`/articles/edit/${row.id}`)">{{ row.title }}</span>
              </template>
            </el-table-column>
            <el-table-column label="分类" width="100">
              <template #default="{ row }">{{ row.categoryName || '未分类' }}</template>
            </el-table-column>
            <el-table-column label="状态" width="90">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light" size="small" round>
                  {{ row.status === 1 ? '已发布' : '草稿' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="创建时间" width="150">
              <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
            </el-table-column>
            <template #empty>
              <el-empty description="还没有文章" :image-size="70" />
            </template>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="10">
        <el-card shadow="never">
          <template #header>
            <div class="card-head">
              <span>待审核评论</span>
              <el-button link type="primary" @click="router.push('/comments')">去审核</el-button>
            </div>
          </template>
          <div v-if="pendingComments.length" class="pending-list">
            <div v-for="item in pendingComments" :key="item.id" class="pending-item">
              <div class="pending-top">
                <span class="pending-name">{{ item.nickname }}</span>
                <span class="pending-time">{{ formatDateTime(item.createTime) }}</span>
              </div>
              <div class="pending-content">{{ item.content }}</div>
              <div class="pending-article">《{{ item.articleTitle || `文章 #${item.articleId}` }}》</div>
            </div>
          </div>
          <el-empty v-else description="没有待审核评论" :image-size="70" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Bell, ChatDotRound, CircleCheck, Document } from '@element-plus/icons-vue'
import { pageAdminArticles } from '@/api/article'
import { pageComments } from '@/api/comment'
import type { Article, CommentItem } from '@/api/types'
import { formatDateTime } from '@/utils/format'

const router = useRouter()
const loading = ref(false)
const recentArticles = ref<Article[]>([])
const pendingComments = ref<CommentItem[]>([])

const stats = reactive({
  totalArticles: 0,
  publishedArticles: 0,
  totalComments: 0,
  pendingComments: 0,
})

const statCards = computed(() => [
  { label: '文章总数', value: stats.totalArticles, icon: Document, tone: 'violet' },
  { label: '已发布文章', value: stats.publishedArticles, icon: CircleCheck, tone: 'green' },
  { label: '评论总数', value: stats.totalComments, icon: ChatDotRound, tone: 'blue' },
  { label: '待审核评论', value: stats.pendingComments, icon: Bell, tone: 'orange' },
])

async function fetchData() {
  loading.value = true
  try {
    const [articlePage, publishedPage, commentPage, pendingPage] = await Promise.all([
      pageAdminArticles({ page: 1, pageSize: 5 }),
      pageAdminArticles({ page: 1, pageSize: 1, status: 1 }),
      pageComments({ page: 1, pageSize: 1 }),
      pageComments({ page: 1, pageSize: 5, status: 0 }),
    ])
    stats.totalArticles = articlePage.total
    stats.publishedArticles = publishedPage.total
    stats.totalComments = commentPage.total
    stats.pendingComments = pendingPage.total
    recentArticles.value = articlePage.rows
    pendingComments.value = pendingPage.rows
  } finally {
    loading.value = false
  }
}

onMounted(fetchData)
</script>

<style scoped>
.stat-card :deep(.el-card__body) {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
}
.stat-icon {
  width: 44px;
  height: 44px;
  border-radius: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.stat-icon.violet {
  background: #f3ecff;
  color: #8b5cf6;
}
.stat-icon.green {
  background: #e8f9f1;
  color: #10b981;
}
.stat-icon.blue {
  background: #e8f2ff;
  color: #3b82f6;
}
.stat-icon.orange {
  background: #fff3e6;
  color: #f59e0b;
}
.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #3b2f55;
  line-height: 1.2;
}
.stat-label {
  font-size: 12.5px;
  color: #9a8fb2;
  margin-top: 2px;
}
.recent-title {
  color: #6d4fc0;
  font-weight: 600;
  cursor: pointer;
}
.recent-title:hover {
  text-decoration: underline;
}
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-weight: 600;
  color: #3b2f55;
}
.pending-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 330px;
  overflow: auto;
}
.pending-item {
  padding: 12px 14px;
  border-radius: 12px;
  background: #faf7ff;
  border: 1px solid #f0e9fa;
}
.pending-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
}
.pending-name {
  font-weight: 600;
  color: #5b4b82;
}
.pending-time {
  color: #b0a4c6;
}
.pending-content {
  margin-top: 6px;
  font-size: 12.5px;
  color: #6b6182;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.pending-article {
  margin-top: 6px;
  font-size: 11.5px;
  color: #9a86c4;
}
</style>
