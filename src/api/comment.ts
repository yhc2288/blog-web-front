import request from './request'
import type { CommentItem, CommentQuery, PageResult } from './types'

/** 管理端分页查询全部评论（含待审核），GET /comments/listAll */
export function pageComments(params: CommentQuery) {
  return request.get<PageResult<CommentItem>>('/comments/listAll', { params })
}

/** 审核评论，PUT /comments/audit（status: 1 通过 / 2 拒绝） */
export function auditComment(data: { id: number; status: number }) {
  return request.put<void>('/comments/audit', data)
}

/** 删除评论，DELETE /comments/delete/{id} */
export function deleteComment(id: number) {
  return request.delete<void>(`/comments/delete/${id}`)
}
