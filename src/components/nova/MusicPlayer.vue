<template>
  <div class="nova-player">
    <audio
      ref="audioRef"
      preload="metadata"
      @timeupdate="handleTimeUpdate"
      @loadedmetadata="handleLoadedMetadata"
      @play="playing = true"
      @pause="playing = false"
      @ended="handleEnded"
      @error="handleAudioError"
    ></audio>

    <div class="nova-player-cover">
      <img v-if="current?.coverImage" :src="current.coverImage" alt="" />
      <Music2 v-else :size="13" />
    </div>

    <div class="nova-player-info">
      <div class="nova-player-title" :title="current?.title">
        {{ current?.title || '暂无歌曲' }}
      </div>
      <div class="nova-player-artist" :title="current?.artist">
        {{ current?.artist || '在后台音乐管理中配置歌单' }}
      </div>
    </div>

    <div class="nova-player-ctrl">
      <span
        class="nova-player-btn"
        :class="{ 'is-active': random }"
        title="随机播放"
        @click="toggleRandom"
      >
        <Shuffle :size="13" />
      </span>
      <span class="nova-player-btn" title="上一首" @click="playPrev">
        <SkipBack :size="13" />
      </span>
      <span class="nova-player-play" :title="playing ? '暂停' : '播放'" @click="togglePlay">
        <Pause v-if="playing" :size="12" fill="currentColor" />
        <Play v-else :size="12" fill="currentColor" />
      </span>
      <span class="nova-player-btn" title="下一首" @click="playNext()">
        <SkipForward :size="13" />
      </span>
      <span
        class="nova-player-btn"
        :class="{ 'is-active': loopMode !== 'off' }"
        :title="loopTip"
        @click="cycleLoopMode"
      >
        <Repeat1 v-if="loopMode === 'one'" :size="13" />
        <Repeat v-else :size="13" />
      </span>
    </div>

    <!-- 进度条：按下即定位，拖动实时预览，松手后跳转 -->
    <div ref="progressRef" class="nova-progress" @pointerdown="startProgressDrag">
      <div class="nova-progress-fill" :style="{ width: `${progressPercent}%` }"></div>
      <span class="nova-progress-thumb" :style="{ left: `${progressPercent}%` }"></span>
    </div>
    <div class="nova-player-time">
      {{ formatTime(progressTime) }} / {{ formatTime(displayDuration) }}
    </div>

    <div class="nova-player-extra">
      <span class="nova-player-btn" :title="volumeIconTip" @click="toggleMute">
        <VolumeX v-if="muted || volume === 0" :size="13" />
        <Volume1 v-else-if="volume < 0.5" :size="13" />
        <Volume2 v-else :size="13" />
      </span>
      <div ref="volumeRef" class="nova-volume" title="拖动调整音量" @pointerdown="startVolumeDrag">
        <div class="nova-volume-fill" :style="{ width: `${volumePercent}%` }"></div>
      </div>
      <span
        class="nova-player-btn"
        :class="{ 'is-active': listOpen }"
        title="播放列表"
        @click="listOpen = !listOpen"
      >
        <ListMusic :size="13" />
      </span>
      <span class="nova-player-btn" title="音乐" @click="scrollToTop">
        <AudioLines :size="13" />
      </span>
    </div>

    <transition name="nova-pop">
      <div v-if="listOpen" class="nova-player-pop">
        <div class="nova-player-pop-head">
          <span class="nova-player-pop-title">{{ playlistName || '播放列表' }}</span>
          <span class="nova-player-pop-count">{{ songs.length }} 首</span>
        </div>
        <div v-if="songs.length" class="nova-player-pop-list">
          <div
            v-for="(song, index) in songs"
            :key="song.id"
            class="nova-player-pop-item"
            :class="{ 'is-active': index === currentIndex }"
            @click="playAt(index)"
          >
            <span class="nova-player-pop-index">
              <AudioLines v-if="index === currentIndex && playing" :size="11" />
              <template v-else>{{ index + 1 }}</template>
            </span>
            <span class="nova-player-pop-text">
              <span class="nova-player-pop-name">{{ song.title }}</span>
              <span class="nova-player-pop-artist">{{ song.artist || '未知歌手' }}</span>
            </span>
            <span class="nova-player-pop-duration">{{ formatTime(song.duration) }}</span>
          </div>
        </div>
        <div v-else class="nova-player-pop-empty">歌单里还没有歌曲</div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import {
  Music2, Shuffle, SkipBack, Play, Pause, SkipForward, Repeat, Repeat1,
  Volume2, Volume1, VolumeX, ListMusic, AudioLines,
} from 'lucide-vue-next'
import { fetchDefaultPlaylist } from '@/api/music'
import type { Song } from '@/types/blog'

/** 刷新后恢复的播放状态（只恢复选择与音量，不自动播放，遵守浏览器自动播放策略） */
const STORAGE_KEY = 'nova-music-prefs'
type LoopMode = 'all' | 'one' | 'off'

interface MusicPrefs {
  songId?: number
  time?: number
  volume?: number
  muted?: boolean
  random?: boolean
  loop?: LoopMode
}

const audioRef = ref<HTMLAudioElement>()
const progressRef = ref<HTMLElement>()
const volumeRef = ref<HTMLElement>()

const songs = ref<Song[]>([])
const playlistName = ref('')
const currentIndex = ref(-1)
const playing = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const dragging = ref(false)
const dragTime = ref(0)
const volume = ref(0.7)
const muted = ref(false)
const random = ref(false)
const loopMode = ref<LoopMode>('all')
const listOpen = ref(false)

// 需要恢复到的播放位置（仅在恢复上次歌曲时使用一次）
let restoreTime = 0
let lastSavedAt = 0

const current = computed<Song | null>(() => songs.value[currentIndex.value] ?? null)
const displayDuration = computed(() => duration.value || current.value?.duration || 0)
const progressTime = computed(() => (dragging.value ? dragTime.value : currentTime.value))
const progressPercent = computed(() => {
  if (!displayDuration.value) return 0
  return Math.min(100, (progressTime.value / displayDuration.value) * 100)
})
const volumePercent = computed(() => (muted.value ? 0 : Math.round(volume.value * 100)))
const loopTip = computed(() =>
  loopMode.value === 'one' ? '单曲循环' : loopMode.value === 'all' ? '列表循环' : '顺序播放（不循环）',
)
const volumeIconTip = computed(() => (muted.value ? '取消静音' : '静音'))

// ============ 状态记忆 ============
function readPrefs(): MusicPrefs {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as MusicPrefs
  } catch {
    return {}
  }
}

function savePrefs() {
  const prefs: MusicPrefs = {
    songId: current.value?.id,
    time: audioRef.value?.currentTime ?? currentTime.value,
    volume: volume.value,
    muted: muted.value,
    random: random.value,
    loop: loopMode.value,
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    /* 隐私模式下 localStorage 不可用时忽略 */
  }
}

// ============ 音频控制 ============
function applyVolume() {
  const audio = audioRef.value
  if (!audio) return
  audio.volume = muted.value ? 0 : volume.value
}

function loadCurrent() {
  const audio = audioRef.value
  const song = current.value
  if (!audio || !song) return
  audio.src = song.audioUrl
  audio.load()
  currentTime.value = 0
  duration.value = 0
}

async function togglePlay() {
  const audio = audioRef.value
  if (!audio || !current.value) return
  if (audio.paused) {
    try {
      await audio.play()
    } catch {
      // 浏览器拦截或音频地址不可用时保持暂停，避免界面与真实状态不一致
      playing.value = false
    }
  } else {
    audio.pause()
  }
}

function playAt(index: number) {
  if (index < 0 || index >= songs.value.length) return
  if (index === currentIndex.value) {
    togglePlay()
    return
  }
  restoreTime = 0
  currentIndex.value = index
  // 先切换音频源再播放；用户点击属于真实交互，可以直接播放
  loadCurrent()
  void audioRef.value?.play().catch(() => (playing.value = false))
}

function pickRandomIndex() {
  if (songs.value.length <= 1) return currentIndex.value
  let next = currentIndex.value
  while (next === currentIndex.value) {
    next = Math.floor(Math.random() * songs.value.length)
  }
  return next
}

/** auto 为 true 表示当前歌曲自然播完后的自动切换 */
function playNext(auto = false) {
  if (!songs.value.length) return
  if (random.value) {
    playAt(pickRandomIndex())
    return
  }
  const nextIndex = currentIndex.value + 1
  if (nextIndex < songs.value.length) {
    playAt(nextIndex)
    return
  }
  // 已是最后一首
  if (auto && loopMode.value === 'off') {
    playing.value = false
    return
  }
  playAt(0)
}

function playPrev() {
  const audio = audioRef.value
  if (!audio || !songs.value.length) return
  // 播放超过 3 秒时，上一首先回到本曲开头
  if (audio.currentTime > 3) {
    audio.currentTime = 0
    return
  }
  if (random.value) {
    playAt(pickRandomIndex())
    return
  }
  if (currentIndex.value > 0) {
    playAt(currentIndex.value - 1)
  } else {
    playAt(songs.value.length - 1)
  }
}

function handleEnded() {
  if (loopMode.value === 'one' && !random.value) {
    const audio = audioRef.value
    if (audio) {
      audio.currentTime = 0
      void audio.play().catch(() => (playing.value = false))
    }
    return
  }
  playNext(true)
}

function toggleRandom() {
  random.value = !random.value
  savePrefs()
}

function cycleLoopMode() {
  loopMode.value = loopMode.value === 'all' ? 'one' : loopMode.value === 'one' ? 'off' : 'all'
  savePrefs()
}

function toggleMute() {
  muted.value = !muted.value
  applyVolume()
  savePrefs()
}

function handleTimeUpdate() {
  const audio = audioRef.value
  if (!audio) return
  currentTime.value = audio.currentTime
  // 每 2 秒记录一次进度，刷新后可续播
  const now = Date.now()
  if (now - lastSavedAt > 2000) {
    lastSavedAt = now
    savePrefs()
  }
}

function handleLoadedMetadata() {
  const audio = audioRef.value
  if (!audio) return
  duration.value = Number.isFinite(audio.duration) ? audio.duration : 0
  if (restoreTime > 0 && restoreTime < (duration.value || Infinity)) {
    audio.currentTime = restoreTime
    currentTime.value = restoreTime
  }
  restoreTime = 0
  applyVolume()
}

function handleAudioError() {
  // 音频地址不可用时不自动跳过，避免连续报错刷屏
  playing.value = false
}

// ============ 进度 / 音量拖动 ============
function ratioFromEvent(event: PointerEvent, el?: HTMLElement) {
  if (!el) return 0
  const rect = el.getBoundingClientRect()
  if (!rect.width) return 0
  return Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
}

function startProgressDrag(event: PointerEvent) {
  const audio = audioRef.value
  if (!audio || !current.value || !displayDuration.value) return
  dragging.value = true
  dragTime.value = ratioFromEvent(event, progressRef.value) * displayDuration.value
  window.addEventListener('pointermove', onProgressDragMove)
  window.addEventListener('pointerup', stopProgressDrag)
}

function onProgressDragMove(event: PointerEvent) {
  if (!dragging.value) return
  dragTime.value = ratioFromEvent(event, progressRef.value) * displayDuration.value
}

function stopProgressDrag() {
  window.removeEventListener('pointermove', onProgressDragMove)
  window.removeEventListener('pointerup', stopProgressDrag)
  if (!dragging.value) return
  dragging.value = false
  const audio = audioRef.value
  if (audio) {
    audio.currentTime = dragTime.value
    currentTime.value = dragTime.value
  }
  savePrefs()
}

function startVolumeDrag(event: PointerEvent) {
  const audio = audioRef.value
  if (!audio) return
  const ratio = ratioFromEvent(event, volumeRef.value)
  volume.value = ratio
  muted.value = ratio === 0
  applyVolume()
  window.addEventListener('pointermove', onVolumeDragMove)
  window.addEventListener('pointerup', stopVolumeDrag)
}

function onVolumeDragMove(event: PointerEvent) {
  const ratio = ratioFromEvent(event, volumeRef.value)
  volume.value = ratio
  muted.value = ratio === 0
  applyVolume()
}

function stopVolumeDrag() {
  window.removeEventListener('pointermove', onVolumeDragMove)
  window.removeEventListener('pointerup', stopVolumeDrag)
  savePrefs()
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// ============ 时间格式化 ============
function formatTime(seconds?: number) {
  const total = Math.max(0, Math.floor(seconds || 0))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

// 切换歌曲时同步音频源由 playAt 等操作显式调用 loadCurrent，这里不再重复 watch

onMounted(async () => {
  const prefs = readPrefs()
  volume.value = typeof prefs.volume === 'number' ? prefs.volume : 0.7
  muted.value = Boolean(prefs.muted)
  random.value = Boolean(prefs.random)
  loopMode.value = prefs.loop ?? 'all'
  applyVolume()

  try {
    const playlist = await fetchDefaultPlaylist()
    if (playlist?.songs?.length) {
      playlistName.value = playlist.name
      songs.value = playlist.songs.filter((song) => Boolean(song.audioUrl))
      const restored = songs.value.findIndex((song) => song.id === prefs.songId)
      currentIndex.value = restored >= 0 ? restored : 0
      if (restored >= 0 && prefs.time) {
        restoreTime = prefs.time
      }
      // 恢复上次选中的歌曲但不自动播放，避免被浏览器拦截
      loadCurrent()
    }
  } catch {
    // 后端不可用时保持空状态，不阻塞页面
    songs.value = []
  }
  applyVolume()
  // 关闭或刷新页面时补一次保存，保证进度不丢
  window.addEventListener('pagehide', savePrefs)
})

onBeforeUnmount(() => {
  savePrefs()
  window.removeEventListener('pagehide', savePrefs)
  window.removeEventListener('pointermove', onProgressDragMove)
  window.removeEventListener('pointerup', stopProgressDrag)
  window.removeEventListener('pointermove', onVolumeDragMove)
  window.removeEventListener('pointerup', stopVolumeDrag)
})
</script>
