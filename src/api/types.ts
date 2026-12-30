/**
 * 与后端 blog-web 对应的接口数据类型
 * 统一返回体 { code: 1, data, msg } 已由 request 拦截器拆包
 */

export interface PageResult<T> {
  total: number
  rows: T[]
}

export interface Tag {
  id: number
  name: string
  createTime?: string
  updateTime?: string
}

export interface Category {
  id: number
  name: string
  description?: string
  createTime?: string
  updateTime?: string
}

export interface Article {
  id: number
  title: string
  summary?: string
  coverImage?: string
  content?: string
  categoryId?: number
  categoryName?: string
  status: number // 0 草稿 1 已发布
  viewCount?: number
  likeCount?: number
  createTime?: string
  updateTime?: string
  tagIds?: number[]
  tags?: Tag[]
}

export interface ArticleQuery {
  page?: number
  pageSize?: number
  keyword?: string
  categoryId?: number
  tagId?: number
  status?: number
  begin?: string
  end?: string
}

export interface CommentItem {
  id: number
  articleId: number
  articleTitle?: string
  nickname: string
  email?: string
  content: string
  status: number // 0 待审核 1 已通过 2 已拒绝
  createTime?: string
}

export interface CommentQuery {
  page?: number
  pageSize?: number
  articleId?: number
  status?: number
  nickname?: string
}

export interface OperateLog {
  id: number
  operateUserId?: number
  operateUserName?: string
  operateTime?: string
  className?: string
  methodName?: string
  methodParams?: string
  returnValue?: string
  costTime?: number
}

export interface LogQuery {
  page?: number
  pageSize?: number
  operateUserId?: number
  operateTime?: string
  className?: string
  methodName?: string
}

export interface UserProfile {
  id?: number
  username?: string
  nickname?: string
  avatar?: string
  bio?: string
  skills?: string
  createTime?: string
  updateTime?: string
}
