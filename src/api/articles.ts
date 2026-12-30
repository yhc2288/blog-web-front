import request from './request'
import type {
  ArchiveItem,
  Article,
  ArticleNavigation,
  ArticleQuery,
  LikeResult,
  PageResult,
} from '@/types/blog'
import {
  mockArchive,
  mockArticle,
  mockArticles,
  mockNavigation,
  mockToggleLike,
  useMock,
} from './mock'

// ============ 游客端 /articles ============

/** 已发布文章分页列表（支持 keyword / categoryId / tagId / 时间范围） */
export async function fetchArticles(query: ArticleQuery = {}): Promise<PageResult<Article>> {
  if (await useMock()) return mockArticles(query)
  return request.get('/articles', { params: query })
}

/** 文章详情（后端会自动把浏览量 +1） */
export async function fetchArticle(id: number): Promise<Article> {
  if (await useMock()) return mockArticle(id)
  return request.get(`/articles/${id}`)
}

/** 归档统计：按年-月分组 */
export async function fetchArchive(): Promise<ArchiveItem[]> {
  if (await useMock()) return mockArchive()
  return request.get('/articles/archive')
}

/** 上一篇 / 下一篇 / 相关文章 */
export async function fetchNavigation(id: number): Promise<ArticleNavigation> {
  if (await useMock()) return mockNavigation(id)
  return request.get(`/articles/${id}/navigation`)
}

/** 点赞 / 取消点赞 */
export async function toggleLike(id: number): Promise<LikeResult> {
  if (await useMock()) return mockToggleLike(id)
  return request.post(`/articles/${id}/like`)
}

// ============ 管理端 /admin/articles ============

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
