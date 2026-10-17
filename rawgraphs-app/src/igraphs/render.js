// Draws a chart into a DOM node (full editor canvas or small gallery preview).
import {
  chart as rawChart,
  getOptionsConfig,
  getDefaultOptionsValues,
} from '@rawgraphs/rawgraphs-core'
import { applyGlobalStyle } from './globalStyle'

export function defaultVisualOptions(chart, mapping) {
  return getDefaultOptionsValues(getOptionsConfig(chart.visualOptions), mapping)
}

function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild)
}

/**
 * @returns {{rawViz: object|null, mappedData: any, error: string|null, palette: object|null}}
 */
export function renderChart(node, { chart, data, mapping, visualOptions, style }) {
  clear(node)
  try {
    // an option left empty keeps its default instead of erasing it
    const given = Object.fromEntries(Object.entries(visualOptions || {}).filter(([, v]) => v !== undefined))
    const options = { ...defaultVisualOptions(chart, mapping), ...given }
    // Category colours are chosen in Style, so a category scale always follows the data:
    // a list saved earlier (fewer categories, older mapping) must not truncate it.
    Object.keys(options).forEach((k) => {
      const v = options[k]
      if (v && typeof v === 'object' && v.scaleType === 'ordinal' && v.userScaleValues) {
        const { userScaleValues, ...rest } = v
        options[k] = rest
      }
    })
    const viz = rawChart(chart, {
      data: data.dataset,
      mapping,
      dataTypes: data.dataTypes,
      visualOptions: options,
    })
    const mappedData = viz._getVizData()
    const rawViz = viz.renderToDOM(node, mappedData)
    const styled = style ? applyGlobalStyle(node, style, options) : { palette: null }
    return { rawViz, mappedData, error: null, palette: styled.palette }
  } catch (e) {
    clear(node)
    return { rawViz: null, mappedData: null, error: e.message || String(e), palette: null }
  }
}

/** Small, scalable preview for the chart gallery. */
export function renderThumbnail(node, chart, data, mapping) {
  const result = renderChart(node, {
    chart,
    data,
    mapping,
    visualOptions: { width: 480, height: 340, showLegend: false },
  })
  const svg = node.querySelector('svg')
  if (svg) {
    const w = parseFloat(svg.getAttribute('width')) || 480
    const h = parseFloat(svg.getAttribute('height')) || 340
    if (!svg.getAttribute('viewBox')) svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
    svg.removeAttribute('width')
    svg.removeAttribute('height')
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
  }
  return result
}
