// Light markup for texts typed by the user (titles, renamed labels):
//   *italic*         → italic (species names: *E. coli*)
//   ^2  ^-1  ^{...}  → superscript (m^2, s^-1, 10^{-3})
//   _2  _{...}       → subscript (CO_2, H_{2}O). A "_" followed by letters is
//                      left alone, so names like "dry_weight" stay as they are.
// Written into SVG as <tspan>s, so it survives the SVG/PNG export.

const SUP = /^\^(\{[^}]*\}|[+\-−]?[0-9]+)/
const SUB = /^_(\{[^}]*\}|[0-9]+)/

/** @returns {{text: string, italic: boolean, shift: 'sup'|'sub'|null}[]} */
export function parseRich(input) {
  const str = String(input ?? '')
  const out = []
  let italic = false
  let buf = ''
  const flush = () => {
    if (buf) out.push({ text: buf, italic, shift: null })
    buf = ''
  }
  for (let i = 0; i < str.length; ) {
    const rest = str.slice(i)
    const ch = str[i]
    if (ch === '*' && (italic || rest.indexOf('*', 1) > 0)) {
      flush()
      italic = !italic
      i += 1
      continue
    }
    const m = (ch === '^' && SUP.exec(rest)) || (ch === '_' && SUB.exec(rest))
    if (m) {
      flush()
      const body = m[1].startsWith('{') ? m[1].slice(1, -1) : m[1]
      if (body) out.push({ text: body, italic, shift: ch === '^' ? 'sup' : 'sub' })
      i += m[0].length
      continue
    }
    buf += ch
    i += 1
  }
  flush()
  return out
}

/** True when the text has markup worth turning into tspans. */
export const hasRich = (input) => parseRich(input).some((p) => p.italic || p.shift)

/** Plain reading of the text (markup removed), for file names and tooltips. */
export const plainText = (input) => parseRich(input).map((p) => p.text).join('')

const NS = 'http://www.w3.org/2000/svg'

/** Replaces the content of an SVG <text>/<tspan> with the parsed markup. */
export function setRichText(node, input) {
  const parts = parseRich(input)
  if (!parts.some((p) => p.italic || p.shift)) {
    node.textContent = parts.map((p) => p.text).join('')
    return
  }
  while (node.firstChild) node.removeChild(node.firstChild)
  let raised = 0 // em the baseline is currently moved by
  parts.forEach((p) => {
    const span = node.ownerDocument.createElementNS(NS, 'tspan')
    span.textContent = p.text
    if (p.italic) span.setAttribute('font-style', 'italic')
    const target = p.shift === 'sup' ? -0.4 : p.shift === 'sub' ? 0.25 : 0
    if (target !== raised) span.setAttribute('dy', `${(target - raised).toFixed(2)}em`)
    if (p.shift) span.setAttribute('font-size', '70%')
    raised = target
    node.appendChild(span)
  })
}
