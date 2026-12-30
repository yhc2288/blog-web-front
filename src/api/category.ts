import request from './request'
import type { Category } from './types'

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
