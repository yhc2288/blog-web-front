import request from './request'
import type { Category } from '@/types/blog'
import { mockCategories, useMock } from './mock'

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
