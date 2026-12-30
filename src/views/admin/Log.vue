<template>
  <div class="admin-page">
    <div class="admin-page-head">
      <div>
        <h2 class="admin-page-title"><el-icon class="admin-title-icon"><Tickets /></el-icon>操作日志</h2>
        <p class="admin-page-desc">记录后台增删改操作，可查看调用方法、参数与耗时</p>
      </div>
    </div>

    <el-card shadow="never">
      <div class="admin-filter">
        <el-date-picker
          v-model="query.operateTime"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="操作日期"
          clearable
          style="width: 170px"
          @change="handleSearch"
        />
        <el-input
          v-model="query.className"
          placeholder="操作类名"
          clearable
          style="width: 240px"
          @keyup.enter="handleSearch"
          @clear="handleSearch"
        />
        <el-input
          v-model="query.methodName"
          placeholder="操作方法名"
          clearable
          style="width: 200px"
          @keyup.enter="handleSearch"
          @clear="handleSearch"
        />
        <el-button type="primary" plain @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </el-card>

    <el-card shadow="never">
      <div class="admin-toolbar">
        <span class="text-sm text-gray-500">共 {{ total }} 条日志</span>
      </div>

      <el-table v-loading="loading" :data="list" row-key="id">
        <el-table-column type="expand">
          <template #default="{ row }">
            <div class="log-detail">
              <div class="log-detail-item">
                <span class="log-detail-label">方法参数</span>
                <pre>{{ row.methodParams || '—' }}</pre>
              </div>
              <div class="log-detail-item">
                <span class="log-detail-label">返回值</span>
                <pre>{{ row.returnValue || '—' }}</pre>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column label="操作人" width="130">
          <template #default="{ row }">{{ row.operateUserName || `用户 #${row.operateUserId ?? '-'}` }}</template>
        </el-table-column>
        <el-table-column label="操作类" min-width="220">
          <template #default="{ row }">
            <span class="log-class">{{ shortClass(row.className) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="方法" width="170">
          <template #default="{ row }">
            <code class="log-method">{{ row.methodName || '—' }}</code>
          </template>
        </el-table-column>
        <el-table-column label="耗时" width="110">
          <template #default="{ row }">
            <el-tag :type="costType(row.costTime)" effect="light" round size="small">
              {{ row.costTime ?? 0 }} ms
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作时间" width="170">
          <template #default="{ row }">{{ formatDateTime(row.operateTime) }}</template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无操作日志" :image-size="90" />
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
import { pageLogs } from '@/api/logs'
import type { OperateLog } from '@/types/blog'
import { formatDateTime } from '@/utils/format'

const loading = ref(false)
const list = ref<OperateLog[]>([])
const total = ref(0)

const query = reactive({
  page: 1,
  pageSize: 10,
  operateTime: '',
  className: '',
  methodName: '',
})

function shortClass(className?: string) {
  if (!className) return '—'
  return className.split('.').pop() || className
}

function costType(costTime?: number): 'success' | 'warning' | 'danger' {
  const cost = costTime ?? 0
  if (cost < 200) return 'success'
  if (cost < 1000) return 'warning'
  return 'danger'
}

async function fetchList() {
  loading.value = true
  try {
    const data = await pageLogs({
      page: query.page,
      pageSize: query.pageSize,
      operateTime: query.operateTime || undefined,
      className: query.className || undefined,
      methodName: query.methodName || undefined,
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
  query.operateTime = ''
  query.className = ''
  query.methodName = ''
  handleSearch()
}

function handleSizeChange() {
  query.page = 1
  fetchList()
}

onMounted(fetchList)
</script>

<style scoped>
.log-class {
  color: #5c5273;
}
.log-method {
  font-size: 12px;
  color: #7c5ac0;
  background: #f5f0ff;
  padding: 2px 8px;
  border-radius: 6px;
}
.log-detail {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 4px 12px 8px 40px;
}
.log-detail-item {
  display: flex;
  gap: 12px;
}
.log-detail-label {
  flex-shrink: 0;
  width: 64px;
  font-size: 12px;
  color: #8f83a8;
  padding-top: 2px;
}
.log-detail pre {
  flex: 1;
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
  font-size: 12px;
  color: #5c5273;
  background: #faf7ff;
  border-radius: 8px;
  padding: 8px 10px;
  max-height: 160px;
  overflow: auto;
}
</style>
