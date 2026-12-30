import request from './request'
import type { Tag } from './types'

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
