<template>
  <div class="admin-page">
    <div class="admin-page-head">
      <div>
        <h2 class="admin-page-title"><el-icon class="admin-title-icon"><Headset /></el-icon>音乐管理</h2>
        <p class="admin-page-desc">歌单与歌曲维护，游客端播放器默认取「启用且排序最靠前」的歌单</p>
      </div>
    </div>

    <el-card shadow="never">
      <el-tabs v-model="activeTab">
        <!-- ============ 歌单 ============ -->
        <el-tab-pane label="歌单" name="playlist">
          <div class="admin-filter">
            <el-input
              v-model="playlistQuery.keyword"
              placeholder="搜索歌单名称"
              clearable
              style="width: 220px"
              @keyup.enter="handlePlaylistSearch"
              @clear="handlePlaylistSearch"
            >
              <template #prefix><el-icon><Search /></el-icon></template>
            </el-input>
            <el-select
              v-model="playlistQuery.enabled"
              placeholder="全部状态"
              clearable
              style="width: 140px"
              @change="handlePlaylistSearch"
            >
              <el-option label="启用" :value="1" />
              <el-option label="停用" :value="0" />
            </el-select>
            <el-button type="primary" plain @click="handlePlaylistSearch">查询</el-button>
            <el-button @click="handlePlaylistReset">重置</el-button>
            <el-button type="primary" class="ml-auto" @click="openPlaylistCreate">
              <el-icon class="mr-1"><Plus /></el-icon>新增歌单
            </el-button>
          </div>

          <div class="admin-toolbar">
            <span class="text-sm text-gray-500">共 {{ playlistTotal }} 个歌单</span>
          </div>

          <el-table v-loading="playlistLoading" :data="playlists" row-key="id">
            <el-table-column label="封面" width="80">
              <template #default="{ row }">
                <el-image v-if="row.coverImage" :src="row.coverImage" fit="cover" class="music-cover" />
                <div v-else class="music-cover music-cover--empty">
                  <el-icon><Headset /></el-icon>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="歌单" min-width="200">
              <template #default="{ row }">
                <div class="music-name">{{ row.name }}</div>
                <div class="music-desc">{{ row.description || '暂无简介' }}</div>
              </template>
            </el-table-column>
            <el-table-column label="歌曲数" width="90">
              <template #default="{ row }">
                <el-button link type="primary" @click="openSongsOfPlaylist(row)">{{ row.songCount ?? 0 }} 首</el-button>
              </template>
            </el-table-column>
            <el-table-column label="排序" width="160">
              <template #default="{ row, $index }">
                <div class="sort-cell">
                  <el-input-number
                    v-model="row.sortOrder"
                    :min="0"
                    :max="9999"
                    size="small"
                    controls-position="right"
                    style="width: 100px"
                    @change="handlePlaylistSortChange(row)"
                  />
                  <el-button link title="上移" :disabled="$index === 0" @click="movePlaylist($index, -1)">
                    <el-icon><Top /></el-icon>
                  </el-button>
                  <el-button link title="下移" :disabled="$index === playlists.length - 1" @click="movePlaylist($index, 1)">
                    <el-icon><Bottom /></el-icon>
                  </el-button>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="启用" width="90">
              <template #default="{ row }">
                <el-switch
                  :model-value="row.enabled === 1"
                  @change="(val: boolean) => handlePlaylistEnabledChange(row, val)"
                />
              </template>
            </el-table-column>
            <el-table-column label="创建时间" width="170">
              <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
            </el-table-column>
            <el-table-column label="操作" width="130" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="openPlaylistEdit(row)">编辑</el-button>
                <el-button link type="danger" @click="handlePlaylistDelete(row)">删除</el-button>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty description="暂无歌单" :image-size="90" />
            </template>
          </el-table>

          <el-pagination
            v-model:current-page="playlistQuery.page"
            v-model:page-size="playlistQuery.pageSize"
            :total="playlistTotal"
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            @current-change="fetchPlaylists"
            @size-change="handlePlaylistSizeChange"
          />
        </el-tab-pane>

        <!-- ============ 歌曲 ============ -->
        <el-tab-pane label="歌曲" name="song">
          <div class="admin-filter">
            <el-input
              v-model="songQuery.keyword"
              placeholder="搜索歌曲 / 歌手"
              clearable
              style="width: 200px"
              @keyup.enter="handleSongSearch"
              @clear="handleSongSearch"
            >
              <template #prefix><el-icon><Search /></el-icon></template>
            </el-input>
            <el-select
              v-model="songQuery.playlistId"
              placeholder="全部歌单"
              clearable
              style="width: 180px"
              @change="handleSongSearch"
            >
              <el-option v-for="p in playlistOptions" :key="p.id" :label="p.name" :value="p.id" />
            </el-select>
            <el-button type="primary" plain @click="handleSongSearch">查询</el-button>
            <el-button @click="handleSongReset">重置</el-button>
            <el-button type="primary" class="ml-auto" :disabled="!playlistOptions.length" @click="openSongCreate">
              <el-icon class="mr-1"><Plus /></el-icon>新增歌曲
            </el-button>
          </div>

          <div class="admin-toolbar">
            <span class="text-sm text-gray-500">共 {{ songTotal }} 首歌曲</span>
          </div>

          <el-table v-loading="songLoading" :data="songs" row-key="id">
            <el-table-column label="封面" width="80">
              <template #default="{ row }">
                <el-image v-if="row.coverImage" :src="row.coverImage" fit="cover" class="music-cover" />
                <div v-else class="music-cover music-cover--empty">
                  <el-icon><Headset /></el-icon>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="歌曲" min-width="180">
              <template #default="{ row }">
                <div class="music-name">{{ row.title }}</div>
                <div class="music-desc">{{ row.audioUrl }}</div>
              </template>
            </el-table-column>
            <el-table-column label="歌手" width="130">
              <template #default="{ row }">{{ row.artist || '—' }}</template>
            </el-table-column>
            <el-table-column label="所属歌单" width="140">
              <template #default="{ row }">{{ row.playlistName || '—' }}</template>
            </el-table-column>
            <el-table-column label="时长" width="90">
              <template #default="{ row }">{{ formatDuration(row.duration) }}</template>
            </el-table-column>
            <el-table-column label="排序" width="160">
              <template #default="{ row, $index }">
                <div class="sort-cell">
                  <el-input-number
                    v-model="row.sortOrder"
                    :min="0"
                    :max="9999"
                    size="small"
                    controls-position="right"
                    style="width: 100px"
                    @change="handleSongSortChange(row)"
                  />
                  <el-button link title="上移" :disabled="$index === 0" @click="moveSong($index, -1)">
                    <el-icon><Top /></el-icon>
                  </el-button>
                  <el-button link title="下移" :disabled="$index === songs.length - 1" @click="moveSong($index, 1)">
                    <el-icon><Bottom /></el-icon>
                  </el-button>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="130" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="openSongEdit(row)">编辑</el-button>
                <el-button link type="danger" @click="handleSongDelete(row)">删除</el-button>
              </template>
            </el-table-column>
            <template #empty>
              <el-empty description="暂无歌曲" :image-size="90" />
            </template>
          </el-table>

          <el-pagination
            v-model:current-page="songQuery.page"
            v-model:page-size="songQuery.pageSize"
            :total="songTotal"
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            @current-change="fetchSongs"
            @size-change="handleSongSizeChange"
          />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- ============ 歌单表单 ============ -->
    <el-dialog
      v-model="playlistDialogVisible"
      :title="playlistEditingId ? '编辑歌单' : '新增歌单'"
      width="540px"
      @closed="resetPlaylistForm"
    >
      <el-form ref="playlistFormRef" :model="playlistForm" :rules="playlistRules" label-width="88px">
        <el-form-item label="歌单名称" prop="name">
          <el-input v-model="playlistForm.name" maxlength="100" show-word-limit placeholder="例如：深夜代码" />
        </el-form-item>
        <el-form-item label="歌单简介" prop="description">
          <el-input
            v-model="playlistForm.description"
            type="textarea"
            :rows="3"
            maxlength="500"
            show-word-limit
            placeholder="简单介绍这个歌单（可选）"
          />
        </el-form-item>
        <el-form-item label="歌单封面">
          <el-upload
            class="cover-upload"
            :show-file-list="false"
            :http-request="handlePlaylistCoverUpload"
            accept="image/*"
          >
            <div v-if="playlistForm.coverImage" class="cover-preview">
              <img :src="playlistForm.coverImage" alt="封面" />
              <span class="cover-mask">更换封面</span>
            </div>
            <div v-else class="cover-empty">
              <el-icon :size="20"><Plus /></el-icon>
              <span>上传封面</span>
            </div>
          </el-upload>
          <el-input
            v-model="playlistForm.coverImage"
            placeholder="也可直接填写封面图片 URL"
            clearable
            class="cover-url"
          />
        </el-form-item>
        <el-form-item label="排序值" prop="sortOrder">
          <el-input-number v-model="playlistForm.sortOrder" :min="0" :max="9999" controls-position="right" />
          <span class="sort-tip">数值越小越靠前，游客端取排序最靠前的启用歌单</span>
        </el-form-item>
        <el-form-item label="是否启用">
          <el-switch v-model="playlistForm.enabled" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="playlistDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="playlistSaving" @click="handlePlaylistSubmit">保存</el-button>
      </template>
    </el-dialog>

    <!-- ============ 歌曲表单 ============ -->
    <el-dialog
      v-model="songDialogVisible"
      :title="songEditingId ? '编辑歌曲' : '新增歌曲'"
      width="560px"
      @closed="resetSongForm"
    >
      <el-form ref="songFormRef" :model="songForm" :rules="songRules" label-width="88px">
        <el-form-item label="所属歌单" prop="playlistId">
          <el-select v-model="songForm.playlistId" placeholder="请选择歌单" style="width: 100%">
            <el-option v-for="p in playlistOptions" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="歌曲标题" prop="title">
          <el-input v-model="songForm.title" maxlength="100" placeholder="例如：星尘" />
        </el-form-item>
        <el-form-item label="歌手" prop="artist">
          <el-input v-model="songForm.artist" maxlength="100" placeholder="例如：Nova Studio" />
        </el-form-item>
        <el-form-item label="音频地址" prop="audioUrl">
          <div class="audio-field">
            <el-input v-model="songForm.audioUrl" placeholder="https://... 或 /audio/song.mp3" clearable />
            <el-upload :show-file-list="false" :http-request="handleAudioUpload" accept="audio/*">
              <el-button :loading="audioUploading">
                <el-icon class="mr-1"><Upload /></el-icon>上传音频
              </el-button>
            </el-upload>
          </div>
          <div class="field-tip">优先填写可直接访问的音频 URL；OSS 配置好后也可直接上传</div>
        </el-form-item>
        <el-form-item label="封面">
          <el-upload
            class="cover-upload"
            :show-file-list="false"
            :http-request="handleSongCoverUpload"
            accept="image/*"
          >
            <div v-if="songForm.coverImage" class="cover-preview">
              <img :src="songForm.coverImage" alt="封面" />
              <span class="cover-mask">更换封面</span>
            </div>
            <div v-else class="cover-empty">
              <el-icon :size="20"><Plus /></el-icon>
              <span>上传封面</span>
            </div>
          </el-upload>
          <el-input v-model="songForm.coverImage" placeholder="也可直接填写封面图片 URL" clearable class="cover-url" />
        </el-form-item>
        <el-form-item label="时长(秒)" prop="duration">
          <el-input-number v-model="songForm.duration" :min="0" :max="86400" controls-position="right" />
          <span class="sort-tip">填 0 时播放器会按实际音频自动识别</span>
        </el-form-item>
        <el-form-item label="排序值" prop="sortOrder">
          <el-input-number v-model="songForm.sortOrder" :min="0" :max="9999" controls-position="right" />
          <span class="sort-tip">数值越小越靠前</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="songDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="songSaving" @click="handleSongSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules, UploadRequestOptions } from 'element-plus'
import {
  createPlaylist,
  createSong,
  deletePlaylist,
  deleteSong,
  listAllPlaylists,
  pageAdminPlaylists,
  pageAdminSongs,
  updatePlaylist,
  updateSong,
} from '@/api/music'
import { uploadFile } from '@/api/uploads'
import type { Playlist, Song } from '@/types/blog'
import { formatDateTime } from '@/utils/format'

const activeTab = ref<'playlist' | 'song'>('playlist')

// ==================== 歌单 ====================
const playlistLoading = ref(false)
const playlistSaving = ref(false)
const playlists = ref<Playlist[]>([])
const playlistTotal = ref(0)
const playlistOptions = ref<Playlist[]>([])
const playlistDialogVisible = ref(false)
const playlistEditingId = ref<number | null>(null)
const playlistFormRef = ref<FormInstance>()

const playlistQuery = reactive({
  page: 1,
  pageSize: 10,
  keyword: '',
  enabled: undefined as number | undefined,
})

const playlistForm = reactive({
  name: '',
  description: '',
  coverImage: '',
  sortOrder: 0,
  enabled: 1,
})

const playlistRules: FormRules = {
  name: [{ required: true, message: '请输入歌单名称', trigger: 'blur' }],
}

async function fetchPlaylists() {
  playlistLoading.value = true
  try {
    const data = await pageAdminPlaylists({
      page: playlistQuery.page,
      pageSize: playlistQuery.pageSize,
      keyword: playlistQuery.keyword || undefined,
      enabled: playlistQuery.enabled ?? undefined,
    })
    playlists.value = data.rows
    playlistTotal.value = data.total
  } finally {
    playlistLoading.value = false
  }
}

async function fetchPlaylistOptions() {
  playlistOptions.value = await listAllPlaylists()
}

function handlePlaylistSearch() {
  playlistQuery.page = 1
  fetchPlaylists()
}

function handlePlaylistReset() {
  playlistQuery.keyword = ''
  playlistQuery.enabled = undefined
  handlePlaylistSearch()
}

function handlePlaylistSizeChange() {
  playlistQuery.page = 1
  fetchPlaylists()
}

function openPlaylistCreate() {
  playlistEditingId.value = null
  playlistForm.name = ''
  playlistForm.description = ''
  playlistForm.coverImage = ''
  playlistForm.sortOrder = 0
  playlistForm.enabled = 1
  playlistDialogVisible.value = true
}

function openPlaylistEdit(row: Playlist) {
  playlistEditingId.value = row.id
  playlistForm.name = row.name
  playlistForm.description = row.description ?? ''
  playlistForm.coverImage = row.coverImage ?? ''
  playlistForm.sortOrder = row.sortOrder ?? 0
  playlistForm.enabled = row.enabled ?? 1
  playlistDialogVisible.value = true
}

function resetPlaylistForm() {
  playlistFormRef.value?.clearValidate()
  playlistEditingId.value = null
}

async function handlePlaylistCoverUpload(options: UploadRequestOptions) {
  playlistForm.coverImage = await uploadFile(options.file as File)
  ElMessage.success('封面上传成功')
}

async function handlePlaylistSubmit() {
  if (!playlistFormRef.value) return
  try {
    await playlistFormRef.value.validate()
  } catch {
    return
  }
  playlistSaving.value = true
  try {
    if (playlistEditingId.value) {
      await updatePlaylist({ id: playlistEditingId.value, ...playlistForm })
      ElMessage.success('歌单已更新')
    } else {
      await createPlaylist({ ...playlistForm })
      ElMessage.success('歌单已新增')
    }
    playlistDialogVisible.value = false
    await Promise.all([fetchPlaylists(), fetchPlaylistOptions()])
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  } finally {
    playlistSaving.value = false
  }
}

/** 列表内直接调整排序：只提交 id + sortOrder */
async function handlePlaylistSortChange(row: Playlist) {
  try {
    await updatePlaylist({ id: row.id, sortOrder: row.sortOrder ?? 0 })
    ElMessage.success('排序已更新')
    fetchPlaylists()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

/** 启用状态切换 */
async function handlePlaylistEnabledChange(row: Playlist, enabled: boolean) {
  try {
    await updatePlaylist({ id: row.id, enabled: enabled ? 1 : 0 })
    ElMessage.success(enabled ? '歌单已启用' : '歌单已停用')
    fetchPlaylists()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

/** 与相邻行交换位置：按移动后的先后重新生成两行的排序值（排序值相同时也能生效） */
async function movePlaylist(index: number, step: number) {
  const target = index + step
  if (target < 0 || target >= playlists.value.length) return
  const current = playlists.value[index]
  const neighbour = playlists.value[target]
  const base = Math.min(current.sortOrder ?? index, neighbour.sortOrder ?? target, index, target)
  const currentSort = step < 0 ? base : base + 1
  const neighbourSort = step < 0 ? base + 1 : base
  try {
    await updatePlaylist({ id: current.id, sortOrder: currentSort })
    await updatePlaylist({ id: neighbour.id, sortOrder: neighbourSort })
    fetchPlaylists()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

async function handlePlaylistDelete(row: Playlist) {
  try {
    await ElMessageBox.confirm(
      `确定删除歌单「${row.name}」吗？歌单下的 ${row.songCount ?? 0} 首歌曲会一并删除。`,
      '删除歌单',
      { type: 'warning', confirmButtonText: '删除', cancelButtonText: '取消' },
    )
  } catch {
    return
  }
  try {
    await deletePlaylist(row.id)
    ElMessage.success('删除成功')
    await Promise.all([fetchPlaylists(), fetchPlaylistOptions()])
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

/** 从歌单行跳转到该歌单的歌曲列表 */
function openSongsOfPlaylist(row: Playlist) {
  activeTab.value = 'song'
  songQuery.playlistId = row.id
  handleSongSearch()
}

// ==================== 歌曲 ====================
const songLoading = ref(false)
const songSaving = ref(false)
const audioUploading = ref(false)
const songs = ref<Song[]>([])
const songTotal = ref(0)
const songDialogVisible = ref(false)
const songEditingId = ref<number | null>(null)
const songFormRef = ref<FormInstance>()

const songQuery = reactive({
  page: 1,
  pageSize: 10,
  keyword: '',
  playlistId: undefined as number | undefined,
})

const songForm = reactive({
  playlistId: undefined as number | undefined,
  title: '',
  artist: '',
  coverImage: '',
  audioUrl: '',
  duration: 0,
  sortOrder: 0,
})

const songRules: FormRules = {
  playlistId: [{ required: true, message: '请选择所属歌单', trigger: 'change' }],
  title: [{ required: true, message: '请输入歌曲标题', trigger: 'blur' }],
  audioUrl: [{ required: true, message: '请填写音频地址或上传音频', trigger: 'blur' }],
}

async function fetchSongs() {
  songLoading.value = true
  try {
    const data = await pageAdminSongs({
      page: songQuery.page,
      pageSize: songQuery.pageSize,
      keyword: songQuery.keyword || undefined,
      playlistId: songQuery.playlistId ?? undefined,
    })
    songs.value = data.rows
    songTotal.value = data.total
  } finally {
    songLoading.value = false
  }
}

function handleSongSearch() {
  songQuery.page = 1
  fetchSongs()
}

function handleSongReset() {
  songQuery.keyword = ''
  songQuery.playlistId = undefined
  handleSongSearch()
}

function handleSongSizeChange() {
  songQuery.page = 1
  fetchSongs()
}

function openSongCreate() {
  songEditingId.value = null
  songForm.playlistId = songQuery.playlistId ?? playlistOptions.value[0]?.id
  songForm.title = ''
  songForm.artist = ''
  songForm.coverImage = ''
  songForm.audioUrl = ''
  songForm.duration = 0
  songForm.sortOrder = 0
  songDialogVisible.value = true
}

function openSongEdit(row: Song) {
  songEditingId.value = row.id
  songForm.playlistId = row.playlistId
  songForm.title = row.title
  songForm.artist = row.artist ?? ''
  songForm.coverImage = row.coverImage ?? ''
  songForm.audioUrl = row.audioUrl
  songForm.duration = row.duration ?? 0
  songForm.sortOrder = row.sortOrder ?? 0
  songDialogVisible.value = true
}

function resetSongForm() {
  songFormRef.value?.clearValidate()
  songEditingId.value = null
  audioUploading.value = false
}

async function handleAudioUpload(options: UploadRequestOptions) {
  audioUploading.value = true
  try {
    songForm.audioUrl = await uploadFile(options.file as File)
    ElMessage.success('音频上传成功')
  } finally {
    audioUploading.value = false
  }
}

async function handleSongCoverUpload(options: UploadRequestOptions) {
  songForm.coverImage = await uploadFile(options.file as File)
  ElMessage.success('封面上传成功')
}

async function handleSongSubmit() {
  if (!songFormRef.value) return
  try {
    await songFormRef.value.validate()
  } catch {
    return
  }
  songSaving.value = true
  try {
    if (songEditingId.value) {
      await updateSong({ id: songEditingId.value, ...songForm })
      ElMessage.success('歌曲已更新')
    } else {
      await createSong({ ...songForm })
      ElMessage.success('歌曲已新增')
    }
    songDialogVisible.value = false
    await Promise.all([fetchSongs(), fetchPlaylistOptions()])
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  } finally {
    songSaving.value = false
  }
}

async function handleSongSortChange(row: Song) {
  try {
    await updateSong({ id: row.id, sortOrder: row.sortOrder ?? 0 })
    ElMessage.success('排序已更新')
    fetchSongs()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

async function moveSong(index: number, step: number) {
  const target = index + step
  if (target < 0 || target >= songs.value.length) return
  const current = songs.value[index]
  const neighbour = songs.value[target]
  const base = Math.min(current.sortOrder ?? index, neighbour.sortOrder ?? target, index, target)
  const currentSort = step < 0 ? base : base + 1
  const neighbourSort = step < 0 ? base + 1 : base
  try {
    await updateSong({ id: current.id, sortOrder: currentSort })
    await updateSong({ id: neighbour.id, sortOrder: neighbourSort })
    fetchSongs()
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

async function handleSongDelete(row: Song) {
  try {
    await ElMessageBox.confirm(`确定删除歌曲「${row.title}」吗？`, '删除歌曲', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消',
    })
  } catch {
    return
  }
  try {
    await deleteSong(row.id)
    ElMessage.success('删除成功')
    await Promise.all([fetchSongs(), fetchPlaylistOptions()])
  } catch {
    /* 错误提示已由响应拦截器统一处理 */
  }
}

/** 秒 → mm:ss */
function formatDuration(duration?: number) {
  if (!duration) return '—'
  const m = Math.floor(duration / 60)
  const s = Math.floor(duration % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

onMounted(async () => {
  await Promise.all([fetchPlaylists(), fetchPlaylistOptions(), fetchSongs()])
})
</script>

<style scoped>
.ml-auto {
  margin-left: auto;
}
.music-cover {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  flex-shrink: 0;
}
.music-cover--empty {
  background: linear-gradient(135deg, #ede9fe, #fce7f3);
  color: #a78bfa;
  display: flex;
  align-items: center;
  justify-content: center;
}
.music-name {
  font-size: 13.5px;
  font-weight: 600;
  color: #3b2f55;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.music-desc {
  font-size: 12px;
  color: #9a8fb2;
  margin-top: 3px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 380px;
}
.sort-cell {
  display: flex;
  align-items: center;
  gap: 2px;
}
.cover-upload {
  width: 100%;
}
.cover-upload :deep(.el-upload) {
  width: 100%;
  border-radius: 12px;
  overflow: hidden;
}
.cover-empty,
.cover-preview {
  width: 100%;
  height: 110px;
  border-radius: 12px;
  border: 1px dashed #d8cdea;
  background: #faf7ff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: #9a86c4;
  font-size: 12.5px;
  transition: all 0.18s;
}
.cover-empty:hover {
  border-color: #b69ae8;
  color: #7c5ac0;
  background: #f5efff;
}
.cover-preview {
  position: relative;
  border-style: solid;
  border-color: #eee7f8;
}
.cover-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.cover-mask {
  position: absolute;
  inset: 0;
  background: rgba(59, 43, 85, 0.45);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12.5px;
  opacity: 0;
  transition: opacity 0.18s;
}
.cover-preview:hover .cover-mask {
  opacity: 1;
}
.cover-url {
  margin-top: 8px;
}
.audio-field {
  display: flex;
  gap: 8px;
  width: 100%;
}
.field-tip {
  font-size: 12px;
  color: #9a8fb2;
  margin-top: 4px;
  line-height: 1.4;
}
.sort-tip {
  margin-left: 10px;
  font-size: 12px;
  color: #9a8fb2;
}
</style>
