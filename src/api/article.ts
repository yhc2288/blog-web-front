import request from './request'
import type { Article, ArticleQuery, PageResult } from './types'

/** 后台文章分页（含草稿），GET /admin/articles */
export function pageAdminArticles(params: ArticleQuery) {
  return request.get<PageResult<Article>>('/admin/articles', { params })
}

/** 后台文章详情（编辑回显，含标签），GET /admin/articles/{id} */
export function getAdminArticle(id: number) {
  return request.get<Article>(`/admin/articles/${id}`)
}

/** 新增文章，POST /admin/articles */
export function createArticle(data: Partial<Article>) {
  return request.post<void>('/admin/articles', data)
}

/** 修改文章，PUT /admin/articles */
export function updateArticle(data: Partial<Article>) {
  return request.put<void>('/admin/articles', data)
}

/** 批量删除文章，DELETE /admin/articles?ids=1,2 */
export function deleteArticles(ids: number[]) {
  return request.delete<void>('/admin/articles', { params: { ids: ids.join(',') } })
}
