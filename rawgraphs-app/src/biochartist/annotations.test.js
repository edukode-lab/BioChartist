import { describe, expect, it } from 'vitest'
import { addAnnotation, constrainDrag, drawAnnotations, forgetAnnotations, isAnnotationKey, newAnnotation, removeAnnotations, setAnnotationText } from './annotations'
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
