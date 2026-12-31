/** 与后端 blog-pojo 对齐的类型定义，admin 与游客端统一引用本文件 */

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

export interface Series {
  id: number
  name: string
  description?: string
  coverImage?: string
  categoryId?: number
  categoryName?: string
  sortOrder?: number
  articleCount?: number
  createTime?: string
  updateTime?: string
  articles?: Article[]
}

export interface SeriesQuery {
  page?: number
  pageSize?: number
  keyword?: string
  categoryId?: number
}

export interface Song {
  id: number
  playlistId: number
  playlistName?: string
  title: string
  artist?: string
  coverImage?: string
  audioUrl: string
  duration?: number // 时长（秒）
  sortOrder?: number
  createTime?: string
  updateTime?: string
}

export interface Playlist {
  id: number
  name: string
  description?: string
  coverImage?: string
  sortOrder?: number
  enabled?: number // 1 启用 0 停用
  songCount?: number
  songs?: Song[]
  createTime?: string
  updateTime?: string
}

export interface PlaylistQuery {
  page?: number
  pageSize?: number
  keyword?: string
  enabled?: number
}

export interface SongQuery {
  page?: number
  pageSize?: number
  keyword?: string
  playlistId?: number
}

export interface Article {
  id: number
  title: string
  summary?: string
  coverImage?: string
  content?: string
  categoryId: number
  categoryName?: string
  seriesId?: number
  seriesName?: string
  chapterOrder?: number
  status?: number // 0 草稿 1 已发布
  viewCount?: number
  likeCount?: number
  createTime: string
  updateTime?: string
  tagIds?: number[]
  tags?: Tag[]
  liked?: boolean
  syncSeries?: boolean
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

export interface LikeResult {
  likeCount: number
  liked: boolean
}

export interface Comment {
  id: number
  articleId: number
  articleTitle?: string
  nickname: string
  email?: string
  content: string
  status: number // 0 待审核 1 已通过 2 已拒绝
  createTime: string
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

export interface LoginResult {
  token: string
}
