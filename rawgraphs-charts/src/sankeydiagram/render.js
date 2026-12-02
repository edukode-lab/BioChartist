import * as d3 from 'd3'
import * as d3Sankey from 'd3-sankey-circular'
import { labelsOcclusion } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'

/*
Credits:
Inspired by https://observablehq.com/@d3/sankey-diagram
*/

// a node's value as written on it: whole numbers as they are, others with up to 2 decimals
const formatValue = (v) =>
  Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.2~f')(v)

export function render(
  svgNode,
  data,
  visualOptions,
  mapping,
  originalData,
  styles
) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    nodesWidth,
    //charts
    nodesPadding,
    linksOpacity,
    linksBlendMode,
    circularLinkGap,
    alignment,
    iterations,
    //labels
    showValues,
    showLabels,
    autoHideLabels,
    showLabelsOutline,
    colorNodes,
    // color scale
    colorScale,
  } = visualOptions

  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft,
  }

  const chartWidth = width - margin.left - margin.right
  const chartHeight = height - margin.top - margin.bottom

  // links are a deep copy of the dataset, to avoid modification of origina data variable
  const links = data.map((d) => Object.assign({}, d))
  // BioChartist: d3-sankey lays out NaN boxes when every flow is 0 or a node flows into itself
  if (!links.some((l) => l.value > 0)) throw new Error('The flows need values above zero')
  if (links.some((l) => l.source === l.target)) throw new Error('A flow goes from a node to itself: source and target must differ')

  //get nodes from links
  const nodes = Array.from(
    new Set(links.flatMap((l) => [l.source, l.target])),
    (id) => ({
      id,
    })
  )

  // convert option with alignment function names
  const alignments = {
    Left: 'sankeyLeft',
    Right: 'sankeyRight',
    Center: 'sankeyCenter',
    Justify: 'sankeyJustify',
  }

  const sankey = d3Sankey
    .sankeyCircular()
    .nodeId((d) => d.id)
    .nodeAlign(d3Sankey[alignments[alignment]])
    .nodeWidth(nodesWidth)
    .nodePadding(nodesPadding)
    .circularLinkGap(circularLinkGap)
    .extent([
      [0, 0],
      [chartWidth, chartHeight],
    ])
    .iterations(iterations)

  const network = sankey({
    nodes,
    links,
  })

  // add background
  d3.select(svgNode)
    .append('rect')
    .attr('width', width)
    .attr('height', height)
    .attr('x', 0)
    .attr('y', 0)
    .attr('fill', background)
    .attr('id', 'background')

  const svg = d3
    .select(svgNode)
    .append('g')
    .attr('transform', 'translate(' + margin.left + ',' + margin.top + ')')
    .attr('id', 'viz')

  svg
    .append('g')
    .selectAll('rect')
    .data(network.nodes)
    .join('rect')
    .attr('x', (d) => d.x0)
    .attr('y', (d) => d.y0)
    .attr('height', (d) => d.y1 - d.y0)
    .attr('width', (d) => d.x1 - d.x0)
    .attr('fill', (d) => (colorNodes ? colorScale(d.sourceLinks.length ? d.id : d.targetLinks.length ? d.targetLinks[0].source.id : d.id) : 'black'))
    .append('title')
    .text((d) => `${d.id}: ${d.value}`)

  const link = svg
    .append('g')
    .attr('class', 'links')
    .attr('fill', 'none')
    .attr('stroke-opacity', linksOpacity)
    .selectAll('path')
    .data(network.links)
    .enter()
    .append('path')
    .attr('d', (d) => d.path)
    .style('stroke-width', (link) => Math.max(1, link.width))
    .style('mix-blend-mode', linksBlendMode)
    .attr('stroke', (d) => colorScale(d.source.id))

  link
    .append('title')
    .text((d) => `${d.source.id} → ${d.target.id}: ${d.value}`)

  const nodesLabels = svg
    .append('g')
    .attr('id', 'labels')
    .selectAll('text')
    .data(showLabels ? network.nodes : [])
    .join('text')
    .attr('class', 'ig-label')
    .attr('x', (d) => (d.x0 < chartWidth / 2 ? d.x1 + 4 : d.x0 - 4))
    .attr('y', (d) => d.y0 + (d.y1 - d.y0) / 2)
    .attr('text-anchor', (d) => (d.x0 < chartWidth / 2 ? 'start' : 'end'))

  nodesLabels
    .append('tspan')
    .attr('alignment-baseline', 'middle')
    .text((d) => d.id)
    .styles(styles.labelPrimary)

  if (showValues) {
    nodesLabels
      .append('tspan')
      .attr('alignment-baseline', 'middle')
      .attr('x', (d) => (d.x0 < chartWidth / 2 ? d.x1 + 4 : d.x0 - 4))
      .attr('dy', parseFloat(styles.labelPrimary.fontSize) + 2)
      .text((d) => formatValue(d.value))
      .styles(styles.labelSecondary)

    nodesLabels.attr(
      'transform',
      `translate(0,${-parseFloat(styles.labelSecondary.fontSize) / 2})`
    )
  }

  if (showLabels && showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    nodesLabels.styles(styles.labelOutline)
  }

  if (showLabels && autoHideLabels) {
    labelsOcclusion(nodesLabels, (d) => d.value)
  }
}
