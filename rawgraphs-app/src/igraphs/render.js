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
 * @returns {{rawViz: object|null, mappedData: any, error: string|null}}
 */
export function renderChart(node, { chart, data, mapping, visualOptions, style }) {
  clear(node)
  try {
    const options = { ...defaultVisualOptions(chart, mapping), ...(visualOptions || {}) }
    const viz = rawChart(chart, {
      data: data.dataset,
      mapping,
      dataTypes: data.dataTypes,
      visualOptions: options,
    })
    const mappedData = viz._getVizData()
    const rawViz = viz.renderToDOM(node, mappedData)
    if (style) applyGlobalStyle(node, style, options.background)
    return { rawViz, mappedData, error: null }
  } catch (e) {
    clear(node)
    return { rawViz: null, mappedData: null, error: e.message || String(e) }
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
