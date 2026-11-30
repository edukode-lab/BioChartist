// A chart hides the names that would overlap when it draws (see hideOverlappingLabels in
// rawgraphs-charts). Bigger text, or another font, makes new overlaps after that: this
// pass runs again on what is still visible. A chart marks the names that may be hidden
// with data-priority (the higher, the more it deserves to stay).

/** Hides the overlapping texts of the figure, keeping the ones with the highest priority. */
export function hideOverlappingTexts(svg, gap = 2) {
  const nodes = Array.from(svg.querySelectorAll('text[data-priority]')).filter((n) => n.getAttribute('display') !== 'none')
  if (!nodes.length) return 0
  const box = (n) => n.getBoundingClientRect()
  const items = nodes
    .map((node) => ({ node, box: box(node), rank: Number(node.getAttribute('data-priority')) || 0 }))
    .filter((i) => i.box.width > 0 && i.box.height > 0)
    .sort((a, b) => b.rank - a.rank)
  // axis labels never give way
  const kept = Array.from(svg.querySelectorAll('.tick text'))
    .map(box)
    .filter((b) => b.width > 0 && b.height > 0)
  let hidden = 0
  items.forEach((i) => {
    const hit = kept.some(
      (k) => i.box.left < k.right + gap && i.box.right + gap > k.left && i.box.top < k.bottom + gap && i.box.bottom + gap > k.top
    )
    if (hit) {
      i.node.setAttribute('display', 'none')
      hidden++
    } else kept.push(i.box)
  })
  return hidden
}
