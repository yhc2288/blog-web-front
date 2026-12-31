<template>
  <div class="admin-page">
    <div class="admin-page-head">
      <div>
        <h2 class="admin-page-title"><el-icon class="admin-title-icon"><Document /></el-icon>文章管理</h2>
        <p class="admin-page-desc">管理全部文章，支持搜索筛选、草稿 / 发布切换与批量删除</p>
      </div>
      <el-button type="primary" @click="router.push('/articles/new')">
        <el-icon class="mr-1"><Plus /></el-icon>写新文章
      </el-button>
    </div>

    <el-card shadow="never">
      <div class="admin-filter">
        <el-input
          v-model="query.keyword"
          placeholder="搜索标题 / 正文"
          clearable
          style="width: 240px"
          @keyup.enter="handleSearch"
          @clear="handleSearch"
        >
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-select v-model="query.categoryId" placeholder="全部分类" clearable style="width: 160px" @change="handleSearch">
          <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 140px" @change="handleSearch">
          <el-option label="已发布" :value="1" />
          <el-option label="草稿" :value="0" />
        </el-select>
        <el-date-picker
          v-model="query.dateRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 260px"
          @change="handleSearch"
        />
        <el-button type="primary" plain @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </el-card>

    <el-card shadow="never">
      <div class="admin-toolbar">
        <span class="text-sm text-gray-500">共 {{ total }} 篇文章</span>
        <el-button v-if="selection.length" type="danger" plain size="small" @click="handleBatchDelete">
          删除选中（{{ selection.length }}）
        </el-button>
      </div>

      <el-table v-loading="loading" :data="list" row-key="id" @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="46" />
        <el-table-column label="文章" min-width="300">
          <template #default="{ row }">
            <div class="flex items-center gap-3">
              <el-image v-if="row.coverImage" :src="row.coverImage" fit="cover" class="article-cover" />
              <div v-else class="article-cover article-cover--empty">
                <el-icon><Picture /></el-icon>
              </div>
              <div class="min-w-0">
                <div class="article-title">{{ row.title }}</div>
                <div class="article-summary">{{ row.summary || '暂无摘要' }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="分类" width="120">
          <template #default="{ row }">{{ row.categoryName || '未分类' }}</template>
        </el-table-column>
        <el-table-column label="合集" width="160">
          <template #default="{ row }">
            <span v-if="row.seriesId">
              {{ row.seriesName || '已关联合集' }}
              <span v-if="row.chapterOrder" class="series-order">第 {{ row.chapterOrder }} 篇</span>
            </span>
            <span v-else class="text-gray-400">—</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" effect="light" round>
              {{ row.status === 1 ? '已发布' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="浏览 / 点赞" width="120">
          <template #default="{ row }">{{ row.viewCount ?? 0 }} / {{ row.likeCount ?? 0 }}</template>
        </el-table-column>
        <el-table-column label="创建时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="190" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="router.push(`/articles/edit/${row.id}`)">编辑</el-button>
            <el-button link type="primary" @click="handleToggleStatus(row)">
              {{ row.status === 1 ? '转为草稿' : '发布' }}
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无文章" :image-size="90" />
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
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { deleteArticles, pageAdminArticles, updateArticle } from '@/api/articles'
import { listCategories } from '@/api/categories'
import type { Article, Category } from '@/types/blog'
import { formatDateTime } from '@/utils/format'

const router = useRouter()
const loading = ref(false)
const list = ref<Article[]>([])
const total = ref(0)
const categories = ref<Category[]>([])
const selection = ref<Article[]>([])

const query = reactive({
  page: 1,
  pageSize: 10,
  keyword: '',
  categoryId: undefined as number | undefined,
  status: undefined as number | undefined,
  dateRange: null as [string, string] | null,
})

async function fetchList() {
  loading.value = true
  try {
    const data = await pageAdminArticles({
      page: query.page,
      pageSize: query.pageSize,
      keyword: query.keyword || undefined,
      categoryId: query.categoryId ?? undefined,
      status: query.status ?? undefined,
      begin: query.dateRange?.[0],
      end: query.dateRange?.[1],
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
  query.status = undefined
  query.dateRange = null
  handleSearch()
}

function handleSizeChange() {
  query.page = 1
  fetchList()
}

function handleSelectionChange(rows: Article[]) {
  selection.value = rows
}

async function handleToggleStatus(row: Article) {
  const next = row.status === 1 ? 0 : 1
  try {
    await updateArticle({ id: row.id, status: next })
    ElMessage.success(next === 1 ? '文章已发布' : '文章已转为草稿')
    fetchList()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

async function handleDelete(row: Article) {
  try {
    await ElMessageBox.confirm(`确定删除《${row.title}》吗？删除后不可恢复。`, '删除文章', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
  } catch {
    return
  }
  try {
    await deleteArticles([row.id])
    ElMessage.success('删除成功')
    fetchList()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

async function handleBatchDelete() {
  const ids = selection.value.map((item) => item.id)
  try {
    await ElMessageBox.confirm(`确定删除选中的 ${ids.length} 篇文章吗？删除后不可恢复。`, '批量删除', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
  } catch {
    return
  }
  try {
    await deleteArticles(ids)
    ElMessage.success('删除成功')
    selection.value = []
    fetchList()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

onMounted(async () => {
  const [, cats] = await Promise.all([fetchList(), listCategories()])
  categories.value = cats
})
</script>

<style scoped>
.article-cover {
  width: 56px;
  height: 40px;
  border-radius: 8px;
  flex-shrink: 0;
}
.article-cover--empty {
  background: linear-gradient(135deg, #ede9fe, #fce7f3);
  color: #a78bfa;
  display: flex;
  align-items: center;
  justify-content: center;
}
.article-title {
  font-size: 13.5px;
  font-weight: 600;
  color: #3b2f55;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.article-summary {
  font-size: 12px;
  color: #9a8fb2;
  margin-top: 3px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 380px;
}
.series-order {
  margin-left: 4px;
  font-size: 11.5px;
  color: #9a8fb2;
}
</style>
