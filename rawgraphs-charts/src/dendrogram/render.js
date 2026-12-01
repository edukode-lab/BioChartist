import * as d3 from 'd3'
import { legend } from '@rawgraphs/rawgraphs-core'
import '../d3-styles.js'

// width of a text in the label font, to leave room for the names of the leaves
function textWidth(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.font = '10px Arial, sans-serif'
    return ctx.measureText(String(text)).width
  } catch (e) {
    return String(text).length * 5.5
  }
}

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
    // margins
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // legend
    showLegend,
    legendWidth,
    // colors
    colorScale,
    maxDiameter,
    layout,
    sizeOnlyLeaves,
    branchLengths,
    sortBy,
    // labels
    showHierarchyLabels,
    showLabelsOutline,
    showLeafNames,
    labelStyles,
  } = visualOptions

  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft,
  }

  //check if there are negative values, in case throw error
  data.forEach((d) => {
    if (d.size < 0) {
      throw new Error('"Size" values cannot be negative')
    }
  })

  // without a Label variable, each leaf is named by its last level
  const hasLabel = !!(mapping.label && mapping.label.value && mapping.label.value.length)
  const lastLevel = mapping.hierarchy.value[mapping.hierarchy.value.length - 1]
  const leafNames = (d) =>
    hasLabel
      ? Array.isArray(d.label)
        ? d.label
        : [d.label]
      : showLeafNames
      ? [d.hierarchy.get(lastLevel)]
      : []
  // the names of the leaves sit beyond the last level: the plot leaves them the room
  const namesRoom =
    (d3.max(data, (d) => d3.max(leafNames(d), (n) => textWidth(n))) || 0) + maxDiameter / 2 + 10
  const chartWidth = width - margin.left - Math.max(margin.right, namesRoom)
  const chartHeight = height - margin.top - margin.bottom

  // create the hierarchical structure
  const nest = d3.rollup(
    data,
    (v) => v[0],
    ...mapping.hierarchy.value.map((level) => (d) => d.hierarchy.get(level))
  )

  const hierarchy = d3
    .hierarchy(nest)
    // since maps have also a .size porperty, sum only values for leaves, and not for Maps
    .sum((d) => (d[1] instanceof Map ? 0 : d[1].size))
    // sort nodes according to options
    .sort((a, b) => {
      switch (sortBy) {
        case 'Size (descending)':
          return d3.descending(a.value, b.value)
        case 'Size (ascending)':
          return d3.ascending(a.value, b.value)
        case 'Name':
          return d3.ascending(a.data[0], b.data[0])
        default:
          return 0
      }
    })

  // filter nodes with empty values in the hierarchy
  // @TODO check if this works also with empty values in non-leaf nodes
  hierarchy
    .descendants()
    .filter((d) => d.data[0] === '') // select nodes with empty key
    .forEach((d) => {
      // BioChartist: a row that stops at a level describes that node (its branch length)
      if (d.data[1] && d.data[1].branch !== undefined) d.parent.ownLength = d.data[1].branch
      const index = d.parent.children.indexOf(d) // get its index in parent's children array
      d.parent.children.splice(index, 1) // remove it

      if (d.parent.children.length == 0) {
        // if it was the only children
        d.parent.data[1] = d.data[1] // move its values to parent
        delete d.parent.children // and remove the empty children array
      }
    })

  // size scale
  const sizeScale = d3
    .scaleSqrt()
    .domain([0, d3.max(hierarchy.leaves(), (d) => d.value)])
    .range([0, maxDiameter / 2])

  // get the total size
  const totalValue = d3.sum(hierarchy.leaves(), (d) => sizeScale(d.value) * 2)
  // compute padding
  const padding = (chartHeight - totalValue) / (hierarchy.leaves().length - 1)

  // dictionary to choose algorithm according to options
  const layouts = {
    'Cluster Dendogram': d3.cluster(),
    Tree: d3.tree(),
  }

  // compute the layout
  const tree = (nest) => {
    return layouts[layout] // compute according to the options
      .size([chartHeight, chartWidth])
      .separation((a, b) => sizeScale(a.value) + sizeScale(b.value) + padding)(
      hierarchy
    )
  }

  const root = tree(data)

  // BioChartist: branch lengths place every node at its distance from the root (a phylogram)
  const withLengths = !!branchLengths && !!(mapping.length && mapping.length.value)
  if (withLengths) {
    const own = (d) => {
      const v = d.children ? d.ownLength : d.data[1].branch
      return Number.isFinite(v) && v >= 0 ? v : 1
    }
    root.each((d) => {
      d.depthLength = d.parent ? d.parent.depthLength + own(d) : 0
    })
    const reach = d3.max(root.descendants(), (d) => d.depthLength) || 1
    const lengthScale = d3.scaleLinear().domain([0, reach]).range([0, chartWidth])
    root.each((d) => {
      d.y = lengthScale(d.depthLength)
    })
  }

  // add background
  d3.select(svgNode)
    .append('rect')
    .attr('width', showLegend ? width + legendWidth : width)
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
    .attr('id', 'links')
    .selectAll('path')
    .data(root.links())
    .join('path')
    .attr(
      'd',
      d3
        .linkHorizontal()
        .x((d) => d.y)
        .y((d) => d.x)
    )
    .attr('fill', 'none')
    .attr('stroke', '#ccc')

  const node = svg
    .append('g')
    .attr('id', 'nodes')
    .selectAll('g')
    .data(root.descendants())
    .join('g')
    .attr('id', (d) => d.data[0])
    .attr('transform', (d) => `translate(${d.y},${d.x})`)

  node
    .append('circle')
    .attr('fill', function (d) {
      if ('children' in d) {
        // if not leaf, check if leaves has the same value
        const childrenColors = [
          ...new Set(d.leaves().map((l) => l.data[1].color)),
        ]
        return childrenColors.length == 1
          ? colorScale(childrenColors[0])
          : '#ccc'
      } else {
        // otherwise, if it's a leaf use its own color
        return colorScale(d.data[1].color)
      }
    })
    .attr('r', (d) => {
      if (sizeOnlyLeaves) {
        return d.children ? 5 : sizeScale(d.value)
      } else {
        return sizeScale(d.value)
      }
    })

  node
    .filter((d) => (showHierarchyLabels ? true : !d.children))
    .append('text')
    .attr('class', 'ig-label') // lets the app hide the names (see globalStyle)
    .attr('text-anchor', (d) => (d.children ? 'end' : 'start'))
    .attr('dominant-baseline', 'text-before-edge')
    .selectAll('tspan')
    .data((d) => {
      if (d.children) {
        return [
          {
            string: d.data[0],
            x: sizeOnlyLeaves ? -6 - 2 : -sizeScale(d.value) - 2,
            children: true,
          },
        ]
      } else {
        const xpos = sizeScale(d.value)
        // [d.data[0]]
        // .concat(d.data[1].label)
        // .map((d) => ({ string: d, x: xpos }))
        return leafNames(d.data[1]).map((d) => ({ string: d, x: xpos + 2 }))
      }
    })
    .join('tspan')
    .attr('x', (d) => d.x)
    .attr('y', 0)
    .attr('dy', (d, i) => i * 12)
    .text((d) => d.string)
    .styles((d, i) => {
      if (d.children) {
        return styles['labelSecondary']
      } else {
        return styles[labelStyles[i]] || styles.labelPrimary
      }
    })

  node.selectAll('text').each(function () {
    const sel = d3.select(this)
    sel.attr('transform', function (d) {
      const height = sel.node().getBBox().height
      return `translate(0,${-height / 2})`
    })
  })

  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    node.selectAll('text').styles(styles.labelOutline)
  }

  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = d3
      .select(svgNode)
      .append('g')
      .attr('id', 'legend')
      .attr('transform', `translate(${width},${marginTop})`)

    const chartLegend = legend().legendWidth(legendWidth)

    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale)
    }

    chartLegend.addSize(
      mapping.size.value ? mapping.size.value : 'Number of records',
      sizeScale,
      'circle'
    )

    legendLayer.call(chartLegend)
  }
}
