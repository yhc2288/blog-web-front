import request from './request'
import type { PageResult, Series, SeriesQuery } from '@/types/blog'
import { mockSeries, mockSeriesDetail, useMock } from './mock'

// ============ 游客端 /series ============

/** 合集列表（可按分类筛选），管理端下拉选择也复用该接口 */
export async function fetchSeries(categoryId?: number): Promise<Series[]> {
  if (await useMock()) return mockSeries(categoryId)
  return request.get('/series', { params: categoryId ? { categoryId } : {} })
}

/** 合集详情：含按连载顺序排列的已发布文章 */
export async function fetchSeriesDetail(id: number): Promise<Series> {
  if (await useMock()) return mockSeriesDetail(id)
  return request.get(`/series/${id}`)
}

// ============ 管理端 /admin/series ============

/** 后台合集分页，GET /admin/series */
export function pageAdminSeries(params: SeriesQuery) {
  return request.get<PageResult<Series>>('/admin/series', { params })
}

/** 后台合集详情（编辑回显），GET /admin/series/{id} */
export function getAdminSeries(id: number) {
  return request.get<Series>(`/admin/series/${id}`)
}

/** 新增合集，POST /admin/series */
export function createSeries(data: Partial<Series>) {
  return request.post<void>('/admin/series', data)
}

/** 修改合集，PUT /admin/series（只传 id + sortOrder 即调整排序） */
export function updateSeries(data: Partial<Series>) {
  return request.put<void>('/admin/series', data)
}

/** 删除合集，DELETE /admin/series/{id}（合集下有文章时后端会拒绝） */
export function deleteSeries(id: number) {
  return request.delete<void>(`/admin/series/${id}`)
}
