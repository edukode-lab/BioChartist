// Fonts written into an exported SVG. A PNG/JPG is drawn from the SVG as an
// image, which cannot use the fonts the page loaded, and an SVG opened on
// another computer only has that computer's fonts: without this, a figure in
// Inter comes out in Arial wherever Inter is not installed.
import regular from '../styles/fonts/Inter-Web/Inter-Regular.woff2?url'
import medium from '../styles/fonts/Inter-Web/Inter-Medium.woff2?url'
import semibold from '../styles/fonts/Inter-Web/Inter-SemiBold.woff2?url'
import bold from '../styles/fonts/Inter-Web/Inter-Bold.woff2?url'

const INTER = [
  [400, regular],
  [500, medium],
  [600, semibold],
  [700, bold],
]

/** Whether any text of the SVG asks for this font family. */
export function usesFont(svg, family) {
  const re = new RegExp(`(^|[\\s,"'])${family}([\\s,"']|$)`, 'i')
  const asks = (el) => re.test(el.getAttribute('font-family') || '') || re.test((el.style && el.style.fontFamily) || '')
  return asks(svg) || Array.from(svg.querySelectorAll('text, tspan, g')).some(asks)
}

/** The @font-face rules for a font, with each file inlined as base64. */
export function fontFaceCss(family, faces) {
  return faces.map(([weight, data]) => `@font-face{font-family:'${family}';font-style:normal;font-weight:${weight};src:url(data:font/woff2;base64,${data}) format('woff2');}`).join('')
}

async function base64(url) {
  const buf = new Uint8Array(await (await fetch(url)).arrayBuffer())
  let bin = ''
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000))
  return btoa(bin)
}

let interCss = null

/**
 * A copy of the SVG with Inter embedded when the figure uses it (the original
 * stays as it is). Without network or files, the copy goes without the font.
 */
export async function withEmbeddedFonts(svg) {
  const copy = svg.cloneNode(true)
  if (!usesFont(svg, 'Inter')) return copy
  try {
    if (!interCss) interCss = fontFaceCss('Inter', await Promise.all(INTER.map(async ([w, url]) => [w, await base64(url)])))
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style')
    style.textContent = interCss
    copy.insertBefore(style, copy.firstChild)
  } catch (e) {
    // the export still works, with the computer's own fonts
  }
  return copy
}
