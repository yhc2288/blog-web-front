import request from './request'
import type { Tag } from '@/types/blog'
import { mockTags, useMock } from './mock'

/** 全部标签 */
export async function fetchTags(): Promise<Tag[]> {
  if (await useMock()) return mockTags()
  return request.get('/tags')
}
