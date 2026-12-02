import { describe, expect, it } from 'vitest'
import { applyOffsets } from './labelDrag'
import { layerKeys, showHidden } from './selection'

const NS = 'http://www.w3.org/2000/svg'
// a group with three rectangles, drawn in this order: r1, r2, r3 (r3 on top)
function figure() {
  const svg = document.createElementNS(NS, 'svg')
  svg.innerHTML = '<g><rect id="r1"></rect><rect id="r2"></rect><rect id="r3"></rect></g>'
  return svg
}
const order = (svg) => Array.from(svg.querySelectorAll('rect')).map((r) => r.id)

describe('layers', () => {
  it('sending a part to the front draws it last', () => {
    const svg = figure()
    applyOffsets(svg, layerKeys(null, ['~rect:1'], 'front'))
    expect(order(svg)).toEqual(['r2', 'r3', 'r1'])
  })

  it('sending a part to the back draws it first', () => {
    const svg = figure()
    applyOffsets(svg, layerKeys(null, ['~rect:3'], 'back'))
    expect(order(svg)).toEqual(['r3', 'r1', 'r2'])
  })

  it('parts sent together keep their order among themselves', () => {
    const front = figure()
    applyOffsets(front, layerKeys(null, ['~rect:1', '~rect:2'], 'front'))
    expect(order(front)).toEqual(['r3', 'r1', 'r2'])
    const back = figure()
    applyOffsets(back, layerKeys(null, ['~rect:2', '~rect:3'], 'back'))
    expect(order(back)).toEqual(['r2', 'r3', 'r1'])
  })

  it('the last part sent to the front is the one on top', () => {
    const svg = figure()
    let offsets = layerKeys(null, ['~rect:1'], 'front')
    offsets = layerKeys(offsets, ['~rect:2'], 'front')
    applyOffsets(svg, offsets)
    expect(order(svg)).toEqual(['r3', 'r1', 'r2'])
    // the first one sent is now the one sent to the front again
    const again = figure()
    applyOffsets(again, layerKeys(offsets, ['~rect:1'], 'front'))
    expect(order(again)).toEqual(['r3', 'r2', 'r1'])
  })

  it('a layer keeps what the part already had', () => {
    const offsets = layerKeys({ '~rect:1': { dx: 4, dy: 2, rot: 0, fill: '#ff0000' } }, ['~rect:1'], 'front')
    expect(offsets['~rect:1']).toEqual({ dx: 4, dy: 2, rot: 0, fill: '#ff0000', z: 1 })
  })

  it('a part that only changed layer is not dropped when the hidden parts are shown', () => {
    const offsets = layerKeys({ '~rect:2': { hide: true } }, ['~rect:1'], 'front')
    expect(showHidden(offsets)).toEqual({ '~rect:1': { dx: 0, dy: 0, rot: 0, z: 1 } })
  })
})
