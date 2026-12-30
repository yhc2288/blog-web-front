import request from './request'
import type { Category } from '@/types/blog'
import { mockCategories, useMock } from './mock'

// ============ 游客端 /categories ============

/** 全部分类 */
export async function fetchCategories(): Promise<Category[]> {
  if (await useMock()) return mockCategories()
  return request.get('/categories')
}

/** 单个分类详情 */
export async function fetchCategory(id: number): Promise<Category | null> {
  if (await useMock()) {
    const list = await mockCategories()
    return list.find((c) => c.id === id) ?? null
  }
  return request.get(`/categories/${id}`)
}

// ============ 管理端 /categories ============

/** 查询全部分类，GET /categories */
export function listCategories() {
  return request.get<Category[]>('/categories')
}

/** 新增分类，POST /categories */
export function createCategory(data: Partial<Category>) {
  return request.post<void>('/categories', data)
}

/** 修改分类，PUT /categories */
export function updateCategory(data: Partial<Category>) {
  return request.put<void>('/categories', data)
}

/** 删除分类，DELETE /categories/{id}（分类下有文章时后端会拒绝） */
export function deleteCategory(id: number) {
  return request.delete<void>(`/categories/${id}`)
}
