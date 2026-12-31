import request from './request'
import type { PageResult, Playlist, PlaylistQuery, Song, SongQuery } from '@/types/blog'

// ============ 游客端 /music ============

/** 默认歌单（启用且排序最靠前），含歌曲列表；未配置歌单时返回 null */
export function fetchDefaultPlaylist() {
  return request.get<Playlist | null>('/music/default-playlist')
}

// ============ 管理端 /admin/playlists ============

/** 后台歌单分页，GET /admin/playlists */
export function pageAdminPlaylists(params: PlaylistQuery) {
  return request.get<PageResult<Playlist>>('/admin/playlists', { params })
}

/** 全部歌单（歌曲表单下拉选项），GET /admin/playlists/all */
export function listAllPlaylists() {
  return request.get<Playlist[]>('/admin/playlists/all')
}

/** 后台歌单详情（编辑回显），GET /admin/playlists/{id} */
export function getAdminPlaylist(id: number) {
  return request.get<Playlist>(`/admin/playlists/${id}`)
}

/** 新增歌单，POST /admin/playlists */
export function createPlaylist(data: Partial<Playlist>) {
  return request.post<void>('/admin/playlists', data)
}

/** 修改歌单，PUT /admin/playlists（只传 id + sortOrder 即调整排序） */
export function updatePlaylist(data: Partial<Playlist>) {
  return request.put<void>('/admin/playlists', data)
}

/** 删除歌单，DELETE /admin/playlists/{id}（歌单下的歌曲一并删除） */
export function deletePlaylist(id: number) {
  return request.delete<void>(`/admin/playlists/${id}`)
}

// ============ 管理端 /admin/songs ============

/** 后台歌曲分页，GET /admin/songs */
export function pageAdminSongs(params: SongQuery) {
  return request.get<PageResult<Song>>('/admin/songs', { params })
}

/** 新增歌曲，POST /admin/songs */
export function createSong(data: Partial<Song>) {
  return request.post<void>('/admin/songs', data)
}

/** 修改歌曲，PUT /admin/songs（只传 id + sortOrder 即调整排序） */
export function updateSong(data: Partial<Song>) {
  return request.put<void>('/admin/songs', data)
}

/** 删除歌曲，DELETE /admin/songs/{id} */
export function deleteSong(id: number) {
  return request.delete<void>(`/admin/songs/${id}`)
}
