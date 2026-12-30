import { reactive } from 'vue'

/** 分类的轻量信息（不含图标组件，供右侧面板等非 3D 组件使用） */
export interface NovaCategoryLite {
  id: number
  name: string
  count: number
}

/**
 * 首页 3D 螺旋分类 与 右侧精选面板 之间的共享状态。
 * hovered：鼠标悬停（预览，面板临时切换）
 * selected：点击锁定（镜头推进 + 面板锁定该分类）
 */
export const novaCategoryState = reactive<{
  hovered: NovaCategoryLite | null
  selected: NovaCategoryLite | null
}>({
  hovered: null,
  selected: null,
})

export function toLite(c: NovaCategoryLite): NovaCategoryLite {
  return { id: c.id, name: c.name, count: c.count }
}
