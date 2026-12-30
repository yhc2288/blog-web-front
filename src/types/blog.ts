/** 与后端 blog-pojo 对齐的游客端类型定义 */

export interface Tag {
  id: number
  name: string
}

export interface Category {
  id: number
  name: string
  description?: string
}

export interface Article {
  id: number
  title: string
  summary?: string
  coverImage?: string
  content?: string
  categoryId: number
  categoryName?: string
  status?: number
  viewCount?: number
  likeCount?: number
  createTime: string
  updateTime?: string
  tagIds?: number[]
  tags?: Tag[]
  liked?: boolean
}

export interface PageResult<T> {
  total: number
  rows: T[]
}

export interface ArchiveItem {
  year: number
  month: number
  count: number
}

export interface ArticleNavigation {
  prev: Article | null
  next: Article | null
  related: Article[]
}

export interface Comment {
  id: number
  articleId: number
  nickname: string
  email?: string
  content: string
  status?: number
  createTime: string
}

export interface ArticleQuery {
  page?: number
  pageSize?: number
  keyword?: string
  categoryId?: number
  tagId?: number
  begin?: string
  end?: string
}

export interface LikeResult {
  likeCount: number
  liked: boolean
}
