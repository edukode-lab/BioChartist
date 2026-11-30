import {
  alluvialdiagram,
  arcdiagram,
  barchart,
  barchartmultiset,
  barchartstacked,
  beeswarm,
  boxplot,
  bubblechart,
  bumpchart,
  chorddiagram,
  circlepacking,
  circularDendrogram,
  contourPlot,
  convexHull,
  dendrogram,
  ganttChart,
  hexagonalBinning,
  horizongraph,
  linechart,
  matrixplot,
  meanerror,
  rarefaction,
  venn,
  histogram,
  parallelcoordinates,
  piechart,
  radarchart,
  radialbarchart,
  sankeydiagram,
  slopechart,
  streamgraph,
  sunburst,
  treemap,
  violinplot,
  voronoidiagram,
  voronoitreemap,
} from '@rawgraphs/rawgraphs-charts'

import { calendarHeatmap } from '@rawgraphs/rawgraphs-calendar-heatmap'
import calendarThumb from './biochartist/calendarheatmap_thumb.svg?url'

// New charts, not included into first release.
// Comment at necessity.
let charts = [
  alluvialdiagram,
  arcdiagram,
  barchart,
  barchartmultiset,
  barchartstacked,
  beeswarm,
  boxplot,
  bubblechart,
  bumpchart,
  calendarHeatmap,
  chorddiagram,
  circlepacking,
  circularDendrogram,
  contourPlot,
  convexHull,
  dendrogram,
  ganttChart,
  hexagonalBinning,
  horizongraph,
  linechart,
  matrixplot,
  meanerror,
  rarefaction,
  venn,
  histogram,
  parallelcoordinates,
  piechart,
  radarchart,
  radialbarchart,
  sankeydiagram,
  slopechart,
  streamgraph,
  sunburst,
  treemap,
  violinplot,
  voronoidiagram,
  voronoitreemap,
]

// The published rawgraphs-charts build ships the Gantt chart without an id
if (!ganttChart.metadata.id) ganttChart.metadata.id = 'rawgraphs.ganttchart'

// The calendar heatmap comes from its own package, with the RAWGraphs thumbnail
calendarHeatmap.metadata.thumbnail = calendarThumb

export default charts
