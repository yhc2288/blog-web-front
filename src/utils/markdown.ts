import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import 'highlight.js/styles/github.css'

export interface TocItem {
  level: number
  text: string
  id: string
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)
}

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
  highlight(code: string, lang: string): string {
    if (lang && hljs.getLanguage(lang)) {
      try {
        return `<pre class="hljs"><code>${hljs.highlight(code, { language: lang }).value}</code></pre>`
      } catch {
        /* 高亮失败时回退为纯文本 */
      }
    }
    return `<pre class="hljs"><code>${escapeHtml(code)}</code></pre>`
  },
})

/** 渲染 Markdown，并给 h2/h3 生成 id 供目录跳转 */
export function renderMarkdown(source = ''): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = []
  let index = 0
  const html = md
    .render(source)
    .replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_match: string, level: string, inner: string) => {
      const id = `heading-${index++}`
      const text = inner.replace(/<[^>]+>/g, '')
      toc.push({ level: Number(level), text, id })
      return `<h${level} id="${id}">${inner}</h${level}>`
    })
  return { html, toc }
}
