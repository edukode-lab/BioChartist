/*
Chord Diagram mainly based on the documents by Mike Bostrock: 
https://observablehq.com/@d3/chord-diagram
https://observablehq.com/@d3/chord-dependency-diagram

And on the document from Yan Holtz:
https://d3-graph-gallery.com/graph/chord_axis_labels.html

Implementation of the Chord Diagram and the Porting to RawGraps2.0 is based on the implementation of the Arc Diagram:
https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/arcdiagram

and on the official instructions for adding a new card;
https://github.com/rawgraphs/rawgraphs-charts/blob/master/docs/add-a-new-chart.md
*/

import * as d3 from 'd3'
import '../d3-styles.js'

export function render(
  svgNode,
  data,
  visualOptions,
  mapping,
  originalData,
  styles
) {
  const {
    // artboard
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    //chart
    ringWidth,
    chordPadding,
    ribbonPadding,
    chordPaddingSource,
    chordPaddingTarget,
    sortNodesBy,
    sortRibbonsBy,
    chordColors,
    chordOpacity,
    showChordGroupLabels,
    showValues,
    showHeads,
    headRadius,
  } = visualOptions

  // prepare data for chord diagram
  // following the example at
  // https://observablehq.com/@d3/chord-diagram
  const { names, matrix } = matrixFromData(data)

  const innerWidth = width - marginLeft - marginRight
  const innerHeight = height - marginTop - marginBottom

  // the names stand outside the ring: the ring leaves them the room (the widest one at the sides)
  const fontSize = parseFloat(styles.labelPrimary.fontSize) || 10
  const formatValue = (v) => (Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.2~f')(v))
  const labelText = (name, value) => (showValues ? `${name} (${formatValue(value)})` : name)
  let labelWidth = 0
  if (showChordGroupLabels) {
    try {
      const ctx = document.createElement('canvas').getContext('2d')
      ctx.font = `${fontSize}px Arial, sans-serif`
      const totals = {}
      data.forEach((e) => {
        totals[e.source] = (totals[e.source] || 0) + e.value
        totals[e.target] = (totals[e.target] || 0) + e.value
      })
      labelWidth = d3.max(Object.entries(totals), ([n, v]) => ctx.measureText(labelText(n, v)).width) || 0
    } catch (e) {
      labelWidth = 80
    }
  }
  // the names run along the radius, so the ring leaves room for the widest one all around
  const nameRoom = labelWidth ? Math.min(labelWidth + 14, Math.min(innerWidth, innerHeight) * 0.2) : 0
  const radius = Math.max(20, Math.min(innerWidth, innerHeight) / 2 - nameRoom)

  const translationX = innerWidth / 2 + marginLeft
  const translationY = innerHeight / 2 + marginTop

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
    .attr('transform', `translate(${translationX},${translationY})`)
    .attr('id', 'chord_diagram')

  const outerRadius = radius
  const innerRadius = outerRadius - ringWidth

  const chords = createChords(matrix, innerRadius)

  drawRing(svg, chords, innerRadius, outerRadius)
  drawChords(svg, chords, innerRadius)

  if (showChordGroupLabels) {
    drawGroupLabels(svg, chords, names, outerRadius)
  }

  function matrixFromData(data) {
    let names = Array.from(
      new Set(data.flatMap((entry) => [entry.source, entry.target]))
    )
    const numberOfNodes = names.length

    const matrix = Array(numberOfNodes)
    for (let row = 0; row < numberOfNodes; row++) {
      matrix[row] = Array(numberOfNodes).fill(0)
    }

    for (let entry of data) {
      const sourceIndex = names.indexOf(entry.source)
      const targetIndex = names.indexOf(entry.target)
      const value = entry.value
      matrix[sourceIndex][targetIndex] = value
    }

    return { names, matrix }
  }

  function createChords(matrix, innerRadius) {
    const chords = d3
      .chordDirected()
      .padAngle(chordPadding / innerRadius)
      .sortGroups((a, b) => {
        switch (sortNodesBy) {
          case 'totalDescending':
            return d3.descending(a, b)
            break
          case 'totalAscending':
            return d3.ascending(a, b)
            break
          case 'none':
            return 0
            break
        }
      })
      .sortSubgroups((a, b) => {
        switch (sortRibbonsBy) {
          case 'totalDescending':
            return d3.descending(a, b)
            break
          case 'totalAscending':
            return d3.ascending(a, b)
            break
          case 'none':
            return 0
            break
        }
      })
      .sortChords(d3.ascending)
    return chords(matrix)
  }

  function drawRing(svg, chords, innerRadius, outerRadius) {
    const arc = d3.arc().innerRadius(innerRadius).outerRadius(outerRadius)

    svg
      .append('g')
      .selectAll('g')
      .data(chords.groups)
      .join('g')
      .append('path')
      .attr('fill', (d) => chordColors(names[d.index]))
      .attr('d', arc)
  }

  function drawChords(svg, chords, innerRadius) {
    const ribbon = showHeads
      ? d3.ribbonArrow().headRadius(headRadius)
      : d3.ribbon()

    ribbon
      .padAngle(ribbonPadding / innerRadius)
      .sourceRadius(() => innerRadius - chordPaddingSource)
      .targetRadius(() => innerRadius - chordPaddingTarget)

    svg
      .append('g')
      .attr('fill-opacity', chordOpacity)
      .selectAll('path')
      .data(chords)
      .join('path')
      .attr('fill', (d) => chordColors(names[d.source.index]))
      .attr('d', ribbon)
  }

  function drawGroupLabels(svg, chords, names, radius) {
    // create a new array with info on chords groups and names
    const labelsData = chords.groups.map((d) => ({
      value: d.value,
      index: d.index,
      name: names[d.index],
      angle: (d.startAngle + d.endAngle) / 2,
    }))

    const labels = svg
      .append('g')
      .selectAll('g')
      .data(labelsData)
      .join('g')
      .attr('id', (d) => d.name)
      .attr(
        'transform',
        (d) =>
          `rotate(${(d.angle * 180) / Math.PI - 90}) translate(${radius},0)`
      )
      .append('text')
      .attr('x', 8)
      .attr('dy', '0.35em')
      .attr('transform', (d) =>
        d.angle > Math.PI ? 'rotate(180) translate(-16)' : null
      )
      .attr('text-anchor', (d) => (d.angle > Math.PI ? 'end' : null))
      .styles(styles.labelPrimary)
      .attr('class', 'ig-label')
      .text((d, i) => labelText(d.name, d.value))
  }
}
