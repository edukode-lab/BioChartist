import { describe, expect, it } from 'vitest'
import { applyAxesStyle, findAxes, formatNumberText, straightDomain } from './axesStyle'

const NS = 'http://www.w3.org/2000/svg'

// the markup d3.axisLeft / axisBottom produce, inside one chart group
function chartWithAxes() {
  const svg = document.createElementNS(NS, 'svg')
  svg.innerHTML = `
    <g transform="translate(50,10)">
      <rect class="data" />
      <g class="y" fill="none">
        <path class="domain" d="M-6,300.5H0.5V0.5H-6"></path>
        <g class="tick" transform="translate(0,300.5)"><line x2="-6"></line><text style="font-size: 10px">0</text></g>
        <g class="tick" transform="translate(0,150.5)"><line x2="-6"></line><text style="font-size: 10px">0.5</text></g>
        <g class="tick" transform="translate(0,0.5)"><line x2="-6"></line><text style="font-size: 10px">1.0</text></g>
      </g>
      <g class="x" transform="translate(0,300)" fill="none">
        <path class="domain" d="M0.5,6V0.5H400.5V6"></path>
        <g class="tick" transform="translate(100.5,0)"><line y2="6"></line><text>A</text></g>
        <g class="tick" transform="translate(300.5,0)"><line y2="6"></line><text>B</text></g>
      </g>
    </g>`
  document.body.appendChild(svg)
  return svg
}

describe('findAxes', () => {
  it('finds both axes with their orientation and extent', () => {
    const axes = findAxes(chartWithAxes())
    expect(axes).toHaveLength(2)
    const y = axes.find((a) => a.vertical)
    const x = axes.find((a) => !a.vertical)
    expect([y.min, y.max]).toEqual([0.5, 300.5])
    expect([x.min, x.max, x.ty]).toEqual([0.5, 400.5, 300])
  })
  it('finds nothing in a chart without axes', () => {
    expect(findAxes(document.createElementNS(NS, 'svg'))).toEqual([])
  })
})

describe('applyAxesStyle', () => {
  const base = { axisWidth: 0, axisColor: '', axisGrid: 'none', gridColor: '#e3e6eb', gridDash: 'solid', axisFontScale: 100 }
  it('sets line width and colour of domains and ticks', () => {
    const svg = chartWithAxes()
    expect(applyAxesStyle(svg, { ...base, axisWidth: 2, axisColor: '#000000' })).toBe(2)
    svg.querySelectorAll('.domain, .tick line').forEach((l) => {
      expect(l.style.strokeWidth).toBe('2')
      expect(l.style.stroke).toMatch(/#000000|rgb\(0, 0, 0\)/)
    })
  })
  it('draws horizontal gridlines behind the data, across the x axis', () => {
    const svg = chartWithAxes()
    applyAxesStyle(svg, { ...base, axisGrid: 'y', gridDash: 'dashed' })
    const grid = svg.querySelector('.ig-grid')
    expect(grid.parentNode.firstChild).toBe(grid)
    expect(grid.getAttribute('stroke-dasharray')).toBe('5 4')
    const lines = Array.from(grid.children)
    expect(lines).toHaveLength(3)
    expect(lines[1].getAttribute('y1')).toBe('150.5')
    expect(lines[1].getAttribute('x2')).toBe('400.5')
  })
  it('draws vertical gridlines up to the top of the y axis', () => {
    const svg = chartWithAxes()
    applyAxesStyle(svg, { ...base, axisGrid: 'x' })
    const lines = Array.from(svg.querySelector('.ig-grid').children)
    expect(lines.map((l) => l.getAttribute('x1'))).toEqual(['100.5', '300.5'])
    expect(lines[0].getAttribute('y1')).toBe('300')
    expect(lines[0].getAttribute('y2')).toBe('0.5')
  })
  it('scales tick labels', () => {
    const svg = chartWithAxes()
    applyAxesStyle(svg, { ...base, axisFontScale: 150 })
    expect(svg.querySelector('.y .tick text').style.fontSize).toBe('15px')
  })
})

describe('formatNumberText', () => {
  it('writes the decimal comma', () => {
    expect(formatNumberText('35.375', 'comma')).toBe('35,375')
    expect(formatNumberText('-0.5', 'comma')).toBe('-0,5')
    expect(formatNumberText('1,234.5', 'comma')).toBe('1 234,5')
    expect(formatNumberText('12.5%', 'comma')).toBe('12,5%')
  })
  it('fixes the decimals of numbers that have them', () => {
    expect(formatNumberText('35.375', 'point', 1)).toBe('35.4')
    expect(formatNumberText('0.2', 'point', 2)).toBe('0.20')
    expect(formatNumberText('24.425', 'comma', 0)).toBe('24')
  })
  it('adds decimals to whole numbers on axes, but not to years', () => {
    expect(formatNumberText('10', 'point', 2, { pad: true })).toBe('10.00')
    expect(formatNumberText('0', 'comma', 1, { pad: true })).toBe('0,0')
    expect(formatNumberText('2024', 'point', 2, { pad: true })).toBeNull()
    expect(formatNumberText('150', 'point', 1, { pad: true })).toBe('150.0')
    expect(formatNumberText('150', 'point', 'auto', { pad: true })).toBeNull()
  })
  it('leaves integers, years and other texts alone', () => {
    expect(formatNumberText('2024', 'comma', 2)).toBeNull()
    expect(formatNumberText('38', 'comma', 1)).toBeNull()
    expect(formatNumberText('Control', 'comma')).toBeNull()
    expect(formatNumberText('1.2.3', 'comma')).toBeNull()
    expect(formatNumberText('35.375', 'point', 'auto')).toBeNull()
  })
})

describe('axis lines and tick marks', () => {
  const base = { axisWidth: 0, axisColor: '', axisGrid: 'none', gridColor: '#e3e6eb', gridDash: 'solid', axisFontScale: 100 }
  const domains = (svg) => {
    const [y, x] = svg.querySelectorAll('.domain')
    return { y, x }
  }
  it('keeps only the base line', () => {
    const svg = chartWithAxes()
    applyAxesStyle(svg, { ...base, axisLines: 'x' })
    const { y, x } = domains(svg)
    expect(y.getAttribute('display')).toBe('none')
    expect(x.getAttribute('display')).toBeNull()
  })
  it('hides every axis line, or only the horizontal ones', () => {
    let svg = chartWithAxes()
    applyAxesStyle(svg, { ...base, axisLines: 'none' })
    expect([...svg.querySelectorAll('.domain')].every((d) => d.getAttribute('display') === 'none')).toBe(true)
    svg = chartWithAxes()
    applyAxesStyle(svg, { ...base, axisLines: 'y' })
    expect(domains(svg).x.getAttribute('display')).toBe('none')
    expect(domains(svg).y.getAttribute('display')).toBeNull()
  })
  it('hides tick marks and the small marks at the ends of the axis line, not the values', () => {
    const svg = chartWithAxes()
    applyAxesStyle(svg, { ...base, axisTicks: false })
    svg.querySelectorAll('.tick line').forEach((l) => expect(l.getAttribute('display')).toBe('none'))
    expect(domains(svg).y.getAttribute('d')).toBe('M0.5,300.5V0.5')
    expect(domains(svg).x.getAttribute('d')).toBe('M0.5,0.5H400.5')
    expect(svg.querySelectorAll('.tick text')[0].getAttribute('display')).toBeNull()
  })
  it('gives the axis title the colour of the values and a lighter weight', () => {
    const svg = chartWithAxes()
    const title = document.createElementNS(NS, 'text')
    title.textContent = 'height'
    svg.querySelector('.y').appendChild(title)
    applyAxesStyle(svg, { ...base, axisTextColor: '#6b7280' })
    expect(title.style.fill).toMatch(/#6b7280|rgb\(107, 114, 128\)/)
    expect(title.style.fontWeight).toBe('500')
  })
  it('hides the values of one axis or both, keeping the lines and the titles', () => {
    const shown = (svg) => [...svg.querySelectorAll('.tick text')].filter((x) => x.getAttribute('display') !== 'none').map((x) => x.textContent)
    let svg = chartWithAxes()
    applyAxesStyle(svg, { ...base, axisValues: 'x' }) // only the horizontal axis keeps its values
    expect(shown(svg)).toEqual(['A', 'B'])
    svg = chartWithAxes()
    applyAxesStyle(svg, { ...base, axisValues: 'y' })
    expect(shown(svg)).toEqual(['0', '0.5', '1.0'])
    svg = chartWithAxes()
    applyAxesStyle(svg, { ...base, axisValues: 'none' })
    expect(shown(svg)).toEqual([])
    expect(svg.querySelectorAll('.domain')).toHaveLength(2)
  })
  it('colours the values on the axes', () => {
    const svg = chartWithAxes()
    applyAxesStyle(svg, { ...base, axisTextColor: '#6b7280' })
    svg.querySelectorAll('.tick text').forEach((t) => expect(t.style.fill).toMatch(/#6b7280|rgb\(107, 114, 128\)/))
  })
})

describe('straightDomain', () => {
  it('leaves an axis line without end marks as it is', () => {
    expect(straightDomain('M0.5,391.5V0.5', true)).toBe('M0.5,391.5V0.5')
  })
})
