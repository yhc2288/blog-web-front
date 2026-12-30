/** 把后端返回的 LocalDateTime（2026-12-30T12:34:56）格式化为 2026-12-30 12:34:56 */
export function formatDateTime(value?: string | null): string {
  if (!value) return '—'
  return value.replace('T', ' ').slice(0, 19)
}
