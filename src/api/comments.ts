import request from './request'
import type { Comment, CommentQuery, PageResult } from '@/types/blog'
import { mockAddComment, mockComments, useMock } from './mock'

// ============ 游客端 /comments ============

/** 某篇文章已审核通过的评论 */
export async function fetchComments(articleId: number): Promise<Comment[]> {
  if (await useMock()) return mockComments(articleId)
  return request.get('/comments/list', { params: { articleId } })
}

/** 提交评论（后端默认进入待审核状态） */
export async function createComment(payload: {
  articleId: number
  nickname: string
  email?: string
  content: string
}): Promise<void> {
  if (await useMock()) return mockAddComment(payload)
  return request.post('/comments/add', payload)
}

// ============ 管理端 /comments ============

/** 管理端分页查询全部评论（含待审核），GET /comments/listAll */
export function pageComments(params: CommentQuery) {
  return request.get<PageResult<Comment>>('/comments/listAll', { params })
}

/** 审核评论，PUT /comments/audit（status: 1 通过 / 2 拒绝） */
export function auditComment(data: { id: number; status: number }) {
  return request.put<void>('/comments/audit', data)
}

/** 删除评论，DELETE /comments/delete/{id} */
export function deleteComment(id: number) {
  return request.delete<void>(`/comments/delete/${id}`)
}
