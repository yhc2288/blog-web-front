import request from './request'
import type { Comment } from '@/types/blog'
import { mockAddComment, mockComments, useMock } from './mock'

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
