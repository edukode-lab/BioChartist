import { describe, expect, it } from 'vitest'
import { addAnnotation, annotationHandles, annotationSegments, constrainDrag, drawAnnotations, forgetAnnotations, isAnnotationKey, nearestAnnotation, newAnnotation, pinnedPoints, refreshAnnotationNode, removeAnnotations, resizeAnnotation, resizeText, segmentDistance, setAnnotationText, unpinPoints } from './annotations'
import { applyOffsets, itemKeys } from './labelDrag'

const NS = 'http://www.w3.org/2000/svg'
const figure = () => {
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('width', 400)
  svg.setAttribute('height', 300)
  svg.innerHTML = '<rect id="bar" x="10" y="10" width="20" height="40"></rect>'
  return svg
}

describe('annotation list', () => {
  it('gives each new annotation the next free id', () => {
    let list = addAnnotation(null, newAnnotation(null, 'line', { x1: 0, y1: 0, x2: 10, y2: 10 }))
    list = addAnnotation(list, newAnnotation(list, 'text', { x1: 5, y1: 5, text: 'a' }))
    list = addAnnotation(list, newAnnotation(list, 'rect', { x1: 1, y1: 1, x2: 4, y2: 4 }))
    expect(list.map((a) => a.id)).toEqual(['1', '2', '3'])
    // an id is not reused after a removal in the middle
    const rest = removeAnnotations(list, ['ann:1'])
    expect(newAnnotation(rest, 'line', { x1: 0, y1: 0, x2: 1, y2: 1 }).id).toBe('4')
  })

  it('removing the last one leaves null, an empty text removes the annotation', () => {
    const list = [newAnnotation(null, 'text', { x1: 1, y1: 2, text: 'hi' })]
    expect(setAnnotationText(list, 'ann:1', 'hello')[0].text).toBe('hello')
    expect(setAnnotationText(list, 'ann:1', '   ')).toBeNull()
    expect(removeAnnotations(list, ['ann:1'])).toBeNull()
    expect(isAnnotationKey('ann:1')).toBe(true)
    expect(isAnnotationKey('~rect:1')).toBe(false)
  })

  it('a deleted annotation leaves no move, lock or group behind', () => {
    const style = {
      labelOffsets: { 'ann:1': { dx: 3, dy: 0, rot: 0 }, 'ann:2': { dx: 1, dy: 1, rot: 0 }, '~rect:1': { dx: 5, dy: 0, rot: 0 } },
      locked: ['ann:1', '~rect:1'],
      groups: [['ann:1', '~rect:1'], ['ann:2', 'ann:1']],
    }
    const out = forgetAnnotations(style, [{ id: '2', type: 'text', x1: 0, y1: 0, text: 'x' }])
    expect(Object.keys(out.labelOffsets).sort()).toEqual(['ann:2', '~rect:1'])
    expect(out.locked).toEqual(['~rect:1'])
    expect(out.groups).toBeNull()
    expect(out.annotations).toHaveLength(1)
    expect(forgetAnnotations({ labelOffsets: { 'ann:1': { dx: 1 } } }, null).labelOffsets).toBeNull()
  })
})

describe('labels pinned to data points', () => {
  // what the point card pins for a point: a text and a line that carry its key, grouped together
  const pin = (list, key) => {
    const text = { ...newAnnotation(list, 'text', { x1: 10, y1: 10, text: key }), pin: key }
    const withText = addAnnotation(list, text)
    const line = { ...newAnnotation(withText, 'line', { x1: 0, y1: 0, x2: 9, y2: 9 }), pin: key }
    return addAnnotation(withText, line)
  }
  const own = newAnnotation(null, 'rect', { x1: 0, y1: 0, x2: 5, y2: 5 }) // drawn by hand: no point

  it('knows which points have a label', () => {
    const list = pin(pin([own], '+circle:2'), '+circle:5')
    expect([...pinnedPoints(list)].sort()).toEqual(['+circle:2', '+circle:5'])
    expect(pinnedPoints(null).size).toBe(0)
    expect(pinnedPoints([own]).size).toBe(0)
  })

  it('removing one label takes its text and its line and nothing else', () => {
    const list = pin(pin([own], '+circle:2'), '+circle:5')
    const out = unpinPoints(list, ['+circle:2'])
    expect(out.map((a) => a.pin || 'own')).toEqual(['own', '+circle:5', '+circle:5'])
    expect([...pinnedPoints(out)]).toEqual(['+circle:5'])
    // a point without a label changes nothing
    expect(unpinPoints(list, ['+circle:9'])).toEqual(list)
  })

  it('removing all the labels undoes exactly what pinning did', () => {
    const before = { annotations: [own], groups: [['~rect:1', '~rect:2']], locked: ['~rect:1'], labelOffsets: { '~rect:1': { dx: 1, dy: 0, rot: 0 } } }
    const list = pin(pin(before.annotations, '+circle:2'), '+circle:5')
    const pinned = {
      ...before,
      annotations: list,
      groups: [...before.groups, ['ann:2', 'ann:3'], ['ann:4', 'ann:5']],
      labelOffsets: { ...before.labelOffsets, 'ann:2': { dx: 4, dy: 2, rot: 0 } }, // a label moved by hand
      locked: [...before.locked, 'ann:5'],
    }
    const after = forgetAnnotations(pinned, unpinPoints(list, ['+circle:2', '+circle:5']))
    expect(after).toEqual(before)
    // with no annotation of the user's, nothing is left
    const bare = forgetAnnotations({ annotations: pin(null, 'a'), groups: [['ann:1', 'ann:2']] }, unpinPoints(pin(null, 'a'), ['a']))
    expect(bare).toEqual({ annotations: null, groups: null })
  })
})

describe('drawing the annotations', () => {
  const list = [
    { id: '1', type: 'text', x1: 20, y1: 30, text: 'peak', size: 14, color: '#112233' },
    { id: '2', type: 'line', x1: 0, y1: 0, x2: 50, y2: 20 },
    { id: '3', type: 'arrow', x1: 10, y1: 10, x2: 110, y2: 10, width: 3 },
    { id: '4', type: 'rect', x1: 60, y1: 80, x2: 20, y2: 40 },
  ]

  it('adds one group on top, with every annotation under its own key', () => {
    const svg = figure()
    drawAnnotations(svg, list)
    expect(svg.lastElementChild.getAttribute('class')).toBe('ig-annotations')
    const keys = Array.from(svg.querySelectorAll('.ig-annotations [data-ig-key]')).map((n) => n.getAttribute('data-ig-key'))
    expect(keys).toEqual(['ann:1', 'ann:2', 'ann:3', 'ann:4'])
    const text = svg.querySelector('text')
    expect(text.textContent).toBe('peak')
    expect(text.getAttribute('fill')).toBe('#112233')
    // a rectangle drawn from its lower right corner is still a rectangle
    const rect = svg.querySelector('.ig-annotations rect')
    expect([rect.getAttribute('x'), rect.getAttribute('y'), rect.getAttribute('width'), rect.getAttribute('height')]).toEqual(['20', '40', '40', '40'])
  })

  it('an arrow is one path with its head', () => {
    const svg = figure()
    drawAnnotations(svg, list)
    const d = svg.querySelector('.ig-annotations path').getAttribute('d')
    expect(d.startsWith('M10 10L110 10')).toBe(true)
    expect((d.match(/L/g) || []).length).toBe(3)
  })

  it('drawing again replaces the group, and no list takes it away', () => {
    const svg = figure()
    drawAnnotations(svg, list)
    drawAnnotations(svg, list.slice(0, 1))
    expect(svg.querySelectorAll('.ig-annotations')).toHaveLength(1)
    expect(svg.querySelectorAll('.ig-annotations [data-ig-key]')).toHaveLength(1)
    drawAnnotations(svg, null)
    expect(svg.querySelector('.ig-annotations')).toBeNull()
  })

  it('the editor sees them as parts: they can be moved like the others', () => {
    const svg = figure()
    drawAnnotations(svg, list)
    const keys = Array.from(itemKeys(svg).values())
    expect(keys).toContain('ann:3')
    applyOffsets(svg, { 'ann:2': { dx: 7, dy: 2, rot: 0 } })
    expect(svg.querySelector('.ig-annotations line').getAttribute('transform')).toBe('translate(7,2)')
  })
})

describe('drawing with Shift held', () => {
  const a = { x: 10, y: 10 }
  it('a rectangle becomes a square on its longer side, whichever way it is dragged', () => {
    expect(constrainDrag('rect', a, { x: 50, y: 20 })).toEqual({ x: 50, y: 50 })
    expect(constrainDrag('rect', a, { x: -20, y: 25 })).toEqual({ x: -20, y: 40 })
  })
  it('a line snaps to the nearest 45 degrees and keeps its length', () => {
    const flat = constrainDrag('line', a, { x: 60, y: 14 })
    expect(flat.y).toBeCloseTo(10, 5)
    expect(flat.x - 10).toBeCloseTo(Math.hypot(50, 4), 5)
    const diagonal = constrainDrag('arrow', a, { x: 40, y: 33 })
    expect(diagonal.x - 10).toBeCloseTo(diagonal.y - 10, 5)
  })
})

describe('resizing an annotation', () => {
  const line = { id: '1', type: 'line', x1: 10, y1: 10, x2: 60, y2: 40 }
  const rect = { id: '2', type: 'rect', x1: 20, y1: 20, x2: 80, y2: 60 }

  it('a line or arrow has a handle at each end, and dragging one moves only that end', () => {
    const hs = annotationHandles(line)
    expect(hs.map((h) => [h.x, h.y])).toEqual([[10, 10], [60, 40]])
    expect(resizeAnnotation(line, hs[0], { x: 0, y: 5 })).toMatchObject({ x1: 0, y1: 5, x2: 60, y2: 40 })
    expect(resizeAnnotation(line, hs[1], { x: 90, y: 70 })).toMatchObject({ x1: 10, y1: 10, x2: 90, y2: 70 })
  })

  it('a rectangle has eight handles: corners resize two sides, the middle ones only one', () => {
    const hs = annotationHandles(rect)
    expect(hs).toHaveLength(8)
    const at = (fx, fy) => hs.find((h) => h.fx === fx && h.fy === fy)
    expect([at(1, 1).x, at(1, 1).y]).toEqual([80, 60])
    expect(resizeAnnotation(rect, at(1, 1), { x: 100, y: 90 })).toMatchObject({ x1: 20, y1: 20, x2: 100, y2: 90 })
    expect(resizeAnnotation(rect, at(0.5, 0), { x: 55, y: 5 })).toMatchObject({ x1: 20, y1: 5, x2: 80, y2: 60 })
    expect(resizeAnnotation(rect, at(0, 0.5), { x: 0, y: 99 })).toMatchObject({ x1: 0, y1: 20, x2: 80, y2: 60 })
  })

  it('dragging a side past the opposite one flips the rectangle instead of making it negative', () => {
    const right = annotationHandles(rect).find((h) => h.fx === 1 && h.fy === 0.5)
    const out = resizeAnnotation(rect, right, { x: 5, y: 40 })
    expect(out.x1).toBe(5)
    expect(out.x2).toBe(20)
  })

  it('a text resizes from its corner in proportion to its width', () => {
    const text = { id: '3', type: 'text', x1: 10, y1: 50, text: 'peak', size: 16 }
    const bbox = { x: 10, y: 38, width: 40, height: 18 }
    expect(annotationHandles(text, bbox)).toEqual([{ id: 'size', x: 50, y: 56 }])
    expect(resizeText(text, bbox, { x: 90, y: 60 }).size).toBe(32)
    expect(resizeText(text, bbox, { x: 11, y: 60 }).size).toBeLessThan(16)
    expect(resizeText(text, bbox, { x: 9999, y: 60 }).size).toBe(200)
  })

  it('refreshing an element follows the annotation while it is dragged', () => {
    const svg = figure()
    drawAnnotations(svg, [line])
    const node = svg.querySelector('.ig-annotations line')
    refreshAnnotationNode(node, { ...line, x2: 99, y2: 77 })
    expect([node.getAttribute('x2'), node.getAttribute('y2')]).toEqual(['99', '77'])
  })
})

describe('picking a thin line', () => {
  it('measures the distance to a segment, also past its ends', () => {
    const a = { x: 0, y: 0 }
    const b = { x: 10, y: 0 }
    expect(segmentDistance({ x: 5, y: 3 }, a, b)).toBe(3)
    expect(segmentDistance({ x: 14, y: 3 }, a, b)).toBe(5)
    expect(segmentDistance({ x: 2, y: 2 }, a, a)).toBeCloseTo(Math.hypot(2, 2), 5)
  })

  it('finds the nearest annotation within the tolerance, none beyond it', () => {
    const entries = [
      { key: 'ann:1', segments: annotationSegments({ type: 'line', x1: 0, y1: 0, x2: 100, y2: 0 }) },
      { key: 'ann:2', segments: annotationSegments({ type: 'arrow', x1: 0, y1: 20, x2: 100, y2: 20 }) },
    ]
    expect(nearestAnnotation(entries, { x: 50, y: 6 }, 8)).toBe('ann:1')
    expect(nearestAnnotation(entries, { x: 50, y: 14 }, 8)).toBe('ann:2')
    expect(nearestAnnotation(entries, { x: 50, y: 60 }, 8)).toBeNull()
  })

  it('a rectangle is picked by its sides, not by its inside', () => {
    const entries = [{ key: 'ann:3', segments: annotationSegments({ type: 'rect', x1: 0, y1: 0, x2: 100, y2: 100 }) }]
    expect(annotationSegments({ type: 'rect', x1: 0, y1: 0, x2: 100, y2: 100 })).toHaveLength(4)
    expect(nearestAnnotation(entries, { x: 98, y: 50 }, 8)).toBe('ann:3')
    expect(nearestAnnotation(entries, { x: 50, y: 50 }, 8)).toBeNull()
    expect(annotationSegments({ type: 'text', x1: 0, y1: 0 })).toEqual([])
  })
})
