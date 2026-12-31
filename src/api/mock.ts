/**
 * 本地 mock 数据：后端（localhost:8082）未启动时仍能完整预览页面。
 * - 显式开启：VITE_USE_MOCK=true
 * - 显式关闭：VITE_USE_MOCK=false（只走真实接口）
 * - 未配置：开发环境下探测一次 /api/tags，连不上就用 mock；生产环境始终走真实接口
 */
import type {
  ArchiveItem,
  Article,
  ArticleNavigation,
  ArticleQuery,
  Comment,
  LikeResult,
  PageResult,
  Series,
  Tag,
} from '@/types/blog'

let mockMode: boolean | null = null

export async function useMock(): Promise<boolean> {
  if (mockMode !== null) return mockMode
  const flag = import.meta.env.VITE_USE_MOCK
  if (flag === 'true') return (mockMode = true)
  if (flag === 'false') return (mockMode = false)
  if (!import.meta.env.DEV) return (mockMode = false)

  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 900)
    const res = await fetch('/api/tags', { signal: ctrl.signal })
    clearTimeout(timer)
    mockMode = !res.ok
  } catch {
    mockMode = true
  }
  if (mockMode) console.info('[NovaBlog] 未检测到后端接口，已切换到本地 mock 数据')
  return mockMode
}

// ============ 构造数据 ============

const TAGS: Tag[] = [
  { id: 1, name: 'Vue' },
  { id: 2, name: 'TypeScript' },
  { id: 3, name: 'three.js' },
  { id: 4, name: 'CSS' },
  { id: 5, name: '效率' },
  { id: 6, name: '摄影' },
  { id: 7, name: '阅读' },
  { id: 8, name: 'Spring' },
  { id: 9, name: 'MySQL' },
  { id: 10, name: '思考' },
]

interface Seed {
  title: string
  summary: string
  cat: number
  tags: number[]
  date: string
}

const SEEDS: Seed[] = [
  { title: '从零搭建 Vue 3 + Vite 的多入口工程', summary: '游客站与后台共用一套源码，却各自独立启动、独立打包。', cat: 1, tags: [1, 2], date: '2026-12-26' },
  { title: 'TypeScript 类型体操：从泛型到条件类型', summary: '把类型当成函数来写，很多运行时判断都能提前到编译期。', cat: 1, tags: [2], date: '2026-12-22' },
  { title: 'three.js 场景里的射线拾取实践', summary: '鼠标如何准确点到 3D 世界里的那张卡片。', cat: 1, tags: [3], date: '2026-12-18' },
  { title: 'Pinia 状态设计的三个经验', summary: '状态该放哪里、什么时候拆 store、如何避免层层透传。', cat: 1, tags: [1], date: '2026-12-12' },
  { title: '把周末过成一个小长假', summary: '不必远行，把日常的节奏调慢一点，就已经在旅行了。', cat: 2, tags: [10], date: '2026-12-24' },
  { title: '阳台上的四季：一盆薄荷的观察日记', summary: '从一片叶子开始，记录光照、浇水与季节的关系。', cat: 2, tags: [10, 7], date: '2026-12-19' },
  { title: '早起的第 100 天', summary: '真正改变我的不是早起，而是早起之后那段完整的时间。', cat: 2, tags: [5], date: '2026-12-14' },
  { title: '一个人吃饭也要认真', summary: '给自己做一顿像样的饭，是最小单位的自我照顾。', cat: 2, tags: [10], date: '2026-12-08' },
  { title: '沿着海岸线，坐一列慢车', summary: '车窗外的海一闪一闪，像有人在地平线上撒了一把盐。', cat: 3, tags: [6], date: '2026-12-21' },
  { title: '在京都的雨里走了三天', summary: '雨让城市安静下来，也让人愿意多走几条没有名字的小巷。', cat: 3, tags: [6, 7], date: '2026-12-17' },
  { title: '高原上的第一缕晨光', summary: '零下的风里等了四十分钟，只为了那三分钟的光。', cat: 3, tags: [6], date: '2026-12-11' },
  { title: '旅行摄影的轻装清单', summary: '一台机身、两支镜头，以及一颗不着急的心。', cat: 3, tags: [6], date: '2026-12-05' },
  { title: '玻璃拟态的边界：什么时候该用模糊', summary: '模糊是氛围，不是答案；可读性永远排在质感前面。', cat: 4, tags: [4], date: '2026-12-23' },
  { title: '从色卡到界面：一套配色的落地过程', summary: '从一张照片取色，到形成可复用的语义色板。', cat: 4, tags: [4], date: '2026-12-16' },
  { title: '留白不是空白', summary: '留白是在告诉读者：这里可以慢一点。', cat: 4, tags: [4, 10], date: '2026-12-09' },
  { title: '动效的节奏感从哪里来', summary: '同样的位移曲线，快 100 毫秒就是两种手感。', cat: 4, tags: [4], date: '2026-12-02' },
  { title: 'NovaBlog：一个博客系统的前端拆解', summary: '双入口、3D 首页、后台管理，把想法一点点变成能跑的东西。', cat: 5, tags: [1, 3], date: '2026-12-25' },
  { title: '个人知识库的目录结构设计', summary: '先设计目录，再开始写作，半年后你会感谢自己。', cat: 5, tags: [5], date: '2026-12-18' },
  { title: '把灵感放进一个可以被搜索的地方', summary: '灵感不缺，缺的是一个随时能找回来的容器。', cat: 5, tags: [7, 5], date: '2026-12-10' },
  { title: '毕业设计进度复盘', summary: '从选题到答辩，把踩过的坑整理成清单。', cat: 5, tags: [10], date: '2026-12-03' },
  { title: 'Spring Boot 与 MySQL 的分页查询细节', summary: 'PageHelper 之外，分页还需要考虑排序稳定性与总数统计。', cat: 1, tags: [8, 9], date: '2026-11-28' },
  { title: '给评论加上审核：一个最小的内容治理闭环', summary: '游客可提交、管理员可审核，一条链路串起三个角色。', cat: 1, tags: [8], date: '2026-11-21' },
]

function buildContent(article: Article): string {
  const lines = [
    '## 写在前面',
    article.summary ?? '',
    '',
    '### 为什么值得记下来',
    '把做过的事情写清楚，本身就是一次复盘。很多当时觉得理所当然的决定，回头看才发现它们都有代价。',
    '',
    '### 具体做法',
    '1. 先把问题完整复述一遍，写不清的地方就是还没想清楚的地方；',
    '2. 把事情拆成可以在半小时内验证的小步骤；',
    '3. 每完成一步就记录结果，包括失败的那几次。',
  ]
  if (article.categoryId === 1 || article.categoryId === 5) {
    lines.push(
      '',
      '```ts',
      '// 一个足够小的例子：把“再想想”变成可以运行的东西',
      'export function spiral(t: number) {',
      '  const angle = t * Math.PI * 3',
      '  const radius = 70 * Math.pow(3, t)',
      '  return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius }',
      '}',
      '```',
    )
  }
  lines.push(
    '',
    '### 一些补充',
    '如果你也在做类似的事情，建议先从最小的闭环开始：能跑通、能验证、能拆掉重来，比一开始就追求完整更重要。',
    '',
    '### 小结',
    '技术会过期，方法会留下。把方法写下来，下次就不用从零开始。',
  )
  return lines.join('\n')
}

// 合集（系列）：mock 下用来演示游客端的合集展示与连载顺序
const SERIES: Series[] = [
  { id: 1, name: 'NovaBlog 从零搭建', description: '把想法一点点变成能跑的个人博客', categoryId: 1, categoryName: '技术', sortOrder: 1 },
  { id: 2, name: '人生整理术', description: '把日常过得更清楚一点的一小组练习', categoryId: 2, categoryName: '生活', sortOrder: 2 },
  { id: 3, name: '旅行手记', description: '路上的风景与心情，按行程顺序连载', categoryId: 3, categoryName: '旅行', sortOrder: 3 },
  { id: 4, name: '界面设计基础', description: '配色、留白与动效的入门笔记', categoryId: 4, categoryName: '设计', sortOrder: 4 },
]

// 文章 id → 所属合集与章节顺序
const SERIES_ASSIGN: Record<number, { seriesId: number; order: number }> = {
  1: { seriesId: 1, order: 1 },
  2: { seriesId: 1, order: 2 },
  3: { seriesId: 1, order: 3 },
  4: { seriesId: 1, order: 4 },
  5: { seriesId: 2, order: 1 },
  6: { seriesId: 2, order: 2 },
  7: { seriesId: 2, order: 3 },
  8: { seriesId: 2, order: 4 },
  9: { seriesId: 3, order: 1 },
  10: { seriesId: 3, order: 2 },
  11: { seriesId: 3, order: 3 },
  13: { seriesId: 4, order: 1 },
  14: { seriesId: 4, order: 2 },
  15: { seriesId: 4, order: 3 },
}

function makeArticles(): Article[] {
  return SEEDS.map((s, i) => {
    const tags = s.tags.map((id) => TAGS.find((t) => t.id === id)!).filter(Boolean)
    const article: Article = {
      id: i + 1,
      title: s.title,
      summary: s.summary,
      coverImage: '',
      categoryId: s.cat,
      categoryName: ['技术', '生活', '旅行', '设计', '项目'][s.cat - 1],
      status: 1,
      viewCount: 320 + ((i * 137) % 2800),
      likeCount: 12 + ((i * 29) % 90),
      createTime: `${s.date}T09:${String(10 + (i % 40)).padStart(2, '0')}:00`,
      tags,
      liked: false,
    }
    const series = SERIES_ASSIGN[article.id]
    if (series) {
      article.seriesId = series.seriesId
      article.chapterOrder = series.order
      article.seriesName = SERIES.find((x) => x.id === series.seriesId)?.name
    }
    article.content = buildContent(article)
    return article
  })
}

const articles = makeArticles()
const likedIds = new Set<number>()
const comments: Comment[] = [
  { id: 1, articleId: 1, nickname: '小满', content: '多入口这块一直没搞明白，这篇讲得很清楚，收藏了。', status: 1, createTime: '2026-12-27T10:12:00' },
  { id: 2, articleId: 1, nickname: 'Kite', content: '请问管理端和游客端是共用 router 吗？', status: 1, createTime: '2026-12-27T18:40:00' },
  { id: 3, articleId: 3, nickname: '一只猫', content: '射线拾取那段的坐标换算太关键了，踩过同样的坑。', status: 1, createTime: '2026-12-19T09:05:00' },
  { id: 4, articleId: 9, nickname: '南风', content: '看到“像撒了一把盐”这句就笑了，写得真好。', status: 1, createTime: '2026-12-22T21:30:00' },
]
let commentSeq = 100

const delay = (ms = 180) => new Promise((r) => setTimeout(r, ms))

// ============ mock 接口实现 ============

export async function mockArticles(query: ArticleQuery): Promise<PageResult<Article>> {
  await delay()
  let rows = articles.slice()
  const keyword = query.keyword?.trim().toLowerCase()
  if (keyword) {
    rows = rows.filter(
      (a) =>
        a.title.toLowerCase().includes(keyword) ||
        (a.summary ?? '').toLowerCase().includes(keyword) ||
        (a.content ?? '').toLowerCase().includes(keyword),
    )
  }
  if (query.categoryId) rows = rows.filter((a) => a.categoryId === query.categoryId)
  if (query.tagId) rows = rows.filter((a) => a.tags?.some((t) => t.id === query.tagId))
  if (query.begin) rows = rows.filter((a) => a.createTime.slice(0, 10) >= query.begin!)
  if (query.end) rows = rows.filter((a) => a.createTime.slice(0, 10) <= query.end!)
  rows.sort((a, b) => b.createTime.localeCompare(a.createTime))

  const page = query.page ?? 1
  const pageSize = query.pageSize ?? 10
  const start = (page - 1) * pageSize
  return {
    total: rows.length,
    rows: rows.slice(start, start + pageSize).map((a) => ({ ...a, content: undefined })),
  }
}

export async function mockArticle(id: number): Promise<Article> {
  await delay()
  const found = articles.find((a) => a.id === id)
  if (!found) throw new Error('文章不存在或未发布')
  found.viewCount = (found.viewCount ?? 0) + 1
  return { ...found, liked: likedIds.has(id) }
}

export async function mockArchive(): Promise<ArchiveItem[]> {
  await delay(120)
  const map = new Map<string, ArchiveItem>()
  articles.forEach((a) => {
    const year = Number(a.createTime.slice(0, 4))
    const month = Number(a.createTime.slice(5, 7))
    const key = `${year}-${month}`
    const item = map.get(key) ?? { year, month, count: 0 }
    item.count += 1
    map.set(key, item)
  })
  return [...map.values()].sort((a, b) => b.year - a.year || b.month - a.month)
}

export async function mockNavigation(id: number): Promise<ArticleNavigation> {
  await delay(120)
  const current = articles.find((a) => a.id === id)
  if (!current) return { prev: null, next: null, related: [] }
  const sameCat = articles
    .filter((a) => a.categoryId === current.categoryId)
    .sort((a, b) => a.createTime.localeCompare(b.createTime))
  const index = sameCat.findIndex((a) => a.id === id)
  const brief = (a?: Article) => (a ? { ...a, content: undefined } : null)
  return {
    prev: brief(index > 0 ? sameCat[index - 1] : undefined),
    next: brief(index >= 0 && index < sameCat.length - 1 ? sameCat[index + 1] : undefined),
    related: sameCat
      .filter((a) => a.id !== id)
      .slice(0, 5)
      .map((a) => ({ ...a, content: undefined })),
  }
}

export async function mockToggleLike(id: number): Promise<LikeResult> {
  await delay(80)
  const article = articles.find((a) => a.id === id)
  if (!article) throw new Error('文章不存在')
  const liked = likedIds.has(id)
  if (liked) likedIds.delete(id)
  else likedIds.add(id)
  article.likeCount = Math.max(0, (article.likeCount ?? 0) + (liked ? -1 : 1))
  return { likeCount: article.likeCount, liked: !liked }
}

export async function mockTags(): Promise<Tag[]> {
  await delay(80)
  return TAGS.slice()
}

export async function mockCategories() {
  await delay(80)
  return [
    { id: 1, name: '技术', description: '工程实践、语言与工具的记录' },
    { id: 2, name: '生活', description: '把日常过得更清楚一点' },
    { id: 3, name: '旅行', description: '路上的风景与心情' },
    { id: 4, name: '设计', description: '界面、配色与动效' },
    { id: 5, name: '项目', description: '从想法到能跑起来' },
  ]
}

export async function mockSeries(categoryId?: number): Promise<Series[]> {
  await delay(80)
  const withCount = SERIES.map((s) => ({
    ...s,
    articleCount: articles.filter((a) => a.seriesId === s.id).length,
  }))
  const list = categoryId ? withCount.filter((s) => s.categoryId === categoryId) : withCount
  return list.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
}

export async function mockSeriesDetail(id: number): Promise<Series> {
  await delay(120)
  const series = SERIES.find((s) => s.id === id)
  if (!series) throw new Error('合集不存在')
  const list = articles
    .filter((a) => a.seriesId === id)
    .sort((a, b) => (a.chapterOrder ?? 0) - (b.chapterOrder ?? 0))
  return { ...series, articleCount: list.length, articles: list.map((a) => ({ ...a, content: undefined })) }
}

export async function mockComments(articleId: number): Promise<Comment[]> {
  await delay(120)
  return comments
    .filter((c) => c.articleId === articleId && c.status === 1)
    .sort((a, b) => b.createTime.localeCompare(a.createTime))
}

export async function mockAddComment(payload: {
  articleId: number
  nickname: string
  email?: string
  content: string
}): Promise<void> {
  await delay(150)
  comments.push({
    id: ++commentSeq,
    articleId: payload.articleId,
    nickname: payload.nickname,
    email: payload.email,
    content: payload.content,
    status: 0,
    createTime: new Date().toISOString().slice(0, 19),
  })
}
