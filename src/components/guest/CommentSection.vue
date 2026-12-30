<template>
  <section class="cs g-glass">
    <div class="cs-head">
      <MessageCircle :size="14" />
      <span>评论</span>
      <span class="cs-count">{{ comments.length }}</span>
    </div>

    <div v-if="loading" class="cs-tip">评论加载中…</div>
    <div v-else-if="!comments.length" class="cs-tip">还没有评论，来说点什么吧。</div>
    <ul v-else class="cs-list">
      <li v-for="c in comments" :key="c.id" class="cs-item">
        <div class="cs-avatar">{{ c.nickname.slice(0, 1).toUpperCase() }}</div>
        <div class="cs-main">
          <div class="cs-row">
            <span class="cs-name">{{ c.nickname }}</span>
            <span class="cs-time">{{ format(c.createTime) }}</span>
          </div>
          <p class="cs-content">{{ c.content }}</p>
        </div>
      </li>
    </ul>

    <form class="cs-form" @submit.prevent="submit">
      <div class="cs-fields">
        <input v-model.trim="nickname" class="cs-input" maxlength="20" placeholder="昵称（必填）" />
        <input v-model.trim="email" class="cs-input" maxlength="60" placeholder="邮箱（可选，不公开）" />
      </div>
      <textarea v-model.trim="content" class="cs-textarea" rows="3" maxlength="500" placeholder="写下你的想法…" />
      <div class="cs-actions">
        <span v-if="notice" class="cs-notice" :class="{ error: noticeError }">{{ notice }}</span>
        <button class="g-btn primary" type="submit" :disabled="sending">
          {{ sending ? '提交中…' : '发表评论' }}
        </button>
      </div>
    </form>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { MessageCircle } from 'lucide-vue-next'
import dayjs from 'dayjs'
import type { Comment } from '@/types/blog'
import { createComment, fetchComments } from '@/api/comments'

const props = defineProps<{ articleId: number }>()

const comments = ref<Comment[]>([])
const loading = ref(true)
const sending = ref(false)
const nickname = ref('')
const email = ref('')
const content = ref('')
const notice = ref('')
const noticeError = ref(false)

function format(time: string) {
  return time ? dayjs(time).format('YYYY-MM-DD HH:mm') : ''
}

async function load() {
  loading.value = true
  try {
    comments.value = await fetchComments(props.articleId)
  } catch {
    comments.value = []
  } finally {
    loading.value = false
  }
}

async function submit() {
  notice.value = ''
  noticeError.value = false
  if (!nickname.value) {
    notice.value = '请先填写昵称'
    noticeError.value = true
    return
  }
  if (!content.value) {
    notice.value = '评论内容不能为空'
    noticeError.value = true
    return
  }
  sending.value = true
  try {
    await createComment({
      articleId: props.articleId,
      nickname: nickname.value,
      email: email.value || undefined,
      content: content.value,
    })
    content.value = ''
    notice.value = '评论已提交，审核通过后会显示在这里'
  } catch {
    notice.value = '提交失败，请稍后再试'
    noticeError.value = true
  } finally {
    sending.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.cs { padding: 16px 18px 18px; display: flex; flex-direction: column; gap: 12px; }
.cs-head { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700; color: #3b2f63; }
.cs-head svg { color: #a45fdc; }
.cs-count {
  margin-left: 4px;
  padding: 1px 7px;
  border-radius: 999px;
  font-size: 10px;
  color: #8b4fc0;
  background: rgba(192, 132, 252, 0.16);
}
.cs-tip { font-size: 12px; color: #8e7cb8; padding: 6px 0; }
.cs-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 12px; }
.cs-item { display: flex; gap: 10px; }
.cs-avatar {
  width: 30px; height: 30px; flex-shrink: 0;
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; font-weight: 700; color: #fff;
  background: linear-gradient(135deg, #c084fc, #f9a8d4);
}
.cs-main { flex: 1; min-width: 0; }
.cs-row { display: flex; align-items: baseline; gap: 8px; }
.cs-name { font-size: 12px; font-weight: 700; color: #4a3c73; }
.cs-time { font-size: 10px; color: #a99ec4; }
.cs-content { margin: 3px 0 0; font-size: 12.5px; color: #5b4a86; line-height: 1.7; word-break: break-word; }
.cs-form { display: flex; flex-direction: column; gap: 8px; margin-top: 2px; }
.cs-fields { display: flex; gap: 8px; flex-wrap: wrap; }
.cs-input, .cs-textarea {
  font: inherit;
  font-size: 12px;
  color: #3b2f63;
  background: rgba(255, 255, 255, 0.62);
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 10px;
  padding: 8px 11px;
  outline: 0;
}
.cs-input { flex: 1; min-width: 140px; }
.cs-textarea { width: 100%; resize: vertical; line-height: 1.7; }
.cs-input:focus, .cs-textarea:focus { border-color: rgba(192, 132, 252, 0.65); }
.cs-actions { display: flex; align-items: center; justify-content: flex-end; gap: 10px; }
.cs-notice { font-size: 11.5px; color: #6b5996; }
.cs-notice.error { color: #d9534f; }
</style>
