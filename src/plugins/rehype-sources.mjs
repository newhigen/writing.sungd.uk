import { visit } from 'unist-util-visit'

const span = (className, children) => ({
  type: 'element',
  tagName: 'span',
  properties: { className: [className] },
  children
})

/**
 * 각주 「『책』, 지은이. 무슨 얘기.」를 제목, 지은이, 설명 세 조각으로 나눈다.
 * 모양은 post.css 의 .src-title, .src-by, .src-note
 */
export default function rehypeSources() {
  return (tree) => {
    visit(tree, 'element', (section) => {
      if (section.tagName !== 'section' || !section.properties?.className?.includes('footnotes')) return
      visit(section, 'element', (p) => {
        if (p.tagName !== 'p') return
        const first = p.children[0]
        const open = first?.type === 'text' ? first.value.trimStart()[0] : ''
        const close = { '『': '』', '「': '」' }[open]
        const end = close ? p.children.findIndex((c) => c.type === 'text' && c.value.includes(close)) : -1
        if (end < 0) return

        const last = p.children[end]
        const cut = last.value.indexOf(close) + 1
        const title = [...p.children.slice(0, end), { type: 'text', value: last.value.slice(0, cut) }]
        const [, by, note] = last.value.slice(cut).match(/^(?:,\s*([^.]+)\.?)?\s*([\s\S]*)$/)
        const after = p.children.slice(end + 1)
        const back = after.findIndex((c) => c.properties?.dataFootnoteBackref !== undefined)
        const rest = [{ type: 'text', value: note }, ...after.slice(0, back < 0 ? undefined : back)]

        p.children = [span('src-title', title)]
        if (by) {
          const name = by.trim() + (open === '『' ? ' 지음' : '')
          p.children.push({ type: 'text', value: ' ' }, span('src-by', [{ type: 'text', value: name }]))
        }
        if (rest.some((c) => c.type !== 'text' || c.value.trim())) {
          p.children.push({ type: 'text', value: ' ' }, span('src-note', rest))
        }
        if (back >= 0) p.children.push(...after.slice(back))
      })
    })
  }
}
