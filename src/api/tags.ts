import request from './request'
import type { Tag } from '@/types/blog'
import { mockTags, useMock } from './mock'

// ============ 游客端 /tags ============

/** 全部标签 */
export async function fetchTags(): Promise<Tag[]> {
  if (await useMock()) return mockTags()
  return request.get('/tags')
}

// ============ 管理端 /admin/tags ============

/** 查询全部标签，GET /tags */
export function listTags() {
  return request.get<Tag[]>('/tags')
}

/** 新增标签，POST /admin/tags */
export function createTag(data: Partial<Tag>) {
  return request.post<void>('/admin/tags', data)
}

/** 修改标签，PUT /admin/tags */
export function updateTag(data: Partial<Tag>) {
  return request.put<void>('/admin/tags', data)
}

/** 删除标签，DELETE /admin/tags/{id} */
export function deleteTag(id: number) {
  return request.delete<void>(`/admin/tags/${id}`)
}
