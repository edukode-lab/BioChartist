import * as d3 from 'd3';
import { selection, transition, select } from 'd3';
import { getDimensionAggregator, labelsOcclusion, dateFormats as dateFormats$1, legend } from '@rawgraphs/rawgraphs-core';
import * as d3Sankey from 'd3-sankey';
import * as louvain from 'louvain';
import * as d3Gridding from 'd3-gridding';
import * as d3Contour from 'd3-contour';
import * as d3Hexbin from 'd3-hexbin';
import * as d3Sankey$1 from 'd3-sankey-circular';
import * as d3VoronoiTreemap from 'd3-voronoi-treemap';

var img$1z = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M11%2c22V10a20.9062%2c20.9062%2c0%2c0%2c0%2c6.5132-.8467A28.83%2c28.83%2c0%2c0%2c1%2c26%2c8V20a17.3874%2c17.3874%2c0%2c0%2c0-5.3887.7461A32.6927%2c32.6927%2c0%2c0%2c1%2c11%2c22Z'/%3e %3cpath class='cls-1' d='M26%2c31c-3.7344%2c0-5.6812-1.5605-7.563-3.0693C16.5571%2c26.4238%2c14.7822%2c25%2c11%2c25V23a12.3663%2c12.3663%2c0%2c0%2c1%2c8.688%2c3.37C21.4482%2c27.7812%2c22.9683%2c29%2c26%2c29Z'/%3e %3cpath class='cls-1' d='M26%2c48a23.5%2c23.5%2c0%2c0%2c1-7.0669-.9668A26.3491%2c26.3491%2c0%2c0%2c0%2c11%2c46V45a27.1771%2c27.1771%2c0%2c0%2c1%2c8.1914%2c1.0674A22.6573%2c22.6573%2c0%2c0%2c0%2c26%2c47Z'/%3e %3cpath class='cls-1' d='M21.2993%2c35.2588C19.2412%2c31.1338%2c16.68%2c26%2c11%2c26v5c2.4126%2c0%2c3.81%2c2.4521%2c5.8252%2c6.4912C18.8149%2c41.48%2c21.07%2c46%2c26%2c46V41C24.291%2c41%2c23.0293%2c38.7266%2c21.2993%2c35.2588Z'/%3e %3cpath class='cls-1' d='M12.5836%2c37.842c.1-.0185.198-.0409.296-.0628a6.124%2c6.124%2c0%2c0%2c0%2c2.342-1.2278%2c20.3684%2c20.3684%2c0%2c0%2c0-1.9436-3.2A4.2569%2c4.2569%2c0%2c0%2c1%2c11%2c34v4a8.8714%2c8.8714%2c0%2c0%2c0%2c1.108-.0754C12.2734%2c37.9028%2c12.43%2c37.8738%2c12.5836%2c37.842Z'/%3e %3cpath class='cls-1' d='M12.5836%2c37.842c-.1534.0318-.31.0608-.4756.0826C12.2714%2c37.9042%2c12.4261%2c37.8712%2c12.5836%2c37.842Z'/%3e %3cpath class='cls-1' d='M20.2266%2c31.1521q.1554-.2645.3068-.5248c-.38-.2127-.7429-.4356-1.0826-.6712C19.7243%2c30.347%2c19.98%2c30.7478%2c20.2266%2c31.1521Z'/%3e %3cpath class='cls-1' d='M22.6331%2c27.217C23.6544%2c25.8058%2c24.6485%2c25%2c26%2c25V21c-3.049%2c0-5.0381%2c1.722-6.6038%2c3.8708.3185.2433.626.4855.9177.7194A14.7276%2c14.7276%2c0%2c0%2c0%2c22.6331%2c27.217Z'/%3e %3cpath class='cls-1' d='M15.6867%2c37.4536A7.0944%2c7.0944%2c0%2c0%2c1%2c11%2c39v5a11.9758%2c11.9758%2c0%2c0%2c0%2c7.0875-2.1011A43.2363%2c43.2363%2c0%2c0%2c1%2c15.93%2c37.9376C15.8469%2c37.77%2c15.7673%2c37.6132%2c15.6867%2c37.4536Z'/%3e %3cpath class='cls-1' d='M22.1942%2c34.8124c.488.9783.9567%2c1.8891%2c1.4092%2c2.6751A5.5643%2c5.5643%2c0%2c0%2c1%2c26%2c37V32a10.382%2c10.382%2c0%2c0%2c0-4.6966%2c1.0617C21.6182%2c33.6611%2c21.9141%2c34.2512%2c22.1942%2c34.8124Z'/%3e %3cpath class='cls-1' d='M45%2c21a32.2725%2c32.2725%2c0%2c0%2c1-9.4824-1.2363A17.7621%2c17.7621%2c0%2c0%2c0%2c30%2c19V8a28.3864%2c28.3864%2c0%2c0%2c1%2c8.3574%2c1.1367A21.5746%2c21.5746%2c0%2c0%2c0%2c45%2c10Z'/%3e %3cpath class='cls-1' d='M30%2c33V29c2.5938%2c0%2c3.8428-1.168%2c5.5713-2.7852C37.5791%2c24.3369%2c40.0771%2c22%2c45%2c22v4c-3.3438%2c0-4.8232%2c1.3838-6.6963%2c3.1357C36.3672%2c30.9473%2c34.1729%2c33%2c30%2c33Z'/%3e %3cpath class='cls-1' d='M32.9%2c27.1582a15.8624%2c15.8624%2c0%2c0%2c0%2c1.9886-1.6743c.5388-.5039%2c1.1334-1.0568%2c1.8121-1.5978C35.1165%2c21.7252%2c33.05%2c20%2c30%2c20v5C31.0908%2c25%2c31.9682%2c25.7776%2c32.9%2c27.1582Z'/%3e %3cpath class='cls-1' d='M39.8439%2c37.2858A8.31%2c8.31%2c0%2c0%2c0%2c45%2c39V34a3.5994%2c3.5994%2c0%2c0%2c1-2.3789-.918A18.517%2c18.517%2c0%2c0%2c0%2c39.8439%2c37.2858Z'/%3e %3cpath class='cls-1' d='M30%2c48V46a22.2335%2c22.2335%2c0%2c0%2c0%2c6.68-.916A27.6268%2c27.6268%2c0%2c0%2c1%2c45%2c44v2a25.8976%2c25.8976%2c0%2c0%2c0-7.8037%2c1.0166A24.2237%2c24.2237%2c0%2c0%2c1%2c30%2c48Z'/%3e %3cpath class='cls-1' d='M30%2c45V41c2.0371%2c0%2c3.3135-2.1133%2c5.1738-5.5928C37.1758%2c31.6621%2c39.668%2c27%2c45%2c27v4c-2.7373%2c0-4.2051%2c2.3779-6.2988%2c6.293C36.7705%2c40.9053%2c34.582%2c45%2c30%2c45Z'/%3e %3cpath class='cls-1' d='M37.8054%2c40.8811A11.9848%2c11.9848%2c0%2c0%2c0%2c45%2c43V40a9.0475%2c9.0475%2c0%2c0%2c1-5.6929-1.721C38.8468%2c39.1355%2c38.3541%2c40.0225%2c37.8054%2c40.8811Z'/%3e %3cpath class='cls-1' d='M34.2919%2c34.9358l.0362-.0675A10.4945%2c10.4945%2c0%2c0%2c0%2c30%2c34v3a7.7192%2c7.7192%2c0%2c0%2c1%2c2.842.4883C33.2766%2c36.7889%2c33.7477%2c35.9537%2c34.2919%2c34.9358Z'/%3e %3c/g%3e %3cg id='primary'%3e %3crect class='cls-2' x='8' y='10' width='2' height='21'/%3e %3crect class='cls-2' x='8' y='34' width='2' height='12'/%3e %3crect class='cls-2' x='46' y='10' width='2' height='21'/%3e %3crect class='cls-2' x='46' y='34' width='2' height='12'/%3e %3crect class='cls-2' x='27' y='8' width='2' height='17'/%3e %3crect class='cls-2' x='27' y='29' width='2' height='8'/%3e %3crect class='cls-2' x='27' y='41' width='2' height='7'/%3e %3c/g%3e%3c/svg%3e";

var img$1y = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cpath d='M36%2c26.8C95%2c26.8%2c95%2c26.8%2c154%2c26.8' fill='none' stroke='%23136E86' stroke-opacity='0.38' stroke-width='21.5'/%3e%3cpath d='M36%2c42.9C95%2c42.9%2c95%2c65.7%2c154%2c65.7' fill='none' stroke='%23136E86' stroke-opacity='0.38' stroke-width='10.8'/%3e%3cpath d='M36%2c50.1C95%2c50.1%2c95%2c109.9%2c154%2c109.9' fill='none' stroke='%23136E86' stroke-opacity='0.38' stroke-width='3.6'/%3e%3cpath d='M36%2c67.4C95%2c67.4%2c95%2c41.1%2c154%2c41.1' fill='none' stroke='%236CC5C0' stroke-opacity='0.38' stroke-width='7.2'/%3e%3cpath d='M36%2c80C95%2c80%2c95%2c80%2c154%2c80' fill='none' stroke='%236CC5C0' stroke-opacity='0.38' stroke-width='17.9'/%3e%3cpath d='M36%2c94.3C95%2c94.3%2c95%2c117.1%2c154%2c117.1' fill='none' stroke='%236CC5C0' stroke-opacity='0.38' stroke-width='10.8'/%3e%3cpath d='M36%2c113.5C95%2c113.5%2c95%2c46.5%2c154%2c46.5' fill='none' stroke='%23A9B8C4' stroke-opacity='0.38' stroke-width='3.6'/%3e%3cpath d='M36%2c118.9C95%2c118.9%2c95%2c92.6%2c154%2c92.6' fill='none' stroke='%23A9B8C4' stroke-opacity='0.38' stroke-width='7.2'/%3e%3cpath d='M36%2c133.2C95%2c133.2%2c95%2c133.2%2c154%2c133.2' fill='none' stroke='%23A9B8C4' stroke-opacity='0.38' stroke-width='21.5'/%3e%3cpath d='M166%2c25C225%2c25%2c225%2c26.3%2c284%2c26.3' fill='none' stroke='%23136E86' stroke-opacity='0.38' stroke-width='17.9'/%3e%3cpath d='M166%2c37.5C225%2c37.5%2c225%2c65.2%2c284%2c65.2' fill='none' stroke='%23136E86' stroke-opacity='0.38' stroke-width='7.2'/%3e%3cpath d='M166%2c44.7C225%2c44.7%2c225%2c113.1%2c284%2c113.1' fill='none' stroke='%23136E86' stroke-opacity='0.38' stroke-width='7.2'/%3e%3cpath d='M166%2c65.7C225%2c65.7%2c225%2c40.7%2c284%2c40.7' fill='none' stroke='%236CC5C0' stroke-opacity='0.38' stroke-width='10.8'/%3e%3cpath d='M166%2c81.8C225%2c81.8%2c225%2c79.6%2c284%2c79.6' fill='none' stroke='%236CC5C0' stroke-opacity='0.38' stroke-width='21.5'/%3e%3cpath d='M166%2c94.3C225%2c94.3%2c225%2c118.5%2c284%2c118.5' fill='none' stroke='%236CC5C0' stroke-opacity='0.38' stroke-width='3.6'/%3e%3cpath d='M166%2c109.9C225%2c109.9%2c225%2c47.8%2c284%2c47.8' fill='none' stroke='%23A9B8C4' stroke-opacity='0.38' stroke-width='3.6'/%3e%3cpath d='M166%2c115.3C225%2c115.3%2c225%2c93.9%2c284%2c93.9' fill='none' stroke='%23A9B8C4' stroke-opacity='0.38' stroke-width='7.2'/%3e%3cpath d='M166%2c127.9C225%2c127.9%2c225%2c129.2%2c284%2c129.2' fill='none' stroke='%23A9B8C4' stroke-opacity='0.38' stroke-width='17.9'/%3e%3crect x='24' y='16' width='12' height='35.9' rx='2.5' fill='%23136E86'/%3e%3crect x='24' y='63.9' width='12' height='35.9' rx='2.5' fill='%236CC5C0'/%3e%3crect x='24' y='111.7' width='12' height='32.3' rx='2.5' fill='%23A9B8C4'/%3e%3crect x='154' y='16' width='12' height='32.3' rx='2.5' fill='%23136E86'/%3e%3crect x='154' y='60.3' width='12' height='35.9' rx='2.5' fill='%236CC5C0'/%3e%3crect x='154' y='108.1' width='12' height='35.9' rx='2.5' fill='%23A9B8C4'/%3e%3crect x='284' y='17.4' width='12' height='32.3' rx='2.5' fill='%23136E86'/%3e%3crect x='284' y='61.6' width='12' height='35.9' rx='2.5' fill='%236CC5C0'/%3e%3crect x='284' y='109.5' width='12' height='28.7' rx='2.5' fill='%23A9B8C4'/%3e%3c/svg%3e";

const metadata$O = {
  name: 'Alluvial Diagram',
  id: 'rawgraphs.alluvialdiagram',
  thumbnail: img$1y,
  icon: img$1z,
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/alluvialdiagram',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-an-alluvial-diagram/',
  categories: ['correlations', 'proportions'],
  description: 'It shows correlations between categorical dimensions representing them as flows, visually linking categories with shared items. Each rectangle represents a unique value in the selected dimension, its height is proportional to its value. Correlations are represented with curved lines whose width is proportional to their value.'
};

const dimensions$N = [{
  id: 'steps',
  name: 'Steps',
  validTypes: ['number', 'date', 'string'],
  required: true,
  multiple: true,
  minValues: 2
}, {
  id: 'size',
  name: 'Size',
  validTypes: ['number'],
  required: false,
  aggregation: true,
  aggregationDefault: 'sum'
}];

const mapData$N = function (data, mapping, dataTypes, dimensions) {
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);
  const results = [];

  // compute the rollup for each couple of steps
  // @TODO move this as grouping function
  mapping.steps.value.slice(0, -1).forEach((step1, index) => {
    //get the second step
    const step2 = mapping.steps.value[index + 1];
    d3.rollups(data, v => {
      const item = {
        sourceName: v[0][step1],
        sourceStep: step1,
        source: step1 + ' - ' + v[0][step1],
        targetName: v[0][step2],
        targetStep: step2,
        target: step2 + ' - ' + v[0][step2],
        value: mapping.size.value ? sizeAggregator(v.map(d => d[mapping.size.value])) : v.length
      };
      results.push(item);
      return item;
    }, d => d[step1] + '_' + d[step2]);
  });
  return results.filter(d => d.value > 0);
};

selection.prototype.styles = styles$1;
transition.prototype.styles = styles$1;

//other approach
// export const multiStyles = function (styles) {
//   return function (selection) {
//     for (const property in styles) {
//       selection.style(property, styles[property])
//     }
//   }
// }

//adapted from https://github.com/gka/d3-jetpack/blob/master/src/st.js
function styles$1(name, value) {
  if (typeof name == 'object') {
    for (var key in name) {
      addStyle(this, key, name[key]);
    }
    return this;
  } else if (typeof name === 'function') {
    return this.each(styleFunction(name));
  } else {
    return arguments.length == 1 ? this.style(name) : addStyle(this, name, value);
  }
  function addStyle(sel, style, value) {
    style = style.replace(/([a-z\d])([A-Z])/g, '$1-$2').toLowerCase();
    var pxStyles = 'top left bottom right padding-top padding-left padding-bottom padding-right border-top b-width border-left-width border-botto-width m border-right-width margin-top margin-left margin-bottom margin-right font-size width stroke-width line-height margin padding border border-radius max-width min-width max-height min-height';
    if (~pxStyles.indexOf(style)) {
      sel.style(style, typeof value == 'function' ? wrapPx(value) : addPx(value));
    } else {
      sel.style(style, value);
    }
    return sel;
  }
  function addPx(d) {
    return d.match ? d : d + 'px';
  }
  function wrapPx(fn) {
    return function () {
      var val = fn.apply(this, arguments);
      return addPx(val);
    };
  }
  function styleFunction(value) {
    return function () {
      var v = value.apply(this, arguments);
      for (var key in v) {
        addStyle(select(this), key, v[key]);
      }
    };
  }
}

// a node's value as written on it: whole numbers as they are, others with up to 2 decimals
const formatValue$6 = v => Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.2~f')(v);
function render$O(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard
    width,
    height,
    background,
    // margins
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // chart options
    nodesWidth,
    nodesPadding,
    linksOpacity,
    sortNodesBy,
    verticalAlignment,
    linksBlendMode,
    // color
    colorScale,
    // Labels
    showValues,
    showLabels,
    autoHideLabels,
    showLabelsOutline,
    colorNodes
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  // the titles of the steps stand in a row above the plot: the plot gives them the room the margin does not have
  const titleRoom = Math.max(0, 16 - margin.top);
  const chartHeight = height - margin.top - margin.bottom - titleRoom;

  // links are a deep copy of the dataset, to avoid modification of origina data variable
  const links = data.map(d => Object.assign({}, d));

  //get unique nodes from links. @TODO: probably it could be improved
  let nodes = links.flatMap(l => [{
    id: l.source,
    name: l.sourceName,
    step: l.sourceStep
  }, {
    id: l.target,
    name: l.targetName,
    step: l.targetStep
  }]).reduce((map, obj) => {
    map.set(obj.id, obj);
    return map;
  }, new Map());
  nodes = Array.from(nodes).map(d => d[1]);
  const sankey = d3Sankey.sankey().nodeId(d => d.id).nodeWidth(nodesWidth).nodePadding(nodesPadding).extent([[0, 0], [chartWidth, chartHeight]]).iterations(0); // no iterations since we compute all the positions

  // compute the sankey network (calculate size, define x and y positions.)
  const network = sankey({
    nodes,
    links
  });

  // sort nodes according to options

  switch (sortNodesBy) {
    case 'sizeDescending':
      network.nodes.sort((a, b) => d3.descending(a.value, b.value));
      break;
    case 'sizeAscending':
      network.nodes.sort((a, b) => d3.ascending(a.value, b.value));
      break;
    case 'name':
      network.nodes
      //first sort by type
      .sort((a, b) => d3.ascending(typeof a.name, typeof b.name))
      // then by actual value
      .sort((a, b) => d3.ascending(a.name, b.name));
      break;
  }

  //check the amount of space required
  let verticalSize = d3.rollups(network.nodes, v => v.length - 1, d => d.step);
  let maxItemsAmount = d3.max(verticalSize, d => d[1]);
  if (maxItemsAmount * nodesPadding > chartHeight) {
    throw new Error('Padding is too high for artboard height. To represent all the ' + maxItemsAmount + ' items, increase artbort height above ' + (maxItemsAmount * nodesPadding + margin.top + margin.bottom) + 'px OR decrase padding below ' + Math.floor(chartHeight / maxItemsAmount) + 'px in the panel "chart" > "Padding"');
  }

  // compute x positions of groups
  // get the first node for each category
  // we don't use the sankey.nodeSort() and sankey.linkSort()
  // d3 functions since it doens't allow to center vertically the nodes

  const xScale = d3.scaleBand().range([0, chartWidth - nodesWidth]).domain(mapping.steps.value).align(0).paddingInner(1);

  // update nodes vertical position
  d3.groups(network.nodes, d => d.step)
  // for each group, compute position
  .forEach(group => {
    // compute the starting point.
    let yPos0 = 0;
    const totalSize = d3.sum(group[1], d => d.y1 - d.y0) + (group[1].length - 1) * nodesPadding;
    // if top, do nothing.
    // if bottom, sum the size of nodes and required padding.
    // if center, the hal of the previous
    switch (verticalAlignment) {
      case 'Bottom':
        yPos0 = chartHeight - totalSize;
        break;
      case 'Center':
        yPos0 = (chartHeight - totalSize) / 2;
        break;
    }

    // take the list of nodes in the group, and recompute positions
    group[1].reduce((ypos, node) => {
      const nodeSize = node.y1 - node.y0;
      node.y0 = ypos;
      node.y1 = ypos + nodeSize;
      node.x0 = xScale(node.step);
      node.x1 = node.x0 + nodesWidth;
      return ypos + nodeSize + nodesPadding;
    }, yPos0);
  });

  // sort edges to avoid overlaps
  network.nodes.forEach(node => {
    node.sourceLinks.sort((a, b) => d3.ascending(a.target.y0, b.target.y0));
    node.targetLinks.sort((a, b) => d3.ascending(a.source.y0, b.source.y0));
  });

  // updates link position
  sankey.update(network);

  // draw background
  d3.select(svgNode).append('rect').attr('width', width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + margin.left + ',' + (margin.top + titleRoom) + ')').attr('id', 'visualization');
  svg.append('g').selectAll('rect').data(network.nodes).join('rect').attr('x', d => d.x0).attr('y', d => d.y0).attr('height', d => d.y1 - d.y0).attr('width', d => d.x1 - d.x0).attr('fill', d => colorNodes ? colorScale(d.sourceLinks.length ? d.id : d.targetLinks.length ? d.targetLinks[0].source.id : d.id) : 'black').append('title').text(d => `${d.name}: ${d.value}`);
  const link = svg.append('g').attr('fill', 'none').attr('stroke-opacity', linksOpacity).selectAll('g').data(network.links).join('g').style('mix-blend-mode', linksBlendMode);
  link.append('path').attr('d', d3Sankey.sankeyLinkHorizontal()).attr('stroke', d => colorScale(d.source.id)).attr('stroke-width', d => Math.max(1, d.width));
  link.append('title').text(d => `${d.source.name} → ${d.target.name}: ${d.value}`);
  const nodesLabels = svg.append('g').attr('id', 'labels').selectAll('text').data(showLabels ? network.nodes : []).join('text').attr('class', 'ig-label').attr('x', d => d.x0 < chartWidth / 2 ? d.x1 + 4 : d.x0 - 4).attr('y', d => d.y0 + (d.y1 - d.y0) / 2).attr('text-anchor', d => d.x0 < chartWidth / 2 ? 'start' : 'end');
  nodesLabels.append('tspan').attr('alignment-baseline', 'middle').attr('x', d => d.x0 < chartWidth / 2 ? d.x1 + 4 : d.x0 - 4).text(d => d.name).styles(styles.labelPrimary);
  if (showValues) {
    nodesLabels.append('tspan').attr('alignment-baseline', 'middle').attr('x', d => d.x0 < chartWidth / 2 ? d.x1 + 4 : d.x0 - 4).attr('dy', parseFloat(styles.labelPrimary.fontSize) + 2).text(d => formatValue$6(d.value)).styles(styles.labelSecondary);
    nodesLabels.attr('transform', `translate(0,${-parseFloat(styles.labelSecondary.fontSize) / 2})`);
  }
  if (showLabels && showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    nodesLabels.styles(styles.labelOutline);
  }
  if (showLabels && autoHideLabels) {
    labelsOcclusion(nodesLabels, d => d.value);
  }

  // add steps titles
  const firstNodes = d3.groups(network.nodes, d => d.step).map(d => d[1][0]);

  // all in one row above the plot; the first and the last are aligned inwards so they are not cut
  const leftmost = d3.min(firstNodes, d => d.x0);
  const rightmost = d3.max(firstNodes, d => d.x1);
  const isFirst = d => d.x0 === leftmost;
  const isLast = d => d.x1 === rightmost;
  svg.append('g').selectAll('text').data(firstNodes).join('text').attr('x', d => isFirst(d) ? d.x0 : isLast(d) ? d.x1 : d.x0 + nodesWidth / 2).attr('y', -6).text(d => d.step).styles(styles.axisLabel).style('text-anchor', d => isFirst(d) ? 'start' : isLast(d) ? 'end' : 'middle');
}

const visualOptions$O = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 10,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 10,
    group: 'artboard'
  },
  nodesWidth: {
    type: 'number',
    label: 'Nodes width',
    default: 5,
    group: 'chart'
  },
  nodesPadding: {
    type: 'number',
    label: 'Padding',
    default: 5,
    group: 'chart'
  },
  linksOpacity: {
    type: 'number',
    label: 'Links opacity (0-1)',
    default: 1,
    step: 0.1,
    min: 0,
    max: 1,
    group: 'chart'
  },
  linksBlendMode: {
    type: 'text',
    label: 'Links blend mode',
    group: 'chart',
    options: ['normal', 'multiply'],
    default: 'multiply'
  },
  sortNodesBy: {
    type: 'text',
    label: 'Sort nodes by',
    group: 'chart',
    options: [{
      label: 'Size (descending)',
      value: 'sizeDescending'
    }, {
      label: 'Size (ascending)',
      value: 'sizeAscending'
    }, {
      label: 'Name',
      value: 'name'
    }, {
      label: 'Minimize Overlaps',
      value: 'auto'
    }],
    default: 'sizeAscending'
  },
  verticalAlignment: {
    type: 'text',
    label: 'Flows alignment',
    group: 'chart',
    options: ['Top', 'Center', 'Bottom'],
    default: 'Center'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'source',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  showValues: {
    type: 'boolean',
    label: 'Show nodes values',
    default: false,
    group: 'Labels'
  },
  showLabels: {
    type: 'boolean',
    label: 'Show node names',
    default: true,
    group: 'Labels'
  },
  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'Labels',
    disabled: {
      showLabels: false
    }
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: true,
    group: 'Labels',
    disabled: {
      showLabels: false
    }
  },
  colorNodes: {
    type: 'boolean',
    label: 'Colour the nodes like their flows',
    default: false,
    group: 'chart'
  }
};

var styles = {"axisLabel":{"fontFamily":"Arial, sans-serif","fontSize":"12px","fill":"#7b7b7b","fontWeight":"bold"},"axisLine":{"stroke":"#ccc"},"labelPrimary":{"fontFamily":"Arial, sans-serif","fontSize":"10px","fill":"black","fontWeight":"bold"},"labelSecondary":{"fontFamily":"Arial, sans-serif","fontSize":"10px","fill":"black","fontWeight":"normal"},"labelItalic":{"fontFamily":"Arial, sans-serif","fontSize":"10px","fill":"black","fontWeight":"normal","fontStyle":"italic"},"seriesLabel":{"fontFamily":"Arial, sans-serif","fontSize":"12px","fill":"black","fontWeight":"bold","dominantBaseline":"hanging"},"labelOutline":{"strokeWidth":"2px","paintOrder":"stroke","stroke":"white","strokeLinecap":"round","strokeLinejoin":"round"}};

var alluvialdiagram = {
  metadata: metadata$O,
  dimensions: dimensions$N,
  mapData: mapData$N,
  render: render$O,
  visualOptions: visualOptions$O,
  styles
};

var img$1x = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M46%2c36.5a12.5819%2c12.5819%2c0%2c0%2c0-.0647-1.2765A18.4765%2c18.4765%2c0%2c0%2c0%2c9.0491%2c35.53%2c9.5958%2c9.5958%2c0%2c0%2c0%2c9%2c36.5h1a2.5%2c2.5%2c0%2c0%2c1%2c5%2c0h1a5.4595%2c5.4595%2c0%2c0%2c1%2c6.2635-5.4406A12.4026%2c12.4026%2c0%2c0%2c0%2c21%2c36.5h1a11.4147%2c11.4147%2c0%2c0%2c1%2c1.2594-5.2061A5.5067%2c5.5067%2c0%2c0%2c1%2c27%2c36.5h1a9.4809%2c9.4809%2c0%2c0%2c0-3.3994-7.2723%2c11.4824%2c11.4824%2c0%2c0%2c1%2c19.39%2c2.5843A6.4914%2c6.4914%2c0%2c0%2c0%2c33%2c36.5h1a2.5%2c2.5%2c0%2c0%2c1%2c5%2c0h1A3.5042%2c3.5042%2c0%2c0%2c0%2c36.5%2c33a3.4586%2c3.4586%2c0%2c0%2c0-1.5038.3531%2c5.4954%2c5.4954%2c0%2c0%2c1%2c9.9754%2c2.5853c.0091.1873.0284.372.0284.5616ZM21.5%2c30a6.5082%2c6.5082%2c0%2c0%2c0-6.1676%2c4.4611%2c3.4741%2c3.4741%2c0%2c0%2c0-4.8217-.8345%2c8.4807%2c8.4807%2c0%2c0%2c1%2c12.6938-4.2c-.1559.2262-.2967.4627-.4378.6993A6.4973%2c6.4973%2c0%2c0%2c0%2c21.5%2c30Zm3.4943%2c1.0281a6.48%2c6.48%2c0%2c0%2c0-1.2336-.6144c.08-.1275.1542-.2587.2389-.3828A8.5707%2c8.5707%2c0%2c0%2c1%2c24.9943%2c31.0281ZM33.5%2c24a12.4777%2c12.4777%2c0%2c0%2c0-9.6944%2c4.6233A9.4733%2c9.4733%2c0%2c0%2c0%2c11.024%2c30.6584a17.4738%2c17.4738%2c0%2c0%2c1%2c31.9686-2.27A12.469%2c12.469%2c0%2c0%2c0%2c33.5%2c24Z'/%3e %3c/g%3e %3cg id='primary'%3e %3ccircle class='cls-2' cx='9.5' cy='36.5' r='1.5'/%3e %3ccircle class='cls-2' cx='15.5' cy='36.5' r='1.5'/%3e %3ccircle class='cls-2' cx='21.5' cy='36.5' r='1.5'/%3e %3ccircle class='cls-2' cx='27.5' cy='36.5' r='1.5'/%3e %3ccircle class='cls-2' cx='33.5' cy='36.5' r='1.5'/%3e %3ccircle class='cls-2' cx='39.5' cy='36.5' r='1.5'/%3e %3ccircle class='cls-2' cx='45.5' cy='36.5' r='1.5'/%3e %3c/g%3e%3c/svg%3e";

var img$1w = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='122' x2='296' y2='122' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cpath d='M32 122A34.9 24.4 0 0 1 101.8 122' fill='none' stroke='%230D5468' stroke-width='2.75' stroke-linecap='round' stroke-linejoin='round' opacity='.8'/%3e%3cpath d='M55.3 122A58.2 40.7 0 0 1 171.6 122' fill='none' stroke='%232FA39E' stroke-width='2.75' stroke-linecap='round' stroke-linejoin='round' opacity='.8'/%3e%3cpath d='M78.5 122A23.3 16.3 0 0 1 125.1 122' fill='none' stroke='%230D5468' stroke-width='2.75' stroke-linecap='round' stroke-linejoin='round' opacity='.8'/%3e%3cpath d='M101.8 122A69.8 48.9 0 0 1 241.5 122' fill='none' stroke='%23708394' stroke-width='2.75' stroke-linecap='round' stroke-linejoin='round' opacity='.8'/%3e%3cpath d='M125.1 122A81.5 57 0 0 1 288 122' fill='none' stroke='%23E0633F' stroke-width='2.75' stroke-linecap='round' stroke-linejoin='round' opacity='.8'/%3e%3cpath d='M148.4 122A23.3 16.3 0 0 1 194.9 122' fill='none' stroke='%232FA39E' stroke-width='2.75' stroke-linecap='round' stroke-linejoin='round' opacity='.8'/%3e%3cpath d='M171.6 122A46.5 32.6 0 0 1 264.7 122' fill='none' stroke='%231C3D57' stroke-width='2.75' stroke-linecap='round' stroke-linejoin='round' opacity='.8'/%3e%3cpath d='M32 122A93.1 65.2 0 0 1 218.2 122' fill='none' stroke='%23708394' stroke-width='2.75' stroke-linecap='round' stroke-linejoin='round' opacity='.8'/%3e%3cpath d='M194.9 122A46.5 32.6 0 0 1 288 122' fill='none' stroke='%23E0633F' stroke-width='2.75' stroke-linecap='round' stroke-linejoin='round' opacity='.8'/%3e%3cpath d='M218.2 122A23.3 16.3 0 0 1 264.7 122' fill='none' stroke='%231C3D57' stroke-width='2.75' stroke-linecap='round' stroke-linejoin='round' opacity='.8'/%3e%3ccircle cx='32' cy='122' r='4.5' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='55.3' cy='122' r='4.5' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='78.5' cy='122' r='4.5' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='101.8' cy='122' r='4.5' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='125.1' cy='122' r='4.5' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='148.4' cy='122' r='4.5' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='171.6' cy='122' r='4.5' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='194.9' cy='122' r='4.5' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='218.2' cy='122' r='4.5' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='241.5' cy='122' r='4.5' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='264.7' cy='122' r='4.5' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='288' cy='122' r='4.5' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3c/svg%3e";

const metadata$N = {
  name: 'Arc Diagram',
  id: 'rawgraphs.arcdiagram',
  thumbnail: img$1w,
  icon: img$1x,
  categories: ['networks'],
  description: 'A particular kind of network graph, allows seeing relationships among nodes. Nodes are displayed on the horizontal axis, and links as clockwise arcs. An arc above the nodes means a connection from the left to the right, while below means a connection from the right node to the left one.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/arcdiagram',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-an-arc-diagram/'
};

const dimensions$M = [{
  id: 'source',
  name: 'Source node',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'target',
  name: 'Target node',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'size',
  name: 'Size',
  validTypes: ['number'],
  required: false,
  aggregation: true,
  aggregationDefault: 'sum'
}];

const mapData$M = function (data, mapping, dataTypes, dimensions) {
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);
  const results = [];
  d3.rollups(data, v => {
    const item = {
      source: v[0][mapping.source.value],
      target: v[0][mapping.target.value],
      value: mapping.size.value ? sizeAggregator(v.map(d => d[mapping.size.value])) : 1
    };
    results.push(item);
    return item;
  }, d => d[mapping.source.value] + d[mapping.target.value] // crossgrup functions. aggregate links among same source and target
  );
  return results;
};

function render$N(svgNode, data, visualOptions, mapping, originalData, styles) {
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
    minDiameter,
    maxDiameter,
    nodeSize,
    orderNodesBy,
    linkOpacity,
    sameSide,
    showLabels
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;

  // the names hang below the nodes, turned: the plot leaves them the room
  let labelRoom = 0;
  if (showLabels) {
    try {
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.font = `${parseFloat(styles.labelPrimary.fontSize) || 10}px Arial, sans-serif`;
      labelRoom = (d3.max(data.flatMap(e => [e.source, e.target]), n => ctx.measureText(String(n)).width) || 0) + 12;
    } catch (e) {
      labelRoom = 70;
    }
    labelRoom = Math.min(labelRoom, (height - margin.top - margin.bottom) * 0.4);
  }
  const chartHeight = height - margin.top - margin.bottom - labelRoom;

  // create a graph data file from the incoming data
  let graph = graphFromEdgesTable(data);

  //compute nodes modularity
  if (orderNodesBy == 'Minimize overlaps') {
    let community = louvain.jLouvain().nodes(graph.nodes.map(d => d.id)).edges(graph.links.map(d => ({
      source: d.source.id,
      target: d.target.id,
      weight: d.value
    })));
    let results = community();
    graph.nodes.forEach(n => n.community = results[n.id]);
  }

  // sort nodes
  // 'Name', 'Links count (degree)', 'Total value'
  graph.nodes.sort((a, b) => {
    switch (orderNodesBy) {
      case 'Size':
      case 'Total value':
        return d3.descending(a.totalValue, b.totalValue);
      case 'Links count (degree)':
        return d3.ascending(a.degree, b.degree);
      case 'Name':
        return d3.ascending(a.id, b.id);
      case 'Minimize overlaps':
        return d3.ascending(a.community, b.community);
      default:
        return 0;
    }
  });

  // size scale
  const sizeScale = d3.scaleSqrt().domain([0, d3.max(graph.nodes, d => d[nodeSize])]).range([minDiameter, maxDiameter]);

  // widthScale (for nodes)
  const widthScale = d3.scaleLinear().domain([0, d3.max(graph.links, d => d.value)]).range([0, maxDiameter]);

  // get the total size
  const totalValue = d3.sum(graph.nodes, d => sizeScale(d[nodeSize]) * 2);

  // compute padding
  const padding = (chartWidth - totalValue) / (graph.nodes.length - 1);

  // compute x positions. @TODO could be improved
  let xPos = 0;
  graph.nodes.forEach((d, i) => {
    d.x = xPos + sizeScale(d[nodeSize]);
    d.y = sameSide ? chartHeight - maxDiameter : chartHeight / 2;
    xPos += padding + sizeScale(d[nodeSize]) * 2;
  });

  // add background
  d3.select(svgNode).append('rect').attr('width', width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + margin.left + ',' + margin.top + ')').attr('id', 'viz');

  // draw links
  const arcs = svg.append('g').attr('id', 'arcs');
  arcs.selectAll('path').data(graph.links).enter().append('path').attr('d', d => {
    const r = Math.abs(d.source.x - d.target.x) / 2;
    const sweep = sameSide ? d.source.x < d.target.x ? 1 : 0 : 1;
    return `M${d.source.x},${d.source.y}A${r},${r} 0,0,${sweep} ${d.target.x},${d.target.y}`;
  }).attr('fill', 'none').attr('stroke', 'gray').attr('stroke-width', d => widthScale(d.value)).attr('opacity', linkOpacity);

  // draw nodes
  const nodes = svg.append('g').attr('id', 'nodes').selectAll('g').data(graph.nodes).enter().append('g');
  // add circles
  nodes.append('circle').attr('cx', d => d.x).attr('cy', d => d.y).attr('r', d => sizeScale(d[nodeSize])).attr('fill', '#4e79a7'); // a colour of its own, so the style can repaint the nodes
  // add labels
  nodes.filter(() => showLabels).append('text').attr('class', 'ig-label')
  // .attr('x', (d) => d.x)
  // .attr('y', (d) => d.y + sizeScale(d[nodeSize]))
  .text(d => d.id).attr('transform', d => `translate(${d.x},${d.y + sizeScale(d[nodeSize]) + 5}) rotate(-90)`).attr('alignment-baseline', 'middle').attr('font-family', 'Arial, sans-serif').attr('text-anchor', 'end').each(function () {
    d3.select(this).styles(styles.labelPrimary);
  });
}

/*
 helper function to create a graph js object
 */
function graphFromEdgesTable(_edgesTable) {
  // links are a deep copy of the dataset, to avoid modification of origina data variable
  let links = _edgesTable.map(d => Object.assign({}, d));
  const nodes = Array.from(new Set(links.flatMap(l => [l.source, l.target])), id => ({
    id,
    outLinks: [],
    inLinks: [],
    totalValue: 0,
    inValue: 0,
    outValue: 0,
    degree: 0,
    inDegree: 0,
    outDegree: 0,
    default: 1
  }));
  const nodeById = new Map(nodes.map(d => [d.id, d]));

  //links are now re-populated ank linked to nodes objects
  links = links.map(({
    source,
    target,
    value
  }) => ({
    source: nodeById.get(source),
    target: nodeById.get(target),
    value
  }));

  // links added to nodes objects
  for (const link of links) {
    const {
      source,
      target,
      value
    } = link;
    //update source
    source.outLinks.push(link);
    source.totalValue += link.value;
    source.outValue += link.value;
    source.degree++;
    source.outDegree++;
    //update target
    target.inLinks.push(link);
    target.degree++;
    target.inDegree++;
    target.totalValue += link.value;
    target.inValue += link.value;
  }
  return {
    nodes,
    links
  };
}

const visualOptions$N = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 10,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 10,
    group: 'artboard'
  },
  minDiameter: {
    type: 'number',
    label: 'Min diameter',
    default: 2,
    group: 'chart'
  },
  maxDiameter: {
    type: 'number',
    label: 'Max diameter',
    default: 30,
    group: 'chart'
  },
  linkOpacity: {
    type: 'number',
    label: 'Links opacity (0-1)',
    default: 0.5,
    step: 0.1,
    min: 0,
    max: 1,
    group: 'chart'
  },
  sameSide: {
    type: 'boolean',
    label: 'Arcs only on the top',
    default: false,
    group: 'chart'
  },
  nodeSize: {
    type: 'text',
    label: 'Nodes diameter',
    group: 'chart',
    options: [{
      label: 'Same size',
      value: 'default'
    }, {
      label: 'Weighted degree',
      value: 'totalValue'
    }, {
      label: 'Weighted inDegree',
      value: 'inValue'
    }, {
      label: 'Weighted outDegree',
      value: 'outValue'
    }, {
      label: 'Links count',
      value: 'degree'
    }, {
      label: 'OutDegree',
      value: 'outDegree'
    }, {
      label: 'InDegree',
      value: 'inDegree'
    }],
    default: 'totalValue'
  },
  showLabels: {
    type: 'boolean',
    label: 'Show node names',
    default: true,
    group: 'labels'
  },
  orderNodesBy: {
    type: 'text',
    label: 'Sort nodes by',
    group: 'chart',
    options: ['Name', 'Links count (degree)', 'Size', 'Minimize overlaps'],
    default: 'Minimize overlaps'
  }
};

var arcdiagram = {
  metadata: metadata$N,
  dimensions: dimensions$M,
  mapData: mapData$M,
  render: render$N,
  visualOptions: visualOptions$N
};

var img$1v = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3crect class='cls-1' x='21' y='29' width='7' height='19'/%3e %3crect class='cls-1' x='41' y='34' width='7' height='14'/%3e %3c/g%3e %3cg id='primary'%3e %3cpolygon class='cls-2' points='9.185 9.685 7.5 8 5.815 9.685 5.815 11.115 7.003 9.927 7.003 48 7.997 48 7.997 9.927 9.185 11.115 9.185 9.685'/%3e %3crect class='cls-2' x='31' y='22.9517' width='7' height='25.0483'/%3e %3crect class='cls-2' x='11' y='36' width='7' height='12'/%3e %3c/g%3e%3c/svg%3e";

var img$1u = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='114.9' x2='296' y2='114.9' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='56.7' x2='296' y2='56.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='27.6' x2='296' y2='27.6' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='85.8' x2='296' y2='85.8' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3crect x='32.7' y='25.3' width='28' height='60.5' rx='4' fill='%23136E86'/%3e%3crect x='78' y='85.8' width='28' height='20.9' rx='4' fill='%23F98466'/%3e%3crect x='123.3' y='50.9' width='28' height='34.9' rx='4' fill='%23136E86'/%3e%3crect x='168.7' y='85.8' width='28' height='48.9' rx='4' fill='%23F98466'/%3e%3crect x='214' y='67.2' width='28' height='18.6' rx='4' fill='%23136E86'/%3e%3crect x='259.3' y='41.6' width='28' height='44.2' rx='4' fill='%23136E86'/%3e%3c/svg%3e";

const metadata$M = {
  name: 'Bar chart',
  thumbnail: img$1u,
  icon: img$1v,
  id: 'rawgraphs.barchart',
  categories: ['correlations'],
  description: 'It displays a categorical dimension and related amounts. Each bar represents a category, width is proportional to the quantitative dimension.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/barchart',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-barchart/'
};

const dimensions$L = [{
  id: 'bars',
  name: 'Bars',
  validTypes: ['number', 'string', 'date'],
  required: true,
  operation: 'get'
}, {
  id: 'size',
  name: 'Size',
  operation: 'get',
  validTypes: ['number'],
  required: false,
  aggregation: true,
  aggregationDefault: 'sum'
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}, {
  id: 'series',
  name: 'Series',
  validTypes: ['number', 'string', 'date'],
  required: false,
  operation: 'get'
}];

const mapData$L = function (data, mapping, dataTypes, dimensions) {
  // define aggregators

  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);

  // add the non-compulsory dimensions.
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  'series' in mapping ? null : mapping.series = {
    value: undefined
  };
  'size' in mapping ? null : mapping.size = {
    value: undefined
  };
  let results = [];
  d3.rollups(data, v => {
    const item = {
      series: v[0][mapping.series.value],
      // get the first one since it's grouped
      bars: v[0][mapping.bars.value],
      // get the first one since it's grouped
      size: mapping.size.value ? sizeAggregator(v.map(d => d[mapping.size.value])) : v.length,
      // aggregate. If not mapped, give 1 as size
      color: mapping.color.value ? colorAggregator(v.map(d => d[mapping.color.value])) : 'default' // aggregate, by default single color.
    };
    results.push(item);
    return item;
  }, d => d[mapping.series.value],
  // series grouping
  d => d[mapping.bars.value].toString() // bars grouping. toString() to enable grouping on dates
  );
  return results;
};

// BioChartist: the range typed by hand for an axis, or null when the chart picks it
const manualRange = (manual, min, max) => manual && Number.isFinite(min) && Number.isFinite(max) && min !== max ? [Math.min(min, max), Math.max(min, max)] : null;

// Remove duplicate tick values when concatenating scale ticks with domains.
// Coerces to number to work consistently with time scales.
const getUniqueTicks = values => {
  const seen = new Set();
  return values.filter(value => {
    const key = +value;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};

// Hides the labels that would be written over another one, keeping the ones
// with the highest priority. Works on the drawn text (screen boxes), so it needs
// the chart to be in the page; when it is not, every label stays.
const hideOverlappingLabels = (nodes, priority = () => 0, gap = 2, obstacles = [] // texts that stay (axis labels): the others give way to them
) => {
  const items = Array.from(nodes).map(node => ({
    node,
    box: node.getBoundingClientRect(),
    rank: priority(node)
  })).filter(i => i.box.width > 0 && i.box.height > 0).sort((a, b) => b.rank - a.rank);
  const kept = Array.from(obstacles).map(node => node.getBoundingClientRect()).filter(b => b.width > 0 && b.height > 0);
  items.forEach(i => {
    const hit = kept.some(k => i.box.left < k.right + gap && i.box.right + gap > k.left && i.box.top < k.bottom + gap && i.box.bottom + gap > k.top);
    if (hit) i.node.setAttribute('display', 'none');else kept.push(i.box);
  });
};

// Compute tick values for continuous scales with optional outer ticks.
const getAxisTickValues = ({
  scale,
  auto = true,
  amount,
  outer = false,
  count // automatic ticks: about this many (a narrow axis gets fewer)
}) => {
  const hasTicks = typeof scale.ticks === 'function';
  if (auto) {
    return hasTicks ? scale.ticks(count) : scale.domain?.() ?? [];
  }
  if (outer) {
    const ticks = hasTicks ? scale.ticks(amount) : scale.domain?.() ?? [];
    const domain = scale.domain?.() ?? [];
    return getUniqueTicks(ticks.concat(domain));
  }
  return hasTicks ? scale.ticks(amount) : scale.domain?.() ?? [];
};

// Reusable bottom axis for temporal charts, including baseline handling and label.
const createXAxis = ({
  xScale,
  yScale,
  serieHeight,
  serieWidth,
  yDomain,
  xTicksAuto,
  xTicksAmount,
  xTicksOuter,
  label,
  showLabel = true,
  axisLabelStyles = {},
  tickSizeOuter,
  position = 'bottom',
  labelOffset // when given, the title is centred this far below the axis line
}) => {
  const tickValues = getAxisTickValues({
    scale: xScale,
    auto: xTicksAuto ?? true,
    amount: xTicksAmount,
    outer: xTicksOuter ?? false,
    // at most 10, and no more than fit with a label every 60 px
    count: serieWidth ? Math.max(2, Math.min(10, Math.floor(serieWidth / (xScale.domain()[0] instanceof Date ? 100 : 60)))) : undefined
  });
  const axis = d3.axisBottom(xScale).tickValues(tickValues);
  if (tickSizeOuter !== undefined) {
    axis.tickSizeOuter(tickSizeOuter);
  }
  return g => g.attr('transform', `translate(0,${position === 'top' ? 0 : yDomain[0] >= 0 ? serieHeight : yScale(0)})`).call(position === 'top' ? d3.axisTop(xScale).tickValues(tickValues) : axis).call(selection => {
    if (!label) return;
    const below = position !== 'top';
    selection.append('text').attr('x', below ? serieWidth / 2 : position === 'top' ? 0 : serieWidth).attr('y', below ? labelOffset + (yDomain[0] >= 0 ? 0 : serieHeight - yScale(0)) : null).attr('dy', below ? null : -5).attr('text-anchor', below ? 'middle' : position === 'top' ? 'start' : 'end').attr('display', showLabel ? null : 'none').text(label).styles(axisLabelStyles);
  });
};

// Reusable left axis for continuous charts with optional label.
const createYAxis = ({
  yScale,
  xOffset = 0,
  yTicksAuto = true,
  yTicksAmount,
  yTicksOuter = false,
  label,
  showLabel = true,
  axisLabelStyles = {},
  tickSizeOuter,
  labelAbove // when given, the title sits this far above the top of the axis
}) => {
  const tickValues = getAxisTickValues({
    scale: yScale,
    auto: yTicksAuto ?? true,
    amount: yTicksAmount,
    outer: yTicksOuter ?? false,
    // at most 10, and no more than fit with a label every 30 px
    count: Math.max(2, Math.min(10, Math.floor(Math.abs(yScale.range()[0] - yScale.range()[1]) / 30)))
  });
  const axis = d3.axisLeft(yScale).tickValues(tickValues);
  if (tickSizeOuter !== undefined) {
    axis.tickSizeOuter(tickSizeOuter);
  }
  return g => g.attr('transform', `translate(${xOffset},0)`).call(axis).call(selection => {
    if (!label) return;
    selection.append('text').attr('x', labelAbove !== undefined ? 0 : 4).attr('y', labelAbove !== undefined ? labelAbove : null).attr('text-anchor', 'start').attr('dominant-baseline', labelAbove !== undefined ? null : 'hanging').attr('display', showLabel ? null : 'none').text(label).styles(axisLabelStyles);
  });
};

// BioChartist: summary statistics for the mean ± error chart. No dependencies,
// so the app can test them directly.

// two-sided 95 % critical values of Student's t for 1..30 degrees of freedom
const T975 = [12.7062, 4.3027, 3.1824, 2.7764, 2.5706, 2.4469, 2.3646, 2.306, 2.2622, 2.2281, 2.201, 2.1788, 2.1604, 2.1448, 2.1314, 2.1199, 2.1098, 2.1009, 2.093, 2.086, 2.0796, 2.0739, 2.0687, 2.0639, 2.0595, 2.0555, 2.0518, 2.0484, 2.0452, 2.0423];

/** 0.975 quantile of Student's t with df degrees of freedom. */
function tCritical95(df) {
  if (!(df >= 1)) return NaN;
  if (df <= 30 && Number.isInteger(df)) return T975[df - 1];
  // Cornish-Fisher expansion around the normal quantile, exact to 4 decimals for df > 30
  const z = 1.959964;
  const z3 = z ** 3;
  const z5 = z ** 5;
  const z7 = z ** 7;
  return z + (z3 + z) / (4 * df) + (5 * z5 + 16 * z3 + 3 * z) / (96 * df ** 2) + (3 * z7 + 19 * z5 + 17 * z3 - 15 * z) / (384 * df ** 3);
}

/**
 * Mean, sample standard deviation (n - 1), standard error and the half width
 * of the 95 % confidence interval of a list of numbers. Values that are not
 * finite numbers are left out. With one value the spread is NaN.
 */
function summarize(values) {
  const v = values.filter(x => typeof x === 'number' && Number.isFinite(x));
  const n = v.length;
  if (!n) return {
    n: 0,
    mean: NaN,
    sd: NaN,
    se: NaN,
    ci95: NaN
  };
  const mean = v.reduce((a, b) => a + b, 0) / n;
  if (n < 2) return {
    n,
    mean,
    sd: NaN,
    se: NaN,
    ci95: NaN
  };
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
  const se = sd / Math.sqrt(n);
  return {
    n,
    mean,
    sd,
    se,
    ci95: se * tCritical95(n - 1)
  };
}

/** The error half width for the chosen kind: 'sd' | 'se' | 'ci95'. */
function errorOf(stats, kind) {
  return kind === 'se' ? stats.se : kind === 'ci95' ? stats.ci95 : stats.sd;
}

// BioChartist: significance tests for the charts that compare groups (mean ± error, box plot, violin).
// The distribution
// functions follow the classic algorithms (Lanczos log-gamma, continued
// fraction for the incomplete beta, Hart's normal CDF, the studentized range
// of Copenhaver and Holland as in R's ptukey); the app checks them against
// SciPy (significance.test.js). No dependencies.
const LANCZOS$1 = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function lnGamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lnGamma(1 - x);
  x -= 1;
  let a = LANCZOS$1[0];
  const t = x + 7.5;
  for (let i = 1; i < 9; i++) a += LANCZOS$1[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
function betaCF(x, a, b) {
  const TINY = 1e-300;
  let c = 1;
  let d = 1 - (a + b) * x / (a + 1);
  if (Math.abs(d) < TINY) d = TINY;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m;
    let aa = m * (b - m) * x / ((a + m2 - 1) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < TINY) d = TINY;
    c = 1 + aa / c;
    if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    h *= d * c;
    aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + m2 + 1));
    d = 1 + aa * d;
    if (Math.abs(d) < TINY) d = TINY;
    c = 1 + aa / c;
    if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-15) break;
  }
  return h;
}

/** Regularized incomplete beta I_x(a, b). */
function incBeta(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const front = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? front * betaCF(x, a, b) / a : 1 - front * betaCF(1 - x, b, a) / b;
}

/** Standard normal CDF (Hart 1968, double precision). */
function normCdf(x) {
  const ax = Math.abs(x);
  let c;
  if (ax > 37) c = 0;else {
    const e = Math.exp(-ax * ax / 2);
    if (ax < 7.07106781186547) {
      let b = 3.52624965998911e-2 * ax + 0.700383064443688;
      b = b * ax + 6.37396220353165;
      b = b * ax + 33.912866078383;
      b = b * ax + 112.079291497871;
      b = b * ax + 221.213596169931;
      b = b * ax + 220.206867912376;
      c = e * b;
      b = 8.83883476483184e-2 * ax + 1.75566716318264;
      b = b * ax + 16.064177579207;
      b = b * ax + 86.7807322029461;
      b = b * ax + 296.564248779674;
      b = b * ax + 637.333633378831;
      b = b * ax + 793.826512519948;
      b = b * ax + 440.413735824752;
      c /= b;
    } else {
      let b = ax + 0.65;
      b = ax + 4 / b;
      b = ax + 3 / b;
      b = ax + 2 / b;
      b = ax + 1 / b;
      c = e / b / 2.506628274631;
    }
  }
  return x > 0 ? 1 - c : c;
}

/** Regularized upper incomplete gamma Q(a, x) (series below a + 1, continued fraction above). */
function gammaQ(a, x) {
  if (!(x > 0)) return 1;
  if (x < a + 1) {
    let sum = 1 / a;
    let term = sum;
    for (let n = 1; n < 500; n++) {
      term *= x / (a + n);
      sum += term;
      if (Math.abs(term) < Math.abs(sum) * 1e-16) break;
    }
    return Math.max(0, 1 - sum * Math.exp(-x + a * Math.log(x) - lnGamma(a)));
  }
  const TINY = 1e-300;
  let b = x + 1 - a;
  let c = 1 / TINY;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i < 500; i++) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < TINY) d = TINY;
    c = b + an / c;
    if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < 1e-15) break;
  }
  return Math.min(1, Math.exp(-x + a * Math.log(x) - lnGamma(a)) * h);
}

/** Upper tail of the chi-square distribution. */
function chi2Upper(x, df) {
  return x > 0 ? gammaQ(df / 2, x / 2) : 1;
}

/** Two-sided p of Student's t. */
function tTwoSided(t, df) {
  return incBeta(df / (df + t * t), df / 2, 0.5);
}

/** Upper tail of F(df1, df2). */
function fUpper(f, df1, df2) {
  if (!(f > 0)) return 1;
  return incBeta(df2 / (df2 + df1 * f), df2 / 2, df1 / 2);
}

// studentized range, as R's ptukey
const XLEG = [0.98156063424671925069, 0.90411725637047485668, 0.76990267419430468704, 0.5873179542866174473, 0.36783149899818019375, 0.12523340851146891547];
const ALEG = [0.04717533638651182719, 0.10693932599531843096, 0.16007832854334622633, 0.20316742672306592175, 0.23349253653835480876, 0.249147045813402785];
function wprob(w, rr, cc) {
  const qsqz = w * 0.5;
  if (qsqz >= 8) return 1;
  let prW = 2 * normCdf(qsqz) - 1;
  prW = prW >= 1 ? 1 : prW ** cc;
  const wincr = w > 3 ? 2 : 3;
  let blb = qsqz;
  const binc = (8 - qsqz) / wincr;
  let bub = blb + binc;
  let einsum = 0;
  const cc1 = cc - 1;
  for (let wi = 1; wi <= wincr; wi++) {
    let elsum = 0;
    const a = 0.5 * (bub + blb);
    const b = 0.5 * (bub - blb);
    for (let jj = 1; jj <= 12; jj++) {
      let j;
      let xx;
      if (6 < jj) {
        j = 12 - jj + 1;
        xx = XLEG[j - 1];
      } else {
        j = jj;
        xx = -XLEG[j - 1];
      }
      const ac = a + b * xx;
      const qexpo = ac * ac;
      if (qexpo > 60) break;
      const pplus = 2 * normCdf(ac);
      const pminus = 2 * normCdf(ac - w);
      let rinsum = pplus * 0.5 - pminus * 0.5;
      if (rinsum >= Math.exp(-30 / cc1)) {
        rinsum = ALEG[j - 1] * Math.exp(-(0.5 * qexpo)) * rinsum ** cc1;
        elsum += rinsum;
      }
    }
    elsum *= 2 * b * cc / Math.sqrt(2 * Math.PI);
    einsum += elsum;
    blb = bub;
    bub += binc;
  }
  prW += einsum;
  if (prW <= Math.exp(-30 / rr)) return 0;
  prW = prW ** rr;
  return prW >= 1 ? 1 : prW;
}
const XLEGQ = [0.989400934991649932596, 0.94457502307323257608, 0.86563120238783174388, 0.755404408355003033895, 0.617876244402643748447, 0.458016777657227386342, 0.28160355077925891323, 0.0950125098376374401853];
const ALEGQ = [0.0271524594117540948518, 0.0622535239386478928628, 0.0951585116824927848099, 0.124628971255533872052, 0.149595988816576732082, 0.169156519395002538189, 0.182603415044923588867, 0.189450610455068496285];

/** CDF of the studentized range for nmeans groups and df degrees of freedom. */
function ptukey(q, nmeans, df) {
  if (!(q > 0)) return 0;
  if (df < 2 || nmeans < 2) return NaN;
  if (df > 25000) return wprob(q, 1, nmeans);
  const f2 = df * 0.5;
  let f2lf = f2 * Math.log(df) - df * Math.LN2 - lnGamma(f2);
  const f21 = f2 - 1;
  const ff4 = df * 0.25;
  const ulen = df <= 100 ? 1 : df <= 800 ? 0.5 : df <= 5000 ? 0.25 : 0.125;
  f2lf += Math.log(ulen);
  let ans = 0;
  for (let i = 1; i <= 50; i++) {
    let otsum = 0;
    const twa1 = (2 * i - 1) * ulen;
    for (let jj = 1; jj <= 16; jj++) {
      let j;
      let t1;
      if (8 < jj) {
        j = jj - 8 - 1;
        t1 = f2lf + f21 * Math.log(twa1 + XLEGQ[j] * ulen) - (XLEGQ[j] * ulen + twa1) * ff4;
      } else {
        j = jj - 1;
        t1 = f2lf + f21 * Math.log(twa1 - XLEGQ[j] * ulen) + (XLEGQ[j] * ulen - twa1) * ff4;
      }
      if (t1 >= -30) {
        const qsqz = 8 < jj ? q * Math.sqrt((XLEGQ[j] * ulen + twa1) * 0.5) : q * Math.sqrt((-(XLEGQ[j] * ulen) + twa1) * 0.5);
        otsum += wprob(qsqz, 1, nmeans) * ALEGQ[j] * Math.exp(t1);
      }
    }
    if (i * ulen >= 1 && otsum <= 1e-14) break;
    ans += otsum;
  }
  return ans > 1 ? 1 : ans;
}

/** Welch's t test (unequal variances), two-sided. */
function welch(a, b) {
  const A = summarize(a);
  const B = summarize(b);
  if (A.n < 2 || B.n < 2) return {
    t: NaN,
    df: NaN,
    p: NaN
  };
  const va = A.sd * A.sd / A.n;
  const vb = B.sd * B.sd / B.n;
  const t = (A.mean - B.mean) / Math.sqrt(va + vb);
  const df = (va + vb) ** 2 / (va * va / (A.n - 1) + vb * vb / (B.n - 1));
  return {
    t,
    df,
    p: va + vb > 0 ? tTwoSided(t, df) : NaN
  };
}

/** One-way ANOVA. @param groups arrays of numbers */
function anova(groups) {
  const s = groups.map(summarize).filter(g => g.n > 0);
  const N = s.reduce((a, g) => a + g.n, 0);
  const k = s.length;
  const grand = s.reduce((a, g) => a + g.mean * g.n, 0) / N;
  const ssb = s.reduce((a, g) => a + g.n * (g.mean - grand) ** 2, 0);
  const ssw = s.reduce((a, g) => a + (g.n > 1 ? (g.n - 1) * g.sd * g.sd : 0), 0);
  const df1 = k - 1;
  const df2 = N - k;
  const mse = ssw / df2;
  const F = ssb / df1 / mse;
  return {
    F,
    df1,
    df2,
    mse,
    p: df2 > 0 && mse > 0 ? fUpper(F, df1, df2) : NaN
  };
}

/** Tukey-Kramer comparisons of every pair. */
function tukey(groups) {
  const s = groups.map(summarize);
  const {
    df2,
    mse
  } = anova(groups);
  const out = [];
  for (let i = 0; i < s.length; i++) {
    for (let j = i + 1; j < s.length; j++) {
      const se = Math.sqrt(mse / 2 * (1 / s[i].n + 1 / s[j].n));
      const q = Math.abs(s[i].mean - s[j].mean) / se;
      const p = Number.isFinite(q) ? Math.max(0, Math.min(1, 1 - ptukey(q, s.length, df2))) : NaN;
      out.push({
        a: i,
        b: j,
        diff: s[j].mean - s[i].mean,
        p
      });
    }
  }
  return out;
}
function simpson(lo, hi, steps, f) {
  const h = (hi - lo) / steps;
  let sum = f(lo) + f(hi);
  for (let i = 1; i < steps; i++) sum += (i % 2 ? 4 : 2) * f(lo + i * h);
  return sum * h / 3;
}

/**
 * Probability that every |T_i| < d for Dunnett's multivariate t, whose
 * correlations are lambda_i * lambda_j, with df degrees of freedom.
 */
function dunnettCdf(d, lambdas, df) {
  const inner = s => simpson(-8, 8, 160, z => {
    let prod = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
    for (const l of lambdas) {
      const r = Math.sqrt(1 - l * l);
      prod *= normCdf((d * s - l * z) / r) - normCdf((-d * s - l * z) / r);
    }
    return prod;
  });
  if (df > 5000) return inner(1);
  // density of S = sqrt(chi2_df / df)
  const logC = df / 2 * Math.log(df) - lnGamma(df / 2) - (df / 2 - 1) * Math.LN2;
  const dens = s => Math.exp(logC + (df - 1) * Math.log(s) - df * s * s / 2);
  const hi = 1 + 12 / Math.sqrt(df);
  return simpson(0, hi, 240, s => s <= 0 ? 0 : dens(s) * inner(s));
}

/** Dunnett's comparisons of every group against the first one (control). */
function dunnett(groups) {
  const s = groups.map(summarize);
  const {
    df2,
    mse
  } = anova(groups);
  const n0 = s[0].n;
  const lambdas = s.slice(1).map(g => Math.sqrt(g.n / (n0 + g.n)));
  return s.slice(1).map((g, i) => {
    const t = (g.mean - s[0].mean) / Math.sqrt(mse * (1 / g.n + 1 / n0));
    const p = Number.isFinite(t) ? Math.max(0, Math.min(1, 1 - dunnettCdf(Math.abs(t), lambdas, df2))) : NaN;
    return {
      a: 0,
      b: i + 1,
      diff: g.mean - s[0].mean,
      p
    };
  });
}

// ---------------------------------------------------------------- rank tests (no normality assumed)

/** Mid-ranks of the pooled values; the tie term sum(t^3 - t) is returned too. */
function rankAll(groups) {
  const all = [];
  groups.forEach((g, gi) => g.forEach(v => all.push({
    v,
    gi
  })));
  all.sort((p, q) => p.v - q.v);
  const rankSum = groups.map(() => 0);
  let ties = 0;
  for (let i = 0; i < all.length;) {
    let j = i;
    while (j + 1 < all.length && all[j + 1].v === all[i].v) j++;
    const rank = (i + j) / 2 + 1;
    for (let k = i; k <= j; k++) rankSum[all[k].gi] += rank;
    const t = j - i + 1;
    ties += t * t * t - t;
    i = j + 1;
  }
  return {
    rankSum,
    ties,
    N: all.length
  };
}
const finite = values => values.filter(x => typeof x === 'number' && Number.isFinite(x));
const medianOf = values => {
  const v = finite(values).sort((p, q) => p - q);
  const m = v.length >> 1;
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};

/** Mann-Whitney U (Wilcoxon rank sum), two-sided, normal approximation with tie and continuity corrections. */
function mannWhitney(a, b) {
  const x = finite(a);
  const y = finite(b);
  const n1 = x.length;
  const n2 = y.length;
  if (n1 < 1 || n2 < 1) return {
    U: NaN,
    z: NaN,
    p: NaN
  };
  const {
    rankSum,
    ties,
    N
  } = rankAll([x, y]);
  const U = rankSum[0] - n1 * (n1 + 1) / 2;
  const mu = n1 * n2 / 2;
  const variance = n1 * n2 / 12 * (N + 1 - ties / (N * (N - 1)));
  if (!(variance > 0)) return {
    U,
    z: NaN,
    p: NaN
  };
  const z = (Math.abs(U - mu) - 0.5) / Math.sqrt(variance);
  return {
    U,
    z,
    p: Math.min(1, 2 * (1 - normCdf(Math.max(0, z))))
  };
}

/** Kruskal-Wallis H test with tie correction. @param groups arrays of numbers */
function kruskal(groups) {
  const g = groups.map(finite).filter(v => v.length > 0);
  const {
    rankSum,
    ties,
    N
  } = rankAll(g);
  const k = g.length;
  let H = 12 / (N * (N + 1)) * rankSum.reduce((acc, r, i) => acc + r * r / g[i].length, 0) - 3 * (N + 1);
  const correction = 1 - ties / (N * N * N - N);
  H = correction > 0 ? H / correction : NaN;
  return {
    H,
    df: k - 1,
    p: Number.isFinite(H) ? chi2Upper(H, k - 1) : NaN
  };
}

/** Holm step-down adjustment of a list of p values (same order back). */
function holm(ps) {
  const order = ps.map((p, i) => [p, i]).filter(([p]) => Number.isFinite(p)).sort((x, y) => x[0] - y[0]);
  const m = order.length;
  const out = ps.map(() => NaN);
  let running = 0;
  order.forEach(([p, i], r) => {
    running = Math.max(running, Math.min(1, (m - r) * p));
    out[i] = running;
  });
  return out;
}

/** Dunn's comparisons of every pair after Kruskal-Wallis, p adjusted with Holm. */
function dunn(groups) {
  const g = groups.map(finite);
  const {
    rankSum,
    ties,
    N
  } = rankAll(g);
  const mean = g.map((v, i) => rankSum[i] / v.length);
  const sigma2 = N * (N + 1) / 12 - ties / (12 * (N - 1));
  const raw = [];
  for (let i = 0; i < g.length; i++) {
    for (let j = i + 1; j < g.length; j++) {
      const z = (mean[j] - mean[i]) / Math.sqrt(sigma2 * (1 / g[i].length + 1 / g[j].length));
      const p = Number.isFinite(z) ? Math.min(1, 2 * (1 - normCdf(Math.abs(z)))) : NaN;
      raw.push({
        a: i,
        b: j,
        diff: medianOf(g[j]) - medianOf(g[i]),
        z,
        pRaw: p
      });
    }
  }
  const adjusted = holm(raw.map(r => r.pRaw));
  return raw.map((r, i) => ({
    a: r.a,
    b: r.b,
    diff: r.diff,
    z: r.z,
    pRaw: r.pRaw,
    p: adjusted[i]
  }));
}
function stars(p) {
  if (!Number.isFinite(p)) return '';
  return p < 0.001 ? '***' : p < 0.01 ? '**' : p < 0.05 ? '*' : 'ns';
}

/**
 * The comparisons to mark on a chart.
 * @param {{name: any, values: number[]}[]} groups  in the order drawn
 * @param {'auto'|'control'|'rank'} mode  auto: Welch for two groups, ANOVA + Tukey for
 *   more; control: every group against the first (Dunnett; Welch for two); rank: Mann-Whitney
 *   for two groups, Kruskal-Wallis + Dunn (Holm) for more, with no normality assumed
 * @returns {{test: string, anova: object|null, pairs: {a, b, diff, p}[]}}
 *   a and b index the groups given
 */
function significance(groups, mode = 'auto') {
  const usable = groups.filter(g => summarize(g.values).n >= 2);
  if (usable.length < 2) return {
    test: 'none',
    anova: null,
    pairs: []
  };
  const values = usable.map(g => g.values);
  const index = g => groups.indexOf(g);
  if (mode === 'rank') {
    // no normality assumed: Mann-Whitney for two groups, Kruskal-Wallis + Dunn (Holm) for more
    if (usable.length === 2) {
      const w = mannWhitney(values[0], values[1]);
      const diff = medianOf(values[1]) - medianOf(values[0]);
      return {
        test: 'mannwhitney',
        anova: null,
        pairs: [{
          a: index(usable[0]),
          b: index(usable[1]),
          diff,
          p: w.p,
          U: w.U,
          z: w.z
        }]
      };
    }
    return {
      test: 'dunn',
      anova: null,
      kruskal: kruskal(values),
      pairs: dunn(values).map(r => ({
        ...r,
        a: index(usable[r.a]),
        b: index(usable[r.b])
      }))
    };
  }
  if (usable.length === 2) {
    const w = welch(values[0], values[1]);
    const diff = summarize(values[1]).mean - summarize(values[0]).mean;
    return {
      test: 'welch',
      anova: null,
      pairs: [{
        a: index(usable[0]),
        b: index(usable[1]),
        diff,
        p: w.p,
        t: w.t,
        df: w.df
      }]
    };
  }
  const raw = mode === 'control' ? dunnett(values) : tukey(values);
  const pairs = raw.map(r => ({
    ...r,
    a: index(usable[r.a]),
    b: index(usable[r.b])
  }));
  return {
    test: mode === 'control' ? 'dunnett' : 'tukey',
    anova: anova(values),
    pairs
  };
}

// BioChartist: significance marks shared by the charts that compare groups (mean ± error, box plot,
// violin, bars): the chart options, the test, the brackets above the groups and the note naming the test.
const TEST_NAMES = {
  welch: 'Welch t test',
  tukey: 'ANOVA + Tukey',
  dunnett: 'ANOVA + Dunnett',
  mannwhitney: 'Mann–Whitney U test',
  dunn: 'Kruskal–Wallis + Dunn (Holm)',
  // not a test: the bars do not show what the test compares
  'needs-mean': 'Significance: set the size aggregation to mean or median',
  'errors-need-mean': 'Error bars: set the size aggregation to mean',
  'err-sd': 'Error bars: ± standard deviation',
  'err-se': 'Error bars: ± standard error',
  'err-ci95': 'Error bars: 95% confidence interval'
};

// entries of the note that are not a test: no star key goes with them
const NOTE_ONLY = new Set(['needs-mean', 'errors-need-mean', 'err-sd', 'err-se', 'err-ci95']);
const STARS_KEY = '* p < 0.05, ** p < 0.01, *** p < 0.001';

/** The chart options that choose the test and how it is marked. */
const sigOptions = {
  sigTest: {
    type: 'text',
    label: 'Significance',
    default: 'none',
    options: [{
      label: 'None',
      value: 'none'
    }, {
      label: 'All pairs (Welch t / ANOVA + Tukey)',
      value: 'auto'
    }, {
      label: 'Against the first group (Dunnett)',
      value: 'control'
    }, {
      label: 'All pairs, no normality assumed (Mann–Whitney / Kruskal–Wallis + Dunn)',
      value: 'rank'
    }],
    group: 'chart'
  },
  sigLabel: {
    type: 'text',
    label: 'Mark with',
    default: 'stars',
    options: [{
      label: 'Stars (*, **, ***)',
      value: 'stars'
    }, {
      label: 'p value',
      value: 'p'
    }],
    group: 'chart',
    disabled: {
      sigTest: 'none'
    }
  },
  sigShowNs: {
    type: 'boolean',
    label: 'Show non-significant pairs (ns)',
    default: false,
    group: 'chart',
    disabled: {
      sigTest: 'none'
    }
  }
};

/** For the charts that have no note of their own: name the test under the figure. */
const sigNoteOption = {
  sigNote: {
    type: 'boolean',
    label: 'Name the test under the figure',
    default: true,
    group: 'chart',
    disabled: {
      sigTest: 'none'
    }
  }
};

/**
 * Run the chosen test.
 * @param {{name: any, values: number[]}[]} groups in the order drawn
 */
function runSignificance(groups, sigTest) {
  return sigTest === 'auto' || sigTest === 'control' || sigTest === 'rank' ? significance(groups, sigTest) : {
    test: 'none',
    anova: null,
    pairs: []
  };
}

/** The comparisons to draw: the significant ones, and the rest when asked. */
const shownPairs = (sig, showNs) => sig.pairs.filter(p => Number.isFinite(p.p) && (showNs || p.p < 0.05));

/** The names of the tests used and what the marks mean, e.g. 'Welch t test: * p < 0.05, …'. */
const sigNoteTextFor = (tests, sigLabel) => {
  if (!tests.length) return '';
  const names = tests.map(t => TEST_NAMES[t] || t).join(' / ');
  return tests.every(t => NOTE_ONLY.has(t)) || sigLabel === 'p' ? names : names + ': ' + STARS_KEY;
};
const sigNoteText = (sig, sigLabel) => sig.test === 'none' ? '' : sigNoteTextFor([sig.test], sigLabel);
const pText$1 = p => p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`;

/**
 * Stack the brackets next to the groups, narrow ones first, and make room for them at the end of
 * the plot by shortening the range of the value scale (which is changed in place).
 * @param pairs        comparisons {a, b, p} with a and b indexing the groups drawn
 * @param centerOf     index -> position of the group along the category axis
 * @param topOf        index -> the highest value of the group, in the scale's units
 * @param yScale       the value scale (vertical bars: range [height, 0]; horizontal bars: [0, width])
 * @param chartHeight  the extent of the value axis in pixels (the height, or the width for horizontal bars)
 * @param orientation  'up' puts the brackets above vertical bars, 'right' beside horizontal ones
 * @param gap          pixels between a group and its bracket
 * @param labelRoom    pixels the mark needs past a 'right' bracket
 * @returns brackets {x1, x2, y, p}: x1 and x2 along the categories, y along the values
 */
function placeBrackets({
  pairs,
  centerOf,
  topOf,
  yScale,
  chartHeight,
  orientation = 'up',
  gap = 10,
  labelRoom = 28
}) {
  const up = orientation !== 'right';
  const far = () => yScale.range()[1];
  // a manual range can cut a group: its top then counts as the end of the plot
  const topPx = i => {
    const p = yScale(topOf(i));
    return Number.isFinite(p) ? up ? Math.max(p, far()) : Math.min(p, far()) : NaN;
  };
  const layout = () => {
    const placed = [];
    pairs.slice().sort((p, q) => Math.abs(p.b - p.a) - Math.abs(q.b - q.a) || p.a - q.a).forEach(p => {
      const lo = Math.min(p.a, p.b);
      const hi = Math.max(p.a, p.b);
      const x1 = centerOf(lo);
      const x2 = centerOf(hi);
      // groups without a value (a bar missing in a panel) do not hold the bracket back
      const edges = d3.range(lo, hi + 1).map(topPx).filter(Number.isFinite);
      let y = (edges.length ? up ? d3.min(edges) : d3.max(edges) : far()) + (up ? -gap : gap);
      placed.forEach(o => {
        if (o.x1 <= x2 + 2 && o.x2 >= x1 - 2) y = up ? Math.min(y, o.y - 18) : Math.max(y, o.y + 18);
      });
      placed.push({
        ...p,
        x1,
        x2,
        y
      });
    });
    return placed;
  };
  let brackets = layout();
  for (let i = 0; i < 3 && brackets.length; i++) {
    const needed = up ? -(d3.min(brackets, b => b.y) - 16) : d3.max(brackets, b => b.y) + labelRoom - chartHeight;
    if (needed <= 0) break;
    yScale.range(up ? [chartHeight, far() + needed] : [yScale.range()[0], far() - needed]);
    brackets = layout();
  }
  return brackets;
}

/** Draw the brackets with their stars or p values. */
function drawBrackets(svg, brackets, {
  sigLabel,
  styles,
  orientation = 'up'
}) {
  const layer = svg.append('g').attr('class', 'ig-significance');
  const right = orientation === 'right';
  brackets.forEach(b => {
    const g = layer.append('g').attr('class', 'ig-bracket');
    g.append('path').attr('d', right ? `M${b.y - 6},${b.x1}H${b.y}V${b.x2}H${b.y - 6}` : `M${b.x1},${b.y + 6}V${b.y}H${b.x2}V${b.y + 6}`).attr('fill', 'none').attr('stroke', '#1b1f27').attr('stroke-width', 1);
    const mark = sigLabel === 'p' ? pText$1(b.p) : stars(b.p);
    const text = g.append('text').styles(styles.labelSecondary).style('font-size', sigLabel === 'p' || mark === 'ns' ? '10px' : '16px').text(mark);
    if (right) {
      text.attr('x', b.y + 4).attr('y', (b.x1 + b.x2) / 2).attr('text-anchor', 'start').attr('dominant-baseline', 'middle');
    } else {
      text.attr('x', (b.x1 + b.x2) / 2).attr('y', b.y - 3).attr('text-anchor', 'middle');
    }
  });
}

// BioChartist: a reference line (a mean, a threshold) across the plot, shared by the charts with a
// continuous value axis: the options that place it and the drawing of the line with its label.

const refOptions = {
  refShow: {
    type: 'boolean',
    label: 'Reference line',
    default: false,
    group: 'chart'
  },
  refValue: {
    type: 'number',
    label: 'Reference value',
    default: 0,
    group: 'chart',
    disabled: {
      refShow: false
    }
  },
  refLabel: {
    type: 'text',
    label: 'Reference label',
    default: '',
    group: 'chart',
    disabled: {
      refShow: false
    }
  }
};

/**
 * Draw the line when its value falls inside the scale.
 * @param svg        the plot group
 * @param scale      the value scale
 * @param length     the extent of the plot across the value axis (its width for a vertical value axis)
 * @param horizontal true when the values run along x (horizontal bars)
 */
function drawRefLine(svg, {
  scale,
  value,
  label,
  length,
  styles,
  horizontal = false
}) {
  if (!Number.isFinite(value)) return;
  const p = scale(value);
  const [a, b] = scale.range();
  if (!Number.isFinite(p) || p < Math.min(a, b) - 0.5 || p > Math.max(a, b) + 0.5) return;
  const g = svg.append('g').attr('class', 'ig-refline');
  g.append('line').attr('x1', horizontal ? p : 0).attr('x2', horizontal ? p : length).attr('y1', horizontal ? 0 : p).attr('y2', horizontal ? length : p).attr('stroke', '#c0392b').attr('stroke-width', 1.2).attr('stroke-dasharray', '5 4');
  const text = g.append('text').styles(styles.labelSecondary).attr('fill', '#c0392b').text(label || String(value));
  if (horizontal) {
    text.attr('x', p + 4).attr('y', 10).attr('text-anchor', 'start');
  } else {
    text.attr('x', length).attr('y', p - 4).attr('text-anchor', 'end');
  }
}

/** The same options for scatter plots, where the value can be on either axis. */
const refOptionsXY = {
  refShow: refOptions.refShow,
  refAxis: {
    type: 'text',
    label: 'Reference line on',
    group: 'chart',
    options: [{
      label: 'Y axis (horizontal line)',
      value: 'y'
    }, {
      label: 'X axis (vertical line)',
      value: 'x'
    }],
    default: 'y',
    disabled: {
      refShow: false
    }
  },
  refValue: refOptions.refValue,
  refLabel: refOptions.refLabel
};

// a bar's value as written on the bar: whole numbers as they are, others with up to 2 decimals
const formatValue$5 = v => Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.2~f')(v);

// width of a text in the axis font, to know before drawing whether labels collide
function textWidth$i(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '10px Arial, sans-serif';
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * 5.5;
  }
}
function render$M(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // chart options
    padding,
    barWidth,
    barsOrientation,
    valueManual,
    valueMin,
    valueMax,
    sortBarsBy,
    // significance
    sigTest,
    sigLabel,
    sigShowNs,
    sigNote,
    errorKind,
    refShow,
    refValue,
    refLabel,
    // series options
    columnsNumber,
    useSameScale,
    sortSeriesBy,
    showSeriesLabels,
    repeatAxesLabels,
    showGrid,
    showValues,
    // color options
    colorScale,
    // legend
    showLegend,
    legendWidth
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const horizontalBars = {
    horizontal: true,
    vertical: false
  }[barsOrientation];
  if (mapping.bars.dataType.type === 'date') {
    // set date format  from input data
    const timeFormat = d3.timeFormat(dateFormats$1[mapping.bars.dataType.dateFormat]);
    // use it to format date
    data.forEach(d => {
      d.bars = timeFormat(Date.parse(d.bars));
    });
  }

  // create nest structure
  const nestedData = d3.groups(data, d => d.series).map(d => ({
    data: d,
    totalSize: d3.sum(d[1], d => d.size)
  }));

  // series sorting functions
  const seriesSortings = {
    totalDescending: function (a, b) {
      return d3.descending(a.totalSize, b.totalSize);
    },
    totalAscending: function (a, b) {
      return d3.ascending(a.totalSize, b.totalSize);
    },
    name: function (a, b) {
      return d3.ascending(a.data[0], b.data[0]);
    }
  };
  // sort series
  nestedData.sort(seriesSortings[sortSeriesBy]);

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');

  // set up grid
  const gridding = d3Gridding.gridding().size([width, height]).mode('grid').padding(0) // no padding, margins will be applied inside
  .cols(mapping.series.value ? columnsNumber : 1);
  const griddingData = gridding(nestedData);
  const svg = d3.select(svgNode).append('g').attr('id', 'viz');
  const series = svg.selectAll('g').data(griddingData).join('g').attr('id', d => d.data[0]).attr('transform', d => 'translate(' + d.x + ',' + d.y + ')');

  // value domain
  let originalDomain = d3.extent(data, d => d.size);
  let sizeDomain = originalDomain[0] > 0 ? [0, originalDomain[1]] : originalDomain;

  // bars sorting functions
  const barsSortings = {
    totalDescending: function (a, b) {
      return d3.descending(a[1], b[1]);
    },
    totalAscending: function (a, b) {
      return d3.ascending(a[1], b[1]);
    },
    name: function (a, b) {
      return d3.ascending(a[0], b[0]);
    },
    original: function (a, b) {
      return true;
    }
  };
  // bars domain
  const barsDomain = d3.rollups(data, v => d3.sum(v, d => d.size), d => d.bars).sort(barsSortings[sortBarsBy]).map(d => d[0]);

  // BioChartist: significance of the bars. What is compared are the values behind each bar (the size
  // column of the original rows), so the bars must show their mean or median to match the test.
  const sizeCol = mapping.size.value ? [].concat(mapping.size.value)[0] : null;
  const barCol = [].concat(mapping.bars.value)[0];
  const seriesCol = mapping.series.value ? [].concat(mapping.series.value)[0] : null;
  const sizeAgg = sizeCol ? mapping.size.config.aggregation : null;
  const aggOk = sizeAgg === 'mean' || sizeAgg === 'median';
  const sigAsked = sigTest !== 'none' && !!sizeCol && mapping.bars.dataType.type !== 'date';
  const noSig = {
    test: 'none',
    anova: null,
    pairs: []
  };
  const sigOf = new Map(nestedData.map(n => {
    if (!sigAsked || !aggOk) return [n.data[0], noSig];
    const groups = barsDomain.map(name => ({
      name,
      values: (originalData || []).filter(r => String(r[barCol]) === String(name) && (!seriesCol || String(r[seriesCol]) === String(n.data[0]))).map(r => r[sizeCol])
    }));
    return [n.data[0], runSignificance(groups, sigTest)];
  }));
  // BioChartist: error bars from the values behind each bar (the bars must show their mean)
  const errAsked = errorKind === 'sd' || errorKind === 'se' || errorKind === 'ci95';
  const errOk = errAsked && sizeAgg === 'mean';
  const errOf = new Map(nestedData.map(n => [n.data[0], new Map(n.data[1].map(b => {
    if (!errOk) return [b.bars, NaN];
    const values = (originalData || []).filter(r => String(r[barCol]) === String(b.bars) && (!seriesCol || String(r[seriesCol]) === String(n.data[0]))).map(r => r[sizeCol]);
    return [b.bars, errorOf(summarize(values), errorKind)];
  }))]));
  // the bar and its error bar: where the value ends, on the side the bar points to
  const endOf = (panel, b) => {
    const e = (errOf.get(panel) || new Map()).get(b.bars);
    return Number.isFinite(e) ? b.size < 0 ? b.size - e : b.size + e : b.size;
  };
  if (errOk) {
    const ends = nestedData.flatMap(n => n.data[1].flatMap(b => {
      const e = errOf.get(n.data[0]).get(b.bars);
      return Number.isFinite(e) ? [b.size - e, b.size + e] : [];
    }));
    sizeDomain = d3.extent([...sizeDomain, ...ends]);
  }
  const sigNeedsMean = sigAsked && !aggOk;
  const noteTests = (sigNeedsMean ? ['needs-mean'] : [...new Set([...sigOf.values()].map(q => q.test).filter(t => t !== 'none'))]).concat(errOk ? ['err-' + errorKind] : errAsked ? ['errors-need-mean'] : []);
  const noteHasTest = noteTests.some(t => !t.startsWith('err') && t !== 'needs-mean');

  // add grid
  // the frame around each panel only separates panels: a single one needs none
  if (showGrid && griddingData.length > 1) {
    svg.append('g').attr('id', 'grid').selectAll('rect').data(griddingData).enter().append('rect').attr('x', d => d.x).attr('y', d => d.y).attr('width', d => d.width).attr('height', d => d.height).attr('fill', 'none').attr('stroke', '#ccc');
  }
  series.each(function (d, seriesIndex) {
    // make a local selection for each serie
    // horizontal bars: the names of the bars sit on the left; the plot gives them the room
    // the left margin does not have
    const widest = d3.max(barsDomain, b => textWidth$i(b)) || 0;
    const extraLeft = horizontalBars ? Math.max(0, widest + 14 - margin.left) : 0;
    const selection = d3.select(this).append('g').attr('transform', 'translate(' + (margin.left + extraLeft) + ',' + margin.top + ')');

    // compute each serie width and height
    const seriesWidth = d.width - margin.right - margin.left - extraLeft;

    // The axis titles used to sit over the bars. The one under the plot goes
    // below the tick labels (turned when the names would touch) and the plot
    // gives it the room the bottom margin does not have.
    const valueTitle = mapping['size'].value ? `${mapping['size'].value} [${mapping.size.config.aggregation}]` : '';
    const showTitles = seriesIndex === 0 || repeatAxesLabels;
    const bottomTitle = horizontalBars ? valueTitle : mapping['bars'].value;
    const turnLabels = !horizontalBars && widest + 6 > seriesWidth / barsDomain.length;
    const tickBlock = turnLabels ? 9 + widest * 0.71 + 6 : 15;
    const showNote = sigNote && showTitles && noteTests.length > 0;
    const titleBlock = (showTitles && bottomTitle ? 16 : 0) + (showNote ? 14 : 0);
    const extraBottom = Math.max(0, tickBlock + titleBlock - margin.bottom);
    const seriesHeight = d.height - margin.top - margin.bottom - extraBottom;

    // check if padding is too high and leave no space for bars
    if (padding * barsDomain.length > (horizontalBars ? seriesHeight : seriesWidth)) {
      throw new Error('Padding is too high, decrase it in the panel "chart" > "Padding"');
    }
    // scales
    const barScale = d3.scaleBand().range([0, horizontalBars ? seriesHeight : seriesWidth]).domain(barsDomain);
    // a set bar width (% of the space of each bar) replaces the padding in pixels
    if (barWidth > 0) {
      const gap = 1 - Math.min(100, barWidth) / 100;
      barScale.paddingInner(gap).paddingOuter(gap / 2);
    } else {
      //convert padding from px to percentage
      barScale.padding(padding / ((horizontalBars ? seriesHeight : seriesWidth) / barsDomain.length));
    }

    // bars start at zero, or their lengths would not be proportional to the values
    const [seriesMin, seriesMax] = d3.extent(d.data[1], d => d.size);
    const ends = errOk ? d.data[1].flatMap(b => {
      const e = errOf.get(d.data[0]).get(b.bars);
      return Number.isFinite(e) ? [b.size - e, b.size + e] : [];
    }) : [];
    const seriesDomain = [Math.min(0, seriesMin, ...ends), Math.max(0, seriesMax, ...ends)];

    // values written at the end of horizontal bars need room on the right
    const valueRoom = showValues && horizontalBars ? (d3.max(d.data[1], b => textWidth$i(formatValue$5(b.size))) || 0) + 8 : 0;

    // a range typed by hand cuts the bars at its ends (the axis does not start at 0 then)
    const valueRange = manualRange(valueManual, valueMin, valueMax);
    const sizeScale = d3.scaleLinear().domain(valueRange || (useSameScale ? sizeDomain : seriesDomain));
    if (valueRange) sizeScale.clamp(true);else sizeScale.nice();
    sizeScale.range(horizontalBars ? [0, seriesWidth - valueRoom] : [seriesHeight, 0]);

    // brackets beside the bars (above them, or to the right of horizontal bars), with room made for them
    const panelSig = sigOf.get(d.data[0]) || noSig;
    const brackets = placeBrackets({
      pairs: shownPairs(panelSig, sigShowNs),
      centerOf: i => barScale(barsDomain[i]) + barScale.bandwidth() / 2,
      topOf: i => d3.max(d.data[1].filter(b => b.bars === barsDomain[i]), b => Math.max(0, b.size, endOf(d.data[0], b))),
      yScale: sizeScale,
      chartHeight: horizontalBars ? seriesWidth : seriesHeight,
      orientation: horizontalBars ? 'right' : 'up',
      gap: showValues ? 22 : 10,
      labelRoom: sigLabel === 'p' ? 52 : 28
    });
    selection.append('g').attr('class', 'bars').selectAll('rect').data(d => d.data[1]).join('rect').attr('class', 'ig-bar-mark').attr('id', d => d.series + ' - ' + d.bars).attr('x', d => {
      return horizontalBars ? sizeScale(Math.min(0, d.size)) : barScale(d.bars);
    }).attr('y', d => {
      return horizontalBars ? barScale(d.bars) : sizeScale(Math.max(0, d.size));
    }).attr('height', d => {
      return horizontalBars ? barScale.bandwidth() : Math.abs(sizeScale(d.size) - sizeScale(0));
    }).attr('width', d => {
      return horizontalBars ? Math.abs(sizeScale(d.size) - sizeScale(0)) : barScale.bandwidth();
    }).attr('fill', d => colorScale(d.color));

    // error bars: a line through the value with a cap at each end
    if (errOk) {
      const errs = errOf.get(d.data[0]);
      const cap = Math.min(barScale.bandwidth() * 0.35, 8);
      const layer = selection.append('g').attr('class', 'ig-errorbars');
      d.data[1].forEach(b => {
        const e = errs.get(b.bars);
        if (!Number.isFinite(e)) return;
        const mid = barScale(b.bars) + barScale.bandwidth() / 2;
        const lo = sizeScale(b.size - e);
        const hi = sizeScale(b.size + e);
        layer.append('path').attr('class', 'ig-errorbar').attr('d', horizontalBars ? `M${lo},${mid}H${hi}M${lo},${mid - cap}V${mid + cap}M${hi},${mid - cap}V${mid + cap}` : `M${mid},${lo}V${hi}M${mid - cap},${lo}H${mid + cap}M${mid - cap},${hi}H${mid + cap}`).attr('stroke', '#1b1f27').attr('stroke-width', 1.4).attr('fill', 'none');
      });
    }

    // the value at the free end of each bar (past the end for negative values)
    if (showValues) {
      selection.append('g').attr('class', 'ig-values').selectAll('text').data(d => d.data[1]).join('text').attr('class', 'ig-label').attr('font-family', 'Arial, sans-serif').attr('font-size', 10).attr('font-weight', 600).attr('fill', '#1b1f27').attr('x', b => horizontalBars ? sizeScale(endOf(d.data[0], b)) + (b.size < 0 ? -5 : 5) : barScale(b.bars) + barScale.bandwidth() / 2).attr('y', b => horizontalBars ? barScale(b.bars) + barScale.bandwidth() / 2 : sizeScale(endOf(d.data[0], b)) + (b.size < 0 ? 12 : -5)).attr('dy', horizontalBars ? '0.35em' : null).attr('text-anchor', horizontalBars ? d => d.size < 0 ? 'end' : 'start' : 'middle').text(b => formatValue$5(b.size));
    }
    if (horizontalBars) {
      selection.append('g').attr('id', 'xAxis').attr('transform', 'translate(0,' + seriesHeight + ')').call(d3.axisBottom(sizeScale)).call(g => g.append('text').attr('font-family', 'Arial, sans-serif').attr('font-size', 10).attr('x', seriesWidth / 2).attr('y', tickBlock + 12).attr('fill', 'black').attr('font-weight', 'bold').attr('text-anchor', 'middle').attr('display', showTitles ? null : 'none').text(valueTitle));
      selection.append('g').attr('id', 'yAxis').attr('transform', 'translate(' + sizeScale(0) + ',0)').call(d3.axisLeft(barScale).tickSizeOuter(0))
      // with negative bars, the names go to the edge of the plot, clear of the bars
      .call(g => {
        if (sizeScale.domain()[0] < 0) {
          g.selectAll('.tick text').attr('x', -9 - sizeScale(0));
        }
      }).call(g => g.append('text').attr('font-family', 'Arial, sans-serif').attr('font-size', 10).attr('x', 0).attr('y', -8).attr('fill', 'black').attr('font-weight', 'bold').attr('text-anchor', 'start').attr('display', showTitles ? null : 'none').text(mapping['bars'].value));
    } else {
      selection.append('g').attr('id', 'xAxis').attr('transform', 'translate(0,' + sizeScale(0) + ')').call(d3.axisBottom(barScale).tickSizeOuter(0)).call(g => {
        // with negative bars, the names go to the bottom of the plot, clear of the bars
        const lift = sizeScale.domain()[0] < 0 ? seriesHeight - sizeScale(0) : 0;
        if (turnLabels) {
          g.selectAll('.tick text').attr('transform', `translate(0,${lift}) rotate(-45)`).attr('text-anchor', 'end').attr('dx', '-0.4em').attr('dy', '0.2em');
        } else if (lift) {
          g.selectAll('.tick text').attr('transform', `translate(0,${lift})`);
        }
      }).call(g => g.append('text').attr('x', seriesWidth / 2).attr('y', seriesHeight - sizeScale(0) + tickBlock + 12).attr('text-anchor', 'middle').attr('display', showTitles ? null : 'none').text(mapping['bars'].value).styles(styles.axisLabel));
      selection.append('g').attr('id', 'yAxis').call(d3.axisLeft(sizeScale)).call(g => g.append('text').attr('x', 0).attr('y', -8).attr('text-anchor', 'start').attr('display', showTitles ? null : 'none').text(valueTitle).styles(styles.axisLabel));
    }
    if (refShow) {
      drawRefLine(selection, {
        scale: sizeScale,
        value: refValue,
        label: refLabel,
        length: horizontalBars ? seriesHeight : seriesWidth,
        styles,
        horizontal: horizontalBars
      });
    }
    drawBrackets(selection, brackets, {
      sigLabel,
      styles,
      orientation: horizontalBars ? 'right' : 'up'
    });

    // the test named under the plot, as journals ask for it
    if (showNote) {
      selection.append('text').attr('class', 'ig-sig-note').attr('data-test', noteTests.join(',')).attr('data-stars', sigLabel === 'p' || !noteHasTest ? '0' : '1').styles(styles.labelSecondary).attr('x', 0).attr('y', seriesHeight + tickBlock + 12 + (showTitles && bottomTitle ? 14 : 0)).text(sigNoteTextFor(noteTests, sigLabel));
    }
    if (showSeriesLabels) {
      d3.select(this).append('text').text(d => d.data[0]).attr('y', 4).attr('x', 4).styles(styles.seriesLabel);
    }
  });

  // add legend
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$M = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 20,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  padding: {
    type: 'number',
    label: 'Padding',
    default: 1,
    group: 'chart'
  },
  barWidth: {
    type: 'number',
    label: 'Bar width (% of its space, 0 = use the padding)',
    default: 0,
    min: 0,
    max: 100,
    group: 'chart'
  },
  valueManual: {
    type: 'boolean',
    label: 'Set Value range manually',
    default: false,
    group: 'chart'
  },
  valueMin: {
    type: 'number',
    label: 'Value minimum',
    default: 0,
    group: 'chart',
    disabled: {
      valueManual: false
    }
  },
  valueMax: {
    type: 'number',
    label: 'Value maximum',
    default: 100,
    group: 'chart',
    disabled: {
      valueManual: false
    }
  },
  barsOrientation: {
    type: 'text',
    label: 'Bars orientation',
    group: 'chart',
    options: [{
      label: 'Vertically',
      value: 'vertical'
    }, {
      label: 'Horizontally',
      value: 'horizontal'
    }],
    default: 'vertical'
  },
  sortBarsBy: {
    type: 'text',
    label: 'Sort bars by',
    group: 'chart',
    options: [{
      label: 'Size (descending)',
      value: 'totalDescending'
    }, {
      label: 'Size (ascending)',
      value: 'totalAscending'
    }, {
      label: 'Name',
      value: 'name'
    }, {
      label: 'Original',
      value: 'original'
    }],
    default: 'name'
  },
  useSameScale: {
    type: 'boolean',
    label: 'Use same scale',
    default: true,
    group: 'series'
  },
  columnsNumber: {
    type: 'number',
    label: 'Number of columns',
    default: 0,
    group: 'series'
  },
  sortSeriesBy: {
    type: 'text',
    label: 'Sort series by',
    group: 'series',
    options: ['Total value (descending)', 'Total value (ascending)', 'Name', 'Original'],
    default: 'Total value (descending)'
  },
  showSeriesLabels: {
    type: 'boolean',
    label: 'Show series titles',
    default: true,
    group: 'series'
  },
  repeatAxesLabels: {
    type: 'boolean',
    label: 'Repeat axis labels for each series',
    default: false,
    group: 'series'
  },
  // BioChartist: significance marks over the bars compared (needs the mean or median of the size)
  ...refOptions,
  errorKind: {
    type: 'text',
    label: 'Error bars (the bars must show a mean)',
    group: 'chart',
    options: [{
      label: 'None',
      value: 'none'
    }, {
      label: 'Standard deviation',
      value: 'sd'
    }, {
      label: 'Standard error',
      value: 'se'
    }, {
      label: '95% confidence interval',
      value: 'ci95'
    }],
    default: 'none'
  },
  ...sigOptions,
  ...sigNoteOption,
  showValues: {
    type: 'boolean',
    label: 'Show values on the bars',
    default: false,
    group: 'labels'
  },
  showGrid: {
    type: 'boolean',
    label: 'Show series grid',
    default: false,
    group: 'series'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var barchart = {
  metadata: metadata$M,
  dimensions: dimensions$L,
  mapData: mapData$L,
  render: render$M,
  visualOptions: visualOptions$M,
  styles
};

var img$1t = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2306c26c%3b %7d .cls-2 %7b fill: %2395e5c0%3b %7d %3c/style%3e %3c/defs%3e %3cpolygon class='cls-1' points='9.185 9.685 7.5 8 5.815 9.685 5.815 11.115 7.003 9.927 7.003 48 7.997 48 7.997 9.927 9.185 11.115 9.185 9.685'/%3e %3crect class='cls-2' x='21' y='29' width='3' height='19'/%3e %3crect class='cls-2' x='31' y='22.9521' width='3' height='25.0479'/%3e %3crect class='cls-2' x='41' y='34' width='3' height='14'/%3e %3crect class='cls-2' x='11' y='36' width='3' height='12'/%3e %3crect class='cls-1' x='15' y='31' width='3' height='17'/%3e %3crect class='cls-1' x='24.9219' y='35.9219' width='3.1563' height='12.1563'/%3e %3crect class='cls-1' x='34.9219' y='20.9219' width='3.1563' height='27.1563'/%3e %3crect class='cls-1' x='44.9219' y='30.9219' width='3.1563' height='17.1563'/%3e%3c/svg%3e";

var img$1s = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3crect x='31' y='61.7' width='16' height='82.3' rx='4' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='50' y='80' width='16' height='64' rx='4' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='69' y='34.3' width='16' height='109.7' rx='4' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='99' y='70.9' width='16' height='73.1' rx='4' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='118' y='25.1' width='16' height='118.9' rx='4' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='137' y='89.1' width='16' height='54.9' rx='4' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='167' y='107.4' width='16' height='36.6' rx='4' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='186' y='52.6' width='16' height='91.4' rx='4' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='205' y='70.9' width='16' height='73.1' rx='4' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='235' y='125.7' width='16' height='18.3' rx='4' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='254' y='89.1' width='16' height='54.9' rx='4' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='273' y='43.4' width='16' height='100.6' rx='4' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3c/svg%3e";

const metadata$L = {
  name: 'Multi-set bar chart',
  thumbnail: img$1s,
  icon: img$1t,
  id: 'rawgraphs.barchartmultiset',
  categories: ['correlations', 'proportions'],
  description: 'It displays multiple quantitative dimensions related to categories. bars are visually grouped in sets according to the categorical dimension, each bar represents a quantitative dimension, mapped on its height.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/barchartmultiset',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-multiset-barchart/'
};

const dimensions$K = [{
  id: 'groups',
  name: 'Sets',
  validTypes: ['number', 'string', 'date'],
  required: true,
  operation: 'get'
}, {
  id: 'bars',
  name: 'Size',
  validTypes: ['number'],
  required: true,
  multiple: true,
  operation: 'get',
  aggregation: true,
  aggregationDefault: {
    number: 'sum'
  }
}, {
  id: 'series',
  name: 'Series',
  validTypes: ['number', 'string', 'date'],
  required: false,
  operation: 'get'
}];

const mapData$K = function (data, mapping, dataTypes, dimensions) {
  // as we are working on a multiple dimension (bars), `getDimensionAggregator` will return an array of aggregator functions
  // the order of aggregators is the same as the value of the mapping
  const barsAggregators = getDimensionAggregator('bars', mapping, dataTypes, dimensions);
  let results = [];
  d3.rollups(data, v => {
    // @TODO use the spread operator to creat groups on mapping values
    // for every dimension in the bars field, create an item
    mapping.bars.value.forEach((barName, i) => {
      //getting values for aggregation
      const valuesForSize = v.map(x => x[barName]);
      //getting i-th aggregator
      const aggregator = barsAggregators[i];

      // create the item
      const item = {
        series: v[0][mapping.series.value],
        // get the first one since it's grouped
        groups: v[0][mapping.groups.value],
        // get the first one since it's grouped
        bars: barName,
        size: aggregator(valuesForSize)
      };
      results.push(item);
    });
  }, d => d[mapping.series.value],
  // series grouping
  d => d[mapping.groups.value].toString() // stacks grouping. toString() to enable grouping on dates
  );
  return results;
};

// a bar's value as written on the bar: whole numbers as they are, others with up to 2 decimals
const formatValue$4 = v => Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.2~f')(v);

// width of a text in the axis font, to know before drawing whether labels collide
function textWidth$h(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '10px Arial, sans-serif';
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * 5.5;
  }
}
function render$L(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // chart options
    barsPadding,
    setsPadding,
    SortXAxisBy,
    barsOrientation,
    showValues,
    // series options
    columnsNumber,
    useSameScale,
    sortSeriesBy,
    showSeriesLabels,
    repeatAxesLabels,
    showGrid,
    // color options
    colorScale,
    // legend
    showLegend,
    legendWidth
  } = visualOptions;
  const horizontal = barsOrientation === 'horizontal';
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };

  // parse eventual dates
  if (mapping.groups.dataType.type === 'date') {
    // set date format  from input data
    const timeFormat = d3.timeFormat(dateFormats$1[mapping.groups.dataType.dateFormat]);
    // use it to format date
    data.forEach(d => {
      d.groups = timeFormat(Date.parse(d.groups));
    });
  }

  // create nest structure
  const nestedData = d3.rollups(data, v => v, d => d.series).map(d => ({
    data: d,
    totalSize: d3.sum(d[1], d => d.size)
  }));

  // sort series
  nestedData.sort((a, b) => {
    return {
      valueDescending: d3.descending(a.totalSize, b.totalSize),
      valueAscending: d3.ascending(a.totalSize, b.totalSize),
      name: d3.ascending(a.data[0], b.data[0])
    }[sortSeriesBy];
  });

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');

  // set up grid
  const gridding = d3Gridding.gridding().size([width, height]).mode('grid').padding(0) // no padding, margins will be applied inside
  .cols(columnsNumber);
  const griddingData = gridding(nestedData);
  const svg = d3.select(svgNode).append('g').attr('id', 'viz');
  const series = svg.selectAll('g').data(griddingData).join('g').attr('id', d => d[0]).attr('transform', d => 'translate(' + d.x + ',' + d.y + ')');

  // domains
  let originalDomain = d3.extent(data, d => d.size);
  let sizeDomain = originalDomain[0] > 0 ? [0, originalDomain[1]] : originalDomain;

  // sets (x axis) sorting functions
  const stacksSortings = {
    'Total value (descending)': function (a, b) {
      return d3.descending(a[1], b[1]);
    },
    'Total value (ascending)': function (a, b) {
      return d3.ascending(a[1], b[1]);
    },
    Name: function (a, b) {
      return d3.ascending(a[0], b[0]);
    },
    Original: function (a, b) {
      return true;
    }
  };
  // sets (x axis) domain
  const setsDomain = d3.rollups(data, v => d3.sum(v, d => d.size), d => d.groups).sort(stacksSortings[SortXAxisBy]).map(d => d[0]);
  const barsDomain = [...new Set(data.map(d => d.bars))];

  // add grid
  // the frame around each panel only separates panels: a single one needs none
  if (showGrid && griddingData.length > 1) {
    svg.append('g').attr('id', 'grid').selectAll('rect').data(griddingData).enter().append('rect').attr('x', d => d.x).attr('y', d => d.y).attr('width', d => d.width).attr('height', d => d.height).attr('fill', 'none').attr('stroke', '#ccc');
  }
  series.each(function (d, serieIndex) {
    // Horizontal bars: the names of the sets sit on the left. Vertical bars: the value labels do.
    // The plot gives them the room the left margin does not have.
    const widest = d3.max(setsDomain, b => textWidth$h(b)) || 0;

    // bars start at zero, or their lengths would not be proportional to the values
    const [localMin, localMax] = d3.extent(d.data[1], e => e.size);
    const localDomain = [Math.min(0, localMin), Math.max(0, localMax)];
    const niceScale = d3.scaleLinear().domain(useSameScale ? sizeDomain : localDomain).nice();
    const tickFormat = niceScale.tickFormat(10);
    const tickWidth = d3.max(niceScale.ticks(10), t => textWidth$h(tickFormat(t))) || 0;
    const extraLeft = Math.max(0, (horizontal ? widest : tickWidth) + 14 - margin.left);

    // make a local selection for each serie
    const selection = d3.select(this).append('g').attr('transform', 'translate(' + (margin.left + extraLeft) + ',' + margin.top + ')');

    // compute each serie width and height
    const serieWidth = d.width - margin.right - margin.left - extraLeft;

    // Vertical bars: the names of the sets turn when they would touch, and the title goes
    // below them; the plot gives them the room the bottom margin does not have.
    const showTitles = serieIndex == 0 || repeatAxesLabels;
    const turnLabels = !horizontal && widest + 6 > serieWidth / setsDomain.length;
    const tickBlock = turnLabels ? 9 + widest * 0.71 + 6 : 15;
    const titleBlock = showTitles && !horizontal && mapping.groups.value ? 16 : 0;
    const extraBottom = Math.max(0, tickBlock + titleBlock - margin.bottom);
    const serieHeight = d.height - margin.top - margin.bottom - extraBottom;
    const lengthOfSets = horizontal ? serieHeight : serieWidth;

    // scales
    const setScale = d3.scaleBand().range([0, lengthOfSets]).domain(setsDomain).padding(setsPadding / (lengthOfSets / setsDomain.length) //convert padding from px to percentage
    );
    const barScale = d3.scaleBand().range([0, setScale.bandwidth()]).domain(barsDomain).padding(barsPadding / (setScale.bandwidth() / barsDomain.length) //convert padding from px to percentage
    );

    // values written at the end of horizontal bars need room on the right
    const valueRoom = showValues && horizontal ? (d3.max(d.data[1], b => textWidth$h(formatValue$4(b.size))) || 0) + 8 : 0;
    const sizeScale = d3.scaleLinear().domain(useSameScale ? sizeDomain : localDomain).nice().range(horizontal ? [0, serieWidth - valueRoom] : [serieHeight, 0]);

    // check if padding is too high and leave no space for bars

    if (setsPadding * setsDomain.length + barsPadding * barsDomain.length * setsDomain.length >= lengthOfSets) {
      throw new Error('Paddings are too high, decrase them in the "chart" options panel');
    }
    selection.append('g').attr('class', 'bars').selectAll('rect').data(d => d.data[1]).join('rect').attr('class', 'ig-bar-mark').attr('id', d => d.series + ' - ' + d.bars).attr('x', d => horizontal ? sizeScale(Math.min(0, d.size)) : setScale(d.groups) + barScale(d.bars)).attr('y', d => horizontal ? setScale(d.groups) + barScale(d.bars) : sizeScale(Math.max(0, d.size))).attr('height', d => horizontal ? barScale.bandwidth() : Math.abs(sizeScale(d.size) - sizeScale(0))).attr('width', d => horizontal ? Math.abs(sizeScale(d.size) - sizeScale(0)) : barScale.bandwidth()).attr('fill', d => colorScale(d.bars));
    const negative = sizeScale.domain()[0] < 0;

    // the value at the free end of each bar (past the end for negative values); a vertical bar
    // narrower than its number has none
    if (showValues) {
      selection.append('g').attr('class', 'ig-values').selectAll('text').data(d.data[1].filter(b => horizontal || barScale.bandwidth() >= textWidth$h(formatValue$4(b.size)) + 2)).join('text').attr('class', 'ig-label').attr('font-family', 'Arial, sans-serif').attr('font-size', 10).attr('font-weight', 600).attr('fill', '#1b1f27').attr('x', b => horizontal ? sizeScale(b.size) + (b.size < 0 ? -5 : 5) : setScale(b.groups) + barScale(b.bars) + barScale.bandwidth() / 2).attr('y', b => horizontal ? setScale(b.groups) + barScale(b.bars) + barScale.bandwidth() / 2 : sizeScale(b.size) + (b.size < 0 ? 12 : -5)).attr('dy', horizontal ? '0.35em' : null).attr('text-anchor', horizontal ? b => b.size < 0 ? 'end' : 'start' : 'middle').text(b => formatValue$4(b.size));
    }
    if (horizontal) {
      selection.append('g').attr('id', 'xAxis').attr('transform', 'translate(0,' + serieHeight + ')').call(d3.axisBottom(sizeScale).ticks(Math.max(2, Math.floor(serieWidth / (tickWidth + 24)))));
      selection.append('g').attr('id', 'yAxis').attr('transform', 'translate(' + sizeScale(0) + ',0)').call(d3.axisLeft(setScale).tickSizeOuter(0))
      // with negative bars, the names go to the edge of the plot, clear of the bars
      .call(g => {
        if (negative) g.selectAll('.tick text').attr('x', -9 - sizeScale(0));
      }).call(g => g.append('text').attr('x', 0).attr('y', -8).attr('text-anchor', 'start').attr('display', showTitles ? null : 'none').text(mapping.groups.value).styles(styles.axisLabel));
    } else {
      selection.append('g').attr('id', 'xAxis').attr('transform', 'translate(0,' + sizeScale(0) + ')').call(d3.axisBottom(setScale).tickSizeOuter(0)).call(g => {
        // with negative bars, the names go to the bottom of the plot, clear of the bars
        const lift = sizeScale.domain()[0] < 0 ? serieHeight - sizeScale(0) : 0;
        if (turnLabels) {
          g.selectAll('.tick text').attr('transform', `translate(0,${lift}) rotate(-45)`).attr('text-anchor', 'end').attr('dx', '-0.4em').attr('dy', '0.2em');
        } else if (lift) {
          g.selectAll('.tick text').attr('transform', `translate(0,${lift})`);
        }
      })
      // the title of the sets, centred under the names
      .call(g => g.append('text').attr('x', serieWidth / 2).attr('y', serieHeight - sizeScale(0) + tickBlock + 12).attr('text-anchor', 'middle').attr('display', showTitles ? null : 'none').text(mapping.groups.value).styles(styles.axisLabel));
      selection.append('g').attr('id', 'yAxis').call(d3.axisLeft(sizeScale).tickSizeOuter(0));
    }
    if (showSeriesLabels) {
      d3.select(this).append('text').attr('x', 4).attr('y', 4).text(d => d.data[0]).styles(styles.seriesLabel);
    }
  });

  // add legend
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    chartLegend.addColor('Colors', colorScale);
    legendLayer.call(chartLegend);
  }
}

const visualOptions$L = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 20,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: true,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  barsOrientation: {
    type: 'text',
    label: 'Bars orientation',
    group: 'chart',
    options: [{
      label: 'Vertically',
      value: 'vertical'
    }, {
      label: 'Horizontally',
      value: 'horizontal'
    }],
    default: 'vertical'
  },
  showValues: {
    type: 'boolean',
    label: 'Show values on the bars',
    default: false,
    group: 'labels'
  },
  setsPadding: {
    type: 'number',
    label: 'Padding between sets',
    default: 4,
    group: 'chart'
  },
  barsPadding: {
    type: 'number',
    label: 'Padding between bars',
    default: 1,
    group: 'chart'
  },
  SortXAxisBy: {
    type: 'text',
    label: 'Sort X axis by',
    group: 'chart',
    options: ['Total value (descending)', 'Total value (ascending)', 'Name', 'Original'],
    default: 'Name'
  },
  useSameScale: {
    type: 'boolean',
    label: 'Use same scale',
    default: true,
    group: 'series'
  },
  columnsNumber: {
    type: 'number',
    label: 'Number of columns',
    default: 0,
    group: 'series'
  },
  sortSeriesBy: {
    type: 'text',
    label: 'Sort series by',
    group: 'series',
    options: [{
      label: 'Total value (descending)',
      value: 'valueDescending'
    }, {
      label: 'Total value (ascending)',
      value: 'valueAscending'
    }, {
      label: 'Name',
      value: 'name'
    }, {
      label: 'Original',
      value: 'none'
    }],
    default: 'valueDescending'
  },
  showSeriesLabels: {
    type: 'boolean',
    label: 'Show series titles',
    default: true,
    group: 'series'
  },
  repeatAxesLabels: {
    type: 'boolean',
    label: 'Repeat axis labels for each series',
    default: false,
    group: 'series'
  },
  showGrid: {
    type: 'boolean',
    label: 'Show series grid',
    default: true,
    group: 'series'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'bars',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var barchartmultiset = {
  metadata: metadata$L,
  dimensions: dimensions$K,
  mapData: mapData$K,
  render: render$L,
  visualOptions: visualOptions$L,
  styles
};

var img$1r = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2306c26c%3b %7d .cls-2 %7b fill: %2395e5c0%3b %7d %3c/style%3e %3c/defs%3e %3cg%3e %3crect class='cls-1' x='7.0029' y='9.1357' width='0.9941' height='38.8643'/%3e %3cpolygon class='cls-1' points='5.815 11.115 7.5 9.43 9.185 11.115 9.185 9.685 7.5 8 5.815 9.685 5.815 11.115'/%3e %3c/g%3e %3crect class='cls-1' x='21' y='36' width='7' height='12'/%3e %3crect class='cls-1' x='31' y='38' width='7' height='10'/%3e %3crect class='cls-1' x='41' y='36' width='7' height='12'/%3e %3crect class='cls-1' x='11' y='40' width='7' height='8'/%3e %3crect class='cls-2' x='11' y='34' width='7' height='5'/%3e %3crect class='cls-2' x='21' y='27' width='7' height='8'/%3e %3crect class='cls-2' x='31' y='22' width='7' height='15'/%3e %3crect class='cls-2' x='41' y='32' width='7' height='3'/%3e%3c/svg%3e";

var img$1q = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3crect x='31.7' y='107.4' width='30' height='36.6' rx='3' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='31.7' y='84.6' width='30' height='22.9' rx='3' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='31.7' y='70.9' width='30' height='13.7' rx='3' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='77' y='98.3' width='30' height='45.7' rx='3' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='77' y='70.9' width='30' height='27.4' rx='3' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='77' y='52.6' width='30' height='18.3' rx='3' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='122.3' y='112' width='30' height='32' rx='3' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='122.3' y='75.4' width='30' height='36.6' rx='3' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='122.3' y='52.6' width='30' height='22.9' rx='3' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='167.7' y='89.1' width='30' height='54.9' rx='3' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='167.7' y='57.1' width='30' height='32' rx='3' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='167.7' y='29.7' width='30' height='27.4' rx='3' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='213' y='102.9' width='30' height='41.1' rx='3' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='213' y='57.1' width='30' height='45.7' rx='3' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='213' y='38.9' width='30' height='18.3' rx='3' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='258.3' y='93.7' width='30' height='50.3' rx='3' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='258.3' y='66.3' width='30' height='27.4' rx='3' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='258.3' y='29.7' width='30' height='36.6' rx='3' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3c/svg%3e";

const metadata$K = {
  name: 'Stacked bar chart',
  id: 'rawgraphs.barchartstacked',
  thumbnail: img$1q,
  icon: img$1r,
  categories: ['correlations', 'proportions'],
  description: 'It displays multiple quantitative dimensions related to categories. bars are visually stacked according to the categorical dimension, each bar represents a quantitative dimension, mapped on its height.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/barchartstacked',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-stacked-barchart/'
};

const dimensions$J = [{
  id: 'stacks',
  name: 'X Axis',
  validTypes: ['number', 'string', 'date'],
  required: true,
  operation: 'get'
}, {
  id: 'bars',
  name: 'Size',
  validTypes: ['number'],
  required: true,
  multiple: true,
  operation: 'get',
  aggregation: true,
  aggregationDefault: {
    number: 'sum'
  }
}, {
  id: 'series',
  name: 'Series',
  validTypes: ['number', 'string', 'date'],
  required: false,
  operation: 'get'
}];

const mapData$J = function (data, mapping, dataTypes, dimensions) {
  // as we are working on a multiple dimension (bars), `getDimensionAggregator` will return an array of aggregator functions
  // the order of aggregators is the same as the value of the mapping
  const barsAggregators = getDimensionAggregator('bars', mapping, dataTypes, dimensions);
  let results = [];
  d3.rollups(data, v => {
    // @TODO use the spread operator to creat groups on mapping values
    // for every dimension in the bars field, create an item
    mapping.bars.value.forEach((barName, i) => {
      //getting values for aggregation
      const valuesForSize = v.map(x => x[barName]);
      //getting i-th aggregator
      const aggregator = barsAggregators[i];

      // create the item
      const item = {
        series: v[0][mapping.series.value],
        // get the first one since it's grouped
        stacks: v[0][mapping.stacks.value],
        // get the first one since it's grouped
        bars: barName,
        size: aggregator(valuesForSize)
      };
      results.push(item);
    });
  }, d => d[mapping.series.value],
  // series grouping
  d => d[mapping.stacks.value].toString() // stacks grouping. toString() to enable grouping on dates
  );
  return results;
};

// a part's value as written on it: whole numbers as they are, others with up to 2 decimals
const formatValue$3 = v => Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.2~f')(v);

// text colour that reads on a fill: dark on light colours, white on dark ones
function readableOn$9(color) {
  const c = d3.rgb(color);
  if (Number.isNaN(c.r)) return '#1b1f27';
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  return lum > 0.6 ? '#1b1f27' : '#ffffff';
}

// width of a text in the axis font, to know before drawing whether labels collide
function textWidth$g(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '10px Arial, sans-serif';
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * 5.5;
  }
}
function render$K(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // chart options
    stacksOrder,
    stacksPadding,
    barWidth,
    SortXAxisBy,
    barsOrientation,
    showPercent,
    percentScale,
    valueManual,
    valueMin,
    valueMax,
    legendTitle,
    showValues,
    // series options
    columnsNumber,
    useSameScale,
    sortSeriesBy,
    showSeriesLabels,
    repeatAxesLabels,
    showGrid = true,
    // color options
    colorScale,
    // legend
    showLegend,
    legendWidth
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const horizontal = barsOrientation === 'horizontal';

  //check if there are negative values, in case throw error
  data.forEach(d => {
    if (d.size < 0) {
      throw new Error('Values cannot be negative');
    }
  });

  // parse eventual dates
  if (mapping.stacks.dataType.type === 'date') {
    // set date format  from input data
    const timeFormat = d3.timeFormat(dateFormats$1[mapping.stacks.dataType.dateFormat]);
    // use it to format date
    data.forEach(d => {
      d.stacks = timeFormat(Date.parse(d.stacks));
    });
  }

  // create nest structure
  const nestedData = d3.rollups(data, v => v, d => d.series).map(d => ({
    data: d,
    totalSize: d3.sum(d[1], d => d.size)
  }));

  // sort series
  nestedData.sort((a, b) => {
    return {
      valueDescending: d3.descending(a.totalSize, b.totalSize),
      valueAscending: d3.ascending(a.totalSize, b.totalSize),
      name: d3.ascending(a.data[0], b.data[0])
    }[sortSeriesBy];
  });

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');

  // set up grid
  const gridding = d3Gridding.gridding().size([width, height]).mode('grid').padding(0) // no padding, margins will be applied inside
  .cols(columnsNumber);
  const griddingData = gridding(nestedData);
  const svg = d3.select(svgNode).append('g').attr('id', 'viz');
  const series = svg.selectAll('g').data(griddingData).join('g').attr('id', d => d[0]).attr('transform', d => 'translate(' + d.x + ',' + d.y + ')');

  // domains
  // sum all values for each serie / stack
  const scaleRollup = d3.rollups(data, v => d3.sum(v, d => d.size), d => d.stacks + '_' + d.series).map(d => d[1]);
  let sizeDomain = showPercent ? [0, 100] : [0, d3.max(scaleRollup)];

  // stacks (x axis) sorting functions
  const stacksSortings = {
    'Total value (descending)': function (a, b) {
      return d3.descending(a[1], b[1]);
    },
    'Total value (ascending)': function (a, b) {
      return d3.ascending(a[1], b[1]);
    },
    Name: function (a, b) {
      return d3.ascending(a[0], b[0]);
    },
    Original: function (a, b) {
      return true;
    }
  };
  // stacks (x axis) domain
  const stacksDomain = d3.rollups(data, v => d3.sum(v, d => d.size), d => d.stacks).sort(stacksSortings[SortXAxisBy]).map(d => d[0]);
  const barsDomain = [...new Set(data.map(d => d.bars))];

  // add grid
  // the frame around each panel only separates panels: a single one needs none
  if (showGrid && griddingData.length > 1) {
    svg.append('g').attr('id', 'grid').selectAll('rect').data(griddingData).enter().append('rect').attr('x', d => d.x).attr('y', d => d.y).attr('width', d => d.width).attr('height', d => d.height).attr('fill', 'none').attr('stroke', '#ccc');
  }
  let segmentId = 0;
  series.each(function (d, serieIndex) {
    // Horizontal bars: the names of the stacks sit on the left and the plot gives them the room
    // the left margin does not have
    const widest = d3.max(stacksDomain, b => textWidth$g(b)) || 0;
    // The value domain of this panel: vertical bars need the room for their longest tick label
    const localDomain = showPercent ? [0, 100] : [0, d3.max(d3.rollups(d.data[1], v => d3.sum(v, d => d.size), d => d.stacks).map(d => d[1]))];
    const niceScale = d3.scaleLinear().domain(useSameScale ? sizeDomain : localDomain).nice();
    const tickFormat = niceScale.tickFormat(10);
    const tickWidth = d3.max(niceScale.ticks(10), t => textWidth$g(showPercent ? percentScale === 'proportion' ? d3.format('.2f')(t / 100) : t + '%' : tickFormat(t))) || 0;
    const extraLeft = horizontal ? Math.max(0, widest + 14 - margin.left) : Math.max(0, tickWidth + 14 - margin.left);

    // make a local selection for each serie
    const selection = d3.select(this).append('g').attr('transform', 'translate(' + (margin.left + extraLeft) + ',' + margin.top + ')');

    // compute each serie width and height
    const serieWidth = d.width - margin.right - margin.left - extraLeft;

    // Vertical bars: the names of the stacks turn when they would touch, and the title goes
    // below them; the plot gives them the room the bottom margin does not have.
    const showTitles = serieIndex == 0 || repeatAxesLabels;
    // title of the value axis: the measures drawn in the stacks, with their aggregation when it is the same for all
    const measures = [].concat(mapping.bars.value || []);
    const aggs = [].concat(mapping.bars.config && mapping.bars.config.aggregation || []);
    const sameAgg = aggs.length > 0 && aggs.every(a => a === aggs[0]);
    const fullTitle = measures.length ? measures.join(' + ') + (sameAgg ? ` [${aggs[0]}]` : '') : '';
    const maxChars = Math.max(12, Math.floor(serieWidth / 6));
    const valueTitle = fullTitle.length > maxChars ? fullTitle.slice(0, maxChars - 1) + '…' : fullTitle;
    const turnLabels = !horizontal && widest + 6 > serieWidth / stacksDomain.length;
    const tickBlock = turnLabels ? 9 + widest * 0.71 + 6 : 15;
    const titleBlock = showTitles && (horizontal ? valueTitle : mapping.stacks.value) ? 16 : 0;
    const extraBottom = Math.max(0, tickBlock + titleBlock - margin.bottom);
    const serieHeight = d.height - margin.top - margin.bottom - extraBottom;

    //prepare data for stack
    let localStack = Array.from(d3.rollup(d.data[1], ([e]) => e, e => e.stacks, e => e.bars));

    // creaet an object with ordering methods
    const orderings = {
      Earliest: 'stackOrderAppearance',
      Ascending: 'stackOrderAscending',
      Descending: 'stackOrderDescending',
      'Inside out': 'stackOrderInsideOut',
      None: 'stackOrderNone',
      Reverse: 'stackOrderReverse'
    };

    // as a percentage, every bar is worth 100 and each part is its share of the bar
    const totalOf = stackEntry => d3.sum(Array.from(stackEntry[1].values()), e => e.size);

    // create the stack
    // define the funciton to retrieve the value
    // inspired by https://observablehq.com/@stevndegwa/stack-chart
    let stack = d3.stack().keys(barsDomain).value((data, key) => {
      const v = data[1].has(key) ? data[1].get(key).size : 0;
      if (!showPercent) return v;
      const total = totalOf(data);
      return total ? v / total * 100 : 0;
    }).order(d3[orderings[stacksOrder]]);
    let stackedData = stack(localStack);

    // check if padding is too high and leave no space for bars
    if (stacksPadding * stacksDomain.length > (horizontal ? serieHeight : serieWidth)) {
      throw new Error('Padding is too high, decrase it in the panel "chart" > "Padding"');
    }

    // scales
    const stacksScale = d3.scaleBand().range([0, horizontal ? serieHeight : serieWidth]).domain(stacksDomain);
    // a set bar width (% of the space of each bar) replaces the padding in pixels
    if (barWidth > 0) {
      const gap = 1 - Math.min(100, barWidth) / 100;
      stacksScale.paddingInner(gap).paddingOuter(gap / 2);
    } else {
      stacksScale.padding(stacksPadding / ((horizontal ? serieHeight : serieWidth) / stacksDomain.length) //convert padding from px to percentage
      );
    }

    // a range typed by hand cuts the bars at its ends (not in the 100 % mode, whose axis is fixed)
    const valueRange = showPercent ? null : manualRange(valueManual, valueMin, valueMax);
    const sizeScale = d3.scaleLinear().domain(valueRange || (useSameScale ? sizeDomain : localDomain));
    if (valueRange) sizeScale.clamp(true);else sizeScale.nice();
    sizeScale.range(horizontal ? [0, serieWidth] : [serieHeight, 0]);

    // the ends of a part along the value axis
    const lo = e => sizeScale(e[0]);
    const hi = e => sizeScale(e[1]);
    const layers = selection.append('g').attr('class', 'bars').selectAll('g').data(stackedData).join('g').attr('id', d => d.key).attr('fill', d => colorScale(d.key));
    const rects = layers.selectAll('rect').data(d => d.map(e => Object.assign(e, {
      key: d.key
    }))).join('rect').attr('class', 'ig-bar-mark').attr('data-seg', () => 'sg' + segmentId++).attr('x', e => horizontal ? lo(e) : stacksScale(e.data[0])).attr('y', e => horizontal ? stacksScale(e.data[0]) : hi(e)).attr('width', e => horizontal ? hi(e) - lo(e) : stacksScale.bandwidth()).attr('height', e => horizontal ? stacksScale.bandwidth() : lo(e) - hi(e));

    // the value of each part, centred on it; a part too small for its number has none
    if (showValues) {
      const texts = selection.append('g').attr('class', 'ig-values');
      rects.each(function (e) {
        const value = e[1] - e[0];
        if (!(value > 0)) return;
        const label = showPercent ? d3.format('.1~f')(value) + '%' : formatValue$3(value);
        const textLength = textWidth$g(label);
        const along = Math.abs(hi(e) - lo(e)); // size of the part along the value axis
        const across = stacksScale.bandwidth();
        const fits = horizontal ? along >= textLength + 6 && across >= 12 : along >= 12 && across >= textLength + 4;
        if (!fits) return;
        texts.append('text').attr('class', 'ig-label ig-onfill').attr('data-seg', d3.select(this).attr('data-seg')).attr('font-family', 'Arial, sans-serif').attr('font-size', 10).attr('font-weight', 600).attr('fill', readableOn$9(colorScale(e.key))).attr('x', horizontal ? (lo(e) + hi(e)) / 2 : stacksScale(e.data[0]) + across / 2).attr('y', horizontal ? stacksScale(e.data[0]) + across / 2 : (lo(e) + hi(e)) / 2).attr('dy', '0.35em').attr('text-anchor', 'middle').text(label);
      });
    }
    const valueAxis = axis => showPercent ? axis.tickFormat(v => percentScale === 'proportion' ? d3.format('.2f')(v / 100) : v + '%') : axis;
    if (horizontal) {
      selection.append('g').attr('id', 'xAxis').attr('transform', 'translate(0,' + serieHeight + ')').call(valueAxis(d3.axisBottom(sizeScale).ticks(Math.max(2, Math.floor(serieWidth / (tickWidth + 24))))))
      // the title of the values, centred under the ticks
      .call(g => g.append('text').attr('x', serieWidth / 2).attr('y', tickBlock + 12).attr('text-anchor', 'middle').attr('display', showTitles ? null : 'none').text(valueTitle).styles(styles.axisLabel));
      selection.append('g').attr('id', 'yAxis').attr('transform', 'translate(' + sizeScale(0) + ',0)').call(d3.axisLeft(stacksScale).tickSizeOuter(0)).call(g => g.append('text').attr('x', 0).attr('y', -8).attr('text-anchor', 'start').attr('display', showTitles ? null : 'none').text(mapping.stacks.value).styles(styles.axisLabel));
    } else {
      selection.append('g').attr('id', 'xAxis').attr('transform', 'translate(0,' + sizeScale(0) + ')').call(d3.axisBottom(stacksScale).tickSizeOuter(0)).call(g => {
        if (turnLabels) {
          g.selectAll('.tick text').attr('transform', 'rotate(-45)').attr('text-anchor', 'end').attr('dx', '-0.4em').attr('dy', '0.2em');
        }
      })
      // the title of the stacks, centred under the names
      .call(g => g.append('text').attr('x', serieWidth / 2).attr('y', tickBlock + 12).attr('text-anchor', 'middle').attr('display', showTitles ? null : 'none').text(mapping.stacks.value).styles(styles.axisLabel));
      selection.append('g').attr('id', 'yAxis').call(valueAxis(d3.axisLeft(sizeScale)).tickSizeOuter(0)).call(g => g.append('text').attr('x', 0).attr('y', -8).attr('text-anchor', 'start').attr('display', showTitles ? null : 'none').text(valueTitle).styles(styles.axisLabel));
    }
    if (showSeriesLabels) {
      d3.select(this).append('text').attr('x', 4).attr('y', 4).text(d => d.data[0]).styles(styles.seriesLabel);
    }
  });

  // add legend
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    chartLegend.addColor(legendTitle || 'Colors', colorScale);
    legendLayer.call(chartLegend);
  }
}

const visualOptions$K = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 20,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: true,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  stacksPadding: {
    type: 'number',
    label: 'Padding between bars',
    default: 1,
    group: 'chart'
  },
  barsOrientation: {
    type: 'text',
    label: 'Bars orientation',
    group: 'chart',
    options: [{
      label: 'Vertically',
      value: 'vertical'
    }, {
      label: 'Horizontally',
      value: 'horizontal'
    }],
    default: 'vertical'
  },
  showPercent: {
    type: 'boolean',
    label: 'Show as percentage (100 %)',
    default: false,
    group: 'chart'
  },
  valueManual: {
    type: 'boolean',
    label: 'Set Value range manually',
    default: false,
    group: 'chart'
  },
  valueMin: {
    type: 'number',
    label: 'Value minimum',
    default: 0,
    group: 'chart',
    disabled: {
      valueManual: false
    }
  },
  valueMax: {
    type: 'number',
    label: 'Value maximum',
    default: 100,
    group: 'chart',
    disabled: {
      valueManual: false
    }
  },
  barWidth: {
    type: 'number',
    label: 'Bar width (% of its space, 0 = use the padding)',
    default: 0,
    min: 0,
    max: 100,
    group: 'chart'
  },
  percentScale: {
    type: 'text',
    label: 'Scale in 100 % mode',
    group: 'chart',
    options: [{
      label: 'Percentage (0–100 %)',
      value: 'percent'
    }, {
      label: 'Proportion (0–1)',
      value: 'proportion'
    }],
    default: 'percent',
    disabled: {
      showPercent: false
    }
  },
  legendTitle: {
    type: 'text',
    label: 'Legend title',
    default: 'Colors',
    group: 'artboard',
    disabled: {
      showLegend: false
    }
  },
  showValues: {
    type: 'boolean',
    label: 'Show values on the parts',
    default: false,
    group: 'labels'
  },
  stacksOrder: {
    type: 'text',
    label: 'Order of the parts in each bar',
    group: 'chart',
    options: ['Earliest', 'Ascending', 'Descending', 'None', 'Reverse'],
    default: 'None'
  },
  SortXAxisBy: {
    type: 'text',
    label: 'Sort X axis by',
    group: 'chart',
    options: ['Total value (descending)', 'Total value (ascending)', 'Name', 'Original'],
    default: 'Name'
  },
  useSameScale: {
    type: 'boolean',
    label: 'Use same scale',
    default: true,
    group: 'series'
  },
  columnsNumber: {
    type: 'number',
    label: 'Number of columns',
    default: 0,
    group: 'series'
  },
  sortSeriesBy: {
    type: 'text',
    label: 'Sort series by',
    group: 'series',
    options: [{
      label: 'Total value (descending)',
      value: 'valueDescending'
    }, {
      label: 'Total value (ascending)',
      value: 'valueAscending'
    }, {
      label: 'Name',
      value: 'name'
    }, {
      label: 'Original',
      value: 'none'
    }],
    default: 'valueDescending'
  },
  showSeriesLabels: {
    type: 'boolean',
    label: 'Show series titles',
    default: true,
    group: 'series'
  },
  repeatAxesLabels: {
    type: 'boolean',
    label: 'Repeat axis labels for each series',
    default: false,
    group: 'series'
  },
  showGrid: {
    type: 'boolean',
    label: 'Show series grid',
    default: true,
    group: 'series'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'bars',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var barchartstacked = {
  metadata: metadata$K,
  dimensions: dimensions$J,
  mapData: mapData$J,
  render: render$K,
  visualOptions: visualOptions$K,
  styles
};

var img$1p = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3ccircle class='cls-1' cx='37.5' cy='18' r='2'/%3e %3ccircle class='cls-1' cx='27.5' cy='37.5' r='2'/%3e %3ccircle class='cls-1' cx='13' cy='40' r='1.5'/%3e %3ccircle class='cls-1' cx='22.5' cy='42.5' r='1.4142'/%3e %3ccircle class='cls-1' cx='41.5' cy='13.5' r='2'/%3e %3ccircle class='cls-1' cx='44.5' cy='18' r='1.4142'/%3e %3ccircle class='cls-1' cx='46.4999' cy='14.5' r='1'/%3e %3ccircle class='cls-1' cx='31.9999' cy='38.5' r='1'/%3e %3ccircle class='cls-1' cx='22.4999' cy='46.5' r='1'/%3e %3ccircle class='cls-1' cx='26.4999' cy='42' r='1'/%3e %3ccircle class='cls-1' cx='46.4999' cy='45.9483' r='1'/%3e %3ccircle class='cls-1' cx='17' cy='44.5' r='3'/%3e %3c/g%3e %3cg id='primary'%3e %3ccircle class='cls-2' cx='31' cy='15.5' r='3'/%3e %3ccircle class='cls-2' cx='33.5' cy='10' r='1'/%3e %3ccircle class='cls-2' cx='41.5' cy='45.5' r='2'/%3e %3ccircle class='cls-2' cx='33.5' cy='21.5' r='1.4142'/%3e %3ccircle class='cls-2' cx='17.5' cy='30' r='1.5'/%3e %3ccircle class='cls-2' cx='37.4999' cy='23' r='1'/%3e %3ccircle class='cls-2' cx='19.5' cy='36.5' r='4'/%3e %3ccircle class='cls-2' cx='41.5' cy='21' r='1.4142'/%3e %3ccircle class='cls-2' cx='36.5' cy='13' r='1'/%3e %3ccircle class='cls-2' cx='38.5' cy='9.5' r='1'/%3e %3ccircle class='cls-2' cx='26' cy='18.5' r='1'/%3e %3ccircle class='cls-2' cx='28.9999' cy='21' r='1'/%3e %3ccircle class='cls-2' cx='13.9999' cy='32' r='1'/%3e %3ccircle class='cls-2' cx='27.9999' cy='30.5' r='1'/%3e %3ccircle class='cls-2' cx='30.4999' cy='34' r='1'/%3e %3ccircle class='cls-2' cx='34.4999' cy='35.5' r='1'/%3e %3ccircle class='cls-2' cx='12.4999' cy='35' r='1'/%3e %3ccircle class='cls-2' cx='9.4999' cy='37.5' r='1'/%3e %3ccircle class='cls-2' cx='25.4999' cy='33' r='1'/%3e %3ccircle class='cls-2' cx='36.4999' cy='45.9483' r='1'/%3e %3ccircle class='cls-2' cx='25' cy='15' r='1'/%3e %3ccircle class='cls-2' cx='22' cy='17.5' r='1'/%3e %3ccircle class='cls-2' cx='23' cy='28' r='3'/%3e %3c/g%3e%3c/svg%3e";

var img$1o = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3ccircle cx='46.8' cy='82' r='6.1' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='49.8' cy='97' r='7.3' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='68.4' cy='82' r='5.7' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='77.9' cy='94' r='7.7' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='84.9' cy='79' r='6.9' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='85.7' cy='64' r='6.3' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='87.5' cy='106' r='6.3' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='88.6' cy='50.5' r='6.5' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='91.2' cy='119.5' r='5.6' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='95.4' cy='89.5' r='7.1' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='96.8' cy='38.5' r='7' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='104.9' cy='77.5' r='7.3' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='110' cy='95.5' r='7.5' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='121.4' cy='82' r='6.2' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='129.4' cy='91' r='5' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='131.5' cy='71.5' r='7.3' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='132.9' cy='104.5' r='7.7' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='134.6' cy='58' r='4.5' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='136.3' cy='46' r='6.8' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='144' cy='82' r='7.6' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='145.5' cy='65.5' r='6.7' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='149.9' cy='97' r='7.3' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='154.7' cy='74.5' r='4.6' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='162.6' cy='85' r='7.7' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='171.5' cy='76' r='4.1' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='172.1' cy='98.5' r='7.4' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='172.5' cy='64' r='6.1' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='173.3' cy='115' r='7.3' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='173.5' cy='49' r='8' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='178.3' cy='83.5' r='5' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='179.5' cy='125.5' r='4' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='192.5' cy='82' r='6.8' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='215.8' cy='82' r='5.7' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='217.7' cy='95.5' r='6.8' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='219.3' cy='68.5' r='6.5' fill='%231C3D57' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='219.9' cy='107.5' r='4.1' fill='%231C3D57' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='221.2' cy='53.5' r='7.1' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='223.3' cy='119.5' r='6.9' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='227.9' cy='38.5' r='7.7' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='247.3' cy='82' r='6.2' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='250.5' cy='95.5' r='6.2' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='255.5' cy='68.5' r='7.9' fill='%231C3D57' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='269.7' cy='82' r='8' fill='%231C3D57' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='281.5' cy='88' r='4' fill='%231C3D57' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='281.5' cy='73' r='5.6' fill='%231C3D57' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='281.5' cy='98.5' r='4.6' fill='%231C3D57' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3c/svg%3e";

const metadata$J = {
  name: 'Beeswarm plot',
  id: 'rawgraphs.beeswarm',
  thumbnail: img$1o,
  icon: img$1p,
  categories: ['distributions', 'time series', 'proportions'],
  description: 'It displays the distribution of items over a continuous dimensions. Each (line) is represented with a dot placed on the horizontal axis. The vertical dimension is used to avoid overlaps among circles, showing their distribution. The area of dots can be used to encode a further quantitative dimension and a quantitative or categorical dimension with color.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/beeswarm',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-beeswarm-plot/'
};

const dimensions$I = [{
  id: 'xValue',
  name: 'X Axis',
  operation: 'get',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'size',
  name: 'Size',
  operation: 'get',
  validTypes: ['number', 'date'],
  required: false
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false
}, {
  id: 'label',
  name: 'Label',
  validTypes: ['number', 'date', 'string'],
  required: false,
  multiple: true
}, {
  id: 'series',
  name: 'Groups',
  validTypes: ['number', 'string', 'date'],
  required: false,
  operation: 'get'
}];

const mapData$I = function (data, mapping, dataTypes, dimensions) {
  // add the non-compulsory dimensions.
  'series' in mapping ? null : mapping.series = {
    value: undefined
  };
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  'size' in mapping ? null : mapping.size = {
    value: undefined
  };
  'label' in mapping ? null : mapping.label = {
    value: undefined
  };
  return data.map(d => ({
    xValue: d[mapping.xValue.value],
    series: d[mapping.series.value],
    color: d[mapping.color.value],
    size: mapping.size.value ? d[mapping.size.value] : 1,
    label: mapping.label.value ? mapping.label.value.map(l => d[l]) : null
  }));
};

// width of a text in the axis font, to know before drawing whether labels collide
function textWidth$f(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '10px Arial, sans-serif';
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * 5.5;
  }
}
function render$J(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard options
    width,
    height,
    background,
    // margins
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // legends
    showLegend,
    legendWidth,
    // chart options
    minDiameter,
    maxDiameter,
    simulationStrength,
    nodePadding,
    sortSeriesBy,
    forceOnlyY,
    swarmOrientation,
    summaryLine,
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    // colors
    colorScale,
    showLabelsOutline,
    autoHideLabels,
    //TODO add labels legends
    labelStyles
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  // with a vertical value axis the groups sit side by side along the x axis
  const vertical = swarmOrientation === 'vertical';

  //check if there are negative values, in case throw error
  data.forEach(d => {
    if (d.size < 0) {
      throw new Error('"Size" values cannot be negative');
    }
  });

  // create nest structure
  const grouped = d3.groups(data, d => d.series);
  // reduce them for sorting
  const reduced = grouped.reduce((map, d) => {
    map[d[0]] = d3.sum(d[1], e => e.size);
    return map;
  }, {});

  // sort series
  switch (sortSeriesBy) {
    case 'Total value (descending)':
      grouped.sort((a, b) => d3.descending(reduced[a[0]], reduced[b[0]]));
      break;
    case 'Total value (ascending)':
      grouped.sort((a, b) => d3.ascending(reduced[a[0]], reduced[b[0]]));
      break;
    case 'Name':
      grouped.sort((a, b) => d3.ascending(a[0], b[0]));
  }
  mapping.xValue.dataType === 'number' ? mapping.xValue.dataType = {
    type: 'number'
  } : null; // @TODO it should be better to have always the same kind of object in mapping

  const isDate = mapping.xValue.dataType.type === 'date';
  const xDomain = d3.extent(data, d => d.xValue);
  const newValueScale = range => (isDate ? d3.scaleTime() : d3.scaleLinear()).domain(xDomain).nice().range(range);

  // The room the texts need outside the plot: the names of the groups and the tick labels of
  // the value axis, and the titles of both axes. The plot gives them what the margins lack.
  const widest = d3.max(grouped, g => textWidth$f(g[0])) || 0;
  const groupTitle = mapping.series.value;
  const valueTitle = mapping.xValue.value;
  const probe = newValueScale([0, 100]);
  const tickFormat = probe.tickFormat(10);
  const tickWidth = d3.max(probe.ticks(10), t => textWidth$f(tickFormat(t))) || 0;
  const extraLeft = Math.max(0, (vertical ? tickWidth : widest) + 14 - margin.left);
  const baseWidth = width - margin.left - margin.right - extraLeft;
  const turnLabels = vertical && widest + 6 > baseWidth / Math.max(1, grouped.length);
  const tickBlock = turnLabels ? 9 + widest * 0.71 + 6 : 15;
  const bottomTitle = vertical ? groupTitle : valueTitle;
  const extraBottom = Math.max(0, tickBlock + (bottomTitle ? 16 : 0) - margin.bottom);
  const extraTop = Math.max(0, ((vertical ? valueTitle : groupTitle) ? 18 : 0) - margin.top);

  // define chart dimension
  const chartWidth = baseWidth;
  const chartHeight = height - margin.top - margin.bottom - extraTop - extraBottom;

  // the value scale, along the width (horizontal) or the height (vertical)
  const valueScale = newValueScale(vertical ? [chartHeight, 0] : [0, chartWidth]);
  // the lanes of the groups, along the other direction
  const laneScale = d3.scaleBand().rangeRound([0, vertical ? chartWidth : chartHeight]).domain(grouped.map(d => d[0])).align(0.5).padding(0);

  // create scale for sizes
  const sizeDomain = d3.extent(data, d => d.size);
  const sizeScale = d3.scaleSqrt().domain(sizeDomain).range([minDiameter / 2, maxDiameter / 2]);

  // If all sizes are identical, fall back to the maximum diameter for clarity.
  const isFlatSizeDomain = sizeDomain[0] === sizeDomain[1];
  const resolvedSize = d => isFlatSizeDomain ? maxDiameter / 2 : sizeScale(d.size);

  // prepare data with initial vales, so the simulation won't start from 0,0
  // (the "value" coordinate is x when horizontal and y when vertical)
  const valuePos = d => valueScale(d.xValue);
  const lanePos = d => laneScale(d.series) + laneScale.bandwidth() / 2;
  data.forEach(d => {
    d.x = vertical ? lanePos(d) : valuePos(d);
    d.y = vertical ? valuePos(d) : lanePos(d);
    d.fx = null;
    d.fy = null;
    if (forceOnlyY) {
      if (vertical) d.fy = d.y;else d.fx = d.x;
    }
  });

  // initialise simulation
  let simulation = d3.forceSimulation(data);
  if (!forceOnlyY) {
    simulation = simulation.force(vertical ? 'y' : 'x', (vertical ? d3.forceY() : d3.forceX())[vertical ? 'y' : 'x'](valuePos));
  }
  simulation.force(vertical ? 'x' : 'y', (vertical ? d3.forceX : d3.forceY)(lanePos)).force('collision', d3.forceCollide().radius(d => resolvedSize(d) + nodePadding));

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');

  // get svg node
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + (margin.left + extraLeft) + ',' + (margin.top + extraTop) + ')').attr('id', 'viz');

  // the axis of the values, with about one tick label every 60 px
  const valueTicks = getAxisTickValues({
    scale: valueScale,
    auto: xTicksAuto ?? true,
    amount: xTicksAmount,
    outer: xTicksOuter ?? false,
    count: Math.max(2, Math.min(10, Math.floor((vertical ? chartHeight : chartWidth) / (vertical ? 30 : 60))))
  });

  // the axis of the groups: its lines mark the lane of each group
  const laneAxis = g => g.call((vertical ? d3.axisBottom(laneScale).tickSize(Math.round(-chartHeight)) : d3.axisLeft(laneScale).tickSize(Math.round(-chartWidth))).tickSizeOuter(0)).call(g => g.selectAll('line').styles(styles.axisLine));
  const axisLayer = svg.append('g').attr('id', 'axis');

  // value axis
  axisLayer.append('g').attr('id', 'value axis').attr('transform', vertical ? null : `translate(0,${chartHeight})`).call(vertical ? d3.axisLeft(valueScale).tickValues(valueTicks) : d3.axisBottom(valueScale).tickValues(valueTicks)).call(g => {
    if (!valueTitle) return;
    const text = g.append('text').text(valueTitle).styles(styles.axisLabel);
    if (vertical) {
      text.attr('x', 0).attr('y', -8).attr('text-anchor', 'start');
    } else {
      text.attr('x', chartWidth / 2).attr('y', tickBlock + 12).attr('text-anchor', 'middle');
    }
  });

  // groups axis
  axisLayer.append('g').attr('id', 'groups axis').attr('transform', vertical ? `translate(0,${chartHeight})` : null).call(laneAxis).call(g => {
    if (turnLabels) {
      g.selectAll('.tick text').attr('transform', 'rotate(-45)').attr('text-anchor', 'end').attr('dx', '-0.4em').attr('dy', '0.2em');
    }
  }).call(g => {
    if (!groupTitle) return;
    const text = g.append('text').text(groupTitle).styles(styles.axisLabel);
    if (vertical) {
      text.attr('x', chartWidth / 2).attr('y', tickBlock + 12).attr('text-anchor', 'middle');
    } else {
      text.attr('x', 0).attr('y', -8).attr('text-anchor', 'start');
    }
  });

  // draw the viz
  const vizLayer = svg.append('g').attr('id', 'visualization').selectAll('g').data(grouped).join('g').attr('id', d => d[0]);

  // let the simulation run in background
  // @TODO move this to a web worker
  for (var i = 0, n = Math.ceil(Math.log(simulation.alphaMin()) / Math.log(1 - simulation.alphaDecay())); i < n; ++i) {
    simulation.tick();
  }

  //add all the circles
  vizLayer.append('g').attr('id', 'circles').selectAll('circle').data(d => d[1]).join('circle').attr('id', d => Array.isArray(d.label) ? d.label.toString() : d.label).attr('cx', d => d.x).attr('cy', d => d.y).attr('r', d => resolvedSize(d)).style('fill', d => colorScale(d.color));

  // BioChartist: the median or the mean of each group, as a line across its lane
  if (summaryLine && summaryLine !== 'none' && !isDate) {
    const stat = summaryLine === 'mean' ? d3.mean : d3.median;
    const half = laneScale.bandwidth() * 0.4;
    vizLayer.append('line').attr('class', 'ig-summary').attr('stroke', '#1b1f27').attr('stroke-width', 2.5).attr('stroke-linecap', 'round').each(function (g) {
      const at = valueScale(stat(g[1], d => d.xValue));
      const lane = laneScale(g[0]) + laneScale.bandwidth() / 2;
      d3.select(this).attr('x1', vertical ? lane - half : at).attr('x2', vertical ? lane + half : at).attr('y1', vertical ? at : lane - half).attr('y2', vertical ? at : lane + half);
    });
  }
  const labelsLayer = vizLayer.append('g').attr('id', 'labels');
  labelsLayer.selectAll('g').data(d => mapping.label.value ? d[1] : []).join('g').attr('id', d => Array.isArray(d.label) ? d.label.toString() : d.label).attr('transform', d => `translate(${d.x},${d.y})`).append('text').attr('x', 0).attr('y', 0).attr('text-anchor', 'middle').attr('dominant-baseline', 'text-before-edge').selectAll('tspan').data(d => Array.isArray(d.label) ? d.label : [d.label]).join('tspan').attr('x', 0).attr('y', 0).attr('dy', (d, i) => i * 12).text((d, i) => {
    if (d && mapping.label.dataType[i].type === 'date') {
      return d3.timeFormat(dateFormats$1[mapping.label.dataType[i].dateFormat])(d);
    } else {
      return d;
    }
  }).styles((d, i) => styles[labelStyles[i]]);
  labelsLayer.selectAll('text').call(sel => {
    return sel.attr('transform', function (d) {
      const height = sel.node().getBBox().height;
      return `translate(0,${-height / 2})`;
    });
  });
  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    labelsLayer.selectAll('text').styles(styles.labelOutline);
  }
  if (autoHideLabels) {
    labelsOcclusion(labelsLayer.selectAll('text'), d => d.size);
  }
  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    chartLegend.addSize(mapping.size.value ? mapping.size.value : 'Number of records', sizeScale, 'circle');
    legendLayer.call(chartLegend);
  }
}

const visualOptions$J = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 50,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  minDiameter: {
    type: 'number',
    label: 'Min diameter',
    default: 1,
    group: 'chart',
    requiredDimensions: ['size']
  },
  maxDiameter: {
    type: 'number',
    label: 'Max diameter',
    default: 20,
    group: 'chart'
  },
  nodePadding: {
    type: 'number',
    label: 'Space between dots',
    default: 1,
    group: 'chart'
  },
  forceOnlyY: {
    type: 'boolean',
    label: 'Dots keep their exact value',
    default: true,
    group: 'chart'
  },
  swarmOrientation: {
    type: 'text',
    label: 'Value axis',
    group: 'chart',
    options: [{
      label: 'Horizontal',
      value: 'horizontal'
    }, {
      label: 'Vertical',
      value: 'vertical'
    }],
    default: 'horizontal'
  },
  summaryLine: {
    type: 'text',
    label: 'Summary line per group',
    group: 'chart',
    options: [{
      label: 'None',
      value: 'none'
    }, {
      label: 'Median',
      value: 'median'
    }, {
      label: 'Mean',
      value: 'mean'
    }],
    default: 'none'
  },
  xTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on the value axis',
    default: true,
    group: 'axes'
  },
  xTicksAmount: {
    type: 'number',
    label: 'Max. ticks on the value axis',
    default: 1,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  xTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on the value axis',
    default: false,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  sortSeriesBy: {
    type: 'text',
    label: 'Sort groups by',
    group: 'series',
    options: ['Total value (descending)', 'Total value (ascending)', 'Name', 'Original'],
    default: 'Original'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  labelStyles: {
    type: 'text',
    label: 'Label',
    group: 'labels',
    options: [{
      label: 'Primary',
      value: 'labelPrimary'
    }, {
      label: 'Secondary',
      value: 'labelSecondary'
    }, {
      label: 'Italic',
      value: 'labelItalic'
    }],
    default: 'labelPrimary',
    repeatFor: 'label',
    repeatDefault: ['labelPrimary', 'labelSecondary', 'labelItalic']
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels'
  },
  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'labels'
  }
};

// showLegend,
// legendWidth,

var beeswarm = {
  metadata: metadata$J,
  dimensions: dimensions$I,
  mapData: mapData$I,
  render: render$J,
  visualOptions: visualOptions$J,
  styles
};

var img$1n = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpolygon class='cls-1' points='41 31 44 31 44 41 42 41 42 42 44 42 45 42 47 42 47 41 45 41 45 31 48 31 48 29 41 29 41 31'/%3e %3cpolygon class='cls-1' points='45 17 45 14 47 14 47 13 42 13 42 14 44 14 44 17 41 17 41 28 48 28 48 17 45 17'/%3e %3cpolygon class='cls-1' points='17 21 19 21 19 20 14 20 14 21 16 21 16 24 13 24 13 29 20 29 20 24 17 24 17 21'/%3e %3cpolygon class='cls-1' points='13 36 16 36 16 40 14 40 14 41 19 41 19 40 17 40 17 36 20 36 20 30 13 30 13 36'/%3e %3c/g%3e %3cg id='primary'%3e %3cpolygon class='cls-2' points='9.195 9.695 7.5 8 5.805 9.695 5.805 11.135 7 9.939 7 48.5 8 48.5 8 9.939 9.195 11.135 9.195 9.695'/%3e %3cpolygon class='cls-2' points='31 13 33 13 33 12 28 12 28 13 30 13 30 17 27 17 27 29 34 29 34 17 31 17 31 13'/%3e %3cpolygon class='cls-2' points='27 36 30 36 30 42 28 42 28 43 30 43 31 43 33 43 33 42 31 42 31 36 34 36 34 30 27 30 27 36'/%3e %3c/g%3e%3c/svg%3e";

var img$1m = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cline x1='62' y1='96' x2='62' y2='80' stroke='%230D5468' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='62' y1='58' x2='62' y2='40' stroke='%230D5468' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='54' y1='96' x2='70' y2='96' stroke='%230D5468' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='54' y1='40' x2='70' y2='40' stroke='%230D5468' stroke-width='2' stroke-linecap='round'/%3e%3crect x='43' y='58' width='38' height='22' rx='5' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cline x1='43' y1='70' x2='81' y2='70' stroke='%230D5468' stroke-width='3' stroke-linecap='round'/%3e%3ccircle cx='62' cy='28' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cline x1='128' y1='124' x2='128' y2='104' stroke='%232FA39E' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='128' y1='66' x2='128' y2='40' stroke='%232FA39E' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='120' y1='124' x2='136' y2='124' stroke='%232FA39E' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='120' y1='40' x2='136' y2='40' stroke='%232FA39E' stroke-width='2' stroke-linecap='round'/%3e%3crect x='109' y='66' width='38' height='38' rx='5' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cline x1='109' y1='90' x2='147' y2='90' stroke='%232FA39E' stroke-width='3' stroke-linecap='round'/%3e%3cline x1='194' y1='120' x2='194' y2='106' stroke='%23708394' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='194' y1='84' x2='194' y2='66' stroke='%23708394' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='186' y1='120' x2='202' y2='120' stroke='%23708394' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='186' y1='66' x2='202' y2='66' stroke='%23708394' stroke-width='2' stroke-linecap='round'/%3e%3crect x='175' y='84' width='38' height='22' rx='5' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cline x1='175' y1='98' x2='213' y2='98' stroke='%23708394' stroke-width='3' stroke-linecap='round'/%3e%3ccircle cx='194' cy='50' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3cline x1='260' y1='130' x2='260' y2='94' stroke='%23E0633F' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='260' y1='76' x2='260' y2='56' stroke='%23E0633F' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='252' y1='130' x2='268' y2='130' stroke='%23E0633F' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='252' y1='56' x2='268' y2='56' stroke='%23E0633F' stroke-width='2' stroke-linecap='round'/%3e%3crect x='241' y='76' width='38' height='18' rx='5' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cline x1='241' y1='86' x2='279' y2='86' stroke='%23E0633F' stroke-width='3' stroke-linecap='round'/%3e%3c/svg%3e";

const metadata$I = {
  name: 'Box plot',
  id: 'rawgraphs.boxplot',
  thumbnail: img$1m,
  icon: img$1n,
  categories: ['distributions'],
  description: 'It summarize a quantitative distribution with five standard statistics: the smallest value, lower quartile, median, upper quartile, and largest value.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/boxplot',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-boxplot/'
};

const dimensions$H = [{
  id: 'value',
  name: 'Y Axis',
  validTypes: ['number'],
  required: true
}, {
  id: 'group',
  name: 'Groups',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

const mapData$H = function (data, mapping, dataTypes, dimensions) {
  // define aggregators
  // you should provide the dimension name (defined in dimensions.js)
  // and pass mapping, dataTypes, and dimensions.

  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);

  // add the non-compulsory dimensions.
  'group' in mapping ? null : mapping.group = {
    value: undefined
  };
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };

  // we will use rollup to populate a flat array of objects
  // that will be passed to the render
  let results = [];
  d3.rollups(data, v => {
    v.map(d => {
      const item = {
        group: d[mapping.group.value],
        value: d[mapping.value.value],
        color: colorAggregator(v.map(e => e[mapping.color.value]))
      };
      results.push(item);
      return item;
    });
    return v;
  }, d => d[mapping.group.value] // groups grouping
  );
  return results;
};

/*
Credits:
Inspired by https://observablehq.com/@d3/box-plot
*/

// BioChartist: quartiles computed in floating point show as 31.849999999999998
const cleanNumber = v => typeof v === 'number' ? Number(v.toPrecision(12)) : v;
function render$I(svgNode, data, visualOptions, mapping, originalData, styles) {
  let {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // charts options
    barsWidth,
    iqrMultiplier,
    // to compute otuliers
    dotsDiameter,
    yOrigin,
    showPoints,
    pointsJitter,
    yLog,
    yManual,
    yMin,
    yMax,
    refShow,
    refValue,
    refLabel,
    // significance
    sigTest,
    sigLabel,
    sigShowNs,
    sigNote,
    //legend
    showLegend,
    legendWidth,
    // color
    colorScale,
    // labels
    showValues,
    whiskersDashed,
    pointsColored
  } = visualOptions;

  // Margin convention
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };

  // The axis titles sit outside the drawing (y above the axis, x below the names); the plot
  // gives them the room the margins do not have
  const extraTop = Math.max(0, (mapping['value'].value ? 18 : 0) - margin.top);
  const noteRoom = sigNote && sigTest !== 'none' ? 20 : 0;
  const extraBottom = Math.max(0, 15 + (mapping['group'].value ? 18 : 0) + noteRoom - margin.bottom);
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom - extraTop - extraBottom;

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')').attr('id', 'viz');
  const yScale = boxplotYScale(data, {
    yOrigin,
    yLog,
    yManual,
    yMin,
    yMax
  }).range([chartHeight, 0]);
  const yAxis = d3.axisLeft(yScale);
  if (yScale.base) yAxis.ticks(6, '~g');

  // BioChartist: marks outside a manual range are cut at the plot edges
  const clipId = 'ig-box-clip-' + Math.random().toString(36).slice(2, 8);
  svg.append('clipPath').attr('id', clipId).append('rect').attr('x', -margin.left).attr('y', 0).attr('width', chartWidth + margin.left + margin.right).attr('height', chartHeight);
  const groupsDomain = [...new Set(data.map(d => d.group))];
  const xScale = d3.scalePoint().rangeRound([0, chartWidth]).domain(groupsDomain).padding(0.5);

  // BioChartist: significance of the groups, with brackets above them and room made at the top
  const sig = runSignificance(groupsDomain.map(name => ({
    name,
    values: data.filter(d => d.group === name).map(d => d.value)
  })), sigTest);
  const brackets = placeBrackets({
    pairs: shownPairs(sig, sigShowNs),
    centerOf: i => xScale(groupsDomain[i]),
    topOf: i => d3.max(data.filter(d => d.group === groupsDomain[i]), d => d.value),
    yScale,
    chartHeight
  });

  // if series is exposed, recreate the nested structure
  const nestedData = d3.rollups(data, v => {
    const values = v.map(d => d.value).sort(d3.ascending);
    const min = values[0];
    const max = values[values.length - 1];
    const q1 = d3.quantile(values, 0.25);
    const q2 = d3.quantile(values, 0.5);
    const q3 = d3.quantile(values, 0.75);
    const iqr = q3 - q1; // interquartile range
    const r0 = Math.max(min, q1 - iqr * iqrMultiplier);
    const r1 = Math.min(max, q3 + iqr * iqrMultiplier);
    return {
      group: v[0].group,
      color: v[0].color,
      values: v,
      quartiles: [q1, q2, q3],
      range: [r0, r1],
      outliers: v.filter(d => d.value < r0 || d.value > r1)
    };
  }, d => d.group);
  // append scales
  svg.append('g').attr('id', 'y axis').call(yAxis).append('text').styles(styles.axisLabel).attr('x', 0).attr('y', -6).attr('text-anchor', 'start').text(mapping['value'].value);
  svg.append('g').attr('id', 'x axis').attr('transform', 'translate(0,' + chartHeight + ')').call(d3.axisBottom(xScale)).call(g => {
    if (!mapping['group'].value) return;
    g.append('text').styles(styles.axisLabel).attr('x', chartWidth / 2).attr('y', 29).attr('text-anchor', 'middle').text(mapping['group'].value);
  });

  //append boxplots

  const boxplots = svg.append('g').attr('id', 'boxplots').attr('clip-path', yManual ? `url(#${clipId})` : null).selectAll('g').data(nestedData).join('g');

  // add the line between quartiles
  boxplots.append('line').attr('x1', d => xScale(d[1].group)).attr('x2', d => xScale(d[1].group)).attr('y1', d => yScale(d[1].range[1])).attr('y2', d => yScale(d[1].range[0])).attr('class', 'ig-whisker').attr('stroke', d => colorScale(d[1].color)).attr('stroke-dasharray', whiskersDashed ? 4 : null);

  // add lines at top and bottom
  boxplots.append('line').attr('x1', d => xScale(d[1].group) - barsWidth / 2).attr('x2', d => xScale(d[1].group) + barsWidth / 2).attr('y1', d => yScale(d[1].range[1])).attr('y2', d => yScale(d[1].range[1])).attr('class', 'ig-whisker').attr('stroke', d => colorScale(d[1].color));
  boxplots.append('line').attr('x1', d => xScale(d[1].group) - barsWidth / 2).attr('x2', d => xScale(d[1].group) + barsWidth / 2).attr('y1', d => yScale(d[1].range[0])).attr('y2', d => yScale(d[1].range[0])).attr('class', 'ig-whisker').attr('stroke', d => colorScale(d[1].color));

  // add the boxes
  boxplots.append('rect').attr('x', d => xScale(d[1].group) - barsWidth / 2).attr('y', d => yScale(d[1].quartiles[2])).attr('width', barsWidth).attr('height', d => yScale(d[1].quartiles[0]) - yScale(d[1].quartiles[2])).attr('fill', d => colorScale(d[1].color));

  //add the half line
  boxplots.append('line').attr('x1', d => xScale(d[1].group) - barsWidth / 2).attr('y1', d => yScale(d[1].quartiles[1])).attr('x2', d => xScale(d[1].group) + barsWidth / 2).attr('y2', d => yScale(d[1].quartiles[1])).attr('class', 'ig-median').attr('stroke', background);
  boxplots.selectAll('circle').data(d => d[1].outliers).join('circle').attr('r', dotsDiameter / 2).attr('cx', d => xScale(d.group)).attr('cy', d => yScale(d.value)).attr('fill', background).attr('stroke', d => colorScale(d.color));

  // BioChartist: every measurement, spread sideways so equal values stay visible
  if (showPoints) {
    const spread = barsWidth * Math.max(0, Math.min(1, pointsJitter || 0));
    const random = d3.randomLcg(42);
    boxplots.append('g').attr('class', 'ig-points').selectAll('circle').data(d => yScale.base ? d[1].values.filter(v => v.value > 0) : d[1].values).join('circle').attr('r', Math.max(dotsDiameter, 1) / 2 + (pointsColored ? 1 : 0.5)).attr('cx', d => xScale(d.group) + (random() - 0.5) * spread).attr('cy', d => yScale(d.value)).attr('fill', d => pointsColored ? colorScale(d.color) : '#333333').attr('fill-opacity', pointsColored ? 0.9 : 0.6).attr('stroke', '#ffffff').attr('stroke-width', pointsColored ? 1 : 0.5);
  }
  if (showValues && !showPoints) {
    const valuesLabels = svg.append('g').attr('id', 'boxplots').selectAll('g').data(nestedData).join('g');
    valuesLabels.append('text').styles(styles.labelSecondary).attr('x', d => xScale(d[1].group) + barsWidth / 2 + 4).attr('y', d => yScale(d[1].range[1])).attr('dominant-baseline', 'middle').text(d => cleanNumber(d[1].range[1]));
    valuesLabels.append('text').styles(styles.labelSecondary).attr('x', d => xScale(d[1].group) + barsWidth / 2 + 4).attr('y', d => yScale(d[1].range[0])).attr('dominant-baseline', 'middle').text(d => cleanNumber(d[1].range[0]));
    valuesLabels.append('text').styles(styles.labelSecondary).attr('x', d => xScale(d[1].group) + barsWidth / 2 + 4).attr('y', d => yScale(d[1].quartiles[1])).attr('dominant-baseline', 'middle').text(d => cleanNumber(d[1].quartiles[1]));
    valuesLabels.append('text').styles(styles.labelSecondary).attr('x', d => xScale(d[1].group) - barsWidth / 2 - 4).attr('y', d => yScale(d[1].quartiles[0])).attr('dominant-baseline', 'middle').attr('text-anchor', 'end').text(d => cleanNumber(d[1].quartiles[0]));
    valuesLabels.append('text').styles(styles.labelSecondary).attr('x', d => xScale(d[1].group) - 4).attr('y', d => yScale(d[1].quartiles[2])).attr('dominant-baseline', 'middle').attr('text-anchor', 'end').text(d => cleanNumber(d[1].quartiles[2]));
  }
  drawBrackets(svg, brackets, {
    sigLabel,
    styles
  });
  if (refShow) {
    drawRefLine(svg, {
      scale: yScale,
      value: refValue,
      label: refLabel,
      length: chartWidth,
      styles
    });
  }

  // BioChartist: the test named under the figure, as journals ask for it
  if (sigNote && sig.test !== 'none') {
    svg.append('text').attr('class', 'ig-sig-note').attr('data-test', sig.test).attr('data-stars', sigLabel === 'p' ? '0' : '1').styles(styles.labelSecondary).attr('x', 0).attr('y', chartHeight + margin.bottom + extraBottom - 8).text(sigNoteText(sig, sigLabel));
  }
  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

// BioChartist: the Y scale of the box plot, from the chart options
function boxplotYScale(data, {
  yOrigin,
  yLog,
  yManual,
  yMin,
  yMax
} = {}) {
  const values = data.map(d => d.value);
  const positive = values.filter(v => v > 0);
  const log = yLog && positive.length > 0;
  let domain;
  if (yManual && Number.isFinite(yMin) && Number.isFinite(yMax) && yMin !== yMax) {
    domain = [Math.min(yMin, yMax), Math.max(yMin, yMax)];
    if (log && domain[0] <= 0) domain[0] = d3.min(positive);
    if (log && domain[1] <= domain[0]) domain[1] = d3.max(positive);
  } else if (log) {
    // a little room on both sides, or the lowest whisker sits on the axis
    const [lo, hi] = d3.extent(positive);
    domain = [lo / 1.1, hi * 1.1];
  } else {
    domain = yOrigin ? [0, d3.max(values)] : d3.extent(values);
  }
  const scale = log ? d3.scaleLog() : d3.scaleLinear();
  scale.domain(domain);
  // a nice log domain jumps to whole powers of ten and wastes the plot
  return yManual || log ? scale : scale.nice();
}

const visualOptions$I = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 30,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  barsWidth: {
    type: 'number',
    label: 'Bars width',
    default: 20,
    group: 'chart'
  },
  whiskersDashed: {
    type: 'boolean',
    label: 'Dashed whiskers',
    default: false,
    group: 'chart'
  },
  iqrMultiplier: {
    type: 'number',
    label: 'Whisker length (× IQR)',
    default: 1.5,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Dots diameter',
    default: 2,
    group: 'chart'
  },
  yOrigin: {
    type: 'boolean',
    label: 'Set Y origin to 0',
    default: false,
    group: 'chart'
  },
  // BioChartist: the individual measurements over each box
  showPoints: {
    type: 'boolean',
    label: 'Show all points',
    default: false,
    group: 'chart'
  },
  pointsJitter: {
    type: 'number',
    label: 'Points spread (0-1)',
    default: 0.6,
    step: 0.1,
    min: 0,
    max: 1,
    group: 'chart',
    disabled: {
      showPoints: false
    }
  },
  // BioChartist: Y axis range and scale
  pointsColored: {
    type: 'boolean',
    label: 'Points in the colour of their group',
    default: false,
    group: 'chart',
    disabled: {
      showPoints: false
    }
  },
  yLog: {
    type: 'boolean',
    label: 'Logarithmic Y scale',
    default: false,
    group: 'chart'
  },
  yManual: {
    type: 'boolean',
    label: 'Set Y range manually',
    default: false,
    group: 'chart'
  },
  yMin: {
    type: 'number',
    label: 'Y minimum',
    default: 0,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  yMax: {
    type: 'number',
    label: 'Y maximum',
    default: 100,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  // BioChartist: significance marks over the groups compared
  ...refOptions,
  ...sigOptions,
  ...sigNoteOption,
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'schemeCategory10'
    },
    group: 'colors'
  },
  showValues: {
    type: 'boolean',
    label: 'Show boxplot values',
    default: true,
    group: 'labels',
    // the numbers would be written over the points
    disabled: {
      showPoints: true
    }
  }
};

var boxplot = {
  metadata: metadata$I,
  dimensions: dimensions$H,
  mapData: mapData$H,
  render: render$I,
  visualOptions: visualOptions$I,
  styles
};

var img$1l = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3ccircle class='cls-1' cx='22.5' cy='39.5' r='3.5'/%3e %3ccircle class='cls-1' cx='17' cy='20' r='6'/%3e %3ccircle class='cls-1' cx='41.5' cy='37.5' r='2.5'/%3e %3c/g%3e %3cg id='primary'%3e %3cpolygon class='cls-2' points='46.305 46.805 44.865 46.805 46.061 48 8 48 8 9.939 9.195 11.135 9.195 9.695 7.5 8 5.805 9.695 5.805 11.135 7 9.939 7 49 46.061 49 44.865 50.195 46.305 50.195 48 48.5 46.305 46.805'/%3e %3ccircle class='cls-2' cx='31.5' cy='28.5' r='6.5'/%3e %3ccircle class='cls-2' cx='37.5' cy='15.5' r='3.5'/%3e %3c/g%3e%3c/svg%3e";

var img$1k = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3ccircle cx='105.5' cy='127.1' r='10.8' fill='%231C3D57' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='248.8' cy='64.6' r='10.4' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='179.7' cy='105.3' r='9.4' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='85.3' cy='64' r='9.2' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='261.1' cy='109.5' r='8.1' fill='%231C3D57' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='63.3' cy='121.6' r='7.1' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='108' cy='68.2' r='6.9' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='273.1' cy='55.5' r='6.9' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='192.5' cy='72.5' r='5.8' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='237.6' cy='35.2' r='5.7' fill='%231C3D57' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='171.9' cy='76.6' r='5.7' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='153.1' cy='36' r='5.2' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='134.1' cy='108.5' r='5.1' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='233.1' cy='119.8' r='5' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='198.1' cy='114.2' r='4.9' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='60.7' cy='105.9' r='4' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='69.1' cy='51.1' r='4' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3c/svg%3e";

const metadata$H = {
  name: 'Bubble chart',
  id: 'rawgraphs.bubblechart',
  thumbnail: img$1k,
  icon: img$1l,
  categories: ['correlations', 'proportions'],
  description: 'The basic layout is a scatter plot, which allows to see correlations among two continuous dimensions. A further quantitative dimension with size and a quantitative or categorical dimension with color.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/bubblechart',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-scatterplot/'
};

const dimensions$G = [{
  id: 'x',
  name: 'X Axis',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'y',
  name: 'Y Axis',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'size',
  name: 'Size',
  validTypes: ['number'],
  required: false
}, {
  id: 'color',
  name: 'Color',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'connectedBy',
  name: 'Connection by',
  validTypes: ['number', 'date'],
  required: false
}, {
  id: 'label',
  name: 'Label',
  validTypes: ['number', 'date', 'string'],
  required: false,
  multiple: true
}, {
  id: 'series',
  name: 'Series',
  validTypes: ['number', 'date', 'string'],
  required: false,
  multiple: false
}];

const mapData$G = {
  x: 'get',
  y: 'get',
  size: 'get',
  color: 'get',
  label: 'get',
  connectedBy: 'get',
  series: 'get'
};

// BioChartist: ordinary least squares line with its confidence and prediction intervals.

/**
 * Straight line y = a + b x through the points, with the numbers a paper reports.
 * @param {{x: number, y: number}[]} points  (points that are not finite are left out)
 * @returns {null | {n, slope, intercept, r, r2, p, se, df, s, xbar, sxx, at: (x) => {y, ci, pi}}}
 *   null with fewer than 3 points or no spread in x. `ci` and `pi` are the half widths of the 95 %
 *   confidence interval of the line and of the prediction interval for a new observation.
 */
function linearFit(points) {
  const pts = points.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
  const n = pts.length;
  if (n < 3) return null;
  const xbar = pts.reduce((a, p) => a + p.x, 0) / n;
  const ybar = pts.reduce((a, p) => a + p.y, 0) / n;
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  pts.forEach(p => {
    sxx += (p.x - xbar) ** 2;
    sxy += (p.x - xbar) * (p.y - ybar);
    syy += (p.y - ybar) ** 2;
  });
  if (!(sxx > 0)) return null;
  const slope = sxy / sxx;
  const intercept = ybar - slope * xbar;
  const df = n - 2;
  const rss = Math.max(0, syy - slope * sxy);
  const s = Math.sqrt(rss / df);
  const se = s / Math.sqrt(sxx);
  const r2 = syy > 0 ? 1 - rss / syy : 1;
  const r = syy > 0 ? sxy / Math.sqrt(sxx * syy) : NaN;
  // a perfect line has no residual: the test statistic is infinite and p is 0
  const p = se > 0 ? tTwoSided(slope / se, df) : 0;
  const t = tCritical95(df);
  return {
    n,
    slope,
    intercept,
    r,
    r2,
    p,
    se,
    df,
    s,
    xbar,
    sxx,
    at: x => {
      const lever = 1 / n + (x - xbar) ** 2 / sxx;
      return {
        y: intercept + slope * x,
        ci: t * s * Math.sqrt(lever),
        pi: t * s * Math.sqrt(1 + lever),
        // one standard deviation of the residuals: the same width all along the line
        sd: s
      };
    }
  };
}

// BioChartist: trend lines over the points of a chart (bubbles, lines): a straight line fitted by
// least squares with its band, and a moving average. The fit is the one of the regression chart.

/** The options that switch a fitted line on in the scatter plots. */
const trendOptions = {
  trendLine: {
    type: 'boolean',
    label: 'Show a trend line',
    default: false,
    group: 'chart'
  },
  trendBand: {
    type: 'text',
    label: 'Band around the trend line',
    group: 'chart',
    options: [{
      label: 'None',
      value: 'none'
    }, {
      label: '95% confidence interval of the line',
      value: 'confidence'
    }, {
      label: '95% prediction interval',
      value: 'prediction'
    }, {
      label: '±1 standard deviation of the residuals',
      value: 'sd'
    }],
    default: 'confidence',
    disabled: {
      trendLine: false
    }
  },
  trendStats: {
    type: 'boolean',
    label: 'Write the equation, R², p and n over the plot',
    default: false,
    group: 'chart',
    disabled: {
      trendLine: false
    }
  }
};

/** "y = 1.23·x + 4.5" with the sign of the intercept in the middle. */
const equationText$1 = (fit, yName = 'y', xName = 'x') => {
  const f = v => Math.abs(v) >= 100 || Math.abs(v) < 0.01 ? v.toPrecision(3) : String(+v.toFixed(2));
  const minus = text => text.replace('-', '−');
  const sign = fit.intercept < 0 ? '−' : '+';
  return `${yName} = ${minus(f(fit.slope))}·${xName} ${sign} ${f(Math.abs(fit.intercept))}`;
};
const pValueText$1 = p => p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`;

/** Half width of the band at a point of the fitted line. */
const bandHalf = (e, kind) => kind === 'prediction' ? e.pi : kind === 'sd' ? e.sd : e.ci;

/**
 * Moving average of y over a centred window of `size` points (shorter at the ends), as
 * pandas rolling(size, center=True, min_periods=1).mean() once the points are sorted by x.
 * @param {{x: number, y: number}[]} points
 */
function movingAverage(points, size) {
  const sorted = points.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y)).sort((a, b) => a.x - b.x);
  const w = Math.max(1, Math.round(size) || 1);
  const before = Math.floor(w / 2);
  const after = w - 1 - before;
  return sorted.map((p, i) => {
    const slice = sorted.slice(Math.max(0, i - before), Math.min(sorted.length, i + after + 1));
    return {
      x: p.x,
      y: slice.reduce((a, q) => a + q.y, 0) / slice.length
    };
  });
}

/**
 * Draw the fitted line (and its band) of each group.
 * @param layer   where to draw (a d3 selection with the origin of the plot)
 * @param groups  [{name, color, points: [{x, y}]}] numbers only (dates as milliseconds)
 * @param options {xScale, yScale, styles, band, stats, strokeWidth, xName, yName}
 */
function drawTrend(layer, groups, {
  xScale,
  yScale,
  styles,
  band = 'none',
  stats = false,
  strokeWidth = 1.8,
  xName = 'x',
  yName = 'y'
}) {
  const g = layer.append('g').attr('class', 'ig-trend');
  const area = d3.area().x(p => xScale(p.x)).y0(p => yScale(p.lo)).y1(p => yScale(p.hi));
  const line = d3.line().x(p => xScale(p.x)).y(p => yScale(p.y));
  let row = 0;
  groups.forEach(grp => {
    const fit = linearFit(grp.points);
    if (!fit) return;
    const [a, b] = d3.extent(grp.points.filter(p => Number.isFinite(p.x)), p => p.x);
    const xs = d3.range(41).map(i => a + (b - a) * i / 40);
    const one = g.append('g').attr('class', 'ig-trend-group');
    if (band !== 'none') {
      one.append('path').attr('class', 'ig-trend-band').attr('d', area(xs.map(x => {
        const e = fit.at(x);
        const h = bandHalf(e, band);
        return {
          x,
          lo: e.y - h,
          hi: e.y + h
        };
      }))).attr('fill', grp.color).attr('fill-opacity', 0.18);
    }
    one.append('path').attr('class', 'ig-trend-line').attr('d', line([a, b].map(x => ({
      x,
      y: fit.at(x).y
    })))).attr('fill', 'none').attr('stroke', grp.color).attr('stroke-width', strokeWidth).attr('stroke-dasharray', '6 3');
    if (stats) {
      one.append('text').attr('class', 'ig-trend-stats').styles(styles.labelSecondary).attr('x', 4).attr('y', 12 + row * 12).text((grp.name !== undefined && grp.name !== null && grp.name !== '' ? `${grp.name}: ` : '') + [equationText$1(fit, yName, xName), `R² = ${fit.r2.toFixed(3)}`, pValueText$1(fit.p), `n = ${fit.n}`].join(';  '));
    }
    row++;
  });
}

function render$H(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    xOrigin,
    yOrigin,
    xManual,
    trendLine,
    trendBand,
    trendStats,
    xLog,
    yLog,
    refShow,
    refAxis,
    refValue,
    refLabel,
    xMin,
    xMax,
    yManual,
    yMin,
    yMax,
    maxDiameter,
    keepInsideAxes = true,
    showStroke,
    showPoints,
    dotsDiameter,
    showLegend,
    legendWidth,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    colorScale,
    showLabelsOutline,
    autoHideLabels,
    labelStyles,
    columnsNumber,
    showGrid,
    showSeriesLabels,
    sortSeriesBy,
    useSameYScale,
    useSameXScale,
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };

  //check if there are negative values, in case throw error
  data.forEach(d => {
    if (d.size < 0) {
      throw new Error('"Size" values cannot be negative');
    }
  });

  // if series is exposed, recreate the nested structure
  const nestedData = d3.groups(data, d => d.series);

  // comupte max values for series
  // will add it as property to each series.

  nestedData.forEach(function (serie) {
    serie.totalValue = data.filter(item => item.series == serie[0]).reduce((result, item) => result + mapping.size.value ? item.size : 1, 0);
  });

  // series sorting functions
  const seriesSortings = {
    totalDescending: function (a, b) {
      return d3.descending(a.totalValue, b.totalValue);
    },
    totalAscending: function (a, b) {
      return d3.ascending(a.totalValue, b.totalValue);
    },
    name: function (a, b) {
      return d3.ascending(a[0], b[0]);
    }
  };
  // sort series
  nestedData.sort(seriesSortings[sortSeriesBy]);

  // select the SVG element
  const svg = d3.select(svgNode);

  // add background
  svg.append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');

  // add the visualization layer
  const seriesLayer = svg.append('g').attr('id', 'series');

  // set up grid
  const gridding = d3Gridding.gridding().size([width, height]).mode('grid').padding(0) // no padding, margins will be applied inside
  .cols(columnsNumber);
  const griddingData = gridding(nestedData);

  // Axis titles sit outside the drawing (x below the ticks, y above the axis);
  // the plot gives them the room the margins do not have.
  const extraTop = Math.max(0, (mapping['y'].value ? 18 : 0) + (showSeriesLabels && mapping.series.value ? 14 : 0) - margin.top);
  const extraBottom = Math.max(0, 15 + (mapping['x'].value ? 16 : 0) - margin.bottom);

  // draw the grid if asked
  // the frame around each panel only separates panels: a single one needs none
  if (showGrid && griddingData.length > 1) {
    svg.append('g').attr('id', 'grid').selectAll('rect').data(griddingData).enter().append('rect').attr('x', d => d.x).attr('y', d => d.y).attr('width', d => d.width).attr('height', d => d.height).attr('fill', 'none').attr('stroke', '#ccc');
  }

  // create the clip path
  svg.append('clipPath').attr('id', 'serieClipPath').append('rect').attr('x', -margin.left).attr('y', -margin.top - extraTop).attr('width', griddingData[0].width).attr('height', griddingData[0].height);

  // create the grid
  const series = seriesLayer.selectAll('g').data(griddingData).join('g').attr('id', d => d[0]).attr('transform', d => 'translate(' + d.x + ',' + d.y + ')');

  // compute the size scale, common to all the charts
  const maxRadius = maxDiameter / 2;
  const sizeScale = d3.scaleSqrt().domain([0, d3.max(data, d => d.size)]).rangeRound([0, maxRadius]);

  /*
    YOU CAN PUT HERE CODE THAT APPLIES TO ALL THE SERIES
  */

  // do stuff for each serie
  series.each(function (serie, seriesIndex) {
    // make a local selection for each serie
    const selection = d3.select(this).append('g').attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')');

    // add the clip path
    selection.attr('clip-path', 'url(#serieClipPath)');

    // add series titles
    if (showSeriesLabels) {
      d3.select(this).append('text').attr('y', 12).attr('x', 4).text(d => d[0]).styles(styles.seriesLabel);
    }

    // compute each serie width and height
    const seriesWidth = serie.width - margin.right - margin.left;
    const seriesHeight = serie.height - margin.top - margin.bottom - extraTop - extraBottom;
    // get series data
    const serieData = serie[1];

    // calculate domains
    // y domain
    const yDomain = useSameYScale ?
    // compute extent of the whole dataset
    d3.extent(data, e => e.y) :
    // compute extent of the single serie
    d3.extent(serieData, d => d.y);
    if (yOrigin) {
      yDomain[0] = 0;
    }

    // x domain
    const xDomain = useSameXScale ?
    // compute extent of the whole dataset
    d3.extent(data, e => e.x) :
    // compute extent of the single serie
    d3.extent(serieData, d => d.x);
    if (xOrigin) {
      xDomain[0] = 0;
    }

    // create scales
    // x scale
    // BioChartist: a logarithmic axis needs positive numbers (not dates, and not an axis that starts at 0)
    const positiveDomain = d => Number.isFinite(d[0]) && d[0] > 0 && d[1] > 0;
    const xLogOn = !!xLog && mapping.x.dataType.type !== 'date' && positiveDomain(manualRange(xManual, xMin, xMax) || xDomain);
    const yLogOn = !!yLog && mapping.y.dataType.type !== 'date' && positiveDomain(manualRange(yManual, yMin, yMax) || yDomain);
    const xScale = mapping.x.dataType.type === 'date' ? d3.scaleTime() : xLogOn ? d3.scaleLog() : d3.scaleLinear();

    // The bubbles are as big as maxRadius: with room of that size on each side none of them
    // crosses an axis (the axis lines are redrawn full length below)
    const inset = keepInsideAxes ? Math.min(maxRadius, seriesWidth / 4, seriesHeight / 4) : 0;

    // a range typed by hand (numbers only): the bubbles outside it sit on its edge
    const xRange = mapping.x.dataType.type === 'date' ? null : manualRange(xManual, xMin, xMax);
    const yRange = mapping.y.dataType.type === 'date' ? null : manualRange(yManual, yMin, yMax);
    xScale.domain(xRange || xDomain).rangeRound([inset, seriesWidth - inset]);
    if (xRange) xScale.clamp(true);else xScale.nice();

    // y scale

    const yScale = mapping.y.dataType.type === 'date' ? d3.scaleTime() : yLogOn ? d3.scaleLog() : d3.scaleLinear();
    yScale.domain(yRange || yDomain).rangeRound([seriesHeight - inset, inset]);
    if (yRange) yScale.clamp(true);else yScale.nice();

    // create axis functions
    // x axis
    const xAxis = createXAxis({
      xScale,
      yScale,
      serieHeight: seriesHeight,
      serieWidth: seriesWidth,
      yDomain: yScale.domain(),
      xTicksAuto,
      xTicksAmount,
      xTicksOuter,
      label: mapping['x'].value,
      labelOffset: 15 + 12,
      showLabel: true,
      axisLabelStyles: styles.axisLabel
    });

    // y axis
    const yAxis = createYAxis({
      yScale,
      yTicksAuto,
      yTicksAmount,
      yTicksOuter,
      label: mapping['y'].value,
      labelAbove: -6,
      showLabel: true,
      axisLabelStyles: styles.axisLabel
    });

    // append axes to the svg
    const axisLayer = selection.append('g').attr('id', 'axis');
    axisLayer.append('g').call(xAxis);
    axisLayer.append('g').call(yAxis);
    if (refShow) {
      drawRefLine(selection, refAxis === 'x' ? {
        scale: xScale,
        value: refValue,
        label: refLabel,
        length: seriesHeight,
        styles,
        horizontal: true
      } : {
        scale: yScale,
        value: refValue,
        label: refLabel,
        length: seriesWidth,
        styles
      });
    }
    if (inset) {
      // the scales start inside the plot, the axis lines still run from edge to edge
      axisLayer.select('g:nth-child(1) > .domain').attr('d', `M0.5,6V0.5H${seriesWidth + 0.5}V6`);
      axisLayer.select('g:nth-child(2) > .domain').attr('d', `M-6,0.5H0.5V${seriesHeight + 0.5}H-6`);
    }

    //create a group for visualization
    const vizLayer = selection.append('g').attr('id', 'viz');

    // add connection line
    if (mapping.connectedBy.value) {
      const line = d3.line().x(d => xScale(d.x)).y(d => yScale(d.y));
      vizLayer.append('path').attr('d', () => line(serieData.sort((a, b) => {
        return d3.ascending(a.connectedBy, b.connectedBy);
      }))).attr('stroke', 'grey').attr('stroke-width', 0.5).attr('fill', 'none');
    }

    // create circles
    const bubbles = vizLayer.selectAll('g').data(serieData.sort((a, b) => {
      const sortValueA = mapping.size.value ? sizeScale(a.size) : maxRadius;
      const sortValueB = mapping.size.value ? sizeScale(b.size) : maxRadius;
      return sortValueB - sortValueA;
    })).join('g');
    bubbles.append('circle').attr('cx', d => xScale(d.x)).attr('cy', d => yScale(d.y)).attr('fill', d => {
      return colorScale(d.color);
    }).attr('r', d => {
      return mapping.size.value ? sizeScale(d.size) : maxRadius;
    }).attr('stroke', showStroke ? 'white' : 'none');

    // BioChartist: the trend of the points of each group (numbers on both axes)
    if (trendLine && mapping.x.dataType.type !== 'date' && mapping.y.dataType.type !== 'date') {
      const byGroup = mapping.color.value && mapping.color.dataType.type !== 'number';
      const groups = d3.groups(serieData, e => byGroup ? e.color : 'all').map(([name, rows]) => ({
        name: byGroup ? name : '',
        color: byGroup ? colorScale(rows[0].color) : '#1b1f27',
        points: rows.map(e => ({
          x: e.x,
          y: e.y
        }))
      }));
      drawTrend(vizLayer, groups, {
        xScale,
        yScale,
        styles,
        band: trendBand,
        stats: trendStats,
        xName: mapping.x.value,
        yName: mapping.y.value
      });
    }

    // add dots on the center
    if (showPoints) {
      bubbles.append('circle').attr('cx', d => xScale(d.x)).attr('cy', d => yScale(d.y)).attr('fill', 'black').attr('r', dotsDiameter / 2);
    }

    //create a group for labels
    const labelsLayer = vizLayer.append('g').attr('id', 'labels');

    // add labels
    labelsLayer.selectAll('g').data(mapping.label.value ? serieData : []).join('g').attr('transform', d => `translate(${xScale(d.x)},${yScale(d.y)})`).append('text').attr('data-priority', d => d.size) // the app hides overlaps again if the text grows
    .attr('x', 0).attr('y', 0).attr('text-anchor', 'middle').attr('dominant-baseline', 'text-before-edge').selectAll('tspan').data(d => Array.isArray(d.label) ? d.label : [d.label]).join('tspan').attr('x', 0).attr('y', 0).attr('dy', (d, i) => i * 12) //@TODO fix magic number
    .text((d, i) => {
      if (d && mapping.label.dataType[i].type === 'date') {
        return d3.timeFormat(dateFormats$1[mapping.label.dataType[i].dateFormat])(d);
      } else {
        return d;
      }
    }).styles((d, i) => styles[labelStyles[i]]);

    // center labels position
    labelsLayer.selectAll('text').call(sel => {
      return sel.attr('transform', function (d) {
        const height = sel.node().getBBox().height;
        return `translate(0,${-height / 2})`;
      });
    });

    // a name at either end of the plot stays inside the figure
    labelsLayer.selectAll('text').attr('text-anchor', function (d) {
      const x = xScale(d.x);
      const half = this.getBBox().width / 2;
      if (half && x + half > seriesWidth + margin.right) return 'end';
      if (half && x - half < -margin.left) return 'start';
      return 'middle';
    });

    // add outline
    if (showLabelsOutline) {
      // NOTE: Adobe Illustrator does not support paint-order attr
      labelsLayer.selectAll('text').styles(styles.labelOutline);
    }

    // auto hide labels
    if (autoHideLabels) {
      labelsOcclusion(labelsLayer.selectAll('text'), d => d.size);
    }
    /*
      END OF THE CHART CODE
    */
  });

  // add legend
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    if (mapping.size.value) {
      const legendSizeScale = sizeScale.copy();
      legendSizeScale.domain(d3.extent(data, d => d.size)).rangeRound([sizeScale(d3.min(data, d => d.size)), maxRadius]);
      chartLegend.addSize(mapping.size.value, legendSizeScale, 'circle');
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$H = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 50,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 50,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  xOrigin: {
    type: 'boolean',
    label: 'Set X origin to 0',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  yOrigin: {
    type: 'boolean',
    label: 'Set Y origin to 0',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  xLog: {
    type: 'boolean',
    label: 'Logarithmic X scale',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  yLog: {
    type: 'boolean',
    label: 'Logarithmic Y scale',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  // like the other options of the axes, only once the two axes have a variable
  ...Object.fromEntries(Object.entries(refOptionsXY).map(([k, v]) => [k, {
    ...v,
    requiredDimensions: ['x', 'y']
  }])),
  ...Object.fromEntries(Object.entries(trendOptions).map(([k, v]) => [k, {
    ...v,
    requiredDimensions: ['x', 'y']
  }])),
  xManual: {
    type: 'boolean',
    label: 'Set X range manually',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  xMin: {
    type: 'number',
    label: 'X minimum',
    default: 0,
    group: 'chart',
    disabled: {
      xManual: false
    }
  },
  xMax: {
    type: 'number',
    label: 'X maximum',
    default: 100,
    group: 'chart',
    disabled: {
      xManual: false
    }
  },
  yManual: {
    type: 'boolean',
    label: 'Set Y range manually',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  yMin: {
    type: 'number',
    label: 'Y minimum',
    default: 0,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  yMax: {
    type: 'number',
    label: 'Y maximum',
    default: 100,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  keepInsideAxes: {
    type: 'boolean',
    label: 'Keep bubbles inside the axes',
    default: true,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  maxDiameter: {
    type: 'number',
    label: 'Max diameter',
    default: 40,
    step: 1,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  showStroke: {
    type: 'boolean',
    label: 'Show stroke',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  showPoints: {
    type: 'boolean',
    label: 'Show dots on data values',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  dotsDiameter: {
    type: 'number',
    label: 'Dots diameter',
    default: 2,
    group: 'chart',
    disabled: {
      showPoints: false
    },
    requiredDimensions: ['x', 'y']
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  labelStyles: {
    type: 'text',
    label: 'Label',
    group: 'labels',
    options: [{
      label: 'Primary',
      value: 'labelPrimary'
    }, {
      label: 'Secondary',
      value: 'labelSecondary'
    }, {
      label: 'Italic',
      value: 'labelItalic'
    }],
    default: 'labelPrimary',
    repeatFor: 'label',
    repeatDefault: ['labelPrimary', 'labelSecondary', 'labelItalic']
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels'
  },
  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'labels'
  },
  xTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on x axis',
    default: true,
    group: 'axes'
  },
  xTicksAmount: {
    type: 'number',
    label: 'Max. ticks on x axis',
    default: 1,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  xTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on x axis',
    default: false,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  yTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on y axis',
    default: true,
    group: 'axes'
  },
  yTicksAmount: {
    type: 'number',
    label: 'Max. ticks on y axis',
    default: 1,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  yTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on y axis',
    default: false,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  //series

  columnsNumber: {
    type: 'number',
    label: 'Number of columns',
    default: 0,
    group: 'series'
  },
  showGrid: {
    type: 'boolean',
    label: 'Show series grid',
    default: true,
    group: 'series'
  },
  showSeriesLabels: {
    type: 'boolean',
    label: 'Show series titles',
    default: true,
    group: 'series'
  },
  sortSeriesBy: {
    type: 'text',
    label: 'Sort series by',
    group: 'series',
    options: [{
      label: 'Total size (descending)',
      value: 'totalDescending'
    }, {
      label: 'Total size (ascending)',
      value: 'totalAscending'
    }, {
      label: 'Name',
      value: 'name'
    }, {
      label: 'Original',
      value: 'original'
    }],
    default: 'totalDescending'
  },
  useSameYScale: {
    type: 'boolean',
    label: 'Use same Y scale',
    default: true,
    group: 'series'
  },
  useSameXScale: {
    type: 'boolean',
    label: 'Use same X scale',
    default: true,
    group: 'series'
  }
};

var bubblechart = {
  metadata: metadata$H,
  dimensions: dimensions$G,
  mapData: mapData$G,
  render: render$H,
  visualOptions: visualOptions$H,
  styles
};

var img$1j = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M23.5286%2c24.4514c1.2226-.9042%2c2.1708-2.8385%2c3.027-5.0461C25.4194%2c16.268%2c24.0343%2c14%2c22%2c14c-6.6416%2c0-7.3584%2c3-14%2c3v8c6.6416%2c0%2c7.3584-1%2c14-1A2.8974%2c2.8974%2c0%2c0%2c1%2c23.5286%2c24.4514Z'/%3e %3cpath class='cls-1' d='M35%2c38a11.8359%2c11.8359%2c0%2c0%2c0-5.2772%2c1.04C30.9988%2c42.9069%2c32.5164%2c46%2c35%2c46c4.7651%2c0%2c5.9744-5.1755%2c8.7442-8.08a17.9385%2c17.9385%2c0%2c0%2c1-2.57-4.2376C39.9042%2c35.8521%2c38.3113%2c38%2c35%2c38Z'/%3e %3cpath class='cls-1' d='M48%2c36V28a7.1682%2c7.1682%2c0%2c0%2c0-.9037.0736%2c5.4882%2c5.4882%2c0%2c0%2c0-2.8935%2c1.4053C45.2312%2c33.1176%2c46.457%2c36%2c48%2c36Z'/%3e %3c/g%3e %3cg id='primary'%3e %3cpath class='cls-2' d='M8%2c33c6.6416%2c0%2c7.3584%2c7%2c14%2c7%2c6.6235%2c0%2c6.3765-3%2c13-3s5-10%2c13-10V15c-6.6235%2c0-6.3765%2c11-13%2c11s-6.3765%2c9-13%2c9c-6.6416%2c0-7.3584-9-14-9Z'/%3e %3cpath class='cls-2' d='M15.7742%2c29.867C17.5874%2c32.0847%2c19.1533%2c34%2c22%2c34a6.2%2c6.2%2c0%2c0%2c0%2c.9881-.0869c2.1463-.3934%2c3.3405-2.0781%2c4.6959-3.9912q.1486-.21.3-.4224c1.29-2.0409%2c2.7418-4.0632%2c5.9826-4.4244A7.6248%2c7.6248%2c0%2c0%2c1%2c35%2c25c2.7355%2c0%2c4.0791-2.3177%2c5.6349-5.0015.0734-.1267.1479-.2547.2224-.3825C39.4494%2c13.4455%2c37.87%2c8%2c35%2c8c-6.6235%2c0-6.3765%2c18-13%2c18-2.9321%2c0-4.7091%2c1.7546-6.3513%2c3.714Z'/%3e %3cpath class='cls-2' d='M43.3555%2c30.1727A17.9405%2c17.9405%2c0%2c0%2c0%2c41.7832%2c32.62C43.2888%2c35.9017%2c44.8841%2c39%2c48%2c39V37C45.9127%2c37%2c44.5082%2c34.1176%2c43.3555%2c30.1727Z'/%3e %3cpath class='cls-2' d='M10.5426%2c34.4705A6.2893%2c6.2893%2c0%2c0%2c1%2c8%2c35v4a10.3825%2c10.3825%2c0%2c0%2c0%2c6.1459-1.931A11.4313%2c11.4313%2c0%2c0%2c0%2c10.5426%2c34.4705Z'/%3e %3cpolygon class='cls-2' points='46.305 46.805 44.865 46.805 46.061 48 7.5 48 7.5 49 46.061 49 44.865 50.195 46.305 50.195 48 48.5 46.305 46.805'/%3e %3c/g%3e%3c/svg%3e";

var img$1i = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='40' y1='16' x2='40' y2='144' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='100' y1='16' x2='100' y2='144' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='160' y1='16' x2='160' y2='144' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='220' y1='16' x2='220' y2='144' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='280' y1='16' x2='280' y2='144' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cpath d='M40 28C70 28 70 54 100 54C130 54 130 28 160 28C190 28 190 54 220 54C250 54 250 80 280 80' fill='none' stroke='%230D5468' stroke-width='3.75' stroke-linecap='round' stroke-linejoin='round'/%3e%3cpath d='M40 54C70 54 70 28 100 28C130 28 130 80 160 80C190 80 190 28 220 28C250 28 250 28 280 28' fill='none' stroke='%232FA39E' stroke-width='3.75' stroke-linecap='round' stroke-linejoin='round'/%3e%3cpath d='M40 80C70 80 70 106 100 106C130 106 130 54 160 54C190 54 190 80 220 80C250 80 250 54 280 54' fill='none' stroke='%23708394' stroke-width='3.75' stroke-linecap='round' stroke-linejoin='round'/%3e%3cpath d='M40 106C70 106 70 80 100 80C130 80 130 106 160 106C190 106 190 132 220 132C250 132 250 106 280 106' fill='none' stroke='%23E0633F' stroke-width='3.75' stroke-linecap='round' stroke-linejoin='round'/%3e%3cpath d='M40 132C70 132 70 132 100 132C130 132 130 132 160 132C190 132 190 106 220 106C250 106 250 132 280 132' fill='none' stroke='%231C3D57' stroke-width='3.75' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='40' cy='28' r='5.5' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='100' cy='54' r='5.5' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='160' cy='28' r='5.5' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='220' cy='54' r='5.5' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='280' cy='80' r='5.5' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='40' cy='54' r='5.5' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='100' cy='28' r='5.5' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='160' cy='80' r='5.5' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='220' cy='28' r='5.5' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='280' cy='28' r='5.5' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='40' cy='80' r='5.5' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='100' cy='106' r='5.5' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='160' cy='54' r='5.5' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='220' cy='80' r='5.5' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='280' cy='54' r='5.5' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='40' cy='106' r='5.5' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='100' cy='80' r='5.5' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='160' cy='106' r='5.5' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='220' cy='132' r='5.5' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='280' cy='106' r='5.5' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='40' cy='132' r='5.5' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='100' cy='132' r='5.5' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='160' cy='132' r='5.5' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='220' cy='106' r='5.5' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='280' cy='132' r='5.5' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3c/svg%3e";

const metadata$G = {
  name: 'Bumpchart',
  id: 'rawgraphs.bumpchart',
  thumbnail: img$1i,
  icon: img$1j,
  categories: ['time series', 'correlations', 'proportions'],
  description: 'It allows the comparison of multiple categories over a continuous dimension and the evolution of its sorting. By default, sorting is based on the stream size.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/bumpchart',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-bump-chart/'
};

const dimensions$F = [{
  id: 'x',
  name: 'X Axis',
  operation: 'get',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'size',
  name: 'Size',
  operation: 'get',
  validTypes: ['number'],
  aggregation: true,
  aggregationDefault: 'sum'
}, {
  id: 'rank',
  name: 'Ranking',
  operation: 'get',
  validTypes: ['number'],
  aggregation: true,
  aggregationDefault: 'sum'
}, {
  id: 'streams',
  name: 'Streams',
  validTypes: ['number', 'string', 'date'],
  required: false,
  operation: 'get'
}, {
  id: 'series',
  name: 'Series',
  validTypes: ['number', 'string', 'date'],
  required: false,
  operation: 'get'
}];

const mapData$F = function (data, mapping, dataTypes, dimensions) {
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);
  const rankAggregator = getDimensionAggregator('rank', mapping, dataTypes, dimensions);
  let results = [];
  d3.rollups(data, v => d3.rollups(v, vv => {
    const item = {
      x: vv[0][mapping.x.value],
      //get the first one since it's grouped
      size: sizeAggregator(vv.map(d => d[mapping.size.value])),
      // aggregate
      rank: rankAggregator(vv.map(d => d[mapping.rank.value])),
      // aggregate
      series: vv[0][mapping.series.value],
      //get the first one since it's grouped
      streams: vv[0][mapping.streams.value] //get the first one since it's grouped
    };
    results.push(item);
  }, d => d[mapping.x.value].toString() // sub-group functions. toString() to enable grouping on dates
  ), d => d[mapping.series.value],
  // series grouping
  d => d[mapping.streams.value] // group functions
  );
  return results;
};

// width of a text in the label font, to keep the names of the streams inside the figure
function textWidth$e(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '10px Arial, sans-serif';
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * 5.5;
  }
}

// text colour that reads on a fill: dark on light colours, white on dark ones
function readableOn$8(color) {
  const c = d3.rgb(color);
  if (Number.isNaN(c.r)) return '#1b1f27';
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  return lum > 0.6 ? '#1b1f27' : '#ffffff';
}
function render$G(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // chart options
    streamsOrder,
    streamsPadding,
    //@TODO: fix padding for different sortings
    streamsOffset,
    interpolation,
    showYAxis,
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
    // series options
    columnsNumber,
    useSameScale,
    sortSeriesBy,
    showSeriesLabels,
    repeatAxesLabels,
    showGrid = true,
    // color options
    colorScale,
    // legend
    showLegend,
    legendWidth,
    // labels
    showLabels,
    labelsType,
    showLabelsOutline,
    autoHideLabels
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };

  //check if there are negative values, in case throw error
  data.forEach(d => {
    if (d.size < 0) {
      throw new Error('Values cannot be negative');
    }
  });
  const streamsDomain = [...new Set(data.map(d => d.streams))];
  // create the stack function
  // define the function to retrieve the value
  // inspired by https://observablehq.com/@stevndegwa/stack-chart
  let stack = d3.stack().keys(streamsDomain).value((data, key) => data[1].has(key) ? data[1].get(key).size : 0).order(d3[streamsOrder]).offset(d3[streamsOffset]);

  // create nest structure
  const nestedData = d3.rollups(data, v => {
    let localStack = Array.from(d3.rollup(v.sort((a, b) => d3.ascending(a.x, b.x)),
    // check that x axis is properly sorted
    ([e]) => e, e => e.x, e => e.streams));
    let stackedData = stack(localStack);

    // re-sort streams
    stackedData[0].map((row, rowIndex) => {
      // get the value for each vertical stack
      let vStack = stackedData.map(d => d[rowIndex]);
      // get min value (depending from stack function)
      let minValue = d3.min(vStack, d => d[0]);
      // keep original order
      vStack.forEach((d, i) => {
        d.originalIndex = i;
      });
      if (mapping.rank.value) {
        let rankedKeys = stackedData.map(d => d.key);
        vStack.forEach((d, i) => {
          if (d.data[1].has(rankedKeys[i])) {
            d.rank = d.data[1].get(rankedKeys[i]).rank;
          } else {
            d.rank = Infinity;
          }
        });
        // sort by ranking value
        vStack.sort((a, b) => d3.descending(a.rank, b.rank));
      } else {
        //sort by size
        vStack.sort((a, b) => d3.ascending(a[1] - a[0], b[1] - b[0]));
      }
      // re-calculate positions
      vStack.forEach((d, i) => {
        const delta = d[1] - d[0];
        d[0] = minValue;
        d[1] = minValue + delta;
        d.rankIndex = i;
        minValue += delta;
      });
    });
    return stackedData;
  }, d => d.series).map(d => ({
    data: d,
    totalSize: d3.sum(d[1].flat(), e => e[1] - e[0]),
    // compute the total size (in pixels) for each stream
    name: d[0]
  }));

  // series sorting functions
  const seriesSortings = {
    totalDescending: function (a, b) {
      return d3.descending(a.totalSize, b.totalSize);
    },
    totalAscending: function (a, b) {
      return d3.ascending(a.totalSize, b.totalSize);
    },
    name: function (a, b) {
      return d3.ascending(a.name, b.name);
    },
    original: function (a, b) {
      return 1;
    }
  };
  // sort series
  nestedData.sort(seriesSortings[sortSeriesBy]);

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');

  // The titles used to sit over the streams. The plot gives them the room the margins do not have:
  // the title of the values above the axis, the title of the x axis below the ticks.
  const extraTop = Math.max(0, (mapping['size'].value ? 18 : 0) + (showSeriesLabels && mapping.series.value ? 14 : 0) - margin.top);
  const extraBottom = Math.max(0, 15 + (mapping.x.value ? 16 : 0) - margin.bottom);
  const extraRight = Math.max(0, 14 - margin.right); // the last tick label

  // set up grid
  const gridding = d3Gridding.gridding().size([width, height]).mode('grid').padding(0) // no padding, margins will be applied inside
  .cols(columnsNumber);
  const griddingData = gridding(nestedData);
  const svg = d3.select(svgNode).append('g').attr('id', 'viz');
  const series = svg.selectAll('g').data(griddingData).join('g').attr('id', d => d[0]).attr('transform', d => 'translate(' + d.x + ',' + d.y + ')');

  // calculate global stacks value
  const stacksValues = nestedData.map(d => d.data[1]).flat(2);
  const globalDomain = [d3.min(stacksValues, d => d[0]), d3.max(stacksValues, d => d[1])];

  // x scale
  const xDomain = d3.extent(data, e => e.x);
  const xScale = mapping.x.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear();
  xScale.domain(xDomain).range([0, griddingData[0].width - margin.right - margin.left - extraRight]);

  // add grid
  // the frame around each panel only separates panels: a single one needs none
  if (showGrid && griddingData.length > 1) {
    svg.append('g').attr('id', 'grid').selectAll('rect').data(griddingData).enter().append('rect').attr('x', d => d.x).attr('y', d => d.y).attr('width', d => d.width).attr('height', d => d.height).attr('fill', 'none').attr('stroke', '#ccc');
  }

  /*
      YOU CAN PUT HERE CODE THAT APPLIES TO ALL THE SERIES
    */

  series.each(function (d, serieIndex) {
    // make a local selection for each serie
    const selection = d3.select(this).append('g').attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')');

    // compute each serie width and height
    const serieWidth = d.width - margin.right - margin.left - extraRight;
    const serieHeight = d.height - margin.top - margin.bottom - extraTop - extraBottom;
    const stackedData = d.data[1];
    stackedData.forEach((e, i) => e.segId = `st${serieIndex}-${i}`);

    //add padding to data
    stackedData[0].map((row, rowIndex) => {
      // get the values for each vertical stack
      let vStack = stackedData.map(d => d[rowIndex]);
      let index = 0;
      vStack.sort((a, b) => d3.ascending(a.rankIndex, b.rankIndex)).forEach(e => {
        // get next value in the horizontal stack.
        // if is the last one, it is equal to itself.
        const nv = rowIndex < stackedData[0].length - 1 ? stackedData[e.originalIndex][rowIndex + 1] : e;
        e.padding = index * streamsPadding;

        // if the bar size is more than one or the next value is more than one,
        // increase the padding
        if (e[0] != e[1] || nv[0] != nv[1]) {
          index++;
        }
      });
    });
    let localDomain = [d3.min(stackedData, d => d3.min(d, d => d[0])), d3.max(stackedData, d => d3.max(d, d => d[1]))];
    const sizeScale = d3.scaleLinear().domain(useSameScale ? globalDomain : localDomain).nice().range([serieHeight, 0]);
    selection.append('g').selectAll('path').data(stackedData).join('path').attr('data-seg', e => e.segId).attr('fill', ({
      key
    }) => {
      return colorScale(key);
    }).attr('d', d3.area().curve(d3[interpolation]).x(d => xScale(d.data[0])).y0(d => sizeScale(d[0]) - d.padding).y1(d => sizeScale(d[1]) - d.padding)).append('title').text(({
      key
    }) => key);
    selection.append('g').attr('id', 'xAxis').call(createXAxis({
      xScale,
      yScale: sizeScale,
      serieHeight,
      serieWidth,
      yDomain: sizeScale.domain(),
      xTicksAuto,
      xTicksAmount,
      xTicksOuter,
      label: mapping.x.value,
      labelOffset: 15 + 12,
      showLabel: serieIndex == 0 || repeatAxesLabels,
      axisLabelStyles: styles.axisLabel,
      tickSizeOuter: 0
    }));
    if (showYAxis) {
      selection.append('g').attr('id', 'yAxis').call(createYAxis({
        yScale: sizeScale,
        yTicksAuto,
        yTicksAmount,
        yTicksOuter,
        label: null,
        showLabel: false,
        tickSizeOuter: 0
      }));
    }
    if (showSeriesLabels) {
      d3.select(this).append('text').attr('x', 4).attr('y', 4).text(d => d.data[0]).styles(styles.seriesLabel);
    }

    // add the axes titles
    selection.append('text').styles(styles.axisLabel).attr('x', 0).attr('y', -6).attr('text-anchor', 'start').attr('display', serieIndex == 0 || repeatAxesLabels ? null : 'none').text(mapping['size'].value);
    if (showLabels) {
      // if is on path, add paths to defs and then add texts
      if (labelsType == 'On path') {
        let defs = d3.select(svgNode).append('defs');
        defs.selectAll('path').data(stackedData.filter(d => d3.sum(d, e => e[1] - e[0]) > 0)).join('path').attr('id', (d, i) => 'path-' + serieIndex + '-' + i).attr('d', d3.line().curve(d3[interpolation]).x(d => xScale(d.data[0])).y(d => sizeScale((d[0] + d[1]) / 2) - d.padding));
        const labels = selection.append('g').attr('id', 'labels').selectAll('text').data(stackedData.filter(d => d3.sum(d, e => e[1] - e[0]) > 0)).join('text').attr('dy', '0.5ex').attr('class', 'label ig-label ig-onfill').attr('data-seg', d => d.segId).attr('data-priority', d => d3.max(d, e => e[1] - e[0])).style('fill', d => readableOn$8(colorScale(d.key))).append('textPath').attr('xlink:xlink:href', (d, i) => '#path-' + serieIndex + '-' + i).attr('startOffset', d => {
          // find max value
          const maxIndex = d3.maxIndex(d, e => e[1] - e[0]);
          // get x position
          d.offset = Math.round(maxIndex / d.length * 100);
          //clamp offset between 5% and 95%, return it
          return Math.min(95, Math.max(5, d.offset)) + '%';
        }).attr('alignment-baseline', 'middle').attr('text-anchor', d => d.offset > 90 ? 'end' : d.offset < 10 ? 'start' : 'middle').text(d => d.key).styles(styles.labelPrimary).style('fill', d => readableOn$8(colorScale(d.key)));
        if (showLabelsOutline) {
          labels.styles(styles.labelOutline)
          // the outline is the opposite of the name's colour, so a white name does not melt into it
          .style('stroke', d => readableOn$8(colorScale(d.key)) === '#ffffff' ? '#1b1f27' : '#ffffff');
        }
      }
      // if it is on point, find the maximum point
      if (labelsType == 'On point') {
        let labels = selection.append('g').attr('id', 'labels').selectAll('text').data(stackedData.filter(d => d3.sum(d, e => e[1] - e[0]) > 0)).join('text').attr('class', 'ig-label ig-onfill').attr('data-seg', d => d.segId).attr('data-priority', d => d3.max(d, e => e[1] - e[0])).attr('x', d => {
          // find max value index
          const maxIndex = d3.maxIndex(d, e => e[1] - e[0]);
          d.maxElement = d[maxIndex];
          // get x position
          return xScale(d.maxElement.data[0]);
        }).attr('y', d => sizeScale((d.maxElement[0] + d.maxElement[1]) / 2) - d.maxElement.padding).attr('text-anchor', d => {
          // a name at either end of the plot stays inside the figure
          const x = xScale(d.maxElement.data[0]);
          const half = textWidth$e(d.key) / 2;
          if (x + half > serieWidth + margin.right + extraRight) return 'end';
          if (x - half < -margin.left) return 'start';
          return 'middle';
        }).attr('alignment-baseline', 'middle').text(d => d.key).styles(styles.labelPrimary).style('fill', d => readableOn$8(colorScale(d.key)));
        if (showLabelsOutline) {
          labels.styles(styles.labelOutline)
          // the outline is the opposite of the name's colour, so a white name does not melt into it
          .style('stroke', d => readableOn$8(colorScale(d.key)) === '#ffffff' ? '#1b1f27' : '#ffffff');
        }
      }
    }
  });

  // names that would be written over each other: the thickest streams keep theirs
  if (showLabels && autoHideLabels) {
    hideOverlappingLabels(svgNode.querySelectorAll('#labels text'), node => +node.getAttribute('data-priority'), 2, svgNode.querySelectorAll('.tick text'));
  }

  // add legend
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    chartLegend.addColor('Colors', colorScale);
    legendLayer.call(chartLegend);
  }
}

const visualOptions$G = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 20,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 10,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  interpolation: {
    type: 'text',
    label: 'Curves type',
    default: 'curveBumpX',
    options: [{
      label: 'Basis',
      value: 'curveBasis'
    }, {
      label: 'Bump',
      value: 'curveBumpX'
    }, {
      label: 'Cardinal',
      value: 'curveCardinal'
    }, {
      label: 'Catmull–Rom',
      value: 'curveCatmullRom'
    }, {
      label: 'Linear',
      value: 'curveLinear'
    }, {
      label: 'Monotone X',
      value: 'curveMonotoneX'
    }, {
      label: 'Natural',
      value: 'curveNatural'
    }, {
      label: 'Step',
      value: 'curveStep'
    }, {
      label: 'Step After',
      value: 'curveStepAfter'
    }, {
      label: 'Step Before',
      value: 'curveStepBefore'
    }],
    group: 'chart'
  },
  streamsOffset: {
    type: 'text',
    label: 'Streams vertical alignment',
    group: 'chart',
    options: [{
      label: 'Expand',
      value: 'stackOffsetExpand'
    }, {
      label: 'Silhouette',
      value: 'stackOffsetSilhouette'
    }, {
      label: 'None',
      value: 'stackOffsetNone'
    }],
    default: 'stackOffsetNone'
  },
  streamsPadding: {
    type: 'number',
    label: 'Padding',
    default: 1,
    group: 'chart'
  },
  showYAxis: {
    type: 'boolean',
    label: 'Show Y axis',
    default: false,
    group: 'chart',
    disabled: {
      streamsOffset: 'stackOffsetSilhouette'
    }
  },
  useSameScale: {
    type: 'boolean',
    label: 'Use same scale',
    default: true,
    group: 'series'
  },
  columnsNumber: {
    type: 'number',
    label: 'Number of columns',
    default: 0,
    group: 'series'
  },
  sortSeriesBy: {
    type: 'text',
    label: 'Sort series by',
    group: 'series',
    options: [{
      label: 'Total value (descending)',
      value: 'totalDescending'
    }, {
      label: 'Total value (ascending)',
      value: 'totalAscending'
    }, {
      label: 'Name',
      value: 'name'
    }, {
      label: 'Original',
      value: 'original'
    }],
    default: 'totalDescending'
  },
  showSeriesLabels: {
    type: 'boolean',
    label: 'Show series titles',
    default: true,
    group: 'series'
  },
  showGrid: {
    type: 'boolean',
    label: 'Show series grid',
    default: false,
    group: 'series'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'streams',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  xTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on x axis',
    default: true,
    group: 'axes'
  },
  xTicksAmount: {
    type: 'number',
    label: 'Max. ticks on x axis',
    default: 1,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  xTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on x axis',
    default: false,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  yTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on y axis',
    default: true,
    group: 'axes'
  },
  yTicksAmount: {
    type: 'number',
    label: 'Max. ticks on y axis',
    default: 1,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  yTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on y axis',
    default: false,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  showLabels: {
    type: 'boolean',
    label: 'Show streams labels',
    default: true,
    group: 'Labels'
  },
  labelsType: {
    type: 'text',
    label: 'Labels position',
    group: 'Labels',
    options: ['On path', 'On point'],
    default: 'On point',
    disabled: {
      showLabels: false
    }
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'Labels',
    disabled: {
      showLabels: false
    }
  },
  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'labels',
    disabled: {
      showLabels: false
    }
  }
};

var bumpchart = {
  metadata: metadata$G,
  dimensions: dimensions$F,
  mapData: mapData$F,
  render: render$G,
  visualOptions: visualOptions$G,
  styles
};

var img$1h = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M20.5%2c34.5A8.5%2c8.5%2c0%2c1%2c1%2c29%2c26%2c8.51%2c8.51%2c0%2c0%2c1%2c20.5%2c34.5Zm0-16A7.5%2c7.5%2c0%2c1%2c0%2c28%2c26%2c7.5083%2c7.5083%2c0%2c0%2c0%2c20.5%2c18.5Z'/%3e %3cpath class='cls-1' d='M34.5%2c30A4.5%2c4.5%2c0%2c1%2c1%2c39%2c25.5%2c4.505%2c4.505%2c0%2c0%2c1%2c34.5%2c30Zm0-8A3.5%2c3.5%2c0%2c1%2c0%2c38%2c25.5%2c3.5042%2c3.5042%2c0%2c0%2c0%2c34.5%2c22Z'/%3e %3cpath class='cls-1' d='M31.5%2c46A7.5%2c7.5%2c0%2c1%2c1%2c39%2c38.5%2c7.5083%2c7.5083%2c0%2c0%2c1%2c31.5%2c46Zm0-14A6.5%2c6.5%2c0%2c1%2c0%2c38%2c38.5%2c6.5075%2c6.5075%2c0%2c0%2c0%2c31.5%2c32Z'/%3e %3cpath class='cls-1' d='M31.5%2c21A4.5%2c4.5%2c0%2c1%2c1%2c36%2c16.5%2c4.505%2c4.505%2c0%2c0%2c1%2c31.5%2c21Zm0-8A3.5%2c3.5%2c0%2c1%2c0%2c35%2c16.5%2c3.5042%2c3.5042%2c0%2c0%2c0%2c31.5%2c13Z'/%3e %3cpath class='cls-1' d='M22.5%2c17A3.5%2c3.5%2c0%2c1%2c1%2c26%2c13.5%2c3.5042%2c3.5042%2c0%2c0%2c1%2c22.5%2c17Zm0-6A2.5%2c2.5%2c0%2c1%2c0%2c25%2c13.5%2c2.5026%2c2.5026%2c0%2c0%2c0%2c22.5%2c11Z'/%3e %3c/g%3e %3cg id='primary'%3e %3cpath class='cls-2' d='M28.0933%2c47.9844a20.5%2c20.5%2c0%2c1%2c1%2c20.5-20.5A20.5233%2c20.5233%2c0%2c0%2c1%2c28.0933%2c47.9844Zm0-40a19.5%2c19.5%2c0%2c1%2c0%2c19.5%2c19.5A19.5222%2c19.5222%2c0%2c0%2c0%2c28.0933%2c7.9844Z'/%3e %3ccircle class='cls-2' cx='17.5' cy='25.5' r='3.5'/%3e %3ccircle class='cls-2' cx='24.5' cy='25.5' r='2.5'/%3e %3ccircle class='cls-2' cx='32.5' cy='25.5' r='0.5'/%3e %3ccircle class='cls-2' cx='35.5' cy='25.5' r='1.5'/%3e %3ccircle class='cls-2' cx='28' cy='38' r='2'/%3e %3ccircle class='cls-2' cx='34' cy='38' r='3'/%3e %3ccircle class='cls-2' cx='31.5' cy='16.5' r='2.5'/%3e %3ccircle class='cls-2' cx='22.5' cy='13.5' r='1.5'/%3e %3c/g%3e%3c/svg%3e";

var img$1g = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cg transform='translate(87 7)'%3e%3ccircle cx='73' cy='73' r='73' fill='none' stroke='%23BFCAD3' stroke-width='1.5'/%3e%3ccircle cx='40' cy='53.9' r='31.1' fill='none' stroke='%237F909E' stroke-width='1' stroke-dasharray='2 3'/%3e%3ccircle cx='106' cy='53.9' r='31.1' fill='none' stroke='%237F909E' stroke-width='1' stroke-dasharray='2 3'/%3e%3ccircle cx='73' cy='111.1' r='31.1' fill='none' stroke='%237F909E' stroke-width='1' stroke-dasharray='2 3'/%3e%3ccircle cx='28.1' cy='48.4' r='14.3' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='56.3' cy='48.4' r='10.1' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='46.1' cy='70.1' r='10.1' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='94.2' cy='48.4' r='14.3' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='122.4' cy='48.4' r='10.1' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='112.2' cy='70.1' r='10.1' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='61.2' cy='105.6' r='14.3' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='89.4' cy='105.6' r='10.1' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='79.1' cy='127.3' r='10.1' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3c/g%3e%3c/svg%3e";

const metadata$F = {
  name: 'Circle Packing',
  id: 'rawgraphs.circlepacking',
  thumbnail: img$1g,
  icon: img$1h,
  categories: ['hierarchies', 'proportions'],
  description: 'It displays values of leaf nodes of a hierarchical structure by using circles areas. The hierarchical structure is depicted using nested circles. A further quantitative dimension with size and a quantitative or categorical dimension with color.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/circlepacking',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-circle-packing'
};

const dimensions$E = [{
  id: 'hierarchy',
  name: 'Hierarchy',
  validTypes: ['number', 'date', 'string'],
  required: true,
  multiple: true
}, {
  id: 'size',
  name: 'Size',
  validTypes: ['number'],
  required: false,
  aggregation: true,
  aggregationDefault: 'sum'
}, {
  id: 'color',
  name: 'Color',
  validTypes: ['number', 'date', 'string'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}, {
  id: 'label',
  name: 'Label',
  validTypes: ['number', 'date', 'string'],
  required: false,
  multiple: true,
  aggregation: true,
  aggregationDefault: 'csvDistinct'
}];

const mapData$E = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);
  const labelAggregators = getDimensionAggregator('label', mapping, dataTypes, dimensions);

  // add the non-compulsory dimensions.
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  'size' in mapping ? null : mapping.size = {
    value: undefined
  };
  'label' in mapping ? null : mapping.label = {
    value: undefined
  };
  const results = [];
  d3.rollups(data, v => {
    const item = {
      hierarchy: new Map(mapping.hierarchy.value.map(d => [d, v[0][d]])),
      //get the first one since it's grouped
      size: mapping.size.value ? sizeAggregator(v.map(d => d[mapping.size.value])) : v.length,
      color: mapping.color.value ? colorAggregator(v.map(d => d[mapping.color.value])) : 'cells color',
      label: mapping.label.value ? mapping.label.value.map((label, i) => {
        return labelAggregators[i](v.map(d => d[label]));
      }) : undefined // create array of strings
    };
    results.push(item);
    return item;
  }, ...mapping.hierarchy.value.map(level => d => d[level]) // create a grouping for each level of the hierarchy
  );
  return results;
};

/*
Credits:
Inspired by https://observablehq.com/@d3/circle-packing
*/

// text colour that reads on a fill: dark on light colours, white on dark ones
function readableOn$7(color) {
  const c = d3.rgb(color);
  if (Number.isNaN(c.r)) return '#1b1f27';
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  return lum > 0.6 ? '#1b1f27' : '#ffffff';
}
function render$F(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard
    width,
    height,
    background,
    // margin
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // legend
    showLegend,
    legendWidth,
    // chart options
    padding,
    sortCirclesBy,
    // color
    colorScale,
    // labels
    showLabelsOutline,
    showHierarchyLabels,
    hierarchyLabelsStyle,
    autoHideLabels,
    labelStyles
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };

  //check if there are negative values, in case throw error
  data.forEach(d => {
    if (d.size < 0) {
      throw new Error('"Size" values cannot be negative');
    }
  });
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;

  // create the hierarchical structure
  const nest = d3.rollup(data, v => v[0], ...mapping.hierarchy.value.map(level => d => d.hierarchy.get(level)));
  const hierarchy = d3.hierarchy(nest).sum(d => d[1] instanceof Map ? 0 : d[1].size) // since maps have a .size porperty in native javascript, sum only values for leaves, and not for Maps
  .sort((a, b) => {
    if (sortCirclesBy !== 'original') {
      return d3[sortCirclesBy](a.value, b.value);
    }
  });
  const pack = data => d3.pack().size([chartWidth, chartHeight]).padding(showHierarchyLabels ? padding + 4 : padding)(hierarchy);
  const root = pack();
  root.leaves().forEach((d, i) => d.segId = 'cp' + i);
  const circle = d3.arc().innerRadius(0).outerRadius(d => d).startAngle(-Math.PI).endAngle(Math.PI);

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + margin.left + ',' + margin.top + ')').attr('id', 'viz');
  const node = svg.append('g').attr('id', 'nodes').selectAll('g').data(root.descendants()).join('g').attr('transform', d => `translate(${d.x + 1},${d.y + 1})`).attr('id', d => d.data[0]);
  node.append('path').attr('id', d => 'p_' + (d.x + d.y + d.r + d.depth + d.height)).attr('d', d => circle(d.r)).attr('fill', d => d.children ? 'none' : colorScale(d.data[1].color)).attr('stroke', d => d.children ? '#ccc' : 'none').attr('data-seg', d => d.segId || null);
  node.filter(d => !d.children);
  if (showHierarchyLabels) {
    const parents = node.filter(d => d.children);
    if (hierarchyLabelsStyle === 'onPath') {
      parents.append('text').attr('fill', 'black').attr('text-anchor', 'middle').attr('font-family', "'Arial', sans-serif").attr('font-size', 8).attr('dominant-baseline', 'middle').append('textPath').attr('href', d => '#p_' + (d.x + d.y + d.r + d.depth + d.height)).attr('startOffset', '50%').text(d => d.data[0]);
    }
    if (hierarchyLabelsStyle === 'onPoint') {
      parents.append('text').attr('fill', 'black').attr('text-anchor', 'middle').attr('font-family', "'Arial', sans-serif").attr('font-size', 8).attr('dominant-baseline', 'middle').attr('x', d => 0).attr('y', d => -d.r).text(d => d.data[0]);
    }
  }
  const labelsLayer = svg.append('g').attr('id', 'labels');

  // without a Label variable, each circle is named by its last level
  const hasLabel = !!(mapping.label && mapping.label.value && mapping.label.value.length);
  labelsLayer.selectAll('g').data(hasLabel || showLeafNames ? root.leaves() : []).join('g').attr('transform', d => `translate(${d.x + 1},${d.y + 1})`).append('text').attr('class', 'ig-label ig-onfill') // ig-onfill: the text colour follows the circle's fill
  .attr('data-seg', d => d.segId).attr('text-anchor', 'middle').attr('dominant-baseline', 'text-before-edge').selectAll('tspan').data((d, i, a) => {
    if (!hasLabel) return [d.data[0]];
    return Array.isArray(d.data[1].label) ? d.data[1].label : [d.data[1].label];
  }).join('tspan').attr('x', 0).attr('y', 0).attr('dy', (d, i) => i * 12).text((d, i) => {
    if (d && hasLabel && mapping.label.dataType[i].type === 'date') {
      return d3.timeFormat(dateFormats[mapping.label.dataType[i].dateFormat])(d);
    } else {
      return d;
    }
  }).styles((d, i) => styles[labelStyles[i]] || styles.labelPrimary);

  // the name takes the colour that reads on its circle
  labelsLayer.selectAll('text.ig-onfill').each(function (d) {
    const ink = readableOn$7(colorScale(d.data[1].color));
    d3.select(this).style('fill', ink).selectAll('tspan').style('fill', ink);
  });
  labelsLayer.selectAll('text').call(sel => {
    return sel.attr('transform', function (d) {
      const height = sel.node().getBBox().height;
      return `translate(0,${-height / 2})`;
    });
  });
  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr

    labelsLayer.selectAll('text').styles(styles.labelOutline);
  }
  if (autoHideLabels) {
    //labelsOcclusion(texts, (d) => d.r)
    labelsOcclusion(labelsLayer.selectAll('text'), d => d.r);
  }
  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value + ` [${mapping.color.config.aggregation}]`, colorScale);
    }
    // calculate the scale
    let sizeScale = d3.scaleSqrt().domain(d3.extent(hierarchy.leaves(), d => d.value)).rangeRound(d3.extent(hierarchy.leaves(), d => d.r));

    // if the maximum radius is bigger than a quarter of the legend width,
    // we must rescale it to fit in it. In this way, the maximum diameter in the legend
    // will be the half of legend width
    if (sizeScale.range()[1] > legendWidth / 4) {
      sizeScale.domain([sizeScale.invert(legendWidth / 8), sizeScale.invert(legendWidth / 4)]).rangeRound([legendWidth / 8, legendWidth / 4]);
    }
    chartLegend.addSize(mapping.size.value ? mapping.size.value + ` [${mapping.size.config.aggregation}]` : 'Number of records', sizeScale, 'circle');
    legendLayer.call(chartLegend);
  }
}

const visualOptions$F = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 20,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 20,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 20,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  padding: {
    type: 'number',
    label: 'Padding',
    default: 2,
    group: 'chart'
  },
  sortCirclesBy: {
    type: 'text',
    label: 'Sort circles by',
    group: 'chart',
    options: [{
      label: 'Size (descending)',
      value: 'descending'
    }, {
      label: 'Size (ascending)',
      value: 'ascending'
    }, {
      label: 'Original',
      value: 'original'
    }],
    default: 'descending'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  labelStyles: {
    type: 'text',
    label: 'Label',
    group: 'labels',
    options: [{
      label: 'Primary',
      value: 'labelPrimary'
    }, {
      label: 'Secondary',
      value: 'labelSecondary'
    }, {
      label: 'Italic',
      value: 'labelItalic'
    }],
    default: 'labelPrimary',
    repeatFor: 'label',
    repeatDefault: ['labelPrimary', 'labelSecondary', 'labelItalic']
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels'
  },
  showLeafNames: {
    type: 'boolean',
    label: 'Name the circles by their last level',
    default: true,
    group: 'labels'
  },
  showHierarchyLabels: {
    type: 'boolean',
    label: 'Show hierarchy labels',
    default: false,
    group: 'labels'
  },
  hierarchyLabelsStyle: {
    type: 'text',
    label: 'Hierarchy labels position',
    group: 'labels',
    options: [{
      label: 'On path',
      value: 'onPath'
    }, {
      label: 'On point',
      value: 'onPoint'
    }],
    default: 'onPoint',
    disabled: {
      showHierarchyLabels: false
    }
  },
  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'labels'
  }
};

var circlepacking = {
  metadata: metadata$F,
  dimensions: dimensions$E,
  mapData: mapData$E,
  render: render$F,
  visualOptions: visualOptions$F,
  styles
};

var img$1f = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M41.6516%2c28.2064a14.3768%2c14.3768%2c0%2c0%2c0%2c1.8318-.5658%2c13.8021%2c13.8021%2c0%2c0%2c1%2c3.9648-.9111l-.0918-.9961a14.8546%2c14.8546%2c0%2c0%2c0-4.2148.9673%2c11.1656%2c11.1656%2c0%2c0%2c1-4.5439.7993H28.9244l5.2383-8.0153c1.3173-2.0138%2c2.9708-2.1361%2c4.8861-2.2772A8.6119%2c8.6119%2c0%2c0%2c0%2c43.2666%2c16.13l-.5332-.8467a7.7182%2c7.7182%2c0%2c0%2c1-3.7578.9267%2c10.4839%2c10.4839%2c0%2c0%2c0-3.0164.5256l3.1238-4.78-.8379-.5469-3.0542%2c4.6734a10.2981%2c10.2981%2c0%2c0%2c0-.4975-2.4483%2c9.2067%2c9.2067%2c0%2c0%2c1-.4922-4.21l-.99-.1435a10.1532%2c10.1532%2c0%2c0%2c0%2c.5235%2c4.6352c.497%2c1.6958.89%2c3.0347-.4112%2c5.0244l0%2c0-5.1576%2c7.8916L22.7725%2c9.2065l-.9571.293%2c5.2226%2c17.067L13.2354%2c15.2651l-.6329.7735L26.4212%2c27.3531l-17.68-1.62-.0918.9961%2c17.6881%2c1.62L10.7061%2c37.0161l.4843.875%2c15.6851-8.6959L19.1494%2c45.3813l.9024.4307%2c7.7036-16.139%2c2.7632%2c17.6708.9882-.1543L28.7445%2c29.5241%2c40.9707%2c42.5557l.7285-.6846L29.1545%2c28.5H38.5a5.5617%2c5.5617%2c0%2c0%2c1%2c4.2354%2c1.7256%2c8.5877%2c8.5877%2c0%2c0%2c0%2c4.2519%2c2.2495l.2051-.9785a7.6392%2c7.6392%2c0%2c0%2c1-3.8037-2.0283A9.3688%2c9.3688%2c0%2c0%2c0%2c41.6516%2c28.2064Z'/%3e %3c/g%3e %3cg id='primary'%3e %3ccircle class='cls-2' cx='28' cy='28' r='1.5'/%3e %3ccircle class='cls-2' cx='38.5' cy='28' r='1.5'/%3e %3ccircle class='cls-2' cx='47.305' cy='26.2314' r='1.5'/%3e %3ccircle class='cls-2' cx='47.0898' cy='31.986' r='1.5'/%3e %3ccircle class='cls-2' cx='43.1356' cy='15.6079' r='1.5'/%3e %3ccircle class='cls-2' cx='38.6642' cy='11.6828' r='1.5'/%3e %3ccircle class='cls-2' cx='33.7062' cy='9.352' r='1.5'/%3e %3ccircle class='cls-2' cx='22.2938' cy='9.353' r='1.5'/%3e %3ccircle class='cls-2' cx='12.9193' cy='15.6517' r='1.5'/%3e %3ccircle class='cls-2' cx='8.6949' cy='26.2314' r='1.5'/%3e %3ccircle class='cls-2' cx='10.9487' cy='37.4537' r='1.5'/%3e %3ccircle class='cls-2' cx='19.6004' cy='45.5965' r='1.5'/%3e %3ccircle class='cls-2' cx='31.0127' cy='47.2664' r='1.5'/%3e %3ccircle class='cls-2' cx='41.3348' cy='42.2132' r='1.5'/%3e %3ccircle class='cls-2' cx='33.7624' cy='19.2262' r='1.5'/%3e %3ccircle class='cls-2' cx='29.6124' cy='38.376' r='1.5'/%3e %3ccircle class='cls-2' cx='35.2974' cy='35.5428' r='1.5'/%3e %3ccircle class='cls-2' cx='23.4611' cy='37.5086' r='1.5'/%3e %3ccircle class='cls-2' cx='18.7725' cy='33.0056' r='1.5'/%3e %3ccircle class='cls-2' cx='17.5583' cy='27.0434' r='1.5'/%3e %3ccircle class='cls-2' cx='19.8824' cy='21.3532' r='1.5'/%3e %3ccircle class='cls-2' cx='24.9211' cy='17.9385' r='1.5'/%3e %3c/g%3e%3c/svg%3e";

var img$1e = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cg transform='translate(160 80)'%3e%3cpath d='M0 0L23.2 -11.8' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M10.6 -23.8A26 26 0 0 1 25.4 5.4' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M10.6 -23.8L25.2 -56.6' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M23.2 -11.8L55.2 -28.1' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M25.4 5.4L60.6 12.9' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M0 0L0 26' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M16.4 20.2A26 26 0 0 1 -16.4 20.2' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M16.4 20.2L39 48.2' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M0 26L0 62' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M-16.4 20.2L-39 48.2' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M0 0L-23.2 -11.8' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M-25.4 5.4A26 26 0 0 1 -10.6 -23.8' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M-25.4 5.4L-60.6 12.9' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M-23.2 -11.8L-55.2 -28.1' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M-10.6 -23.8L-25.2 -56.6' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3ccircle cx='25.2' cy='-56.6' r='7' fill='%23136E86' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='55.2' cy='-28.1' r='7' fill='%23136E86' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='60.6' cy='12.9' r='7' fill='%23136E86' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='23.2' cy='-11.8' r='3.5' fill='%23BFCAD3' stroke='%235B7083' stroke-width='1.5'/%3e%3ccircle cx='39' cy='48.2' r='7' fill='%236CC5C0' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='0' cy='62' r='7' fill='%236CC5C0' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='-39' cy='48.2' r='7' fill='%236CC5C0' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='0' cy='26' r='3.5' fill='%23BFCAD3' stroke='%235B7083' stroke-width='1.5'/%3e%3ccircle cx='-60.6' cy='12.9' r='7' fill='%23A9B8C4' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='-55.2' cy='-28.1' r='7' fill='%23A9B8C4' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='-25.2' cy='-56.6' r='7' fill='%23A9B8C4' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='-23.2' cy='-11.8' r='3.5' fill='%23BFCAD3' stroke='%235B7083' stroke-width='1.5'/%3e%3ccircle cx='0' cy='0' r='4' fill='%235B7083'/%3e%3c/g%3e%3c/svg%3e";

const metadata$E = {
  name: 'Circular dendrogram',
  id: 'rawgraphs.circulardendrogram',
  thumbnail: img$1e,
  icon: img$1f,
  categories: ['hierarchies', 'proportions'],
  description: 'It displays hierarchically structured data with a radial tree structure, where the root node is in the center with the hierarchies moving outward. The area of nodes can be used to encode a further quantitative dimension and a quantitative or categorical dimension with color.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/circularDendrogram',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-circular-dendrogram/'
};

const dimensions$D = [{
  id: 'hierarchy',
  name: 'Hierarchy',
  validTypes: ['number', 'date', 'string'],
  required: true,
  multiple: true
}, {
  id: 'size',
  name: 'Size',
  validTypes: ['number'],
  required: false,
  aggregation: true,
  aggregationDefault: 'sum'
}, {
  id: 'color',
  name: 'Color',
  validTypes: ['number', 'date', 'string'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}, {
  id: 'label',
  name: 'Label',
  validTypes: ['number', 'date', 'string'],
  required: false,
  multiple: true,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

const mapData$D = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);
  const labelAggregators = getDimensionAggregator('label', mapping, dataTypes, dimensions);
  const results = [];
  d3.rollups(data, v => {
    const item = {
      hierarchy: new Map(mapping.hierarchy.value.map(d => [d, v[0][d]])),
      //get the first one since it's grouped
      size: mapping.size.value ? sizeAggregator(v.map(d => d[mapping.size.value])) : v.length,
      color: mapping.color.value ? colorAggregator(v.map(d => d[mapping.color.value])) : 'cells color',
      label: mapping.label.value ? mapping.label.value.map((label, i) => {
        return labelAggregators[i](v.map(d => d[label]));
      }) : undefined // create array of strings
    };
    results.push(item);
    return item;
  }, ...mapping.hierarchy.value.map(level => d => d[level]) // create a grouping for each level of the hierarchy
  );
  return results;
};

/*
Credits:
Inspired by https://observablehq.com/@d3/radial-dendrogram
*/

// width of a text in the label font, to leave room for the names of the leaves
function textWidth$d(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '10px Arial, sans-serif';
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * 5.5;
  }
}
function render$E(svgNode, data, visualOptions, mapping, originalData, styles) {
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
    label1Style,
    label2Style,
    label3Style,
    sortBy,
    // labels
    showHierarchyLabels,
    hierarchyStyle,
    labelStyles,
    showLabelsOutline,
    showLeafNames
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };

  //check if there are negative values, in case throw error
  data.forEach(d => {
    if (d.size < 0) {
      throw new Error('"Size" values cannot be negative');
    }
  });

  // without a Label variable, each leaf is named by its last level
  const hasLabel = !!(mapping.label && mapping.label.value && mapping.label.value.length);
  const lastLevel = mapping.hierarchy.value[mapping.hierarchy.value.length - 1];
  const leafNames = d => hasLabel ? Array.isArray(d.label) ? d.label : [d.label] : showLeafNames ? [d.hierarchy.get(lastLevel)] : [];
  // the names of the leaves sit beyond the last level: the plot leaves them the room
  const namesRoom = (d3.max(data, d => d3.max(leafNames(d), n => textWidth$d(n))) || 0) + maxDiameter / 2 + 10;
  const chartWidth = width - margin.left - Math.max(margin.right, 0);
  const chartHeight = height - margin.top - margin.bottom;
  const radius = d3.min([chartWidth, chartHeight]) / 2;
  const circumference = radius * 2 * Math.PI;

  // create the hierarchical structure
  const nest = d3.rollup(data, v => v[0], ...mapping.hierarchy.value.map(level => d => d.hierarchy.get(level)));
  const hierarchy = d3.hierarchy(nest)
  // since maps have also a .size porperty, sum only values for leaves, and not for Maps
  .sum(d => d[1] instanceof Map ? 0 : d[1].size)
  // sort nodes according to options
  .sort((a, b) => {
    switch (sortBy) {
      case 'Size (descending)':
        return d3.descending(a.value, b.value);
      case 'Size (ascending)':
        return d3.ascending(a.value, b.value);
      case 'Name':
        return d3.ascending(a.data[0], b.data[0]);
      default:
        return 0;
    }
  });

  // filter nodes with empty values in the hierarchy
  // @TODO check if this works also with empty values in non-leaf nodes
  hierarchy.descendants().filter(d => d.data[0] === '') // select nodes with empty key
  .forEach(d => {
    const index = d.parent.children.indexOf(d); // get its index in parent's children array
    d.parent.children.splice(index, 1); // remove it

    if (d.parent.children.length == 0) {
      // if it was the only children
      d.parent.data[1] = d.data[1]; // move its values to parent
      delete d.parent.children; // and remove the empty children array
    }
  });

  // size scale
  const sizeScale = d3.scaleSqrt().domain([0, d3.max(hierarchy.leaves(), d => d.value)]).range([0, maxDiameter / 2]);

  // get the total size
  const totalValue = d3.sum(hierarchy.leaves(), d => sizeScale(d.value) * 2);
  // compute padding
  const padding = (circumference - totalValue) / (hierarchy.leaves().length - 1);

  // dictionary to choose algorithm according to options
  const layouts = {
    'Cluster Dendogram': d3.cluster(),
    Tree: d3.tree()
  };

  // compute the layout
  const tree = nest => {
    return layouts[layout] // compute according to the options
    .size([2 * Math.PI, radius - Math.min(radius * 0.45, Math.max(60, namesRoom))]).separation((a, b) => sizeScale(a.value) + sizeScale(b.value) + padding)(hierarchy);
  };
  const root = tree();

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + width / 2 + ',' + height / 2 + ')').attr('id', 'viz');
  svg.append('g').attr('id', 'links').selectAll('path').data(root.links()).join('path').attr('d', d3.linkRadial().angle(d => d.x).radius(d => d.y)).attr('fill', 'none').attr('stroke', '#ccc');
  svg.append('g').selectAll('circle').data(root.descendants()).join('circle').attr('transform', d => `
	        rotate(${d.x * 180 / Math.PI - 90})
	        translate(${d.y},0)
	      `).attr('fill', function (d) {
    if ('children' in d) {
      // if not leaf, check if leaves has the same value
      const childrenColors = [...new Set(d.leaves().map(l => l.data[1].color))];
      return childrenColors.length == 1 ? colorScale(childrenColors[0]) : '#ccc';
    } else {
      // otherwise, if it's a leaf use its own color
      return colorScale(d.data[1].color);
    }
  }).attr('r', d => {
    if (sizeOnlyLeaves) {
      return d.children ? 5 : sizeScale(d.value);
    } else {
      return sizeScale(d.value);
    }
  });

  // add labels
  const textGroups = svg.append('g').attr('id', 'labels');
  textGroups.selectAll('g').data(root.descendants()).join('g').filter(d => showHierarchyLabels ? true : !d.children) // if showHierarchyLabels is false, hide non-leaf nodes
  .attr('transform', d => `
	        rotate(${d.x * 180 / Math.PI - 90})
	        translate(${d.y},0)
	        rotate(${d.x >= Math.PI ? 180 : 0})
	      `).append('text').attr('x', 0).attr('y', 0).attr('text-anchor', 'middle').attr('dominant-baseline', 'text-before-edge').selectAll('tspan').data(d => {
    // if the node has children
    // pass just its name in hierarhcy
    if (d.children) {
      return [{
        string: d.data[0],
        x: d.x < Math.PI === !d.children ? 6 : -6,
        align: d.x < Math.PI === !d.children ? 'start' : 'end',
        style: styles['labelSecondary'],
        hierarchy: true
      }];
    }
    // else pass the mapped labels
    else {
      const xpos = sizeScale(d.value) + 5;
      return leafNames(d.data[1]).map((e, i) => ({
        string: e,
        x: d.x < Math.PI === !d.children ? xpos : -xpos,
        align: d.x < Math.PI === !d.children ? 'start' : 'end',
        style: styles[labelStyles[i]] || styles.labelPrimary
      }));
    }
  }).join('tspan').attr('x', d => d.x).attr('y', 0).attr('dy', (d, i) => i * 12).attr('text-anchor', d => d.align)
  // .styles((d, i) => styles[labelStyles[i]])
  .styles(d => d.style).text(d => d.string);
  textGroups.selectAll('text').each(function () {
    const sel = d3.select(this);
    sel.attr('transform', function (d) {
      const height = sel.node().getBBox().height;
      return `translate(0,${-height / 2})`;
    });
  });
  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    textGroups.selectAll('text').styles(styles.labelOutline);
  }
  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    chartLegend.addSize(mapping.size.value ? mapping.size.value : 'Number of records', sizeScale, 'circle');
    legendLayer.call(chartLegend);
  }
}

const visualOptions$E = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 10,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 10,
    group: 'artboard'
  },
  maxDiameter: {
    type: 'number',
    label: 'Maximum diameter',
    default: 20,
    group: 'chart'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  layout: {
    type: 'text',
    label: 'Layout algorithm',
    group: 'chart',
    options: ['Cluster Dendogram', 'Tree'],
    default: 'Tree'
  },
  sortBy: {
    type: 'text',
    label: 'Sort nodes by',
    group: 'chart',
    options: ['Size (descending)', 'Size (ascending)', 'Name', 'Original'],
    default: 'Size (descending)'
  },
  sizeOnlyLeaves: {
    type: 'boolean',
    label: 'Size only leaf nodes',
    default: true,
    group: 'chart'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'color'
  },
  showLeafNames: {
    type: 'boolean',
    label: 'Name the leaves by their last level',
    default: true,
    group: 'labels'
  },
  showHierarchyLabels: {
    type: 'boolean',
    label: 'Show hierarchy labels',
    default: true,
    group: 'labels'
  },
  hierarchyStyle: {
    type: 'text',
    label: 'Hierarchy labels',
    group: 'labels',
    options: [{
      label: 'Primary',
      value: 'labelPrimary'
    }, {
      label: 'Secondary',
      value: 'labelSecondary'
    }, {
      label: 'Italic',
      value: 'labelItalic'
    }],
    default: 'labelPrimary'
  },
  labelStyles: {
    type: 'text',
    label: 'Label',
    group: 'labels',
    options: [{
      label: 'Primary',
      value: 'labelPrimary'
    }, {
      label: 'Secondary',
      value: 'labelSecondary'
    }, {
      label: 'Italic',
      value: 'labelItalic'
    }],
    default: 'labelPrimary',
    repeatFor: 'label',
    repeatDefault: ['labelPrimary', 'labelSecondary', 'labelItalic']
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels'
  }
};

var circularDendrogram = {
  metadata: metadata$E,
  dimensions: dimensions$D,
  mapData: mapData$D,
  render: render$E,
  visualOptions: visualOptions$E,
  styles
};

const metadata$D = {
  name: 'Color test',
  // thumbnail,
  // icon,
  category: 'Test and Debugging',
  description: 'A test for color scales',
  code: 'https://github.com/rawgraphs/raw',
  tutorial: 'https://rawgraphs.io/learning/'
};

const dimensions$C = [{
  id: 'color',
  name: 'color',
  validTypes: ['number', 'date', 'string'],
  required: true
}];

const mapData$C = {
  color: 'get'
};

// import { color } from 'd3';
// import { categoryLegend } from 'rawgraphs-core'

function render$D(svgNode, data, visualOptions, mapping, originalData) {
  const {
    width = 500,
    height = 500,
    background = '#ffffff',
    colorScale
  } = visualOptions;
  const samples = colorScale.ticks ? colorScale.ticks() : colorScale.domain();
  const sampleHeight = height / samples.length;
  const svg = d3.select(svgNode);
  const vizLayer = svg.append('g').attr('id', 'viz');
  vizLayer.selectAll('rect').data(samples).join('rect').attr('width', width).attr('height', sampleHeight).attr('y', (d, i) => i * sampleHeight).attr('stroke', '#222').attr('fill', d => {
    const col = colorScale(d);
    return col;
  });
}

const visualOptions$D = {
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'schemeCategory10'
    },
    group: 'chart'
  }
};

var colortest = {
  metadata: metadata$D,
  dimensions: dimensions$C,
  mapData: mapData$C,
  render: render$D,
  visualOptions: visualOptions$D
};

var img$1d = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M28.0254%2c19.15a5.3777%2c5.3777%2c0%2c0%2c0-1.1025-.1138%2c4.7429%2c4.7429%2c0%2c0%2c0-4.4849%2c2.9287c-.8335%2c1.8345-1.3682%2c2.5152-4.0947%2c2.9581-5.1436.1757-7.3677%2c4.0483-7.3189%2c7.811.0532%2c4.0791%2c2.811%2c8.2285%2c7.979%2c8.2661a8.2277%2c8.2277%2c0%2c0%2c0%2c8.0943-7.8311c.07-3.1079.562-3.7363%2c2.47-4.8789A5.0592%2c5.0592%2c0%2c0%2c0%2c32%2c24.0029%2c4.8548%2c4.8548%2c0%2c0%2c0%2c28.0254%2c19.15ZM24.9912%2c33.0933C24.3091%2c36.6816%2c21.9575%2c39%2c19%2c39a6.0377%2c6.0377%2c0%2c0%2c1-6-5.9873%2c6.3225%2c6.3225%2c0%2c0%2c1%2c1.9824-4.9409%2c4.8185%2c4.8185%2c0%2c0%2c1%2c4.1016-1.0645c2.6738.4566%2c4.4116%2c1.31%2c5.313%2c2.6074A4.4407%2c4.4407%2c0%2c0%2c1%2c24.9912%2c33.0933ZM27%2c27a3%2c3%2c0%2c1%2c1%2c3-3A3.0033%2c3.0033%2c0%2c0%2c1%2c27%2c27Z'/%3e %3cpath class='cls-1' d='M18.916%2c27.9927a4.7526%2c4.7526%2c0%2c0%2c0-.7978-.0694%2c3.7068%2c3.7068%2c0%2c0%2c0-2.4815.9048A5.3167%2c5.3167%2c0%2c0%2c0%2c14%2c32.9873%2c5.0429%2c5.0429%2c0%2c0%2c0%2c19%2c38c2.979%2c0%2c4.5405-2.6309%2c5.0088-5.0933a3.4386%2c3.4386%2c0%2c0%2c0-.4336-2.7216C22.8354%2c29.1191%2c21.311%2c28.4019%2c18.916%2c27.9927ZM19%2c36a3%2c3%2c0%2c1%2c1%2c3-3A3.0033%2c3.0033%2c0%2c0%2c1%2c19%2c36Z'/%3e %3cpath class='cls-1' d='M39%2c33a5%2c5%2c0%2c1%2c0%2c5%2c5A5.0059%2c5.0059%2c0%2c0%2c0%2c39%2c33Zm0%2c8a3%2c3%2c0%2c1%2c1%2c3-3A3.0033%2c3.0033%2c0%2c0%2c1%2c39%2c41Z'/%3e %3c/g%3e %3cg id='primary'%3e %3cpolygon class='cls-2' points='46.305 46.805 44.865 46.805 46.061 48 8 48 8 9.939 9.195 11.135 9.195 9.695 7.5 8 5.805 9.695 5.805 11.135 7 9.939 7 49 46.061 49 44.865 50.195 46.305 50.195 48 48.5 46.305 46.805'/%3e %3ccircle class='cls-2' cx='19' cy='33' r='2'/%3e %3ccircle class='cls-2' cx='27' cy='24' r='2'/%3e %3ccircle class='cls-2' cx='39' cy='38' r='2'/%3e %3c/g%3e%3c/svg%3e";

var img$1c = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cpath d='M137.1%2c135L139%2c134.8L141%2c134.5L143%2c134.2L145%2c133.9L147%2c133.5L149%2c133.1L149.6%2c133L151%2c132.7L153%2c132.4L155%2c131.9L157%2c131.5L158.9%2c131L159%2c131L161%2c130.5L163%2c130L165%2c129.5L166.6%2c129L167%2c128.9L169%2c128.4L171%2c127.8L173%2c127.1L173.4%2c127L175%2c126.5L177%2c125.9L179%2c125.2L179.5%2c125L181%2c124.5L183%2c123.8L185%2c123L185%2c123L187%2c122.3L189%2c121.5L190.2%2c121L191%2c120.7L193%2c119.9L195%2c119L195%2c119L197%2c118.1L199%2c117.2L199.5%2c117L201%2c116.3L203%2c115.3L203.7%2c115L205%2c114.4L207%2c113.4L207.7%2c113L209%2c112.3L211%2c111.2L211.4%2c111L213%2c110.2L215%2c109L215%2c109L217%2c107.9L218.4%2c107L219%2c106.6L221%2c105.4L221.6%2c105L223%2c104.1L224.7%2c103L225%2c102.8L227%2c101.4L227.6%2c101L229%2c100L230.4%2c99L231%2c98.6L233%2c97L233%2c97L235%2c95.4L235.5%2c95L237%2c93.8L237.9%2c93L239%2c92.1L240.2%2c91L241%2c90.2L242.3%2c89L243%2c88.3L244.3%2c87L245%2c86.3L246.2%2c85L247%2c84.1L248%2c83L249%2c81.8L249.7%2c81L251%2c79.3L251.2%2c79L252.6%2c77L253%2c76.5L254%2c75L255%2c73.2L255.2%2c73L256.2%2c71L257%2c69.4L257.2%2c69L258%2c67L258.7%2c65L259%2c64L259.3%2c63L259.7%2c61L260%2c59L260.2%2c57L260.1%2c55L260%2c53L259.6%2c51L259%2c49L259%2c48.9L258.3%2c47L257.2%2c45L257%2c44.6L256%2c43L255%2c41.7L254.4%2c41L253%2c39.5L252.5%2c39L251%2c37.7L250.1%2c37L249%2c36.2L247.2%2c35L247%2c34.9L245%2c33.7L243.7%2c33L243%2c32.7L241%2c31.7L239.2%2c31L239%2c30.9L237%2c30.2L235%2c29.5L233.1%2c29L233%2c29L231%2c28.4L229%2c28L227%2c27.5L225%2c27.2L223.8%2c27L223%2c26.9L221%2c26.6L219%2c26.3L217%2c26.1L215%2c26L213%2c25.8L211%2c25.7L209%2c25.7L207%2c25.6L205%2c25.6L203%2c25.6L201%2c25.7L199%2c25.8L197%2c25.9L195%2c26L193%2c26.1L191%2c26.3L189%2c26.5L187%2c26.7L185%2c27L184.9%2c27L183%2c27.2L181%2c27.5L179%2c27.8L177%2c28.1L175%2c28.5L173%2c28.9L172.4%2c29L171%2c29.3L169%2c29.6L167%2c30.1L165%2c30.5L163.1%2c31L163%2c31L161%2c31.5L159%2c32L157%2c32.5L155.4%2c33L155%2c33.1L153%2c33.6L151%2c34.2L149%2c34.9L148.6%2c35L147%2c35.5L145%2c36.1L143%2c36.8L142.5%2c37L141%2c37.5L139%2c38.2L137%2c39L137%2c39L135%2c39.7L133%2c40.5L131.8%2c41L131%2c41.3L129%2c42.1L127%2c43L127%2c43L125%2c43.9L123%2c44.8L122.5%2c45L121%2c45.7L119%2c46.7L118.3%2c47L117%2c47.6L115%2c48.6L114.3%2c49L113%2c49.7L111%2c50.8L110.6%2c51L109%2c51.8L107%2c53L107%2c53L105%2c54.1L103.6%2c55L103%2c55.4L101%2c56.6L100.4%2c57L99%2c57.9L97.3%2c59L97%2c59.2L95%2c60.6L94.4%2c61L93%2c62L91.6%2c63L91%2c63.4L89%2c65L89%2c65L87%2c66.6L86.5%2c67L85%2c68.2L84.1%2c69L83%2c69.9L81.8%2c71L81%2c71.8L79.7%2c73L79%2c73.7L77.7%2c75L77%2c75.7L75.8%2c77L75%2c77.9L74%2c79L73%2c80.2L72.3%2c81L71%2c82.7L70.8%2c83L69.4%2c85L69%2c85.5L68%2c87L67%2c88.8L66.8%2c89L65.8%2c91L65%2c92.6L64.8%2c93L64%2c95L63.3%2c97L63%2c98L62.7%2c99L62.3%2c101L62%2c103L61.8%2c105L61.9%2c107L62%2c109L62.4%2c111L63%2c113L63%2c113.1L63.7%2c115L64.8%2c117L65%2c117.4L66%2c119L67%2c120.3L67.6%2c121L69%2c122.5L69.5%2c123L71%2c124.3L71.9%2c125L73%2c125.8L74.8%2c127L75%2c127.1L77%2c128.3L78.3%2c129L79%2c129.3L81%2c130.3L82.8%2c131L83%2c131.1L85%2c131.8L87%2c132.5L88.9%2c133L89%2c133L91%2c133.6L93%2c134L95%2c134.5L97%2c134.8L98.2%2c135L99%2c135.1L101%2c135.4L103%2c135.7L105%2c135.9L107%2c136L109%2c136.2L111%2c136.3L113%2c136.3L115%2c136.4L117%2c136.4L119%2c136.4L121%2c136.3L123%2c136.2L125%2c136.1L127%2c136L129%2c135.9L131%2c135.7L133%2c135.5L135%2c135.3L137%2c135Z' fill='%23136E86' fill-opacity='0.34' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M132.7%2c123L133%2c123L135%2c122.9L137%2c122.7L139%2c122.5L141%2c122.3L143%2c122.1L145%2c121.8L147%2c121.5L149%2c121.2L150.1%2c121L151%2c120.8L153%2c120.5L155%2c120.1L157%2c119.6L159%2c119.2L159.7%2c119L161%2c118.7L163%2c118.2L165%2c117.6L167%2c117.1L167.2%2c117L169%2c116.5L171%2c115.9L173%2c115.2L173.6%2c115L175%2c114.5L177%2c113.8L179%2c113.1L179.2%2c113L181%2c112.3L183%2c111.5L184.3%2c111L185%2c110.7L187%2c109.9L189%2c109L189%2c109L191%2c108.1L193%2c107.1L193.2%2c107L195%2c106.1L197%2c105.1L197.2%2c105L199%2c104.1L200.9%2c103L201%2c102.9L203%2c101.8L204.4%2c101L205%2c100.6L207%2c99.4L207.6%2c99L209%2c98.1L210.6%2c97L211%2c96.7L213%2c95.3L213.4%2c95L215%2c93.8L216.1%2c93L217%2c92.3L218.5%2c91L219%2c90.6L220.8%2c89L221%2c88.9L223%2c87L223%2c87L225%2c85L225%2c85L226.8%2c83L227%2c82.8L228.5%2c81L229%2c80.3L230%2c79L231%2c77.6L231.4%2c77L232.6%2c75L233%2c74.3L233.7%2c73L234.6%2c71L235%2c69.9L235.3%2c69L235.9%2c67L236.3%2c65L236.5%2c63L236.5%2c61L236.2%2c59L235.7%2c57L235%2c55L235%2c55L233.9%2c53L233%2c51.7L232.5%2c51L231%2c49.4L230.6%2c49L229%2c47.6L228.2%2c47L227%2c46.2L225%2c45L225%2c45L223%2c44L221%2c43.1L220.7%2c43L219%2c42.4L217%2c41.7L215%2c41.2L214.3%2c41L213%2c40.7L211%2c40.3L209%2c39.9L207%2c39.6L205%2c39.4L203%2c39.2L201%2c39L200.1%2c39L199%2c38.9L197%2c38.9L195%2c38.9L193%2c38.9L191%2c38.9L189.3%2c39L189%2c39L187%2c39.1L185%2c39.3L183%2c39.5L181%2c39.7L179%2c39.9L177%2c40.2L175%2c40.5L173%2c40.8L171.9%2c41L171%2c41.2L169%2c41.5L167%2c41.9L165%2c42.4L163%2c42.8L162.3%2c43L161%2c43.3L159%2c43.8L157%2c44.4L155%2c44.9L154.8%2c45L153%2c45.5L151%2c46.1L149%2c46.8L148.4%2c47L147%2c47.5L145%2c48.2L143%2c48.9L142.8%2c49L141%2c49.7L139%2c50.5L137.7%2c51L137%2c51.3L135%2c52.1L133%2c53L133%2c53L131%2c53.9L129%2c54.9L128.8%2c55L127%2c55.9L125%2c56.9L124.8%2c57L123%2c57.9L121.1%2c59L121%2c59.1L119%2c60.2L117.6%2c61L117%2c61.4L115%2c62.6L114.4%2c63L113%2c63.9L111.4%2c65L111%2c65.3L109%2c66.7L108.6%2c67L107%2c68.2L105.9%2c69L105%2c69.7L103.5%2c71L103%2c71.4L101.2%2c73L101%2c73.1L99%2c75L99%2c75L97%2c77L97%2c77L95.2%2c79L95%2c79.2L93.5%2c81L93%2c81.7L92%2c83L91%2c84.4L90.6%2c85L89.4%2c87L89%2c87.7L88.3%2c89L87.4%2c91L87%2c92.1L86.7%2c93L86.1%2c95L85.7%2c97L85.5%2c99L85.5%2c101L85.8%2c103L86.3%2c105L87%2c107L87%2c107L88.1%2c109L89%2c110.3L89.5%2c111L91%2c112.6L91.4%2c113L93%2c114.4L93.8%2c115L95%2c115.8L97%2c117L97%2c117L99%2c118L101%2c118.9L101.3%2c119L103%2c119.6L105%2c120.3L107%2c120.8L107.7%2c121L109%2c121.3L111%2c121.7L113%2c122.1L115%2c122.4L117%2c122.6L119%2c122.8L121%2c123L121.9%2c123L123%2c123.1L125%2c123.1L127%2c123.1L129%2c123.1L131%2c123.1Z' fill='%23136E86' fill-opacity='0.49' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M154.4%2c111L155%2c110.9L157%2c110.5L159%2c110L161%2c109.5L163%2c109L163.1%2c109L165%2c108.5L167%2c107.9L169%2c107.3L169.8%2c107L171%2c106.6L173%2c105.9L175%2c105.2L175.4%2c105L177%2c104.4L179%2c103.6L180.4%2c103L181%2c102.7L183%2c101.8L184.8%2c101L185%2c100.9L187%2c99.9L188.8%2c99L189%2c98.9L191%2c97.8L192.4%2c97L193%2c96.7L195%2c95.4L195.7%2c95L197%2c94.2L198.7%2c93L199%2c92.8L201%2c91.4L201.5%2c91L203%2c89.9L204.1%2c89L205%2c88.2L206.4%2c87L207%2c86.4L208.5%2c85L209%2c84.5L210.4%2c83L211%2c82.3L212.1%2c81L213%2c79.8L213.6%2c79L214.9%2c77L215%2c76.9L216%2c75L216.9%2c73L217%2c72.8L217.6%2c71L218%2c69L218.2%2c67L218.1%2c65L217.7%2c63L217%2c61.2L216.9%2c61L215.7%2c59L215%2c58.1L214%2c57L213%2c56.1L211.5%2c55L211%2c54.7L209%2c53.5L208%2c53L207%2c52.5L205%2c51.8L203%2c51.1L202.5%2c51L201%2c50.6L199%2c50.2L197%2c49.8L195%2c49.6L193%2c49.3L191%2c49.2L189%2c49.1L187%2c49.1L185%2c49.1L183%2c49.2L181%2c49.3L179%2c49.4L177%2c49.6L175%2c49.8L173%2c50.1L171%2c50.4L169%2c50.7L167.6%2c51L167%2c51.1L165%2c51.5L163%2c52L161%2c52.5L159%2c53L158.9%2c53L157%2c53.5L155%2c54.1L153%2c54.7L152.2%2c55L151%2c55.4L149%2c56.1L147%2c56.8L146.6%2c57L145%2c57.6L143%2c58.4L141.6%2c59L141%2c59.3L139%2c60.2L137.2%2c61L137%2c61.1L135%2c62.1L133.2%2c63L133%2c63.1L131%2c64.2L129.6%2c65L129%2c65.3L127%2c66.6L126.3%2c67L125%2c67.8L123.3%2c69L123%2c69.2L121%2c70.6L120.5%2c71L119%2c72.1L117.9%2c73L117%2c73.8L115.6%2c75L115%2c75.6L113.5%2c77L113%2c77.5L111.6%2c79L111%2c79.7L109.9%2c81L109%2c82.2L108.4%2c83L107.1%2c85L107%2c85.1L106%2c87L105.1%2c89L105%2c89.3L104.4%2c91L104%2c93L103.8%2c95L103.9%2c97L104.3%2c99L105%2c100.8L105.1%2c101L106.3%2c103L107%2c103.9L108%2c105L109%2c105.9L110.5%2c107L111%2c107.3L113%2c108.5L114%2c109L115%2c109.5L117%2c110.2L119%2c110.9L119.5%2c111L121%2c111.4L123%2c111.8L125%2c112.2L127%2c112.4L129%2c112.7L131%2c112.8L133%2c112.9L135%2c112.9L137%2c112.9L139%2c112.8L141%2c112.7L143%2c112.6L145%2c112.4L147%2c112.2L149%2c111.9L151%2c111.6L153%2c111.3Z' fill='%23136E86' fill-opacity='0.64' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M158.2%2c101L159%2c100.8L161%2c100.4L163%2c99.8L165%2c99.3L165.8%2c99L167%2c98.6L169%2c97.9L171%2c97.2L171.5%2c97L173%2c96.4L175%2c95.6L176.2%2c95L177%2c94.6L179%2c93.6L180.2%2c93L181%2c92.6L183%2c91.4L183.7%2c91L185%2c90.2L186.8%2c89L187%2c88.9L189%2c87.4L189.5%2c87L191%2c85.8L191.9%2c85L193%2c83.9L193.9%2c83L195%2c81.8L195.7%2c81L197%2c79.2L197.2%2c79L198.3%2c77L199%2c75.4L199.2%2c75L199.7%2c73L199.8%2c71L199.5%2c69L199%2c67.7L198.7%2c67L197.2%2c65L197%2c64.8L195%2c63.2L194.7%2c63L193%2c62.1L191%2c61.2L190.3%2c61L189%2c60.6L187%2c60.1L185%2c59.8L183%2c59.6L181%2c59.4L179%2c59.4L177%2c59.4L175%2c59.4L173%2c59.6L171%2c59.8L169%2c60.1L167%2c60.4L165%2c60.7L163.8%2c61L163%2c61.2L161%2c61.6L159%2c62.2L157%2c62.7L156.2%2c63L155%2c63.4L153%2c64.1L151%2c64.8L150.5%2c65L149%2c65.6L147%2c66.4L145.8%2c67L145%2c67.4L143%2c68.4L141.8%2c69L141%2c69.4L139%2c70.6L138.3%2c71L137%2c71.8L135.2%2c73L135%2c73.1L133%2c74.6L132.5%2c75L131%2c76.2L130.1%2c77L129%2c78.1L128.1%2c79L127%2c80.2L126.3%2c81L125%2c82.8L124.8%2c83L123.7%2c85L123%2c86.6L122.8%2c87L122.3%2c89L122.2%2c91L122.5%2c93L123%2c94.3L123.3%2c95L124.8%2c97L125%2c97.2L127%2c98.8L127.3%2c99L129%2c99.9L131%2c100.8L131.7%2c101L133%2c101.4L135%2c101.9L137%2c102.2L139%2c102.4L141%2c102.6L143%2c102.6L145%2c102.6L147%2c102.6L149%2c102.4L151%2c102.2L153%2c101.9L155%2c101.6L157%2c101.3Z' fill='%23136E86' fill-opacity='0.79' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M161.7%2c91L163%2c90.6L165%2c90L167%2c89.2L167.6%2c89L169%2c88.3L171%2c87.4L171.7%2c87L173%2c86.2L174.9%2c85L175%2c84.9L177%2c83.3L177.4%2c83L179%2c81.3L179.2%2c81L180.6%2c79L181%2c77.8L181.3%2c77L181.3%2c75L181%2c74.2L180.4%2c73L179%2c71.8L177.7%2c71L177%2c70.7L175%2c70.1L173%2c69.8L171%2c69.7L169%2c69.7L167%2c69.8L165%2c70L163%2c70.4L161%2c70.8L160.3%2c71L159%2c71.4L157%2c72L155%2c72.8L154.4%2c73L153%2c73.7L151%2c74.6L150.3%2c75L149%2c75.8L147.1%2c77L147%2c77.1L145%2c78.7L144.6%2c79L143%2c80.7L142.8%2c81L141.4%2c83L141%2c84.2L140.7%2c85L140.7%2c87L141%2c87.8L141.6%2c89L143%2c90.2L144.3%2c91L145%2c91.3L147%2c91.9L149%2c92.2L151%2c92.3L153%2c92.3L155%2c92.2L157%2c92L159%2c91.6L161%2c91.2Z' fill='%23136E86' fill-opacity='0.94' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3ccircle cx='199.3' cy='77.2' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='164.3' cy='72.7' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='157.6' cy='93.5' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='93.6' cy='96.2' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='185.2' cy='61' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='140.1' cy='90.8' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='149.4' cy='75.4' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='163.4' cy='65.9' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='178' cy='85.1' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='203.8' cy='49.5' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='202.5' cy='84.9' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='157.6' cy='96' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='132.9' cy='79.6' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='208.8' cy='83.6' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='167.1' cy='80.5' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='201.2' cy='71.2' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='155.9' cy='64' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='166.7' cy='69.5' r='2.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3c/svg%3e";

const metadata$C = {
  name: 'Contour plot',
  id: 'rawgraphs.contourplot',
  thumbnail: img$1c,
  icon: img$1d,
  categories: ['correlations', 'distributions'],
  description: 'It shows the estimated density of point clouds, which is especially useful to avoid overplotting in large datasets.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/contourPlot',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-contour-plot/'
};

const dimensions$B = [{
  id: 'x',
  name: 'X Axis',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'y',
  name: 'Y Axis',
  validTypes: ['number', 'date'],
  required: true
}
// {
//   id: 'weight',
//   name: 'Density weight',
//   validTypes: ['number'],
//   required: false,
// },
];

const mapData$B = {
  x: 'get',
  y: 'get',
  weight: 'get'
};

function colorDomain$2(data, mapping, visualOptions) {
  const {
    width,
    height,
    bandwidth,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    xOrigin,
    yOrigin
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  if (!data) {
    return {
      domain: [],
      type: 'number'
    };
  }

  // x scale
  const xDomain = xOrigin ? [0, d3.max(data, d => d.x)] : d3.extent(data, d => d.x);
  const x = mapping.x.dataType === 'date' ? d3.scaleTime() : d3.scaleLinear();
  x.domain(xDomain).rangeRound([0, chartWidth]).nice();

  // y scale
  const yDomain = yOrigin ? [0, d3.max(data, d => d.y)] : d3.extent(data, d => d.y);
  const y = mapping.y.dataType === 'date' ? d3.scaleTime() : d3.scaleLinear();
  y.domain(yDomain).rangeRound([chartHeight, 0]).nice();
  const contours = d3Contour.contourDensity().x(d => x(d.x)).y(d => y(d.y)).size([chartWidth, chartHeight]).bandwidth(bandwidth)(data);
  const domain = contours.map(d => d.value);
  return {
    domain,
    type: 'number'
  };
}
function render$C(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    xOrigin,
    yOrigin,
    showPoints,
    dotsDiameter,
    bandwidth,
    showLegend,
    legendWidth,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    colorScale,
    showBandLabels,
    labelThresholds,
    showLabelsOutline,
    autoHideLabels,
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  // The titles of the axes used to sit over the data. The plot gives them the room the margins do not
  // have: the title of x below the ticks, the title of y above the axis.
  const extraTop = Math.max(0, (mapping['y'].value ? 18 : 0) - margin.top);
  const extraBottom = Math.max(0, 15 + (mapping['x'].value ? 16 : 0) - margin.bottom);
  const chartHeight = height - margin.top - margin.bottom - extraTop - extraBottom;

  // x scale
  const xDomain = xOrigin ? [0, d3.max(data, d => d.x)] : d3.extent(data, d => d.x);
  const x = mapping.x.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear();
  x.domain(xDomain).rangeRound([0, chartWidth]).nice();

  // y scale
  const yDomain = yOrigin ? [0, d3.max(data, d => d.y)] : d3.extent(data, d => d.y);
  const y = mapping.y.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear();
  y.domain(yDomain).rangeRound([chartHeight, 0]).nice();
  const xAxis = createXAxis({
    xScale: x,
    yScale: y,
    serieHeight: chartHeight,
    serieWidth: chartWidth,
    yDomain: y.domain(),
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    label: mapping['x'].value,
    labelOffset: 15 + 12,
    showLabel: true,
    axisLabelStyles: styles.axisLabel
  });
  const yAxis = createYAxis({
    yScale: y,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
    label: mapping['y'].value,
    labelAbove: -6,
    showLabel: true,
    axisLabelStyles: styles.axisLabel
  });
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')').attr('id', 'visualization');
  svg.append('clipPath').attr('id', 'plotClipPath').append('rect').attr('x', 0).attr('y', 0).attr('width', chartWidth).attr('height', chartHeight);
  const vizLayer = svg.append('g').attr('id', 'viz').attr('clip-path', 'url(#plotClipPath)');
  const contours = d3Contour.contourDensity().x(d => x(d.x)).y(d => y(d.y)).size([chartWidth, chartHeight]).bandwidth(bandwidth)(data);
  const contourBand = vizLayer.selectAll('g').data(contours).join('g');
  contourBand.append('path').attr('fill', d => colorScale(d.value)).attr('stroke', d => d3.lab(colorScale(d.value)).darker(1)).attr('stroke-opacity', (d, i) => i % labelThresholds === 0 ? 1 : 0.3).attr('d', d3.geoPath());
  if (showPoints) {
    vizLayer.selectAll('circle').data(data).join('circle').attr('cx', d => x(d.x)).attr('cy', d => y(d.y)).attr('fill', 'black').attr('r', dotsDiameter / 2);
  }
  const labelsLayer = svg.append('g').attr('id', 'labels');
  const axisLayer = svg.append('g').attr('id', 'axis');
  axisLayer.append('g').call(xAxis);
  axisLayer.append('g').call(yAxis);
  const steps = 40;
  if (showBandLabels) {
    // adapted from https://observablehq.com/@fil/contour-labels-svg
    contours.forEach((cont, index) => {
      if (index % labelThresholds === 0) {
        cont.coordinates.forEach(polygon => {
          polygon.forEach((ring, j) => {
            const p = ring.slice(1, Infinity),
              // best number of steps to divide ring.length
              possibilities = d3.range(steps, steps * 1.4),
              scores = possibilities.map(d => -((p.length - 1) % d)),
              n = possibilities[d3.scan(scores)],
              // best starting point: bottom for first rings, top for holes
              start = 1 + d3.scan(p.map(xy => (j === 0 ? -1 : 1) * xy[1])) % n,
              margin = 2;
            p.forEach((xy, i) => {
              if (i % n === start && xy[0] > margin && xy[0] < chartWidth - margin && xy[1] > margin && xy[1] < chartHeight - margin) {
                const a = (i - 2 + p.length) % p.length,
                  b = (i + 2) % p.length,
                  dx = p[b][0] - p[a][0],
                  dy = p[b][1] - p[a][1];
                if (dx === 0 && dy === 0) return;
                const angle = (Math.cos(Math.atan2(dy, dx)) < 0 ? Math.PI : 0) + Math.atan2(dy, dx);
                labelsLayer.append('text').attr('stroke', 'none').attr('text-anchor', 'middle').attr('dy', '0.3em').attr('transform', `translate(${xy})rotate(${angle * 180 / Math.PI})`).text(cont.value).styles(styles.labelSecondary);
                //.styles(styles.labelOutline)
              }
            });
          });
        });
      }
    });
  }
  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    labelsLayer.selectAll('text').styles(styles.labelOutline);
  }
  if (autoHideLabels) {
    labelsOcclusion(labelsLayer.selectAll('text'), (d, i) => i);
  }
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (colorScale.domain().length) {
      chartLegend.addColor('density', colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$C = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 50,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 50,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  xOrigin: {
    type: 'boolean',
    label: 'Set X origin to 0',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  yOrigin: {
    type: 'boolean',
    label: 'Set Y origin to 0',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  bandwidth: {
    type: 'number',
    label: 'Bandwidth',
    default: 20,
    step: 1,
    min: 1,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  showPoints: {
    type: 'boolean',
    label: 'Show dots on data values',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  dotsDiameter: {
    type: 'number',
    label: 'Dots diameter',
    default: 2,
    group: 'chart',
    disabled: {
      showPoints: false
    },
    requiredDimensions: ['x', 'y']
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    domain: 'colorDomain',
    default: {
      scaleType: 'sequential',
      interpolator: 'interpolateBlues'
    },
    group: 'colors',
    requiredDimensions: ['x', 'y']
  },
  showBandLabels: {
    type: 'boolean',
    label: 'Show band labels',
    default: false,
    group: 'labels',
    requiredDimensions: ['x', 'y']
  },
  labelThresholds: {
    type: 'number',
    label: 'Labels threshold steps',
    default: 5,
    step: 1,
    min: 1,
    group: 'labels',
    disabled: {
      showBandLabels: false
    },
    requiredDimensions: ['x', 'y']
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels',
    disabled: {
      showBandLabels: false
    },
    requiredDimensions: ['x', 'y']
  },
  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'labels',
    disabled: {
      showBandLabels: false
    },
    requiredDimensions: ['x', 'y']
  },
  xTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on x axis',
    default: true,
    group: 'axes'
  },
  xTicksAmount: {
    type: 'number',
    label: 'Max. ticks on x axis',
    default: 1,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  xTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on x axis',
    default: false,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  yTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on y axis',
    default: true,
    group: 'axes'
  },
  yTicksAmount: {
    type: 'number',
    label: 'Max. ticks on y axis',
    default: 1,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  yTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on y axis',
    default: false,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  }
};

var contourPlot = {
  metadata: metadata$C,
  dimensions: dimensions$B,
  mapData: mapData$B,
  render: render$C,
  visualOptions: visualOptions$C,
  styles,
  colorDomain: colorDomain$2
};

var img$1b = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M44.7314%2c23.7588l-5-11a3%2c3%2c0%2c0%2c0-5.7275%2c1.0835l-1%2c19A3%2c3%2c0%2c0%2c0%2c38.4%2c34.8l6-8A3.0018%2c3.0018%2c0%2c0%2c0%2c44.7314%2c23.7588ZM36%2c34a1%2c1%2c0%2c1%2c1%2c1-1A1.0013%2c1.0013%2c0%2c0%2c1%2c36%2c34Zm1-19a1%2c1%2c0%2c1%2c1%2c1-1A1.0013%2c1.0013%2c0%2c0%2c1%2c37%2c15Zm5%2c11a1%2c1%2c0%2c1%2c1%2c1-1A1.0013%2c1.0013%2c0%2c0%2c1%2c42%2c26Z'/%3e %3c/g%3e %3cg id='primary'%3e %3cpolygon class='cls-2' points='46.305 46.805 44.865 46.805 46.061 48 8 48 8 9.939 9.195 11.135 9.195 9.695 7.5 8 5.805 9.695 5.805 11.135 7 9.939 7 49 46.061 49 44.865 50.195 46.305 50.195 48 48.5 46.305 46.805'/%3e %3cpath class='cls-2' d='M27.8066%2c24.605a3.0043%2c3.0043%2c0%2c0%2c0-2.6308-.49l-7%2c2a3.0008%2c3.0008%2c0%2c0%2c0-2.168%2c2.6709l-1%2c14A3%2c3%2c0%2c0%2c0%2c19.8%2c45.4l8-6A2.9984%2c2.9984%2c0%2c0%2c0%2c29%2c37V27A2.9986%2c2.9986%2c0%2c0%2c0%2c27.8066%2c24.605ZM18%2c44a1%2c1%2c0%2c1%2c1%2c1-1A1.0013%2c1.0013%2c0%2c0%2c1%2c18%2c44Zm1-14a1%2c1%2c0%2c1%2c1%2c1-1A1.0013%2c1.0013%2c0%2c0%2c1%2c19%2c30Zm7%2c8a1%2c1%2c0%2c1%2c1%2c1-1A1.0013%2c1.0013%2c0%2c0%2c1%2c26%2c38Zm0-10a1%2c1%2c0%2c1%2c1%2c1-1A1.0013%2c1.0013%2c0%2c0%2c1%2c26%2c28Z'/%3e %3c/g%3e%3c/svg%3e";

var img$1a = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cpath d='M124.3 94.1L108.7 73L62.4 79.5L53.4 93.7L90.2 111.2Z' fill='%23A9B8C4' fill-opacity='0.3' stroke='%23708394' stroke-width='2.25' stroke-linejoin='round'/%3e%3ccircle cx='93.1' cy='93.7' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='101.9' cy='97' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='124.3' cy='94.1' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='53.4' cy='93.7' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='101.9' cy='89.2' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='90.2' cy='111.2' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='84.6' cy='101.5' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='108.7' cy='73' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='62.4' cy='79.5' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3cpath d='M244.9 88.3L225.3 44.7L196.1 39.8L201.9 78.4L210.8 93.4L239.2 102.5Z' fill='%23136E86' fill-opacity='0.3' stroke='%230D5468' stroke-width='2.25' stroke-linejoin='round'/%3e%3ccircle cx='208.8' cy='61.6' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='225.3' cy='44.7' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='226.5' cy='75.2' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='210.8' cy='93.4' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='244.9' cy='88.3' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='201.9' cy='78.4' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='196.1' cy='39.8' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='239.2' cy='102.5' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='200.1' cy='46' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3c/svg%3e";

const metadata$B = {
  name: 'Convex hull',
  id: 'rawgraphs.convexhull',
  thumbnail: img$1a,
  icon: img$1b,
  categories: ['correlations', 'proportions'],
  description: 'In mathematics, the convex hull is the smallest convex shape containing a set of points. Applied to a scatterplot, it is useful to identify points belonging to the same category.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/convexHull',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-convex-hulls-chart/'
};

const dimensions$A = [{
  id: 'x',
  name: 'X Axis',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'y',
  name: 'Y Axis',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'group',
  name: 'Groups',
  validTypes: ['string'],
  required: false
}, {
  id: 'label',
  name: 'Label',
  validTypes: ['number', 'date', 'string'],
  required: false,
  multiple: true
}];

const mapData$A = {
  x: 'get',
  y: 'get',
  group: 'get',
  label: 'get'
};

function render$B(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    xOrigin,
    yOrigin,
    showPoints,
    dotsDiameter,
    groupStrokeWidth,
    groupOpacity,
    showLegend,
    legendWidth,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    colorScale,
    showLabelsOutline,
    autoHideLabels,
    labelStyles,
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  // The titles of the axes used to sit over the data. The plot gives them the room the margins do not
  // have: the title of x below the ticks, the title of y above the axis.
  const extraTop = Math.max(0, (mapping['y'].value ? 18 : 0) - margin.top);
  const extraBottom = Math.max(0, 15 + (mapping['x'].value ? 16 : 0) - margin.bottom);
  const chartHeight = height - margin.top - margin.bottom - extraTop - extraBottom;

  // x scale
  const xDomain = xOrigin ? [0, d3.max(data, d => d.x)] : d3.extent(data, d => d.x);
  const x = mapping.x.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear();
  x.domain(xDomain).rangeRound([0, chartWidth]).nice();

  // y scale
  const yDomain = yOrigin ? [0, d3.max(data, d => d.y)] : d3.extent(data, d => d.y);
  const y = mapping.y.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear();
  y.domain(yDomain).rangeRound([chartHeight, 0]).nice();
  const xAxis = createXAxis({
    xScale: x,
    yScale: y,
    serieHeight: chartHeight,
    serieWidth: chartWidth,
    yDomain: y.domain(),
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    label: mapping['x'].value,
    labelOffset: 15 + 12,
    showLabel: true,
    axisLabelStyles: styles.axisLabel
  });
  const yAxis = createYAxis({
    yScale: y,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
    label: mapping['y'].value,
    labelAbove: -6,
    showLabel: true,
    axisLabelStyles: styles.axisLabel
  });
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')').attr('id', 'visualization');
  const vizLayer = svg.append('g').attr('id', 'viz');
  const hullsData = d3.groups(data, d => d.group && d.group.length ? d.group : null);
  const hulls = vizLayer.selectAll('g.hulls').data(hullsData).join('g').attr('class', 'hulls');
  hulls.append('path').attr('d', d => {
    const points = d[1].map(p => [x(p.x), y(p.y)]);
    if (points.length === 1) {
      return d3.arc()({
        innerRadius: 0,
        outerRadius: groupStrokeWidth / 2,
        startAngle: 0,
        endAngle: 360
      });
    } else if (points.length === 2) {
      return `M${points.join('L')}Z`;
    } else {
      const hull = d3.polygonHull(points);
      return `M${hull.join('L')}Z`;
    }
  }).attr('fill', d => colorScale(d[0])).attr('stroke', d => colorScale(d[0])).attr('stroke-width', d => d[1].length === 1 ? 0 : groupStrokeWidth).attr('stroke-linejoin', 'round').attr('opacity', groupOpacity).filter(d => d[1].length === 1).attr('transform', d => `translate(${x(d[1][0].x)}, ${y(d[1][0].y)})`);
  const points = hulls.append('g').selectAll('cirlce').data(d => d[1]).join('circle');
  if (showPoints) {
    points.attr('cx', d => x(d.x)).attr('cy', d => y(d.y)).attr('fill', d => {
      return colorScale(d.group);
    }).attr('r', dotsDiameter / 2);
  }
  const labelsLayer = svg.append('g').attr('id', 'labels');
  labelsLayer.selectAll('g').data(mapping.label.value ? data : []).join('g').attr('transform', d => `translate(${x(d.x)},${y(d.y)})`).append('text').attr('x', 0).attr('y', 0).attr('text-anchor', 'middle').attr('dominant-baseline', 'text-before-edge').selectAll('tspan').data(d => Array.isArray(d.label) ? d.label : [d.label]).join('tspan').attr('x', 0).attr('y', 0).attr('dy', (d, i) => i * 12).text((d, i) => {
    if (d && mapping.label.dataType[i].type === 'date') {
      return d3.timeFormat(dateFormats$1[mapping.label.dataType[i].dateFormat])(d);
    } else {
      return d;
    }
  }).styles((d, i) => styles[labelStyles[i]]);
  labelsLayer.selectAll('text').call(sel => {
    return sel.attr('transform', function (d) {
      const height = sel.node().getBBox().height;
      return `translate(0,${-height / 2})`;
    });
  });
  const axisLayer = svg.append('g').attr('id', 'axis');
  axisLayer.append('g').call(xAxis);
  axisLayer.append('g').call(yAxis);
  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    labelsLayer.selectAll('text').styles(styles.labelOutline);
  }
  if (autoHideLabels) {
    labelsOcclusion(labelsLayer.selectAll('text'), d => d.size);
  }
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.group.value) {
      chartLegend.addColor(mapping.group.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$B = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 50,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 50,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard',
    requiredDimensions: ['x', 'y', 'group']
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  xOrigin: {
    type: 'boolean',
    label: 'Set X origin to 0',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  yOrigin: {
    type: 'boolean',
    label: 'Set Y origin to 0',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  groupStrokeWidth: {
    type: 'number',
    label: 'Groups stroke width',
    default: 10,
    step: 1,
    min: 1,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  groupOpacity: {
    type: 'number',
    label: 'Fill opacity',
    default: 0.5,
    step: 0.1,
    min: 0,
    max: 1,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  showPoints: {
    type: 'boolean',
    label: 'Show dots on data values',
    default: true,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  dotsDiameter: {
    type: 'number',
    label: 'Dots diameter',
    default: 2,
    group: 'chart',
    disabled: {
      showPoints: false
    },
    requiredDimensions: ['x', 'y']
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'group',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors',
    requiredDimensions: ['x', 'y']
  },
  labelStyles: {
    type: 'text',
    label: 'Label',
    group: 'labels',
    options: [{
      label: 'Primary',
      value: 'labelPrimary'
    }, {
      label: 'Secondary',
      value: 'labelSecondary'
    }, {
      label: 'Italic',
      value: 'labelItalic'
    }],
    default: 'labelPrimary',
    repeatFor: 'label',
    repeatDefault: ['labelPrimary', 'labelSecondary', 'labelItalic'],
    requiredDimensions: ['x', 'y', 'label']
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels',
    requiredDimensions: ['x', 'y', 'label']
  },
  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'labels',
    requiredDimensions: ['x', 'y', 'label']
  },
  xTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on x axis',
    default: true,
    group: 'axes'
  },
  xTicksAmount: {
    type: 'number',
    label: 'Max. ticks on x axis',
    default: 1,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  xTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on x axis',
    default: false,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  yTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on y axis',
    default: true,
    group: 'axes'
  },
  yTicksAmount: {
    type: 'number',
    label: 'Max. ticks on y axis',
    default: 1,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  yTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on y axis',
    default: false,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  }
};

var convexHull = {
  metadata: metadata$B,
  dimensions: dimensions$A,
  mapData: mapData$A,
  render: render$B,
  visualOptions: visualOptions$B,
  styles
};

var img$19 = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M46.5%2c11V10a16.5921%2c16.5921%2c0%2c0%2c0-9.2656%2c2.5674A15.49%2c15.49%2c0%2c0%2c1%2c28.5%2c15v.5l-.0107-.5c-4.7373.1006-7.0948%2c3.48-9.3741%2c6.75C16.873%2c24.9639%2c14.7559%2c28%2c10.5%2c28v1c4.1914%2c0%2c6.31%2c4.2373%2c8.5527%2c8.7236C21.333%2c42.2842%2c23.6914%2c47%2c28.5%2c47h18V46h-18c-4.1914%2c0-6.31-4.2373-8.5527-8.7236C18.6091%2c34.6%2c17.24%2c31.8778%2c15.3685%2c30.079a17.68%2c17.68%2c0%2c0%2c1%2c3.8%2c2.7945C21.45%2c34.9023%2c23.81%2c37%2c28.5%2c37a23.7614%2c23.7614%2c0%2c0%2c1%2c8.8193%2c1.4717A25.01%2c25.01%2c0%2c0%2c0%2c46.5%2c40V39a23.88%2c23.88%2c0%2c0%2c1-8.8643-1.4766%2c31.9956%2c31.9956%2c0%2c0%2c0-3.1731-.9251c1.1684-.1783%2c2.159-.3938%2c3.1233-.6086A35.3274%2c35.3274%2c0%2c0%2c1%2c46.5%2c35V34a36.1757%2c36.1757%2c0%2c0%2c0-9.1309%2c1.0137A34.7618%2c34.7618%2c0%2c0%2c1%2c28.5%2c36c-4.31%2c0-6.4268-1.8818-8.668-3.8735A16.691%2c16.691%2c0%2c0%2c0%2c15.13%2c28.8706c1.6782-.1031%2c2.9668-.2536%2c4.2171-.4028A57.2912%2c57.2912%2c0%2c0%2c1%2c28.4922%2c28l.0078-.5V28h18V27H28.5078a59.012%2c59.012%2c0%2c0%2c0-9.28.4746c-1.3172.1573-2.6679.317-4.4952.4185%2c2.1915-1.266%2c3.7161-3.4392%2c5.2032-5.5713C22.1693%2c19.1177%2c24.28%2c16.0919%2c28.507%2c16a15.4916%2c15.4916%2c0%2c0%2c1%2c8.7274%2c2.4324A16.5921%2c16.5921%2c0%2c0%2c0%2c46.5%2c21V20a15.5584%2c15.5584%2c0%2c0%2c1-8.7793-2.4409A23.5%2c23.5%2c0%2c0%2c0%2c34.5081%2c16H46.5V15H34.5081a23.5%2c23.5%2c0%2c0%2c0%2c3.2126-1.5591A15.5584%2c15.5584%2c0%2c0%2c1%2c46.5%2c11Z'/%3e %3c/g%3e %3cg id='primary'%3e %3ccircle class='cls-2' cx='10.5' cy='28.5' r='1.5'/%3e %3ccircle class='cls-2' cx='46.5' cy='10.5' r='1.5'/%3e %3ccircle class='cls-2' cx='46.5' cy='15.5' r='1.5'/%3e %3ccircle class='cls-2' cx='46.5' cy='20.5' r='1.5'/%3e %3ccircle class='cls-2' cx='46.5' cy='27.5' r='1.5'/%3e %3ccircle class='cls-2' cx='28.5' cy='27.5' r='1.5'/%3e %3ccircle class='cls-2' cx='28.5' cy='36.5' r='1.5'/%3e %3ccircle class='cls-2' cx='28.5' cy='46.5' r='1.5'/%3e %3ccircle class='cls-2' cx='28.5' cy='15.5' r='1.5'/%3e %3ccircle class='cls-2' cx='46.5' cy='34.5' r='1.5'/%3e %3ccircle class='cls-2' cx='46.5' cy='39.5' r='1.5'/%3e %3ccircle class='cls-2' cx='46.5' cy='46.5' r='1.5'/%3e %3c/g%3e%3c/svg%3e";

var img$18 = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cg transform='translate(30 24)'%3e%3cpath d='M0%2c56C58%2c56%2c58%2c21%2c116%2c21' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M0%2c56C58%2c56%2c58%2c56%2c116%2c56' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M0%2c56C58%2c56%2c58%2c91%2c116%2c91' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M116%2c21C174%2c21%2c174%2c7%2c232%2c7' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M116%2c21C174%2c21%2c174%2c21%2c232%2c21' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M116%2c21C174%2c21%2c174%2c35%2c232%2c35' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M116%2c56C174%2c56%2c174%2c49%2c232%2c49' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M116%2c56C174%2c56%2c174%2c63%2c232%2c63' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M116%2c91C174%2c91%2c174%2c77%2c232%2c77' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M116%2c91C174%2c91%2c174%2c91%2c232%2c91' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3cpath d='M116%2c91C174%2c91%2c174%2c105%2c232%2c105' fill='none' stroke='%235B7083' stroke-width='2.5' stroke-linecap='round'/%3e%3ccircle cx='0' cy='56' r='4' fill='%235B7083'/%3e%3ccircle cx='116' cy='21' r='3.5' fill='%23BFCAD3' stroke='%235B7083' stroke-width='1.5'/%3e%3ccircle cx='116' cy='56' r='3.5' fill='%23BFCAD3' stroke='%235B7083' stroke-width='1.5'/%3e%3ccircle cx='116' cy='91' r='3.5' fill='%23BFCAD3' stroke='%235B7083' stroke-width='1.5'/%3e%3ccircle cx='232' cy='7' r='7' fill='%23136E86' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='232' cy='21' r='7' fill='%23136E86' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='232' cy='35' r='7' fill='%23136E86' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='232' cy='49' r='7' fill='%236CC5C0' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='232' cy='63' r='7' fill='%236CC5C0' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='232' cy='77' r='7' fill='%23A9B8C4' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='232' cy='91' r='7' fill='%23A9B8C4' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3ccircle cx='232' cy='105' r='7' fill='%23A9B8C4' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3c/g%3e%3c/svg%3e";

const metadata$A = {
  name: 'Linear dendrogram',
  id: 'rawgraphs.lineardendrogram',
  thumbnail: img$18,
  icon: img$19,
  categories: ['hierarchies', 'proportions'],
  description: 'It displays hierarchically structured data with a tree structure, where the root node is on the left and leaves are on the right. The size of nodes can be used to encode a further quantitative dimension with size and a quantitative or categorical dimension with color.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/dendrogram',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-linear-dendrogram/'
};

const dimensions$z = [{
  id: 'hierarchy',
  name: 'Hierarchy',
  validTypes: ['number', 'date', 'string'],
  required: true,
  multiple: true
}, {
  id: 'size',
  name: 'Size',
  validTypes: ['number'],
  required: false,
  aggregation: true,
  aggregationDefault: 'sum'
}, {
  id: 'color',
  name: 'Color',
  validTypes: ['number', 'date', 'string'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}, {
  id: 'label',
  name: 'Label',
  validTypes: ['number', 'date', 'string'],
  required: false,
  multiple: true,
  aggregation: true,
  aggregationDefault: 'csvDistinct'
}, {
  // BioChartist: the length of the branch that ends at the node the row describes
  id: 'length',
  name: 'Branch length',
  validTypes: ['number'],
  required: false,
  aggregation: true,
  aggregationDefault: 'mean'
}];

const mapData$z = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);
  const lengthAggregator = getDimensionAggregator('length', mapping, dataTypes, dimensions);
  const labelAggregators = getDimensionAggregator('label', mapping, dataTypes, dimensions);

  // add the non-compulsory dimensions.
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  'size' in mapping ? null : mapping.size = {
    value: undefined
  };
  'label' in mapping ? null : mapping.label = {
    value: undefined
  };
  'length' in mapping ? null : mapping.length = {
    value: undefined
  };
  const results = [];
  d3.rollups(data, v => {
    const item = {
      hierarchy: new Map(mapping.hierarchy.value.map(d => [d, v[0][d]])),
      //get the first one since it's grouped
      size: mapping.size.value ? sizeAggregator(v.map(d => d[mapping.size.value])) : v.length,
      color: mapping.color.value ? colorAggregator(v.map(d => d[mapping.color.value])) : 'cells color',
      // BioChartist: the branch that ends at this node (not called length: d3 would read it as children)
      branch: mapping.length.value ? lengthAggregator(v.map(d => d[mapping.length.value])) : undefined,
      label: mapping.label.value ? mapping.label.value.map((label, i) => {
        return labelAggregators[i](v.map(d => d[label]));
      }) : undefined // create array of strings
    };
    results.push(item);
    return item;
  }, ...mapping.hierarchy.value.map(level => d => d[level]) // create a grouping for each level of the hierarchy
  );
  return results;
};

// width of a text in the label font, to leave room for the names of the leaves
function textWidth$c(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '10px Arial, sans-serif';
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * 5.5;
  }
}
function render$A(svgNode, data, visualOptions, mapping, originalData, styles) {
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
    labelStyles
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };

  //check if there are negative values, in case throw error
  data.forEach(d => {
    if (d.size < 0) {
      throw new Error('"Size" values cannot be negative');
    }
  });

  // without a Label variable, each leaf is named by its last level
  const hasLabel = !!(mapping.label && mapping.label.value && mapping.label.value.length);
  const lastLevel = mapping.hierarchy.value[mapping.hierarchy.value.length - 1];
  const leafNames = d => hasLabel ? Array.isArray(d.label) ? d.label : [d.label] : showLeafNames ? [d.hierarchy.get(lastLevel)] : [];
  // the names of the leaves sit beyond the last level: the plot leaves them the room
  const namesRoom = (d3.max(data, d => d3.max(leafNames(d), n => textWidth$c(n))) || 0) + maxDiameter / 2 + 10;
  const chartWidth = width - margin.left - Math.max(margin.right, namesRoom);
  const chartHeight = height - margin.top - margin.bottom;

  // create the hierarchical structure
  const nest = d3.rollup(data, v => v[0], ...mapping.hierarchy.value.map(level => d => d.hierarchy.get(level)));
  const hierarchy = d3.hierarchy(nest)
  // since maps have also a .size porperty, sum only values for leaves, and not for Maps
  .sum(d => d[1] instanceof Map ? 0 : d[1].size)
  // sort nodes according to options
  .sort((a, b) => {
    switch (sortBy) {
      case 'Size (descending)':
        return d3.descending(a.value, b.value);
      case 'Size (ascending)':
        return d3.ascending(a.value, b.value);
      case 'Name':
        return d3.ascending(a.data[0], b.data[0]);
      default:
        return 0;
    }
  });

  // filter nodes with empty values in the hierarchy
  // @TODO check if this works also with empty values in non-leaf nodes
  hierarchy.descendants().filter(d => d.data[0] === '') // select nodes with empty key
  .forEach(d => {
    // BioChartist: a row that stops at a level describes that node (its branch length)
    if (d.data[1] && d.data[1].branch !== undefined) d.parent.ownLength = d.data[1].branch;
    const index = d.parent.children.indexOf(d); // get its index in parent's children array
    d.parent.children.splice(index, 1); // remove it

    if (d.parent.children.length == 0) {
      // if it was the only children
      d.parent.data[1] = d.data[1]; // move its values to parent
      delete d.parent.children; // and remove the empty children array
    }
  });

  // size scale
  const sizeScale = d3.scaleSqrt().domain([0, d3.max(hierarchy.leaves(), d => d.value)]).range([0, maxDiameter / 2]);

  // get the total size
  const totalValue = d3.sum(hierarchy.leaves(), d => sizeScale(d.value) * 2);
  // compute padding
  const padding = (chartHeight - totalValue) / (hierarchy.leaves().length - 1);

  // dictionary to choose algorithm according to options
  const layouts = {
    'Cluster Dendogram': d3.cluster(),
    Tree: d3.tree()
  };

  // compute the layout
  const tree = nest => {
    return layouts[layout] // compute according to the options
    .size([chartHeight, chartWidth]).separation((a, b) => sizeScale(a.value) + sizeScale(b.value) + padding)(hierarchy);
  };
  const root = tree();

  // BioChartist: branch lengths place every node at its distance from the root (a phylogram)
  const withLengths = !!branchLengths && !!(mapping.length && mapping.length.value);
  if (withLengths) {
    const own = d => {
      const v = d.children ? d.ownLength : d.data[1].branch;
      return Number.isFinite(v) && v >= 0 ? v : 1;
    };
    root.each(d => {
      d.depthLength = d.parent ? d.parent.depthLength + own(d) : 0;
    });
    const reach = d3.max(root.descendants(), d => d.depthLength) || 1;
    const lengthScale = d3.scaleLinear().domain([0, reach]).range([0, chartWidth]);
    root.each(d => {
      d.y = lengthScale(d.depthLength);
    });
  }

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + margin.left + ',' + margin.top + ')').attr('id', 'viz');
  svg.append('g').attr('id', 'links').selectAll('path').data(root.links()).join('path').attr('d', d3.linkHorizontal().x(d => d.y).y(d => d.x)).attr('fill', 'none').attr('stroke', '#ccc');
  const node = svg.append('g').attr('id', 'nodes').selectAll('g').data(root.descendants()).join('g').attr('id', d => d.data[0]).attr('transform', d => `translate(${d.y},${d.x})`);
  node.append('circle').attr('fill', function (d) {
    if ('children' in d) {
      // if not leaf, check if leaves has the same value
      const childrenColors = [...new Set(d.leaves().map(l => l.data[1].color))];
      return childrenColors.length == 1 ? colorScale(childrenColors[0]) : '#ccc';
    } else {
      // otherwise, if it's a leaf use its own color
      return colorScale(d.data[1].color);
    }
  }).attr('r', d => {
    if (sizeOnlyLeaves) {
      return d.children ? 5 : sizeScale(d.value);
    } else {
      return sizeScale(d.value);
    }
  });
  node.filter(d => showHierarchyLabels ? true : !d.children).append('text').attr('class', 'ig-label') // lets the app hide the names (see globalStyle)
  .attr('text-anchor', d => d.children ? 'end' : 'start').attr('dominant-baseline', 'text-before-edge').selectAll('tspan').data(d => {
    if (d.children) {
      return [{
        string: d.data[0],
        x: sizeOnlyLeaves ? -6 - 2 : -sizeScale(d.value) - 2,
        children: true
      }];
    } else {
      const xpos = sizeScale(d.value);
      // [d.data[0]]
      // .concat(d.data[1].label)
      // .map((d) => ({ string: d, x: xpos }))
      return leafNames(d.data[1]).map(d => ({
        string: d,
        x: xpos + 2
      }));
    }
  }).join('tspan').attr('x', d => d.x).attr('y', 0).attr('dy', (d, i) => i * 12).text(d => d.string).styles((d, i) => {
    if (d.children) {
      return styles['labelSecondary'];
    } else {
      return styles[labelStyles[i]] || styles.labelPrimary;
    }
  });
  node.selectAll('text').each(function () {
    const sel = d3.select(this);
    sel.attr('transform', function (d) {
      const height = sel.node().getBBox().height;
      return `translate(0,${-height / 2})`;
    });
  });
  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    node.selectAll('text').styles(styles.labelOutline);
  }
  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    chartLegend.addSize(mapping.size.value ? mapping.size.value : 'Number of records', sizeScale, 'circle');
    legendLayer.call(chartLegend);
  }
}

const visualOptions$A = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 150,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 10,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 10,
    group: 'artboard'
  },
  maxDiameter: {
    type: 'number',
    label: 'Max diameter',
    default: 20,
    group: 'chart'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  layout: {
    type: 'text',
    label: 'Layout algorithm',
    group: 'chart',
    options: ['Cluster Dendogram', 'Tree'],
    default: 'Tree'
  },
  sortBy: {
    type: 'text',
    label: 'Sort nodes by',
    group: 'chart',
    options: ['Size (descending)', 'Size (ascending)', 'Name', 'Original'],
    default: 'Size (descending)'
  },
  branchLengths: {
    type: 'boolean',
    label: 'Draw branch lengths',
    default: true,
    group: 'chart',
    requiredDimensions: ['length']
  },
  sizeOnlyLeaves: {
    type: 'boolean',
    label: 'Size only leaf nodes',
    default: true,
    group: 'chart'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'color'
  },
  labelStyles: {
    type: 'text',
    label: 'Label',
    group: 'labels',
    options: [{
      label: 'Primary',
      value: 'labelPrimary'
    }, {
      label: 'Secondary',
      value: 'labelSecondary'
    }, {
      label: 'Italic',
      value: 'labelItalic'
    }],
    default: 'labelPrimary',
    repeatFor: 'label',
    repeatDefault: ['labelPrimary', 'labelSecondary', 'labelItalic']
  },
  showLeafNames: {
    type: 'boolean',
    label: 'Name the leaves by their last level',
    default: true,
    group: 'labels'
  },
  showHierarchyLabels: {
    type: 'boolean',
    label: 'Show hierarchy labels',
    default: true,
    group: 'labels'
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels'
  }
};

var dendrogram = {
  metadata: metadata$A,
  dimensions: dimensions$z,
  mapData: mapData$z,
  render: render$A,
  visualOptions: visualOptions$A,
  styles
};

var img$17 = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3crect class='cls-1' x='34' y='20' width='8' height='4'/%3e %3crect class='cls-1' x='14' y='30' width='22' height='4'/%3e %3crect class='cls-1' x='22' y='35' width='10' height='4'/%3e %3crect class='cls-1' x='28' y='40' width='17' height='4'/%3e %3c/g%3e %3cg id='primary'%3e %3cpolygon class='cls-2' points='46.305 46.805 44.865 46.805 46.061 48 7.5 48 7.5 49 46.061 49 44.865 50.195 46.305 50.195 48 48.5 46.305 46.805'/%3e %3crect class='cls-2' x='8' y='10' width='10' height='4'/%3e %3crect class='cls-2' x='8' y='25' width='6' height='4'/%3e %3crect class='cls-2' x='18' y='15' width='18' height='4'/%3e %3crect class='cls-2' x='30' y='20' width='3' height='4'/%3e %3crect class='cls-2' x='33' y='35' width='7' height='4'/%3e %3c/g%3e%3c/svg%3e";

var img$16 = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='78.4' y1='16' x2='78.4' y2='144' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='132.8' y1='16' x2='132.8' y2='144' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='187.2' y1='16' x2='187.2' y2='144' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='241.6' y1='16' x2='241.6' y2='144' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3crect x='34.9' y='20' width='70.7' height='10.3' rx='5.142857142857142' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='78.4' y='38.3' width='87' height='10.3' rx='5.142857142857142' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='116.5' y='56.6' width='38.1' height='10.3' rx='5.142857142857142' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='149.1' y='74.9' width='108.8' height='10.3' rx='5.142857142857142' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='187.2' y='93.1' width='92.5' height='10.3' rx='5.142857142857142' fill='%231C3D57' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='51.2' y='111.4' width='76.2' height='10.3' rx='5.142857142857142' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='160' y='129.7' width='59.8' height='10.3' rx='5.142857142857142' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3c/svg%3e";

const metadata$z = {
  name: 'Gantt chart',
  id: 'rawgraphs.ganttchart',
  thumbnail: img$16,
  icon: img$17,
  categories: ['time series', 'correlations'],
  description: 'A Gantt chart is a type of bar chart, developed by Henry Gantt in the 1910s, that illustrates a project schedule. Gantt charts illustrate the start and finish dates of the terminal elements and summary elements of a project.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/ganttChart',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-gantt-chart/'
};

const dimensions$y = [{
  id: 'startDate',
  name: 'Start date',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'endDate',
  name: 'End Date',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'group',
  name: 'Groups',
  validTypes: ['string'],
  required: false
}, {
  id: 'color',
  name: 'Color',
  validTypes: ['string'],
  required: false
}];

const mapData$y = {
  startDate: 'get',
  endDate: 'get',
  group: 'get',
  color: 'get'
};

const normalizeDateTypes = mapping => {
  const type = mapping.startDate.dataType.type;
  if (type !== mapping.endDate.dataType.type) {
    throw new Error('startDate and endDate must have the same data type');
  }
  return type;
};
const intervalsOverlap = (item, levelItems = [], type) => {
  // Return true if the interval overlaps with any item in the given level.
  return levelItems.some(existing => {
    if (type === 'date') {
      const s = item.startDate.getTime();
      const e = item.endDate.getTime();
      const es = existing.startDate.getTime();
      const ee = existing.endDate.getTime();
      return s > es && s < ee || e > es && e < ee || s < es && e > ee;
    }
    if (type === 'number') {
      const s = item.startDate;
      const e = item.endDate;
      const es = existing.startDate;
      const ee = existing.endDate;
      return s > es && s < ee || e > es && e < ee || s < es && e > ee;
    }
    throw new Error('startDate and endDate must be numbers or dates');
  });
};
const sortGroups = (groups, sortGroupsBy) => {
  if (!sortGroupsBy) return;
  if (sortGroupsBy === 'group') {
    groups.sort((a, b) => d3.ascending(a[0], b[0]));
    return;
  }
  groups.sort((a, b) => d3[sortGroupsBy](a[1][0].startDate, b[1][0].startDate));
};
const layoutGroups = (data, mapping, sortGroupsBy) => {
  const type = normalizeDateTypes(mapping);
  const groups = d3.rollups(data, values => {
    values.sort((a, b) => d3.ascending(a.startDate, b.startDate));
    const levels = [];
    values.forEach(item => {
      let levelIndex = 0;
      while (intervalsOverlap(item, levels[levelIndex], type)) levelIndex++;
      if (!levels[levelIndex]) levels[levelIndex] = [];
      levels[levelIndex].push({
        level: levelIndex,
        ...item
      });
    });
    return levels.flat();
  }, d => d.group && d.group.length ? d.group : null);
  sortGroups(groups, sortGroupsBy);

  // compute cumulative offsets for vertical positioning
  let offset = 0;
  groups.forEach(group => {
    group.offset = offset;
    offset += d3.max(group[1], d => d.level + 1);
  });
  return groups;
};

// width of a text in the axis font, to leave room for the names of the groups
function textWidth$b(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '10px Arial, sans-serif';
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * 5.5;
  }
}
function render$z(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    sortGroupsBy,
    showLegend,
    legendWidth,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    barPadding,
    colorScale,
    alignLabels,
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    xAxisPosition
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const groups = layoutGroups(data, mapping, sortGroupsBy);

  // The names of the groups stand on the left (unless they follow the bars) and the title of the
  // x axis goes below the ticks: the plot gives them the room the margins do not have.
  const widestName = alignLabels ? 0 : d3.max(groups, g => textWidth$b(g[0])) || 0;
  const extraLeft = Math.max(0, widestName + 10 - margin.left);
  const extraBottom = xAxisPosition === 'top' ? 0 : Math.max(0, 15 + (mapping.startDate.value ? 16 : 0) - margin.bottom);
  const chartWidth = width - margin.left - extraLeft - margin.right;
  const chartHeight = height - margin.top - margin.bottom - extraBottom;

  // x scale
  const xMin = d3.min(data, d => d.startDate);
  const xMax = d3.max(data, d => d.endDate);
  const x = mapping.startDate.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear();
  x.domain([xMin, xMax]).rangeRound([0, chartWidth]).nice();
  const lines = d3.sum(groups, g => d3.max(g[1], d => d.level + 1));
  const heightScale = d3.scaleBand().domain(d3.range(lines)).range([0, chartHeight]).paddingInner(barPadding).paddingOuter(barPadding / 2).align(1);
  const lineHeight = heightScale.bandwidth();
  const lineStep = heightScale.step();
  const xAxis = createXAxis({
    xScale: x,
    yScale: d3.scaleLinear().domain([0, 1]).range([0, chartHeight]),
    serieHeight: chartHeight,
    serieWidth: chartWidth,
    yDomain: [0, 1],
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    label: mapping.startDate.value,
    labelOffset: 15 + 12,
    showLabel: true,
    axisLabelStyles: styles.axisLabel,
    tickSizeOuter: 0,
    position: xAxisPosition
  });
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + (margin.left + extraLeft) + ',' + margin.top + ')').attr('id', 'visualization');
  const axisLayer = svg.append('g').attr('id', 'axis');
  axisLayer.append('g').call(xAxis);
  const vizLayer = svg.append('g').attr('id', 'viz');
  const groupsG = vizLayer.selectAll('g').data(groups).join('g').attr('id', d => d[0]).attr('transform', d => `translate(0,${d.offset * lineStep})`);
  groupsG.append('text').attr('x', d => alignLabels ? x(d[1][0].startDate) - 4 : -4).attr('y', lineStep / 2).attr('text-anchor', 'end').attr('dominant-baseline', 'middle').text(d => d[0]).styles(styles.labelSecondary);
  groupsG.selectAll('rect').data(d => d[1]).join('rect').attr('x', d => x(d.startDate)).attr('y', d => lineStep * d.level + (lineStep - lineHeight) / 2).attr('width', d => d3.max([1, x(d.endDate) - x(d.startDate)])).attr('height', lineHeight).attr('fill', d => colorScale(d.color));
  groupsG.append('line').attr('x1', 0).attr('y1', 0).attr('x2', chartWidth).attr('y2', 0).styles(styles.axisLine);
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$z = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 50,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 50,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  sortGroupsBy: {
    type: 'text',
    label: 'Sort groups by',
    group: 'chart',
    options: [{
      label: 'Original',
      value: ''
    }, {
      label: 'Start date (ascending)',
      value: 'ascending'
    }, {
      label: 'Start date (descending)',
      value: 'descending'
    }, {
      label: 'Name',
      value: 'group'
    }],
    default: ''
  },
  barPadding: {
    type: 'number',
    label: 'Padding (%)',
    default: 0,
    group: 'chart',
    step: 0.1,
    min: 0,
    max: 1
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  alignLabels: {
    type: 'boolean',
    label: 'Labels position',
    default: false,
    group: 'labels'
  },
  xTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on x axis',
    default: true,
    group: 'axes'
  },
  xTicksAmount: {
    type: 'number',
    label: 'Max. ticks on x axis',
    default: 1,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  xTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on x axis',
    default: false,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  xAxisPosition: {
    type: 'text',
    label: 'X axis position',
    options: ['bottom', 'top'],
    default: 'bottom',
    group: 'axes'
  }
};

var ganttChart = {
  metadata: metadata$z,
  dimensions: dimensions$y,
  mapData: mapData$y,
  render: render$z,
  visualOptions: visualOptions$z,
  styles
};

var img$15 = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M25%2c19.79l-6.5-3.7143L12%2c19.79v7.42l6.5%2c3.7143L25%2c27.21ZM17%2c20a1%2c1%2c0%2c1%2c1%2c1-1A1%2c1%2c0%2c0%2c1%2c17%2c20Z'/%3e %3cpath class='cls-1' d='M9%2c29.5043V41.4957l2.5%2c1.4286L18%2c39.21V31.79l-6.5-3.7143ZM16%2c35a1%2c1%2c0%2c1%2c1-1%2c1A1%2c1%2c0%2c0%2c1%2c16%2c35Z'/%3e %3cpath class='cls-1' d='M26%2c43.79V47H39V43.79l-6.5-3.7143ZM34%2c43a1%2c1%2c0%2c1%2c1-1%2c1A1%2c1%2c0%2c0%2c1%2c34%2c43Z'/%3e %3c/g%3e %3cg id='primary'%3e %3cpolygon class='cls-2' points='46.305 46.805 44.865 46.805 46.061 48 8 48 8 9.939 9.195 11.135 9.195 9.695 7.5 8 5.805 9.695 5.805 11.135 7 9.939 7 49 46.061 49 44.865 50.195 46.305 50.195 48 48.5 46.305 46.805'/%3e %3cpath class='cls-2' d='M32%2c31.79l-6.5-3.7143L19%2c31.79v7.42l6.5%2c3.7143L32%2c39.21ZM21%2c33a1%2c1%2c0%2c1%2c1%2c1%2c1A1%2c1%2c0%2c0%2c1%2c21%2c33Zm2%2c6a1%2c1%2c0%2c1%2c1%2c1-1A1%2c1%2c0%2c0%2c1%2c23%2c39Zm3-5a1%2c1%2c0%2c1%2c1%2c1%2c1A1%2c1%2c0%2c0%2c1%2c26%2c34Zm2%2c6a1%2c1%2c0%2c1%2c1%2c1-1A1%2c1%2c0%2c0%2c1%2c28%2c40Z'/%3e %3cpath class='cls-2' d='M32.5%2c16.0757%2c26%2c19.79v7.42l6.5%2c3.7143L39%2c27.21V19.79ZM28%2c22a1%2c1%2c0%2c1%2c1%2c1-1A1%2c1%2c0%2c0%2c1%2c28%2c22Zm5%2c0a1%2c1%2c0%2c1%2c1%2c1-1A1%2c1%2c0%2c0%2c1%2c33%2c22Zm3%2c5a1%2c1%2c0%2c1%2c1%2c1-1A1%2c1%2c0%2c0%2c1%2c36%2c27Z'/%3e %3c/g%3e%3c/svg%3e";

var img$14 = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cpath d='M94 41.9L82.1 48.8L70.1 41.9L70.1 28.1L82.1 21.2L94 28.1Z' fill='%236CC5C0' fill-opacity='0.41'/%3e%3cpath d='M120 41.9L108 48.8L96.1 41.9L96.1 28.1L108 21.2L120 28.1Z' fill='%236CC5C0' fill-opacity='0.46'/%3e%3cpath d='M146 41.9L134 48.8L122.1 41.9L122.1 28.1L134 21.2L146 28.1Z' fill='%236CC5C0' fill-opacity='0.57'/%3e%3cpath d='M172 41.9L160 48.8L148 41.9L148 28.1L160 21.2L172 28.1Z' fill='%236CC5C0' fill-opacity='0.55'/%3e%3cpath d='M197.9 41.9L186 48.8L174 41.9L174 28.1L186 21.2L197.9 28.1Z' fill='%236CC5C0' fill-opacity='0.51'/%3e%3cpath d='M223.9 41.9L212 48.8L200 41.9L200 28.1L212 21.2L223.9 28.1Z' fill='%236CC5C0' fill-opacity='0.42'/%3e%3cpath d='M249.9 41.9L237.9 48.8L226 41.9L226 28.1L237.9 21.2L249.9 28.1Z' fill='%236CC5C0' fill-opacity='0.35'/%3e%3cpath d='M55 64.4L43.1 71.3L31.1 64.4L31.1 50.6L43.1 43.7L55 50.6Z' fill='%236CC5C0' fill-opacity='0.36'/%3e%3cpath d='M81 64.4L69.1 71.3L57.1 64.4L57.1 50.6L69.1 43.7L81 50.6Z' fill='%236CC5C0' fill-opacity='0.50'/%3e%3cpath d='M107 64.4L95 71.3L83.1 64.4L83.1 50.6L95 43.7L107 50.6Z' fill='%236CC5C0' fill-opacity='0.62'/%3e%3cpath d='M133 64.4L121 71.3L109.1 64.4L109.1 50.6L121 43.7L133 50.6Z' fill='%236CC5C0' fill-opacity='0.78'/%3e%3cpath d='M159 64.4L147 71.3L135.1 64.4L135.1 50.6L147 43.7L159 50.6Z' fill='%236CC5C0' fill-opacity='0.86'/%3e%3cpath d='M184.9 64.4L173 71.3L161 64.4L161 50.6L173 43.7L184.9 50.6Z' fill='%236CC5C0' fill-opacity='0.74'/%3e%3cpath d='M210.9 64.4L199 71.3L187 64.4L187 50.6L199 43.7L210.9 50.6Z' fill='%236CC5C0' fill-opacity='0.67'/%3e%3cpath d='M236.9 64.4L225 71.3L213 64.4L213 50.6L225 43.7L236.9 50.6Z' fill='%236CC5C0' fill-opacity='0.50'/%3e%3cpath d='M262.9 64.4L250.9 71.3L239 64.4L239 50.6L250.9 43.7L262.9 50.6Z' fill='%236CC5C0' fill-opacity='0.40'/%3e%3cpath d='M42 86.9L30.1 93.8L18.1 86.9L18.1 73.1L30.1 66.2L42 73.1Z' fill='%236CC5C0' fill-opacity='0.36'/%3e%3cpath d='M68 86.9L56.1 93.8L44.1 86.9L44.1 73.1L56.1 66.2L68 73.1Z' fill='%236CC5C0' fill-opacity='0.46'/%3e%3cpath d='M94 86.9L82.1 93.8L70.1 86.9L70.1 73.1L82.1 66.2L94 73.1Z' fill='%236CC5C0' fill-opacity='0.56'/%3e%3cpath d='M120 86.9L108 93.8L96.1 86.9L96.1 73.1L108 66.2L120 73.1Z' fill='%236CC5C0' fill-opacity='0.83'/%3e%3cpath d='M146 86.9L134 93.8L122.1 86.9L122.1 73.1L134 66.2L146 73.1Z' fill='%236CC5C0' fill-opacity='0.85'/%3e%3cpath d='M172 86.9L160 93.8L148 86.9L148 73.1L160 66.2L172 73.1Z' fill='%236CC5C0' fill-opacity='0.98'/%3e%3cpath d='M197.9 86.9L186 93.8L174 86.9L174 73.1L186 66.2L197.9 73.1Z' fill='%236CC5C0' fill-opacity='0.84'/%3e%3cpath d='M223.9 86.9L212 93.8L200 86.9L200 73.1L212 66.2L223.9 73.1Z' fill='%236CC5C0' fill-opacity='0.64'/%3e%3cpath d='M249.9 86.9L237.9 93.8L226 86.9L226 73.1L237.9 66.2L249.9 73.1Z' fill='%236CC5C0' fill-opacity='0.50'/%3e%3cpath d='M275.9 86.9L263.9 93.8L252 86.9L252 73.1L263.9 66.2L275.9 73.1Z' fill='%236CC5C0' fill-opacity='0.36'/%3e%3cpath d='M55 109.4L43.1 116.3L31.1 109.4L31.1 95.6L43.1 88.7L55 95.6Z' fill='%236CC5C0' fill-opacity='0.37'/%3e%3cpath d='M81 109.4L69.1 116.3L57.1 109.4L57.1 95.6L69.1 88.7L81 95.6Z' fill='%236CC5C0' fill-opacity='0.43'/%3e%3cpath d='M107 109.4L95 116.3L83.1 109.4L83.1 95.6L95 88.7L107 95.6Z' fill='%236CC5C0' fill-opacity='0.54'/%3e%3cpath d='M133 109.4L121 116.3L109.1 109.4L109.1 95.6L121 88.7L133 95.6Z' fill='%236CC5C0' fill-opacity='0.70'/%3e%3cpath d='M159 109.4L147 116.3L135.1 109.4L135.1 95.6L147 88.7L159 95.6Z' fill='%236CC5C0' fill-opacity='0.81'/%3e%3cpath d='M184.9 109.4L173 116.3L161 109.4L161 95.6L173 88.7L184.9 95.6Z' fill='%236CC5C0' fill-opacity='0.74'/%3e%3cpath d='M210.9 109.4L199 116.3L187 109.4L187 95.6L199 88.7L210.9 95.6Z' fill='%236CC5C0' fill-opacity='0.64'/%3e%3cpath d='M236.9 109.4L225 116.3L213 109.4L213 95.6L225 88.7L236.9 95.6Z' fill='%236CC5C0' fill-opacity='0.51'/%3e%3cpath d='M262.9 109.4L250.9 116.3L239 109.4L239 95.6L250.9 88.7L262.9 95.6Z' fill='%236CC5C0' fill-opacity='0.39'/%3e%3cpath d='M94 131.9L82.1 138.8L70.1 131.9L70.1 118.1L82.1 111.2L94 118.1Z' fill='%236CC5C0' fill-opacity='0.39'/%3e%3cpath d='M120 131.9L108 138.8L96.1 131.9L96.1 118.1L108 111.2L120 118.1Z' fill='%236CC5C0' fill-opacity='0.48'/%3e%3cpath d='M146 131.9L134 138.8L122.1 131.9L122.1 118.1L134 111.2L146 118.1Z' fill='%236CC5C0' fill-opacity='0.50'/%3e%3cpath d='M172 131.9L160 138.8L148 131.9L148 118.1L160 111.2L172 118.1Z' fill='%236CC5C0' fill-opacity='0.51'/%3e%3cpath d='M197.9 131.9L186 138.8L174 131.9L174 118.1L186 111.2L197.9 118.1Z' fill='%236CC5C0' fill-opacity='0.47'/%3e%3cpath d='M223.9 131.9L212 138.8L200 131.9L200 118.1L212 111.2L223.9 118.1Z' fill='%236CC5C0' fill-opacity='0.41'/%3e%3cpath d='M249.9 131.9L237.9 138.8L226 131.9L226 118.1L237.9 111.2L249.9 118.1Z' fill='%236CC5C0' fill-opacity='0.35'/%3e%3c/svg%3e";

const metadata$y = {
  name: 'Hexagonal binning',
  id: 'rawgraphs.hexagonalbinning',
  thumbnail: img$14,
  icon: img$15,
  categories: ['correlations', 'distributions'],
  description: 'Hexagonal Binning is a way to manage the problem of having too many points that start to overlap. Hexagonal binning plots density, rather than points. Points are binned into gridded hexagons and distribution (the number of points per hexagon) is displayed using either the color or the area of the hexagons.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/hexagonalBinning',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-an-hexagonal-binning/'
};

const dimensions$x = [{
  id: 'x',
  name: 'X Axis',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'y',
  name: 'Y Axis',
  validTypes: ['number', 'date'],
  required: true
}];

const mapData$x = {
  x: 'get',
  y: 'get'
};

function colorDomain$1(data, mapping, visualOptions) {
  const {
    width,
    height,
    diameter,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    xOrigin,
    yOrigin
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  if (!data) {
    return {
      domain: [],
      type: 'number'
    };
  }

  // x scale
  const xDomain = xOrigin ? [0, d3.max(data, d => d.x)] : d3.extent(data, d => d.x);
  const x = mapping.x.dataType === 'date' ? d3.scaleTime() : d3.scaleLinear();
  x.domain(xDomain).rangeRound([0, chartWidth]).nice();

  // y scale
  const yDomain = yOrigin ? [0, d3.max(data, d => d.y)] : d3.extent(data, d => d.y);
  const y = mapping.y.dataType === 'date' ? d3.scaleTime() : d3.scaleLinear();
  y.domain(yDomain).rangeRound([chartHeight, 0]).nice();
  const hexbin = d3Hexbin.hexbin().x(d => x(d.x)).y(d => y(d.y)).radius(diameter / 2).extent([[margin.left, margin.top], [chartWidth, chartHeight]]);
  const bins = hexbin(data);
  const domain = bins.map(d => d.length);
  return {
    domain,
    type: 'number'
  };
}

// text colour that reads on a fill: dark on light colours, white on dark ones
function readableOn$6(color) {
  const c = d3.rgb(color);
  if (Number.isNaN(c.r)) return '#1b1f27';
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  return lum > 0.6 ? '#1b1f27' : '#ffffff';
}
function render$y(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    xOrigin,
    yOrigin,
    diameter,
    weightSize,
    showPoints,
    dotsDiameter,
    showLegend,
    legendWidth,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    colorScale,
    showCountLabels,
    showLabelsOutline,
    autoHideLabels,
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  // The titles of the axes used to sit over the data. The plot gives them the room the margins do not
  // have: the title of x below the ticks, the title of y above the axis.
  const extraTop = Math.max(0, (mapping['y'].value ? 18 : 0) - margin.top);
  const extraBottom = Math.max(0, 15 + (mapping['x'].value ? 16 : 0) - margin.bottom);
  const chartHeight = height - margin.top - margin.bottom - extraTop - extraBottom;

  // x scale
  const xDomain = xOrigin ? [0, d3.max(data, d => d.x)] : d3.extent(data, d => d.x);
  const x = mapping.x.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear();
  x.domain(xDomain).rangeRound([0, chartWidth]).nice();

  // y scale
  const yDomain = yOrigin ? [0, d3.max(data, d => d.y)] : d3.extent(data, d => d.y);
  const y = mapping.y.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear();
  y.domain(yDomain).rangeRound([chartHeight, 0]).nice();
  const xAxis = createXAxis({
    xScale: x,
    yScale: y,
    serieHeight: chartHeight,
    serieWidth: chartWidth,
    yDomain: y.domain(),
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    label: mapping['x'].value,
    labelOffset: 15 + 12,
    showLabel: true,
    axisLabelStyles: styles.axisLabel
  });
  const yAxis = createYAxis({
    yScale: y,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
    label: mapping['y'].value,
    labelAbove: -6,
    showLabel: true,
    axisLabelStyles: styles.axisLabel
  });
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')').attr('id', 'visualization');
  const axisLayer = svg.append('g').attr('id', 'axis');
  axisLayer.append('g').call(xAxis);
  axisLayer.append('g').call(yAxis);
  const vizLayer = svg.append('g').attr('id', 'viz');
  const hexbin = d3Hexbin.hexbin().x(d => x(d.x)).y(d => y(d.y)).radius(diameter / 2).extent([[margin.left, margin.top], [chartWidth, chartHeight]]);
  const bins = hexbin(data);
  const size = d3.scaleSqrt().domain([0, d3.max(bins, d => d.length)]).rangeRound([weightSize ? 0 : diameter / 2, diameter / 2]);
  const hex = vizLayer.selectAll('g').data(bins).join('g');
  hex.append('path').attr('d', d => hexbin.hexagon(size(d.length))).attr('data-seg', (d, i) => 'hx' + i).attr('transform', d => `translate(${d.x},${d.y})`).attr('fill', d => colorScale(d.length)).attr('stroke', 'white');
  if (showPoints) {
    hex.selectAll('circle').data(d => d).join('circle').attr('cx', d => x(d.x)).attr('cy', d => y(d.y)).attr('fill', 'black').attr('r', dotsDiameter / 2);
  }
  if (showCountLabels) {
    hex.append('text').attr('class', 'ig-onfill') // the text colour follows the hexagon's fill
    .attr('data-seg', (d, i) => 'hx' + i).attr('text-anchor', 'middle').attr('dominant-baseline', 'middle').attr('x', d => d.x).attr('y', d => d.y).text(d => d.length).styles(styles.labelSecondary).style('fill', d => readableOn$6(colorScale(d.length)));
  }
  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    hex.selectAll('text').styles(styles.labelOutline);
  }
  if (autoHideLabels) {
    labelsOcclusion(hex.selectAll('text'), d => d.length);
  }
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (colorScale.domain().length) {
      chartLegend.addColor('count', colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$y = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 50,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 50,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    },
    requiredDimensions: ['x', 'y']
  },
  xOrigin: {
    type: 'boolean',
    label: 'Set X origin to 0',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  yOrigin: {
    type: 'boolean',
    label: 'Set Y origin to 0',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  diameter: {
    type: 'number',
    label: 'Bin diameter',
    default: 8,
    step: 1,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  weightSize: {
    type: 'boolean',
    label: 'Scale hexagons area',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  showPoints: {
    type: 'boolean',
    label: 'Show dots on data values',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  dotsDiameter: {
    type: 'number',
    label: 'Dots diameter',
    default: 2,
    group: 'chart',
    disabled: {
      showPoints: false
    },
    requiredDimensions: ['x', 'y']
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    //dimension: 'color',
    domain: 'colorDomain',
    default: {
      scaleType: 'sequential',
      interpolator: 'interpolateBlues'
    },
    group: 'colors',
    requiredDimensions: ['x', 'y']
  },
  showCountLabels: {
    type: 'boolean',
    label: 'Show count labels',
    default: false,
    group: 'labels',
    requiredDimensions: ['x', 'y']
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels',
    requiredDimensions: ['x', 'y']
  },
  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'labels',
    requiredDimensions: ['x', 'y']
  },
  xTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on x axis',
    default: true,
    group: 'axes'
  },
  xTicksAmount: {
    type: 'number',
    label: 'Max. ticks on x axis',
    default: 1,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  xTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on x axis',
    default: false,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  yTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on y axis',
    default: true,
    group: 'axes'
  },
  yTicksAmount: {
    type: 'number',
    label: 'Max. ticks on y axis',
    default: 1,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  yTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on y axis',
    default: false,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  }
};

var hexagonalBinning = {
  metadata: metadata$y,
  dimensions: dimensions$x,
  mapData: mapData$x,
  render: render$y,
  visualOptions: visualOptions$y,
  styles,
  colorDomain: colorDomain$1
};

var img$13 = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M48%2c18V12c-4%2c0-4-3-8-3s-4%2c6-8%2c6-4%2c3-8%2c3Z'/%3e %3cpath class='cls-1' d='M11.2476%2c30.78C12.3657%2c25.8057%2c13.4258%2c22%2c16%2c22c2.7388%2c0%2c3.8662%2c3.6631%2c4.9565%2c7.2061.1539.5.3077.999.4649%2c1.4863L21.5206%2c31H32c-4%2c0-4-5-8-5-1.6895%2c0-2.665-2.3207-3.53-5H12.2233C11.1431%2c25.8076%2c10.1485%2c31%2c8%2c31h3.1982Z'/%3e %3cpath class='cls-1' d='M40%2c41c2.0234%2c0%2c3.1045%2c2.0664%2c3.7412%2c3.6211L43.8966%2c45H48c-2.7537%2c0-3.6119-6.1607-5.1843-10h-5.73C35.5755%2c38.5543%2c34.6954%2c44%2c32%2c44c-2.0786%2c0-3.0771-4.59-4.118-9H18.6439c-.6781%2c1.1745-1.496%2c2-2.6439%2c2-4%2c0-4%2c8-8%2c8h9.4893l.2885-.5A23.6038%2c23.6038%2c0%2c0%2c0%2c19.07%2c41.6289C20.126%2c38.99%2c21.3228%2c36%2c24%2c36c2.7861%2c0%2c3.8379%2c4.459%2c4.855%2c8.77l.0541.23h7.09l.1664-.3916C36.8242%2c43.06%2c37.938%2c41%2c40%2c41Z'/%3e %3c/g%3e %3cg id='primary'%3e %3cpath class='cls-2' d='M24%2c37c-2.8521%2c0-3.6713%2c5.082-5.3561%2c8H27.882C26.92%2c40.9232%2c25.9214%2c37%2c24%2c37Z'/%3e %3cpath class='cls-2' d='M40%2c42c-1.3046%2c0-2.1827%2c1.28-2.9139%2c3h5.73C42.1041%2c43.2624%2c41.2463%2c42%2c40%2c42Z'/%3e %3cpath class='cls-2' d='M16%2c23c-1.8515%2c0-2.8458%2c3.8572-3.7767%2c8H20.47C19.2868%2c27.3359%2c18.3105%2c23%2c16%2c23Z'/%3e %3cpolygon class='cls-2' points='46.305 46.805 44.865 46.805 46.061 48 7.5 48 7.5 49 46.061 49 44.865 50.195 46.305 50.195 48 48.5 46.305 46.805'/%3e %3c/g%3e%3c/svg%3e";

var img$12 = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cclipPath id='hz0'%3e%3crect x='24' y='16' width='272' height='29' rx='5'/%3e%3c/clipPath%3e%3cg clip-path='url(%23hz0)'%3e%3crect x='24' y='16' width='272' height='29' rx='0' fill='%23DFE5EA'/%3e%3cpath d='M24%2c18.9C31%2c18.9%2c37.9%2c18.9%2c44.9%2c18.9C51.9%2c18.9%2c58.9%2c18.9%2c65.8%2c18.9C72.8%2c18.9%2c79.8%2c18.9%2c86.8%2c18.9C93.7%2c18.9%2c100.7%2c18.9%2c107.7%2c18.9C114.7%2c18.9%2c121.6%2c18.9%2c128.6%2c18.9C135.6%2c18.9%2c142.6%2c18.9%2c149.5%2c18.9C156.5%2c18.9%2c163.5%2c25.6%2c170.5%2c27.8C177.4%2c29.9%2c184.4%2c29.6%2c191.4%2c31.8C198.4%2c33.9%2c205.3%2c40.5%2c212.3%2c40.7C219.3%2c40.8%2c226.3%2c40.9%2c233.2%2c40.9C240.2%2c40.9%2c247.2%2c37.1%2c254.2%2c34.3C261.1%2c31.5%2c268.1%2c26.7%2c275.1%2c24.1C282.1%2c21.5%2c289%2c20.2%2c296%2c18.9L296%2c45C289%2c45%2c282.1%2c45%2c275.1%2c45C268.1%2c45%2c261.1%2c45%2c254.2%2c45C247.2%2c45%2c240.2%2c45%2c233.2%2c45C226.3%2c45%2c219.3%2c45%2c212.3%2c45C205.3%2c45%2c198.4%2c45%2c191.4%2c45C184.4%2c45%2c177.4%2c45%2c170.5%2c45C163.5%2c45%2c156.5%2c45%2c149.5%2c45C142.6%2c45%2c135.6%2c45%2c128.6%2c45C121.6%2c45%2c114.7%2c45%2c107.7%2c45C100.7%2c45%2c93.7%2c45%2c86.8%2c45C79.8%2c45%2c72.8%2c45%2c65.8%2c45C58.9%2c45%2c51.9%2c45%2c44.9%2c45C37.9%2c45%2c31%2c45%2c24%2c45Z' fill='%23136E86' fill-opacity='0.51'/%3e%3cpath d='M24%2c45C31%2c39.4%2c37.9%2c33.9%2c44.9%2c31.9C51.9%2c30%2c58.9%2c30.9%2c65.8%2c29C72.8%2c27%2c79.8%2c18.1%2c86.8%2c18.1C93.7%2c18.1%2c100.7%2c19.6%2c107.7%2c21.5C114.7%2c23.5%2c121.6%2c26.4%2c128.6%2c29.8C135.6%2c33.2%2c142.6%2c40.2%2c149.5%2c42.1C156.5%2c44%2c163.5%2c45%2c170.5%2c45C177.4%2c45%2c184.4%2c45%2c191.4%2c45C198.4%2c45%2c205.3%2c45%2c212.3%2c45C219.3%2c45%2c226.3%2c45%2c233.2%2c45C240.2%2c45%2c247.2%2c45%2c254.2%2c45C261.1%2c45%2c268.1%2c45%2c275.1%2c45C282.1%2c45%2c289%2c42%2c296%2c38.9L296%2c45C289%2c45%2c282.1%2c45%2c275.1%2c45C268.1%2c45%2c261.1%2c45%2c254.2%2c45C247.2%2c45%2c240.2%2c45%2c233.2%2c45C226.3%2c45%2c219.3%2c45%2c212.3%2c45C205.3%2c45%2c198.4%2c45%2c191.4%2c45C184.4%2c45%2c177.4%2c45%2c170.5%2c45C163.5%2c45%2c156.5%2c45%2c149.5%2c45C142.6%2c45%2c135.6%2c45%2c128.6%2c45C121.6%2c45%2c114.7%2c45%2c107.7%2c45C100.7%2c45%2c93.7%2c45%2c86.8%2c45C79.8%2c45%2c72.8%2c45%2c65.8%2c45C58.9%2c45%2c51.9%2c45%2c44.9%2c45C37.9%2c45%2c31%2c45%2c24%2c45Z' fill='%23136E86' fill-opacity='1.00'/%3e%3c/g%3e%3cclipPath id='hz1'%3e%3crect x='24' y='49' width='272' height='29' rx='5'/%3e%3c/clipPath%3e%3cg clip-path='url(%23hz1)'%3e%3crect x='24' y='49' width='272' height='29' rx='0' fill='%23DFE5EA'/%3e%3cpath d='M24%2c51.9C31%2c51.9%2c37.9%2c51.9%2c44.9%2c51.9C51.9%2c51.9%2c58.9%2c51.9%2c65.8%2c51.9C72.8%2c51.9%2c79.8%2c58.1%2c86.8%2c61.4C93.7%2c64.6%2c100.7%2c68.9%2c107.7%2c71.4C114.7%2c73.8%2c121.6%2c76.2%2c128.6%2c76.2C135.6%2c76.2%2c142.6%2c71.4%2c149.5%2c67.5C156.5%2c63.5%2c163.5%2c53%2c170.5%2c52.6C177.4%2c52.1%2c184.4%2c51.9%2c191.4%2c51.9C198.4%2c51.9%2c205.3%2c51.9%2c212.3%2c51.9C219.3%2c51.9%2c226.3%2c51.9%2c233.2%2c51.9C240.2%2c51.9%2c247.2%2c51.9%2c254.2%2c51.9C261.1%2c51.9%2c268.1%2c52.3%2c275.1%2c53.1C282.1%2c53.9%2c289%2c61.1%2c296%2c68.4L296%2c78C289%2c78%2c282.1%2c78%2c275.1%2c78C268.1%2c78%2c261.1%2c78%2c254.2%2c78C247.2%2c78%2c240.2%2c78%2c233.2%2c78C226.3%2c78%2c219.3%2c78%2c212.3%2c78C205.3%2c78%2c198.4%2c78%2c191.4%2c78C184.4%2c78%2c177.4%2c78%2c170.5%2c78C163.5%2c78%2c156.5%2c78%2c149.5%2c78C142.6%2c78%2c135.6%2c78%2c128.6%2c78C121.6%2c78%2c114.7%2c78%2c107.7%2c78C100.7%2c78%2c93.7%2c78%2c86.8%2c78C79.8%2c78%2c72.8%2c78%2c65.8%2c78C58.9%2c78%2c51.9%2c78%2c44.9%2c78C37.9%2c78%2c31%2c78%2c24%2c78Z' fill='%236CC5C0' fill-opacity='0.51'/%3e%3cpath d='M24%2c57.4C31%2c57.8%2c37.9%2c58.2%2c44.9%2c59.6C51.9%2c61%2c58.9%2c72.2%2c65.8%2c74.5C72.8%2c76.8%2c79.8%2c78%2c86.8%2c78C93.7%2c78%2c100.7%2c78%2c107.7%2c78C114.7%2c78%2c121.6%2c78%2c128.6%2c78C135.6%2c78%2c142.6%2c78%2c149.5%2c78C156.5%2c78%2c163.5%2c78%2c170.5%2c78C177.4%2c78%2c184.4%2c63.9%2c191.4%2c62.1C198.4%2c60.2%2c205.3%2c60.6%2c212.3%2c59.3C219.3%2c58%2c226.3%2c54.2%2c233.2%2c54.2C240.2%2c54.2%2c247.2%2c62.5%2c254.2%2c66.4C261.1%2c70.4%2c268.1%2c78%2c275.1%2c78C282.1%2c78%2c289%2c78%2c296%2c78L296%2c78C289%2c78%2c282.1%2c78%2c275.1%2c78C268.1%2c78%2c261.1%2c78%2c254.2%2c78C247.2%2c78%2c240.2%2c78%2c233.2%2c78C226.3%2c78%2c219.3%2c78%2c212.3%2c78C205.3%2c78%2c198.4%2c78%2c191.4%2c78C184.4%2c78%2c177.4%2c78%2c170.5%2c78C163.5%2c78%2c156.5%2c78%2c149.5%2c78C142.6%2c78%2c135.6%2c78%2c128.6%2c78C121.6%2c78%2c114.7%2c78%2c107.7%2c78C100.7%2c78%2c93.7%2c78%2c86.8%2c78C79.8%2c78%2c72.8%2c78%2c65.8%2c78C58.9%2c78%2c51.9%2c78%2c44.9%2c78C37.9%2c78%2c31%2c78%2c24%2c78Z' fill='%236CC5C0' fill-opacity='1.00'/%3e%3c/g%3e%3cclipPath id='hz2'%3e%3crect x='24' y='82' width='272' height='29' rx='5'/%3e%3c/clipPath%3e%3cg clip-path='url(%23hz2)'%3e%3crect x='24' y='82' width='272' height='29' rx='0' fill='%23DFE5EA'/%3e%3cpath d='M24%2c89.4C31%2c95.9%2c37.9%2c102.3%2c44.9%2c103.3C51.9%2c104.4%2c58.9%2c104.9%2c65.8%2c104.9C72.8%2c104.9%2c79.8%2c95.9%2c86.8%2c92.5C93.7%2c89.2%2c100.7%2c84.9%2c107.7%2c84.9C114.7%2c84.9%2c121.6%2c84.9%2c128.6%2c84.9C135.6%2c84.9%2c142.6%2c84.9%2c149.5%2c84.9C156.5%2c84.9%2c163.5%2c84.9%2c170.5%2c84.9C177.4%2c84.9%2c184.4%2c89.6%2c191.4%2c92.5C198.4%2c95.4%2c205.3%2c100.1%2c212.3%2c102.3C219.3%2c104.5%2c226.3%2c105.6%2c233.2%2c105.6C240.2%2c105.6%2c247.2%2c95.1%2c254.2%2c91.6C261.1%2c88.1%2c268.1%2c84.9%2c275.1%2c84.9C282.1%2c84.9%2c289%2c84.9%2c296%2c84.9L296%2c111C289%2c111%2c282.1%2c111%2c275.1%2c111C268.1%2c111%2c261.1%2c111%2c254.2%2c111C247.2%2c111%2c240.2%2c111%2c233.2%2c111C226.3%2c111%2c219.3%2c111%2c212.3%2c111C205.3%2c111%2c198.4%2c111%2c191.4%2c111C184.4%2c111%2c177.4%2c111%2c170.5%2c111C163.5%2c111%2c156.5%2c111%2c149.5%2c111C142.6%2c111%2c135.6%2c111%2c128.6%2c111C121.6%2c111%2c114.7%2c111%2c107.7%2c111C100.7%2c111%2c93.7%2c111%2c86.8%2c111C79.8%2c111%2c72.8%2c111%2c65.8%2c111C58.9%2c111%2c51.9%2c111%2c44.9%2c111C37.9%2c111%2c31%2c111%2c24%2c111Z' fill='%23A9B8C4' fill-opacity='0.51'/%3e%3cpath d='M24%2c111C31%2c111%2c37.9%2c111%2c44.9%2c111C51.9%2c111%2c58.9%2c111%2c65.8%2c111C72.8%2c111%2c79.8%2c111%2c86.8%2c111C93.7%2c111%2c100.7%2c106.4%2c107.7%2c102.6C114.7%2c98.7%2c121.6%2c88%2c128.6%2c88C135.6%2c88%2c142.6%2c89.9%2c149.5%2c92.5C156.5%2c95.1%2c163.5%2c100.4%2c170.5%2c103.5C177.4%2c106.6%2c184.4%2c111%2c191.4%2c111C198.4%2c111%2c205.3%2c111%2c212.3%2c111C219.3%2c111%2c226.3%2c111%2c233.2%2c111C240.2%2c111%2c247.2%2c111%2c254.2%2c111C261.1%2c111%2c268.1%2c105.5%2c275.1%2c101C282.1%2c96.5%2c289%2c90.3%2c296%2c84.1L296%2c111C289%2c111%2c282.1%2c111%2c275.1%2c111C268.1%2c111%2c261.1%2c111%2c254.2%2c111C247.2%2c111%2c240.2%2c111%2c233.2%2c111C226.3%2c111%2c219.3%2c111%2c212.3%2c111C205.3%2c111%2c198.4%2c111%2c191.4%2c111C184.4%2c111%2c177.4%2c111%2c170.5%2c111C163.5%2c111%2c156.5%2c111%2c149.5%2c111C142.6%2c111%2c135.6%2c111%2c128.6%2c111C121.6%2c111%2c114.7%2c111%2c107.7%2c111C100.7%2c111%2c93.7%2c111%2c86.8%2c111C79.8%2c111%2c72.8%2c111%2c65.8%2c111C58.9%2c111%2c51.9%2c111%2c44.9%2c111C37.9%2c111%2c31%2c111%2c24%2c111Z' fill='%23A9B8C4' fill-opacity='1.00'/%3e%3c/g%3e%3cclipPath id='hz3'%3e%3crect x='24' y='115' width='272' height='29' rx='5'/%3e%3c/clipPath%3e%3cg clip-path='url(%23hz3)'%3e%3crect x='24' y='115' width='272' height='29' rx='0' fill='%23DFE5EA'/%3e%3cpath d='M24%2c137.9C31%2c131.2%2c37.9%2c124.6%2c44.9%2c121.9C51.9%2c119.2%2c58.9%2c117.9%2c65.8%2c117.9C72.8%2c117.9%2c79.8%2c117.9%2c86.8%2c117.9C93.7%2c117.9%2c100.7%2c117.9%2c107.7%2c117.9C114.7%2c117.9%2c121.6%2c124.3%2c128.6%2c127.8C135.6%2c131.3%2c142.6%2c139.2%2c149.5%2c139.2C156.5%2c139.2%2c163.5%2c137.4%2c170.5%2c134C177.4%2c130.5%2c184.4%2c117.9%2c191.4%2c117.9C198.4%2c117.9%2c205.3%2c117.9%2c212.3%2c117.9C219.3%2c117.9%2c226.3%2c117.9%2c233.2%2c117.9C240.2%2c117.9%2c247.2%2c117.9%2c254.2%2c117.9C261.1%2c117.9%2c268.1%2c133.6%2c275.1%2c136C282.1%2c138.3%2c289%2c138.9%2c296%2c139.5L296%2c144C289%2c144%2c282.1%2c144%2c275.1%2c144C268.1%2c144%2c261.1%2c144%2c254.2%2c144C247.2%2c144%2c240.2%2c144%2c233.2%2c144C226.3%2c144%2c219.3%2c144%2c212.3%2c144C205.3%2c144%2c198.4%2c144%2c191.4%2c144C184.4%2c144%2c177.4%2c144%2c170.5%2c144C163.5%2c144%2c156.5%2c144%2c149.5%2c144C142.6%2c144%2c135.6%2c144%2c128.6%2c144C121.6%2c144%2c114.7%2c144%2c107.7%2c144C100.7%2c144%2c93.7%2c144%2c86.8%2c144C79.8%2c144%2c72.8%2c144%2c65.8%2c144C58.9%2c144%2c51.9%2c144%2c44.9%2c144C37.9%2c144%2c31%2c144%2c24%2c144Z' fill='%23F98466' fill-opacity='0.51'/%3e%3cpath d='M24%2c144C31%2c144%2c37.9%2c144%2c44.9%2c144C51.9%2c144%2c58.9%2c132.1%2c65.8%2c128.6C72.8%2c125.1%2c79.8%2c122.9%2c86.8%2c122.9C93.7%2c122.9%2c100.7%2c128.7%2c107.7%2c132.2C114.7%2c135.7%2c121.6%2c144%2c128.6%2c144C135.6%2c144%2c142.6%2c144%2c149.5%2c144C156.5%2c144%2c163.5%2c144%2c170.5%2c144C177.4%2c144%2c184.4%2c143%2c191.4%2c140.9C198.4%2c138.8%2c205.3%2c121.9%2c212.3%2c121.9C219.3%2c121.9%2c226.3%2c122.4%2c233.2%2c123.3C240.2%2c124.2%2c247.2%2c138.9%2c254.2%2c140.9C261.1%2c143%2c268.1%2c144%2c275.1%2c144C282.1%2c144%2c289%2c144%2c296%2c144L296%2c144C289%2c144%2c282.1%2c144%2c275.1%2c144C268.1%2c144%2c261.1%2c144%2c254.2%2c144C247.2%2c144%2c240.2%2c144%2c233.2%2c144C226.3%2c144%2c219.3%2c144%2c212.3%2c144C205.3%2c144%2c198.4%2c144%2c191.4%2c144C184.4%2c144%2c177.4%2c144%2c170.5%2c144C163.5%2c144%2c156.5%2c144%2c149.5%2c144C142.6%2c144%2c135.6%2c144%2c128.6%2c144C121.6%2c144%2c114.7%2c144%2c107.7%2c144C100.7%2c144%2c93.7%2c144%2c86.8%2c144C79.8%2c144%2c72.8%2c144%2c65.8%2c144C58.9%2c144%2c51.9%2c144%2c44.9%2c144C37.9%2c144%2c31%2c144%2c24%2c144Z' fill='%23F98466' fill-opacity='1.00'/%3e%3c/g%3e%3c/svg%3e";

const metadata$x = {
  name: 'Horizon graph',
  id: 'rawgraphs.horizongraph',
  thumbnail: img$12,
  icon: img$13,
  categories: ['time series', 'correlations'],
  description: 'It displays a quantitative dimension over a continuous interval or time period. Horizon graphs combine position and color to reduce vertical space.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/horizongraph',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-horizon-graph/'
};

const dimensions$w = [{
  id: 'x',
  name: 'x axis',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'y',
  name: 'y axis',
  validTypes: ['number'],
  aggregation: true,
  aggregationDefault: 'sum',
  required: false
}, {
  id: 'group',
  name: 'Groups',
  validTypes: ['number', 'date', 'string'],
  required: false
}];

const mapData$w = function (data, mapping, dataTypes, dimensions) {
  const yAggregator = getDimensionAggregator('y', mapping, dataTypes, dimensions);
  let results = [];
  d3.rollups(data, v => {
    const item = {
      group: v[0][mapping.group.value],
      x: v[0][mapping.x.value],
      y: yAggregator(v.map(d => d[mapping.y.value])),
      color: yAggregator(v.map(d => d[mapping.y.value])) < 0 ? 'negative' : 'positive'
    };
    results.push(item);
  }, d => d[mapping.group.value],
  // series grouping
  d => d[mapping.x.value] // group functions
  );
  return results.sort((a, b) => d3.ascending(a.x, b.x));
};

// width of a text in the axis font, to leave room for the names of the groups
function textWidth$a(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '10px Arial, sans-serif';
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * 5.5;
  }
}
function render$x(node, data, visualOptions, mapping, originalData, styles) {
  // destructurate visual visualOptions
  const {
    // default options
    width,
    height,
    background,
    showLegend = false,
    //margins
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // chart options
    padding,
    interpolation,
    bands: bandsOption,
    negativeStyle,
    // color
    colorScale,
    // ticks
    xTicksAuto,
    xTicksAmount,
    xTicksOuter
  } = visualOptions;

  // a whole number of bands, at least one (the field accepts any number)
  const bands = Math.max(1, Math.round(bandsOption) || 1);

  // Margin convention
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };

  // select the SVG element
  const svg = d3.select(node);

  // nest data
  let nestedData = d3.groups(data, d => d.group);

  // the names of the groups stand on the left and the title of the x axis goes below the ticks:
  // the plot gives them the room the margins do not have
  const widestName = d3.max(nestedData, d => textWidth$a(d[0])) || 0;
  const extraLeft = Math.max(0, widestName + 14 - margin.left);
  const extraBottom = Math.max(0, 15 + (mapping.x.value ? 16 : 0) - margin.bottom);
  const chartWidth = width - margin.left - extraLeft - margin.right;
  const chartHeight = height - margin.top - margin.bottom - extraBottom;
  const groupsDomain = nestedData.map(d => d[0]);
  const groupsScale = d3.scaleBand().range([0, chartHeight]).domain(groupsDomain).paddingOuter(0).paddingInner(padding / (chartWidth / groupsDomain.length));

  // x scale
  const xDomain = d3.extent(data, e => e.x);
  const xScale = mapping.x.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear();
  xScale.domain(xDomain).range([0, chartWidth]);

  // y scale

  const yDomain = [0, d3.max([-d3.min(data, e => e.y), d3.max(data, e => e.y)]) / bands];
  const yScale = d3.scaleLinear().domain(yDomain).range([groupsScale.bandwidth(), 0]);

  // area function
  let area = d3.area().curve(d3[interpolation]).x(d => xScale(d.x)).y0(groupsScale.bandwidth()).y1(d => yScale(d.y));

  // create the clip path
  svg.append('clipPath').attr('id', 'groupClipPath').append('rect').attr('x', 0).attr('y', 0).attr('width', chartWidth).attr('height', groupsScale.bandwidth());

  // add background
  svg.append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');

  // append areas
  let viz = svg.append('g').attr('transform', d => 'translate(' + (margin.left + extraLeft) + ',' + margin.top + ')');
  let horizons = viz.attr('id', 'areas').selectAll('g').data(nestedData).join('g').attr('transform', d => 'translate(0,' + groupsScale(d[0]) + ')').attr('id', d => d[0]).attr('clip-path', 'url(#groupClipPath)');

  //draw the positive areas
  horizons.append('g').attr('id', 'positive').selectAll('path')
  // create an array corresponding to the amount of required bands
  .data(d => [...Array(bands).keys()].map((e, i) => ({
    index: i,
    data: d
  }))).join('path').attr('d', d => area(d.data[1])).attr('fill', colorScale('positive')).attr('opacity', 1 / bands).attr('transform', d => `translate(0, ${groupsScale.bandwidth() * d.index})`);

  // draw the negative areas
  horizons.append('g').attr('id', 'negative').selectAll('path').data(d => [...Array(bands).keys()].map((e, i) => ({
    index: i,
    data: d
  }))).join('path').attr('d', d => area(d.data[1])).attr('fill', colorScale('negative')).attr('opacity', 1 / bands)
  // if negative style is "top", just translate it.
  // otherwise, flip it and move to bottm.
  .attr('transform', d => {
    if (negativeStyle == 'top') {
      return `translate(0, ${-groupsScale.bandwidth() - groupsScale.bandwidth() * d.index})`;
    } else if (negativeStyle == 'mirrored') {
      return `scale(1,-1) translate(0, ${ -2 * groupsScale.bandwidth() - groupsScale.bandwidth() * d.index})`;
    }
  });
  const yAxis = createYAxis({
    yScale: groupsScale,
    yTicksAuto: true,
    label: null,
    showLabel: false,
    tickSizeOuter: 0
  });
  const xAxis = createXAxis({
    xScale,
    yScale,
    serieHeight: chartHeight,
    serieWidth: chartWidth,
    yDomain: yScale.domain(),
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    label: mapping['x'].value,
    labelOffset: 15 + 12,
    showLabel: true,
    axisLabelStyles: styles.axisLabel,
    tickSizeOuter: 0
  });
  const axisLayer = viz.append('g').attr('id', 'axis');
  axisLayer.append('g').call(yAxis);
  axisLayer.append('g').call(xAxis);
}

const visualOptions$x = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 20,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 20,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 20,
    group: 'artboard'
  },
  bands: {
    type: 'number',
    label: 'Number of bands',
    default: 4,
    group: 'chart'
  },
  padding: {
    type: 'number',
    label: 'Padding',
    default: 1,
    group: 'chart'
  },
  interpolation: {
    type: 'text',
    label: 'Curve type',
    default: 'curveBumpX',
    options: [{
      label: 'Basis',
      value: 'curveBasis'
    }, {
      label: 'Bump',
      value: 'curveBumpX'
    }, {
      label: 'Cardinal',
      value: 'curveCardinal'
    }, {
      label: 'Catmull–Rom',
      value: 'curveCatmullRom'
    }, {
      label: 'Linear',
      value: 'curveLinear'
    }, {
      label: 'Monotone X',
      value: 'curveMonotoneX'
    }, {
      label: 'Natural',
      value: 'curveNatural'
    }, {
      label: 'Step',
      value: 'curveStep'
    }, {
      label: 'Step After',
      value: 'curveStepAfter'
    }, {
      label: 'Step Before',
      value: 'curveStepBefore'
    }],
    group: 'chart'
  },
  negativeStyle: {
    type: 'text',
    label: 'Show negative values as',
    group: 'chart',
    options: [{
      label: 'Mirrored',
      value: 'mirrored'
    }, {
      label: 'Offset',
      value: 'top'
    }],
    default: 'mirrored'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  xTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on x axis',
    default: true,
    group: 'axes'
  },
  xTicksAmount: {
    type: 'number',
    label: 'Max. ticks on x axis',
    default: 1,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  xTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on x axis',
    default: false,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  }
};

var horizongraph = {
  metadata: metadata$x,
  dimensions: dimensions$w,
  mapData: mapData$w,
  render: render$x,
  visualOptions: visualOptions$x,
  styles
};

var img$11 = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpolygon class='cls-1' points='24.671 41.145 16.489 37.054 7.706 41.026 7.294 40.114 16.511 35.946 24.329 39.855 32.235 28.076 40.156 23.125 46.1 15.2 46.9 15.8 40.765 23.924 32.856 28.867 24.671 41.145'/%3e %3c/g%3e %3cg id='primary'%3e %3cpolygon class='cls-2' points='46.305 46.805 44.865 46.805 46.061 48 8 48 8 9.939 9.195 11.135 9.195 9.695 7.5 8 5.805 9.695 5.805 11.135 7 9.939 7 49 46.061 49 44.865 50.195 46.305 50.195 48 48.5 46.305 46.805'/%3e %3cpolygon class='cls-2' points='40.639 35 32.312 35 24.34 28.024 16.562 28.996 7.613 31.084 7.387 30.109 16.387 28.013 24.66 26.976 32.687 34 40.361 34 45.243 31.071 45.757 31.929 40.639 35'/%3e %3c/g%3e%3c/svg%3e";

var img$10 = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cpath d='M32%2c139.2L33.3%2c139.2L34.6%2c139.1L35.8%2c139L37.1%2c139L38.4%2c138.9L39.7%2c138.8L41%2c138.8L42.2%2c138.7L43.5%2c138.6L44.8%2c138.5L46.1%2c138.4L47.4%2c138.3L48.6%2c138.2L49.9%2c138L51.2%2c137.9L52.5%2c137.8L53.8%2c137.6L55%2c137.4L56.3%2c137.3L57.6%2c137.1L58.9%2c136.9L60.2%2c136.7L61.4%2c136.5L62.7%2c136.2L64%2c136L65.3%2c135.7L66.6%2c135.5L67.8%2c135.2L69.1%2c134.8L70.4%2c134.5L71.7%2c134.1L73%2c133.8L74.2%2c133.4L75.5%2c132.9L76.8%2c132.5L78.1%2c132L79.4%2c131.5L80.6%2c131L81.9%2c130.4L83.2%2c129.8L84.5%2c129.2L85.8%2c128.6L87%2c127.9L88.3%2c127.2L89.6%2c126.4L90.9%2c125.6L92.2%2c124.8L93.4%2c123.9L94.7%2c123L96%2c122L97.3%2c121L98.6%2c120L99.8%2c118.9L101.1%2c117.8L102.4%2c116.6L103.7%2c115.5L105%2c114.2L106.2%2c112.9L107.5%2c111.6L108.8%2c110.3L110.1%2c108.9L111.4%2c107.5L112.6%2c106L113.9%2c104.5L115.2%2c103L116.5%2c101.5L117.8%2c100L119%2c98.4L120.3%2c96.8L121.6%2c95.3L122.9%2c93.7L124.2%2c92.1L125.4%2c90.5L126.7%2c88.9L128%2c87.3L129.3%2c85.7L130.6%2c84.1L131.8%2c82.6L133.1%2c81.1L134.4%2c79.6L135.7%2c78.1L137%2c76.6L138.2%2c75.2L139.5%2c73.8L140.8%2c72.5L142.1%2c71.2L143.4%2c69.9L144.6%2c68.7L145.9%2c67.5L147.2%2c66.3L148.5%2c65.2L149.8%2c64.1L151%2c63.1L152.3%2c62.1L153.6%2c61.1L154.9%2c60.2L156.2%2c59.4L157.4%2c58.5L158.7%2c57.7L160%2c57L161.3%2c56.2L162.6%2c55.5L163.8%2c54.9L165.1%2c54.3L166.4%2c53.7L167.7%2c53.1L169%2c52.6L170.2%2c52.1L171.5%2c51.6L172.8%2c51.2L174.1%2c50.7L175.4%2c50.3L176.6%2c50L177.9%2c49.6L179.2%2c49.3L180.5%2c49L181.8%2c48.7L183%2c48.4L184.3%2c48.1L185.6%2c47.9L186.9%2c47.6L188.2%2c47.4L189.4%2c47.2L190.7%2c47L192%2c46.8L193.3%2c46.7L194.6%2c46.5L195.8%2c46.4L197.1%2c46.2L198.4%2c46.1L199.7%2c46L201%2c45.8L202.2%2c45.7L203.5%2c45.6L204.8%2c45.5L206.1%2c45.4L207.4%2c45.4L208.6%2c45.3L209.9%2c45.2L211.2%2c45.1L212.5%2c45.1L213.8%2c45L215%2c45L216.3%2c44.9L217.6%2c44.9L218.9%2c44.8L220.2%2c44.8L221.4%2c44.7L222.7%2c44.7L224%2c44.6L225.3%2c44.6L226.6%2c44.6L227.8%2c44.6L229.1%2c44.5L230.4%2c44.5L231.7%2c44.5L233%2c44.5L234.2%2c44.4L235.5%2c44.4L236.8%2c44.4L238.1%2c44.4L239.4%2c44.4L240.6%2c44.3L241.9%2c44.3L243.2%2c44.3L244.5%2c44.3L245.8%2c44.3L247%2c44.3L248.3%2c44.3L249.6%2c44.3L250.9%2c44.3L252.2%2c44.2L253.4%2c44.2L254.7%2c44.2L256%2c44.2L257.3%2c44.2L258.6%2c44.2L259.8%2c44.2L261.1%2c44.2L262.4%2c44.2L263.7%2c44.2L265%2c44.2L266.2%2c44.2L267.5%2c44.2L268.8%2c44.2L270.1%2c44.2L271.4%2c44.2L272.6%2c44.2L273.9%2c44.2L275.2%2c44.2L276.5%2c44.2L277.8%2c44.2L279%2c44.1L280.3%2c44.1L281.6%2c44.1L282.9%2c44.1L284.2%2c44.1L285.4%2c44.1L286.7%2c44.1L288%2c44.1L288 144L32 144Z' fill='%23136E86' fill-opacity='0.1'/%3e%3cpath d='M32%2c139.2L33.3%2c139.2L34.6%2c139.1L35.8%2c139L37.1%2c139L38.4%2c138.9L39.7%2c138.8L41%2c138.8L42.2%2c138.7L43.5%2c138.6L44.8%2c138.5L46.1%2c138.4L47.4%2c138.3L48.6%2c138.2L49.9%2c138L51.2%2c137.9L52.5%2c137.8L53.8%2c137.6L55%2c137.4L56.3%2c137.3L57.6%2c137.1L58.9%2c136.9L60.2%2c136.7L61.4%2c136.5L62.7%2c136.2L64%2c136L65.3%2c135.7L66.6%2c135.5L67.8%2c135.2L69.1%2c134.8L70.4%2c134.5L71.7%2c134.1L73%2c133.8L74.2%2c133.4L75.5%2c132.9L76.8%2c132.5L78.1%2c132L79.4%2c131.5L80.6%2c131L81.9%2c130.4L83.2%2c129.8L84.5%2c129.2L85.8%2c128.6L87%2c127.9L88.3%2c127.2L89.6%2c126.4L90.9%2c125.6L92.2%2c124.8L93.4%2c123.9L94.7%2c123L96%2c122L97.3%2c121L98.6%2c120L99.8%2c118.9L101.1%2c117.8L102.4%2c116.6L103.7%2c115.5L105%2c114.2L106.2%2c112.9L107.5%2c111.6L108.8%2c110.3L110.1%2c108.9L111.4%2c107.5L112.6%2c106L113.9%2c104.5L115.2%2c103L116.5%2c101.5L117.8%2c100L119%2c98.4L120.3%2c96.8L121.6%2c95.3L122.9%2c93.7L124.2%2c92.1L125.4%2c90.5L126.7%2c88.9L128%2c87.3L129.3%2c85.7L130.6%2c84.1L131.8%2c82.6L133.1%2c81.1L134.4%2c79.6L135.7%2c78.1L137%2c76.6L138.2%2c75.2L139.5%2c73.8L140.8%2c72.5L142.1%2c71.2L143.4%2c69.9L144.6%2c68.7L145.9%2c67.5L147.2%2c66.3L148.5%2c65.2L149.8%2c64.1L151%2c63.1L152.3%2c62.1L153.6%2c61.1L154.9%2c60.2L156.2%2c59.4L157.4%2c58.5L158.7%2c57.7L160%2c57L161.3%2c56.2L162.6%2c55.5L163.8%2c54.9L165.1%2c54.3L166.4%2c53.7L167.7%2c53.1L169%2c52.6L170.2%2c52.1L171.5%2c51.6L172.8%2c51.2L174.1%2c50.7L175.4%2c50.3L176.6%2c50L177.9%2c49.6L179.2%2c49.3L180.5%2c49L181.8%2c48.7L183%2c48.4L184.3%2c48.1L185.6%2c47.9L186.9%2c47.6L188.2%2c47.4L189.4%2c47.2L190.7%2c47L192%2c46.8L193.3%2c46.7L194.6%2c46.5L195.8%2c46.4L197.1%2c46.2L198.4%2c46.1L199.7%2c46L201%2c45.8L202.2%2c45.7L203.5%2c45.6L204.8%2c45.5L206.1%2c45.4L207.4%2c45.4L208.6%2c45.3L209.9%2c45.2L211.2%2c45.1L212.5%2c45.1L213.8%2c45L215%2c45L216.3%2c44.9L217.6%2c44.9L218.9%2c44.8L220.2%2c44.8L221.4%2c44.7L222.7%2c44.7L224%2c44.6L225.3%2c44.6L226.6%2c44.6L227.8%2c44.6L229.1%2c44.5L230.4%2c44.5L231.7%2c44.5L233%2c44.5L234.2%2c44.4L235.5%2c44.4L236.8%2c44.4L238.1%2c44.4L239.4%2c44.4L240.6%2c44.3L241.9%2c44.3L243.2%2c44.3L244.5%2c44.3L245.8%2c44.3L247%2c44.3L248.3%2c44.3L249.6%2c44.3L250.9%2c44.3L252.2%2c44.2L253.4%2c44.2L254.7%2c44.2L256%2c44.2L257.3%2c44.2L258.6%2c44.2L259.8%2c44.2L261.1%2c44.2L262.4%2c44.2L263.7%2c44.2L265%2c44.2L266.2%2c44.2L267.5%2c44.2L268.8%2c44.2L270.1%2c44.2L271.4%2c44.2L272.6%2c44.2L273.9%2c44.2L275.2%2c44.2L276.5%2c44.2L277.8%2c44.2L279%2c44.1L280.3%2c44.1L281.6%2c44.1L282.9%2c44.1L284.2%2c44.1L285.4%2c44.1L286.7%2c44.1L288%2c44.1' fill='none' stroke='%230D5468' stroke-width='3.25' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='288' cy='44.1' r='4.5' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cpath d='M32%2c139.8L33.3%2c139.8L34.6%2c139.8L35.8%2c139.8L37.1%2c139.8L38.4%2c139.7L39.7%2c139.7L41%2c139.7L42.2%2c139.7L43.5%2c139.7L44.8%2c139.7L46.1%2c139.6L47.4%2c139.6L48.6%2c139.6L49.9%2c139.6L51.2%2c139.5L52.5%2c139.5L53.8%2c139.5L55%2c139.4L56.3%2c139.4L57.6%2c139.4L58.9%2c139.3L60.2%2c139.3L61.4%2c139.3L62.7%2c139.2L64%2c139.2L65.3%2c139.1L66.6%2c139.1L67.8%2c139L69.1%2c139L70.4%2c138.9L71.7%2c138.8L73%2c138.8L74.2%2c138.7L75.5%2c138.6L76.8%2c138.5L78.1%2c138.4L79.4%2c138.3L80.6%2c138.2L81.9%2c138.1L83.2%2c138L84.5%2c137.9L85.8%2c137.8L87%2c137.7L88.3%2c137.5L89.6%2c137.4L90.9%2c137.2L92.2%2c137.1L93.4%2c136.9L94.7%2c136.7L96%2c136.5L97.3%2c136.3L98.6%2c136.1L99.8%2c135.9L101.1%2c135.7L102.4%2c135.4L103.7%2c135.2L105%2c134.9L106.2%2c134.6L107.5%2c134.3L108.8%2c134L110.1%2c133.6L111.4%2c133.3L112.6%2c132.9L113.9%2c132.6L115.2%2c132.2L116.5%2c131.7L117.8%2c131.3L119%2c130.8L120.3%2c130.4L121.6%2c129.9L122.9%2c129.3L124.2%2c128.8L125.4%2c128.2L126.7%2c127.6L128%2c127L129.3%2c126.4L130.6%2c125.8L131.8%2c125.1L133.1%2c124.4L134.4%2c123.7L135.7%2c122.9L137%2c122.1L138.2%2c121.3L139.5%2c120.5L140.8%2c119.7L142.1%2c118.8L143.4%2c118L144.6%2c117.1L145.9%2c116.2L147.2%2c115.2L148.5%2c114.3L149.8%2c113.3L151%2c112.4L152.3%2c111.4L153.6%2c110.4L154.9%2c109.4L156.2%2c108.4L157.4%2c107.4L158.7%2c106.3L160%2c105.3L161.3%2c104.3L162.6%2c103.3L163.8%2c102.3L165.1%2c101.3L166.4%2c100.3L167.7%2c99.3L169%2c98.3L170.2%2c97.3L171.5%2c96.3L172.8%2c95.4L174.1%2c94.5L175.4%2c93.6L176.6%2c92.7L177.9%2c91.8L179.2%2c90.9L180.5%2c90.1L181.8%2c89.3L183%2c88.5L184.3%2c87.7L185.6%2c87L186.9%2c86.3L188.2%2c85.6L189.4%2c84.9L190.7%2c84.2L192%2c83.6L193.3%2c83L194.6%2c82.4L195.8%2c81.8L197.1%2c81.3L198.4%2c80.8L199.7%2c80.3L201%2c79.8L202.2%2c79.3L203.5%2c78.9L204.8%2c78.5L206.1%2c78.1L207.4%2c77.7L208.6%2c77.3L209.9%2c77L211.2%2c76.7L212.5%2c76.3L213.8%2c76L215%2c75.8L216.3%2c75.5L217.6%2c75.2L218.9%2c75L220.2%2c74.8L221.4%2c74.5L222.7%2c74.3L224%2c74.1L225.3%2c73.9L226.6%2c73.8L227.8%2c73.6L229.1%2c73.4L230.4%2c73.3L231.7%2c73.1L233%2c73L234.2%2c72.9L235.5%2c72.7L236.8%2c72.6L238.1%2c72.5L239.4%2c72.4L240.6%2c72.3L241.9%2c72.2L243.2%2c72.1L244.5%2c72L245.8%2c72L247%2c71.9L248.3%2c71.8L249.6%2c71.8L250.9%2c71.7L252.2%2c71.6L253.4%2c71.6L254.7%2c71.5L256%2c71.5L257.3%2c71.4L258.6%2c71.4L259.8%2c71.3L261.1%2c71.3L262.4%2c71.3L263.7%2c71.2L265%2c71.2L266.2%2c71.2L267.5%2c71.1L268.8%2c71.1L270.1%2c71.1L271.4%2c71.1L272.6%2c71L273.9%2c71L275.2%2c71L276.5%2c71L277.8%2c70.9L279%2c70.9L280.3%2c70.9L281.6%2c70.9L282.9%2c70.9L284.2%2c70.9L285.4%2c70.9L286.7%2c70.8L288%2c70.8' fill='none' stroke='%232FA39E' stroke-width='3.25' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='288' cy='70.8' r='4.5' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3cpath d='M32%2c140L33.3%2c140L34.6%2c140L35.8%2c139.9L37.1%2c139.9L38.4%2c139.9L39.7%2c139.9L41%2c139.9L42.2%2c139.9L43.5%2c139.9L44.8%2c139.9L46.1%2c139.9L47.4%2c139.9L48.6%2c139.9L49.9%2c139.9L51.2%2c139.9L52.5%2c139.9L53.8%2c139.9L55%2c139.9L56.3%2c139.9L57.6%2c139.9L58.9%2c139.9L60.2%2c139.9L61.4%2c139.8L62.7%2c139.8L64%2c139.8L65.3%2c139.8L66.6%2c139.8L67.8%2c139.8L69.1%2c139.8L70.4%2c139.8L71.7%2c139.8L73%2c139.7L74.2%2c139.7L75.5%2c139.7L76.8%2c139.7L78.1%2c139.7L79.4%2c139.7L80.6%2c139.6L81.9%2c139.6L83.2%2c139.6L84.5%2c139.6L85.8%2c139.6L87%2c139.5L88.3%2c139.5L89.6%2c139.5L90.9%2c139.4L92.2%2c139.4L93.4%2c139.4L94.7%2c139.3L96%2c139.3L97.3%2c139.3L98.6%2c139.2L99.8%2c139.2L101.1%2c139.1L102.4%2c139.1L103.7%2c139L105%2c139L106.2%2c138.9L107.5%2c138.9L108.8%2c138.8L110.1%2c138.7L111.4%2c138.7L112.6%2c138.6L113.9%2c138.5L115.2%2c138.4L116.5%2c138.4L117.8%2c138.3L119%2c138.2L120.3%2c138.1L121.6%2c138L122.9%2c137.9L124.2%2c137.7L125.4%2c137.6L126.7%2c137.5L128%2c137.4L129.3%2c137.2L130.6%2c137.1L131.8%2c136.9L133.1%2c136.8L134.4%2c136.6L135.7%2c136.4L137%2c136.2L138.2%2c136L139.5%2c135.8L140.8%2c135.6L142.1%2c135.4L143.4%2c135.1L144.6%2c134.9L145.9%2c134.6L147.2%2c134.4L148.5%2c134.1L149.8%2c133.8L151%2c133.5L152.3%2c133.2L153.6%2c132.9L154.9%2c132.5L156.2%2c132.2L157.4%2c131.8L158.7%2c131.4L160%2c131.1L161.3%2c130.7L162.6%2c130.3L163.8%2c129.8L165.1%2c129.4L166.4%2c128.9L167.7%2c128.5L169%2c128L170.2%2c127.5L171.5%2c127L172.8%2c126.5L174.1%2c126L175.4%2c125.5L176.6%2c124.9L177.9%2c124.4L179.2%2c123.8L180.5%2c123.3L181.8%2c122.7L183%2c122.1L184.3%2c121.5L185.6%2c121L186.9%2c120.4L188.2%2c119.8L189.4%2c119.2L190.7%2c118.6L192%2c118L193.3%2c117.4L194.6%2c116.8L195.8%2c116.2L197.1%2c115.6L198.4%2c115L199.7%2c114.5L201%2c113.9L202.2%2c113.3L203.5%2c112.8L204.8%2c112.2L206.1%2c111.7L207.4%2c111.2L208.6%2c110.6L209.9%2c110.1L211.2%2c109.6L212.5%2c109.2L213.8%2c108.7L215%2c108.2L216.3%2c107.8L217.6%2c107.3L218.9%2c106.9L220.2%2c106.5L221.4%2c106.1L222.7%2c105.7L224%2c105.3L225.3%2c105L226.6%2c104.6L227.8%2c104.3L229.1%2c104L230.4%2c103.7L231.7%2c103.4L233%2c103.1L234.2%2c102.8L235.5%2c102.5L236.8%2c102.3L238.1%2c102L239.4%2c101.8L240.6%2c101.6L241.9%2c101.3L243.2%2c101.1L244.5%2c100.9L245.8%2c100.8L247%2c100.6L248.3%2c100.4L249.6%2c100.2L250.9%2c100.1L252.2%2c99.9L253.4%2c99.8L254.7%2c99.7L256%2c99.5L257.3%2c99.4L258.6%2c99.3L259.8%2c99.2L261.1%2c99.1L262.4%2c99L263.7%2c98.9L265%2c98.8L266.2%2c98.7L267.5%2c98.6L268.8%2c98.6L270.1%2c98.5L271.4%2c98.4L272.6%2c98.3L273.9%2c98.3L275.2%2c98.2L276.5%2c98.2L277.8%2c98.1L279%2c98.1L280.3%2c98L281.6%2c98L282.9%2c97.9L284.2%2c97.9L285.4%2c97.9L286.7%2c97.8L288%2c97.8' fill='none' stroke='%23E0633F' stroke-width='3.25' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='288' cy='97.8' r='4.5' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3c/svg%3e";

const metadata$w = {
  name: 'Line chart',
  id: 'rawgraphs.linechart',
  thumbnail: img$10,
  icon: img$11,
  categories: ['time series', 'correlations'],
  description: 'It displays a quantitative dimension over a continuous interval or time period. Colour can be optionally used to encode an additional quantitative or categorical dimension.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/linechart',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-line-chart/'
};

const dimensions$v = [{
  id: 'x',
  name: 'X Axis',
  operation: 'get',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'y',
  name: 'Y Axis',
  operation: 'get',
  validTypes: ['number', 'date'],
  required: true,
  aggregation: true,
  aggregationDefault: 'sum'
}, {
  id: 'lines',
  name: 'Lines',
  validTypes: ['number', 'string', 'date'],
  required: false,
  operation: 'get'
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}, {
  id: 'series',
  name: 'Series',
  validTypes: ['number', 'string', 'date'],
  required: false,
  operation: 'get'
}];

const mapData$v = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  const yAggregator = getDimensionAggregator('y', mapping, dataTypes, dimensions);

  // add the non-compulsory dimensions.
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  'series' in mapping ? null : mapping.series = {
    value: undefined
  };
  'lines' in mapping ? null : mapping.lines = {
    value: undefined
  };
  let results = [];
  d3.rollups(data, v => d3.rollups(v, vv => {
    const item = {
      x: vv[0][mapping.x.value],
      //get the first one since it's grouped
      y: yAggregator(vv.map(d => d[mapping.y.value])),
      // aggregate
      color: colorAggregator(v.map(d => d[mapping.color.value])),
      // aggregate
      series: vv[0][mapping.series.value],
      //get the first one since it's grouped
      lines: vv[0][mapping.lines.value] //get the first one since it's grouped
    };
    results.push(item);
  }, d => d[mapping.x.value].toString() // sub-group functions. toString() to enable grouping on dates
  ), d => d[mapping.series.value],
  // series grouping
  d => d[mapping.lines.value] // group functions
  );
  return results;
};

// width of a text in the label font, to leave room for it before drawing
function textWidth$9(text, font = '10px sans-serif') {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = font;
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * 5.5;
  }
}
function render$w(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // chart options
    interpolation,
    strokeWidth = 1,
    smoothing = 0,
    showPoints,
    dotsDiameter,
    yOrigin,
    yManual,
    trendKind,
    trendWindow,
    trendBand,
    trendStats,
    yLog,
    yMin,
    yMax,
    refShow,
    refValue,
    refLabel,
    // ticks options
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
    // series options
    columnsNumber,
    useSameScale,
    // @TODO: add
    sortSeriesBy,
    showSeriesLabels,
    repeatAxesLabels,
    showGrid,
    // labels options
    showLabels,
    labelsPosition,
    labelsInSeriesColor,
    hideOverlappingLabels: hideOverlaps = true,
    // color options
    colorScale,
    // legend
    showLegend,
    legendWidth
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };

  // create nest structure
  const nestedData = d3.rollups(data, v => v.sort((a, b) => d3.ascending(a.x, b.x)), d => d.series, d => d.lines);

  // comupte max values for series
  // will add it as property to each series.

  nestedData.forEach(function (serie) {
    serie.totalValue = data.filter(item => item.series == serie[0]).reduce((result, item) => result + item.y, 0);
  });

  // series sorting functions
  const seriesSortings = {
    'Total value (descending)': function (a, b) {
      return d3.descending(a.totalValue, b.totalValue);
    },
    'Total value (ascending)': function (a, b) {
      return d3.ascending(a.totalValue, b.totalValue);
    },
    Name: function (a, b) {
      return d3.ascending(a[0], b[0]);
    }
  };
  // sort series
  nestedData.sort(seriesSortings[sortSeriesBy]);

  // Titles and labels used to sit over the lines or outside the drawing. The plot
  // takes the room the margins do not have: titles above, the x title below the
  // ticks, and the right side for the last tick and the names written there.
  const yTitle = mapping['y'].value ? 18 : 0;
  const seriesTitle = showSeriesLabels && mapping.series.value ? 14 : 0;
  const extraTop = Math.max(0, yTitle + seriesTitle - margin.top);
  const xTitle = mapping['x'].value ? 16 : 0;
  const extraBottom = Math.max(0, 15 + xTitle - margin.bottom);
  const widestName = showLabels && labelsPosition === 'side' ? d3.max(data, e => textWidth$9(e.lines)) || 0 : 0;
  const extraRight = Math.max(0, Math.max(14, widestName + 8) - margin.right);

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');

  // set up grid
  const gridding = d3Gridding.gridding().size([width, height]).mode('grid').padding(0) // no padding, margins will be applied inside
  .cols(mapping.series.value ? columnsNumber : 1);
  const griddingData = gridding(nestedData);
  const svg = d3.select(svgNode).append('g').attr('id', 'viz');

  // create the clip path
  svg.append('clipPath').attr('id', 'serieClipPath').append('rect').attr('x', -margin.left).attr('y', -margin.top - extraTop).attr('width', griddingData[0].width).attr('height', griddingData[0].height);
  const series = svg.selectAll('g').data(griddingData).join('g').attr('id', d => d[0]).attr('transform', d => 'translate(' + d.x + ',' + d.y + ')');
  mapping.x.dataType === 'number' ? mapping.x.dataType = {
    type: 'number'
  } : null; // @TODO it should be better to have always the same kind of object in mapping

  // add grid
  // the frame around each panel only separates panels: a single one needs none
  if (showGrid && griddingData.length > 1) {
    svg.append('g').attr('id', 'grid').selectAll('rect').data(griddingData).enter().append('rect').attr('x', d => d.x).attr('y', d => d.y).attr('width', d => d.width).attr('height', d => d.height).attr('fill', 'none').attr('stroke', '#ccc');
  }
  // now add everything to each series

  series.each(function (d, serieIndex) {
    // load the single selection
    const selection = d3.select(this).append('g').attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')');
    // add the clip path
    // clip-path: url(#clipPath);
    selection.attr('clip-path', 'url(#serieClipPath)');

    // compute each serie width and height
    const serieWidth = d.width - margin.right - margin.left - extraRight;
    const serieHeight = d.height - margin.top - margin.bottom - extraTop - extraBottom;

    // get domains
    const xDomain = d3.extent(data, e => e.x);
    const yDomain = useSameScale ?
    // compute extent of the whole dataset
    d3.extent(data, e => e.y) :
    // compute extent of the single serie
    d3.extent(d[1].map(e => e[1]).flat(2), e => e.y);
    if (yOrigin) {
      yDomain[0] = 0;
    }

    // BioChartist: a logarithmic axis needs positive values; lower ones sit at the foot of it
    const yValues = useSameScale ? data : d[1].map(e => e[1]).flat(2);
    const lowestPositive = d3.min(yValues.filter(e => e.y > 0), e => e.y);
    const yLogOn = !!yLog && lowestPositive !== undefined;
    if (yLogOn) {
      yDomain[0] = lowestPositive / 1.1;
      yDomain[1] = yDomain[1] * 1.1;
    }

    // define the x scale
    let xScale;
    switch (mapping.x.dataType.type) {
      case 'number':
        xScale = d3.scaleLinear().domain(xDomain).nice().range([0, serieWidth]);
        break;
      case 'date':
        xScale = d3.scaleTime().domain(xDomain).nice().range([0, serieWidth]);
        break;
    }

    // define the y scale
    const yRange = manualRange(yManual, yMin, yMax);
    const yScale = (yLogOn ? d3.scaleLog() : d3.scaleLinear()).domain(yRange ? yLogOn ? [Math.max(yRange[0], yDomain[0]), yRange[1]] : yRange : yDomain);
    // typed by hand: the lines are cut at the ends of the range
    if (yRange || yLogOn) yScale.clamp(true);else yScale.nice();
    yScale.range([serieHeight, 0]);

    // define the line path function
    const line = d3.line().x(function (d) {
      return xScale(d.x);
    }).y(function (d) {
      return yScale(d.y);
    })
    // smoothing passes through every point like Excel's "smoothed line":
    // 0 is the selected curve, more rounds the corners (tension 1 -> 0)
    .curve(smoothing > 0 ? d3.curveCardinal.tension(1 - smoothing / 100) : d3[interpolation]);
    const xAxis = createXAxis({
      xScale,
      yScale,
      serieHeight,
      serieWidth,
      yDomain,
      xTicksAuto,
      xTicksAmount,
      xTicksOuter,
      label: mapping['x'].value,
      labelOffset: 15 + 12,
      showLabel: serieIndex == 0 || repeatAxesLabels,
      axisLabelStyles: styles.axisLabel
    });
    const yAxis = createYAxis({
      yScale,
      xOffset: mapping.x.dataType.type === 'date' || xDomain[0] >= 0 ? 0 : xScale(0),
      yTicksAuto,
      yTicksAmount,
      yTicksOuter,
      label: mapping['y'].value,
      labelAbove: -6,
      showLabel: serieIndex == 0 || repeatAxesLabels,
      axisLabelStyles: styles.axisLabel,
      tickSizeOuter: 0
    });
    const axisLayer = selection.append('g').attr('id', 'axis');
    axisLayer.append('g').call(xAxis);
    axisLayer.append('g').call(yAxis);
    if (refShow) {
      drawRefLine(selection, {
        scale: yScale,
        value: refValue,
        label: refLabel,
        length: serieWidth,
        styles
      });
    }

    // create a group for each line.
    // the group will contain the line and the dots.

    const groups = selection.append('g').attr('id', 'viz').selectAll('g').data(d => d[1]) // pass the single line
    .join('g').attr('id', d => d[0]);
    groups.append('path').attr('d', d => line(d[1])).attr('stroke', d => colorScale(d[1][0].color)).attr('stroke-width', strokeWidth).attr('fill', 'none');

    // BioChartist: the trend of each line, a straight line fitted to it or a moving average
    if (trendKind === 'linear' || trendKind === 'movingAverage') {
      const asNumber = v => +v;
      const lines = selection.datum()[1].map(l => ({
        name: l[0],
        color: colorScale(l[1][0].color),
        points: l[1].map(p => ({
          x: asNumber(p.x),
          y: p.y
        }))
      }));
      if (trendKind === 'linear') {
        drawTrend(selection.append('g').attr('id', 'trend'), lines, {
          xScale,
          yScale,
          styles,
          band: trendBand,
          stats: trendStats,
          strokeWidth: strokeWidth * 0.9,
          xName: mapping.x.value,
          yName: mapping.y.value
        });
      } else {
        const layer = selection.append('g').attr('id', 'trend').attr('class', 'ig-trend');
        lines.forEach(l => {
          layer.append('path').attr('class', 'ig-trend-line').attr('d', d3.line().x(p => xScale(p.x)).y(p => yScale(p.y))(movingAverage(l.points, trendWindow))).attr('fill', 'none').attr('stroke', l.color).attr('stroke-width', strokeWidth * 0.9).attr('stroke-dasharray', '6 3');
        });
      }
    }
    if (showPoints) {
      groups.append('g').selectAll('circle').data(d => d[1]).join('circle').attr('class', 'dot').attr('cx', d => xScale(d.x)).attr('cy', d => yScale(d.y)).attr('r', dotsDiameter / 2).attr('fill', d => colorScale(d.color));
    }

    // add lines labels
    if (showLabels) {
      let labels = groups.append('text').attr('font-family', 'sans-serif').attr('font-size', 10).attr('class', labelsInSeriesColor ? 'labels ig-colored' : 'labels').attr('fill', d => labelsInSeriesColor ? colorScale(d[1][0].color) : null).attr('font-weight', labelsInSeriesColor ? 600 : null).attr('data-priority', d => d3.max(d[1], e => e.y)) // the app hides overlaps again if the text grows
      .text(d => d[0]);
      if (labelsPosition == 'side') {
        labels.attr('x', d => xScale(d[1].slice(-1)[0].x)) // get last x
        .attr('y', d => Math.min(yScale(d[1].slice(-1)[0].y), serieHeight - 8)) // get last y, never on the axis
        .attr('dx', 5).attr('dy', 4).attr('text-anchor', 'start');
      } else if (labelsPosition == 'inline') {
        labels.attr('x', d => {
          const maxPos = d3.greatest(d[1], e => e.y);
          return xScale(maxPos.x);
        }).attr('y', d => {
          const maxPos = d3.greatest(d[1], e => e.y);
          return Math.min(yScale(maxPos.y), serieHeight - 8); // never on the axis
        }).attr('dx', 0).attr('dy', -4).attr('text-anchor', d => {
          // a name at either end of the plot stays inside the figure
          const x = xScale(d3.greatest(d[1], e => e.y).x);
          const half = textWidth$9(d[0]) / 2;
          if (x + half > serieWidth + margin.right + extraRight) return 'end';
          if (x - half < -margin.left) return 'start';
          return 'middle';
        });
      }
    }

    // add series titles
    if (showSeriesLabels) {
      d3.select(this).append('text').attr('y', 12).attr('x', 4).text(d => d[0]).styles(styles.seriesLabel);
    }
  });

  // names that would be written over each other: the lines with the highest peak keep theirs
  if (showLabels && hideOverlaps) {
    hideOverlappingLabels(svgNode.querySelectorAll('text.labels'), node => d3.max(d3.select(node).datum()[1], e => e.y), 2, svgNode.querySelectorAll('.tick text'));
  }
  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$w = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 15,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 20,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  strokeWidth: {
    type: 'number',
    label: 'Line width',
    default: 1,
    min: 0.5,
    step: 0.5,
    group: 'chart'
  },
  smoothing: {
    type: 'number',
    label: 'Smooth lines (replaces the curve type)',
    default: 0,
    min: 0,
    max: 100,
    step: 5,
    group: 'chart'
  },
  showPoints: {
    type: 'boolean',
    label: 'Show dots on data values',
    default: false,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Dots diameter',
    default: 2,
    group: 'chart',
    disabled: {
      showPoints: false
    }
  },
  interpolation: {
    type: 'text',
    label: 'Curve type',
    default: 'curveBumpX',
    options: [{
      label: 'Basis',
      value: 'curveBasis'
    }, {
      label: 'Bundle',
      value: 'curveBundle'
    }, {
      label: 'Bump',
      value: 'curveBumpX'
    }, {
      label: 'Cardinal',
      value: 'curveCardinal'
    }, {
      label: 'Catmull–Rom',
      value: 'curveCatmullRom'
    }, {
      label: 'Linear',
      value: 'curveLinear'
    }, {
      label: 'Monotone X',
      value: 'curveMonotoneX'
    }, {
      label: 'Natural',
      value: 'curveNatural'
    }, {
      label: 'Step',
      value: 'curveStep'
    }, {
      label: 'Step After',
      value: 'curveStepAfter'
    }, {
      label: 'Step Before',
      value: 'curveStepBefore'
    }],
    group: 'chart'
  },
  yOrigin: {
    type: 'boolean',
    label: 'Set Y origin to 0',
    default: false,
    group: 'chart',
    requiredDimensions: ['y']
  },
  yLog: {
    type: 'boolean',
    label: 'Logarithmic Y scale',
    default: false,
    group: 'chart'
  },
  ...refOptions,
  trendKind: {
    type: 'text',
    label: 'Trend of each line',
    group: 'chart',
    options: [{
      label: 'None',
      value: 'none'
    }, {
      label: 'Straight line (least squares)',
      value: 'linear'
    }, {
      label: 'Moving average',
      value: 'movingAverage'
    }],
    default: 'none'
  },
  trendWindow: {
    type: 'number',
    label: 'Points in the moving average',
    default: 5,
    group: 'chart',
    disabled: {
      trendKind: 'none'
    }
  },
  trendBand: {
    type: 'text',
    label: 'Band around the trend line',
    group: 'chart',
    options: [{
      label: 'None',
      value: 'none'
    }, {
      label: '95% confidence interval of the line',
      value: 'confidence'
    }, {
      label: '95% prediction interval',
      value: 'prediction'
    }, {
      label: '±1 standard deviation of the residuals',
      value: 'sd'
    }],
    default: 'none',
    disabled: {
      trendKind: 'none'
    }
  },
  trendStats: {
    type: 'boolean',
    label: 'Write the equation, R², p and n over the plot',
    default: false,
    group: 'chart',
    disabled: {
      trendKind: 'none'
    }
  },
  yManual: {
    type: 'boolean',
    label: 'Set Y range manually',
    default: false,
    group: 'chart',
    requiredDimensions: ['y']
  },
  yMin: {
    type: 'number',
    label: 'Y minimum',
    default: 0,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  yMax: {
    type: 'number',
    label: 'Y maximum',
    default: 100,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  columnsNumber: {
    type: 'number',
    label: 'Number of columns',
    default: 0,
    group: 'series'
  },
  xTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on x axis',
    default: true,
    group: 'axes'
  },
  xTicksAmount: {
    type: 'number',
    label: 'Max. ticks on x axis',
    default: 1,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  xTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on x axis',
    default: false,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  yTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on y axis',
    default: true,
    group: 'axes'
  },
  yTicksAmount: {
    type: 'number',
    label: 'Max. ticks on y axis',
    default: 1,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  yTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on y axis',
    default: false,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  sortSeriesBy: {
    type: 'text',
    label: 'Sort series by',
    group: 'series',
    options: ['Total value (descending)', 'Total value (ascending)', 'Name', 'Original'],
    default: 'Total value (descending)'
  },
  useSameScale: {
    type: 'boolean',
    label: 'Use same scale',
    default: true,
    group: 'series'
  },
  showSeriesLabels: {
    type: 'boolean',
    label: 'Show series titles',
    default: true,
    group: 'series'
  },
  repeatAxesLabels: {
    type: 'boolean',
    label: 'Repeat axis labels for each series',
    default: false,
    group: 'series'
  },
  showLabels: {
    type: 'boolean',
    label: 'Show labels',
    default: true,
    group: 'labels'
  },
  labelsPosition: {
    type: 'text',
    label: 'Labels position',
    options: ['inline', 'side'],
    default: 'inline',
    group: 'labels',
    disabled: {
      showLabels: false
    }
  },
  labelsInSeriesColor: {
    type: 'boolean',
    label: 'Labels in the colour of their line',
    default: false,
    group: 'labels',
    disabled: {
      showLabels: false
    }
  },
  hideOverlappingLabels: {
    type: 'boolean',
    label: 'Hide labels that overlap',
    default: true,
    group: 'labels',
    disabled: {
      showLabels: false
    }
  },
  showGrid: {
    type: 'boolean',
    label: 'Show series grid',
    default: true,
    group: 'series'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var linechart = {
  metadata: metadata$w,
  dimensions: dimensions$v,
  mapData: mapData$v,
  render: render$w,
  visualOptions: visualOptions$w,
  styles
};

var img$$ = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3crect class='cls-1' x='34' y='10' width='4' height='4'/%3e %3crect class='cls-1' x='27' y='19' width='2' height='2'/%3e %3crect class='cls-1' x='26' y='26' width='4' height='4'/%3e %3crect class='cls-1' x='32' y='24' width='8' height='8'/%3e %3crect class='cls-1' x='42' y='26' width='4' height='4'/%3e %3crect class='cls-1' x='19' y='35' width='2' height='2'/%3e %3crect class='cls-1' x='8' y='40' width='8' height='8'/%3e %3crect class='cls-1' x='32' y='40' width='8' height='8'/%3e %3c/g%3e %3cg id='primary'%3e %3crect class='cls-2' x='8' y='8' width='8' height='8'/%3e %3crect class='cls-2' x='18' y='10' width='4' height='4'/%3e %3crect class='cls-2' x='24' y='8' width='8' height='8'/%3e %3crect class='cls-2' x='43' y='11' width='2' height='2'/%3e %3crect class='cls-2' x='10' y='18' width='4' height='4'/%3e %3crect class='cls-2' x='19' y='19' width='2' height='2'/%3e %3crect class='cls-2' x='42' y='18' width='4' height='4'/%3e %3crect class='cls-2' x='34' y='18' width='4' height='4'/%3e %3crect class='cls-2' x='9' y='25' width='6' height='6'/%3e %3crect class='cls-2' x='17' y='25' width='6' height='6'/%3e %3crect class='cls-2' x='10' y='34' width='4' height='4'/%3e %3crect class='cls-2' x='27' y='35' width='2' height='2'/%3e %3crect class='cls-2' x='34' y='34' width='4' height='4'/%3e %3crect class='cls-2' x='43' y='35' width='2' height='2'/%3e %3crect class='cls-2' x='19' y='43' width='2' height='2'/%3e %3crect class='cls-2' x='26' y='42' width='4' height='4'/%3e %3crect class='cls-2' x='42' y='42' width='4' height='4'/%3e %3c/g%3e%3c/svg%3e";

var img$_ = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3crect x='24' y='16' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.63'/%3e%3crect x='54.7' y='16' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.90'/%3e%3crect x='85.3' y='16' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.90'/%3e%3crect x='116' y='16' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.70'/%3e%3crect x='146.7' y='16' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.60'/%3e%3crect x='177.3' y='16' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.69'/%3e%3crect x='208' y='16' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.77'/%3e%3crect x='238.7' y='16' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.62'/%3e%3crect x='269.3' y='16' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='24' y='49' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.88'/%3e%3crect x='54.7' y='49' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.80'/%3e%3crect x='85.3' y='49' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.49'/%3e%3crect x='116' y='49' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.29'/%3e%3crect x='146.7' y='49' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.37'/%3e%3crect x='177.3' y='49' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.61'/%3e%3crect x='208' y='49' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.70'/%3e%3crect x='238.7' y='49' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.60'/%3e%3crect x='269.3' y='49' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.55'/%3e%3crect x='24' y='82' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.63'/%3e%3crect x='54.7' y='82' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.52'/%3e%3crect x='85.3' y='82' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.42'/%3e%3crect x='116' y='82' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.57'/%3e%3crect x='146.7' y='82' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.87'/%3e%3crect x='177.3' y='82' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='1.00'/%3e%3crect x='208' y='82' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.82'/%3e%3crect x='238.7' y='82' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.56'/%3e%3crect x='269.3' y='82' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.50'/%3e%3crect x='24' y='115' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.88'/%3e%3crect x='54.7' y='115' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.67'/%3e%3crect x='85.3' y='115' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.60'/%3e%3crect x='116' y='115' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.71'/%3e%3crect x='146.7' y='115' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.76'/%3e%3crect x='177.3' y='115' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.57'/%3e%3crect x='208' y='115' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.31'/%3e%3crect x='238.7' y='115' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.29'/%3e%3crect x='269.3' y='115' width='26.7' height='29' rx='4' fill='%23136E86' fill-opacity='0.53'/%3e%3c/svg%3e";

const metadata$v = {
  name: 'Matrix Plot',
  id: 'rawgraphs.matrixplot',
  thumbnail: img$_,
  icon: img$$,
  categories: ['correlations', 'time series', 'proportions'],
  description: 'It allows comparison of two categorical dimensions, disposing them on the horizontal and vertical axes. Each glyph (square or circle) represents a possible correlation among the two dimensions. Associated quantitative variables can be represented with size and/or color.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/matrixplot',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-matrix-plot/'
};

const dimensions$u = [{
  id: 'x',
  name: 'X Axis',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'y',
  name: 'Y Axis',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'size',
  name: 'Size',
  validTypes: ['number'],
  required: false,
  aggregation: true,
  aggregationDefault: 'sum'
}, {
  id: 'color',
  name: 'Color',
  validTypes: ['number', 'date', 'string'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}, {
  id: 'label',
  name: 'Label',
  validTypes: ['number', 'date', 'string'],
  required: false,
  multiple: true,
  aggregation: true,
  aggregationDefault: 'csvDistinct'
}];

const mapData$u = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);
  const labelAggregators = getDimensionAggregator('label', mapping, dataTypes, dimensions);

  // add the non-compulsory dimensions.
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  'size' in mapping ? null : mapping.size = {
    value: undefined
  };
  'label' in mapping ? null : mapping.label = {
    value: undefined
  };
  const result = d3.rollups(data, v => {
    return {
      x: v[0][mapping.x.value],
      // get the first one since it's grouped
      y: v[0][mapping.y.value],
      // get the first one since it's grouped
      size: mapping.size.value ? sizeAggregator(v.map(d => d[mapping.size.value])) : v.length,
      // aggregate. If not mapped, give 1 as size
      color: mapping.color.value ? colorAggregator(v.map(d => d[mapping.color.value])) : undefined,
      // aggregate, by default single color.
      label: mapping.label.value ? mapping.label.value.map((label, i) => {
        return labelAggregators[i](v.map(d => d[label]));
      }) : undefined // create array of strings
    };
  }, d => d[mapping.x.value] + '_' + d[mapping.y.value] // crossgrup functions
  );
  return result.map(d => d[1]);
};

// width of a text in the axis font, to leave room for the names around the plot
function textWidth$8(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '10px Arial, sans-serif';
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * 5.5;
  }
}
function render$v(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    padding,
    rounding,
    sortXAxisBy,
    sortYAxisBy,
    showGrid,
    colorScale,
    labelStyles,
    showLabelsOutline,
    // legend
    showLegend,
    legendWidth
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };

  // The names of the rows stand on the left, those of the columns turned at the top, and the titles of
  // the two axes beside them: the plot leaves them the room the margins do not have.
  const widest = key => d3.max(data, d => textWidth$8(d[key])) || 0;
  const yTitleWidth = mapping.y.value ? textWidth$8(mapping.y.value) * 1.2 : 0;
  const xTitleWidth = mapping.x.value ? textWidth$8(mapping.x.value) * 1.2 : 0;
  const extraLeft = Math.max(0, Math.max(widest('y') + 14, yTitleWidth + 13) - margin.left);
  const extraTop = Math.max(0, Math.max(widest('x') * 0.71 + 14, 18) - margin.top);
  const extraRight = Math.max(0, xTitleWidth * 0.71 + 12 - margin.right);
  let chartWidth = width - margin.left - margin.right - extraLeft - extraRight;
  let chartHeight = height - margin.top - margin.bottom - extraTop;

  //check if there are negative values, in case throw error
  data.forEach(d => {
    if (d.size < 0) {
      throw new Error('Values cannot be negative');
    }
  });

  // sort data
  let rowsValues = d3.rollups(data, v => d3.sum(v, d => d.size), d => d.y).map(d => ({
    key: d[0],
    value: d[1]
  }));
  const colsValues = d3.rollups(data, v => d3.sum(v, d => d.size), d => d.x).map(d => ({
    key: d[0],
    value: d[1]
  }));
  switch (sortXAxisBy) {
    case 'Total value (descending)':
      colsValues.sort((a, b) => d3.descending(a.value, b.value));
      break;
    case 'Total value (ascending)':
      colsValues.sort((a, b) => d3.ascending(a.value, b.value));
      break;
    case 'Name':
      colsValues.sort((a, b) => d3.ascending(a.key, b.key));
  }
  switch (sortYAxisBy) {
    case 'Total value (descending)':
      rowsValues.sort((a, b) => d3.descending(a.value, b.value));
      break;
    case 'Total value (ascending)':
      rowsValues.sort((a, b) => d3.ascending(a.value, b.value));
      break;
    case 'Name':
      rowsValues.sort((a, b) => d3.ascending(a.key, b.key));
  }

  // first thing, understand if there are more rows or lines
  const rows = [...new Set(rowsValues.map(d => d.key))];
  const cols = [...new Set(colsValues.map(d => d.key))];
  let cellSize;
  if (rows.length > cols.length) {
    cellSize = (chartHeight - rows.length * padding) / rows.length;
    chartWidth = (cellSize + padding) * cols.length;
  } else {
    cellSize = (chartWidth - cols.length * padding) / cols.length;
    chartHeight = (cellSize + padding) * rows.length;
  }
  const x = d3.scaleBand().range([0, chartWidth]).domain(cols).padding(padding / cellSize); // d3 expects padding expressed in % (0-1)

  const y = d3.scaleBand().range([0, chartHeight]).domain(rows).padding(padding / cellSize); // d3 expects padding expressed in % (0-1)

  const sizeScale = d3.scaleSqrt().domain([0, d3.max(data, d => d.size)]).range([0, cellSize]);
  const roundingScale = d3.scaleLinear().domain([0, 100]).rangeRound([0, 50]);

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + (margin.left + extraLeft) + ',' + (margin.top + extraTop) + ')').attr('id', 'viz');
  if (showGrid) {
    // add the X gridlines
    svg.append('g').attr('class', 'grid').attr('transform', 'translate(' + (cellSize / 2 + 1) + ',0)') // not clear why there is an offset of 2px
    .call(d3.axisTop(x).tickSize(Math.round(-chartHeight + 1)).tickSizeOuter(0));

    // add the Y gridlines
    svg.append('g').attr('class', 'grid').attr('transform', 'translate(0,' + (cellSize / 2 + 1) + ')') // not clear why there is an offset of 2px
    .call(d3.axisLeft(y).tickSize(Math.round(-chartWidth + 1)).tickSizeOuter(0));
  }
  // add top x axis
  svg.append('g').call(d3.axisTop(x).tickSizeOuter(0)).selectAll('text').attr('dx', Math.sqrt(12)) // proportional to text size. @TODO we should use a variable.
  .attr('dy', Math.sqrt(12)) // proportional to text size. @TODO we should use a variable
  .attr('text-anchor', 'start').attr('transform', 'rotate(-45)');

  // add left y axis
  svg.append('g').call(d3.axisLeft(y).tickSizeOuter(0)).selectAll('text');

  // add y axis title
  svg.append('text').attr('dx', -9) // proportional to tick lines
  .attr('dy', -9) // proportional to tick lines
  .style('text-anchor', 'end').text(mapping.y.value).styles(styles.axisLabel);

  // add x axis title
  svg.append('text').attr('x', (chartWidth + 9) / Math.sqrt(2)) // proportional to tick lines
  .attr('y', (chartWidth + 9) / Math.sqrt(2)) // proportional to tick lines
  .attr('dx', Math.sqrt(12)) // proportional to text size. @TODO we should use a variable.
  .attr('dy', -Math.sqrt(12)) // proportional to text size. @TODO we should use a variable.
  .attr('transform', 'rotate(-45)').style('text-anchor', 'start').text(mapping.x.value).styles(styles.axisLabel);

  // draw squares or circles for each value
  svg.selectAll().data(data).enter().append('rect').attr('x', d => x(d.x) + (cellSize - sizeScale(d.size)) / 2).attr('y', d => y(d.y) + (cellSize - sizeScale(d.size)) / 2).attr('rx', d => roundingScale(rounding) * sizeScale(d.size) / 100).attr('ry', d => roundingScale(rounding) * sizeScale(d.size) / 100).attr('width', d => sizeScale(d.size)).attr('height', d => sizeScale(d.size)).style('fill', d => colorScale(d.color));
  const labelsLayer = svg.append('g').attr('id', 'labels');
  labelsLayer.selectAll('g').data(mapping.label.value ? data : []).join('g').attr('transform', d => `translate(${x(d.x) + cellSize / 2},${y(d.y) + cellSize / 2})`).append('text').attr('x', 0).attr('y', 0).attr('text-anchor', 'middle').attr('dominant-baseline', 'text-before-edge').selectAll('tspan').data(d => Array.isArray(d.label) ? d.label : [d.label]).join('tspan').attr('x', 0).attr('y', 0).attr('dy', (d, i) => i * (+styles[labelStyles[i]].fontSize.replace('px', '') + 2)).text((d, i) => {
    if (d && mapping.label.dataType[i].type === 'date') {
      return d3.timeFormat(dateFormats$1[mapping.label.dataType[i].dateFormat])(d);
    } else {
      return d;
    }
  }).styles((d, i) => styles[labelStyles[i]]);
  labelsLayer.selectAll('text').call(sel => {
    return sel.attr('transform', function (d) {
      const height = sel.node().getBBox().height;
      return `translate(0,${-height / 2})`;
    });
  });
  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    labelsLayer.selectAll('text').styles(styles.labelOutline);
  }
  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    if (mapping.size.value) {
      const legendSizeScale = sizeScale.copy();
      const maxSize = sizeScale(d3.max(data, d => d.size)) > legendWidth * 0.66 ? legendWidth * 0.66 : sizeScale(d3.max(data, d => d.size));
      const shape = rounding >= 100 ? 'circle' : 'square';
      legendSizeScale.domain(d3.extent(data, d => d.size)).rangeRound([sizeScale(d3.min(data, d => d.size)), maxSize]);
      if (shape === 'circle') {
        legendSizeScale.rangeRound(legendSizeScale.range().map(d => d / 2));
      }
      chartLegend.addSize(mapping.size.value, legendSizeScale, shape);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$v = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 100,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 50,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  rounding: {
    type: 'number',
    label: 'Round Corners (%)',
    default: 0,
    min: 0,
    max: 100,
    step: 1,
    group: 'chart'
  },
  padding: {
    type: 'number',
    label: 'Padding',
    default: 2,
    group: 'chart'
  },
  sortXAxisBy: {
    type: 'text',
    label: 'Sort X axis by',
    group: 'chart',
    options: ['Total value (descending)', 'Total value (ascending)', 'Name', 'Original'],
    default: 'Original'
  },
  sortYAxisBy: {
    type: 'text',
    label: 'Sort Y axis by',
    group: 'chart',
    options: ['Total value (descending)', 'Total value (ascending)', 'Name', 'Original'],
    default: 'Original'
  },
  showGrid: {
    type: 'boolean',
    label: 'Show grid',
    default: false,
    group: 'chart'
  },
  labelStyles: {
    type: 'text',
    label: 'Label',
    group: 'labels',
    options: [{
      label: 'Primary',
      value: 'labelPrimary'
    }, {
      label: 'Secondary',
      value: 'labelSecondary'
    }, {
      label: 'Italic',
      value: 'labelItalic'
    }],
    default: 'labelPrimary',
    repeatFor: 'label',
    repeatDefault: ['labelPrimary', 'labelSecondary', 'labelItalic']
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var matrixplot = {
  metadata: metadata$v,
  dimensions: dimensions$u,
  mapData: mapData$u,
  render: render$v,
  visualOptions: visualOptions$v,
  styles
};

var img$Z = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3crect class='cls-1' x='8' y='8' width='1' height='40'/%3e %3crect class='cls-1' x='47' y='8' width='1' height='40'/%3e %3crect class='cls-1' x='21' y='8' width='1' height='40'/%3e %3crect class='cls-1' x='34' y='8' width='1' height='40'/%3e %3c/g%3e %3cg id='primary'%3e %3cpolygon class='cls-2' points='34.34 30.518 21.356 17.91 8.148 21.497 7.886 20.532 21.644 16.796 34.66 29.435 47.894 26.822 48.087 27.803 34.34 30.518'/%3e %3cpolygon class='cls-2' points='8.567 42.77 7.796 42.132 21.115 26.021 34.419 14.916 48.161 21.059 47.752 21.972 34.581 16.084 21.82 26.723 8.567 42.77'/%3e %3cpolygon class='cls-2' points='8.2 45.594 7.86 44.654 21.455 39.732 34.585 42.007 48.064 43.886 47.926 44.876 34.431 42.995 21.545 40.762 8.2 45.594'/%3e %3c/g%3e%3c/svg%3e";

var img$Y = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='280' y1='16' x2='280' y2='144' stroke='%237F909E' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='200' y1='16' x2='200' y2='144' stroke='%237F909E' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='120' y1='16' x2='120' y2='144' stroke='%237F909E' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='40' y1='16' x2='40' y2='144' stroke='%237F909E' stroke-width='2' stroke-linecap='round'/%3e%3cpath d='M40 98.3L120 56.1L200 90.7L280 63.8' fill='none' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 77.6L120 84.3L200 62.9L280 101.9' fill='none' stroke='%232FA39E' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 49.7L120 61L200 104.2L280 83.1' fill='none' stroke='%23E0633F' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 110.6L120 55.9L200 88L280 47.8' fill='none' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 71.8L120 92.1L200 51.5L280 98.5' fill='none' stroke='%232FA39E' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 41.3L120 63.1L200 110.7L280 80.3' fill='none' stroke='%23E0633F' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 115.3L120 59.7L200 81.1L280 59.5' fill='none' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 68.2L120 87.8L200 53.9L280 115.8' fill='none' stroke='%232FA39E' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 50.4L120 57.6L200 123.5L280 65' fill='none' stroke='%23E0633F' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 108.2L120 58.4L200 85.5L280 62.9' fill='none' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 69.1L120 85.3L200 68.3L280 95.9' fill='none' stroke='%232FA39E' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 49.9L120 57.4L200 100.7L280 81.7' fill='none' stroke='%23E0633F' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 111.9L120 55.1L200 83.1L280 52.8' fill='none' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 60.5L120 102L200 57.5L280 91.5' fill='none' stroke='%232FA39E' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 40.4L120 56.7L200 124.1L280 70' fill='none' stroke='%23E0633F' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 90.7L120 53.9L200 103.4L280 49.4' fill='none' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 76L120 95.9L200 49.6L280 98.7' fill='none' stroke='%232FA39E' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3cpath d='M40 41.4L120 61.4L200 103.7L280 70.9' fill='none' stroke='%23E0633F' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' opacity='.62'/%3e%3c/svg%3e";

const metadata$u = {
  name: 'Parallel coordinates',
  id: 'rawgraphs.parallelcoordinates',
  thumbnail: img$Y,
  icon: img$Z,
  categories: ['correlations', 'distributions'],
  description: 'It displays multiple continuous dimensions as axes, and each row in the dataset produces a line connecting its values across the axes.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/parallelcoordinates',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-parallel-coordinates/'
};

const dimensions$t = [{
  id: 'dimensions',
  name: 'Dimensions',
  validTypes: ['number', 'date'],
  required: true,
  multiple: true
}, {
  id: 'color',
  name: 'Color',
  validTypes: ['number', 'date', 'string'],
  required: false
}];

const mapData$t = {
  dimensions: 'get',
  color: 'get'
};

/*
Credits:
Inspired by https://observablehq.com/@d3/parallel-coordinates
*/

// width of a text in the axis font, to leave room for the numbers and titles of the axes
function textWidth$7(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '10px Arial, sans-serif';
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * 5.5;
  }
}
function render$u(node, data, visualOptions, mapping, originalData, styles) {
  // destructurate visual visualOptions
  const {
    // default options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // chart
    orientation,
    strokeWidth,
    strokeOpacity,
    // color
    colorScale,
    // legend
    showLegend,
    legendWidth
    // add below other options defined in visualOptions.js
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const horizontal = orientation == 'horizontal';
  const keys = mapping.dimensions.value;

  // The numbers of an axis stand on its left and its title above it: the plot leaves room for the
  // first axis' numbers, the last title's half width and one line above (what the margins lack).
  const firstScale = d3.scaleLinear(d3.extent(data, d => d.dimensions[0]), [0, 100]);
  const firstTick = firstScale.tickFormat(10);
  const numbersWidth = d3.max(firstScale.ticks(10), t => textWidth$7(firstTick(t))) || 0;
  const titleHalf = (d3.max(keys, k => textWidth$7(k)) || 0) / 2;
  const extraLeft = Math.max(0, (horizontal ? titleHalf : Math.max(numbersWidth + 12, titleHalf)) - margin.left);
  const extraRight = Math.max(0, titleHalf + 4 - margin.right);
  const extraTop = Math.max(0, 18 - margin.top);
  let chartWidth = width - margin.left - margin.right - extraLeft - extraRight;
  let chartHeight = height - margin.top - margin.bottom - extraTop;

  // select the SVG element
  const svg = d3.select(node);
  // add background
  svg.append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  //add viz group
  let viz = svg.append('g').attr('id', 'viz').attr('transform', `translate(${margin.left + extraLeft},${margin.top + extraTop})`);

  // create a boolean variable for simplicity

  const axesScales = new Map(Array.from(keys, (key, i) => [key, d3.scaleLinear(d3.extent(data, d => d.dimensions[i]), [0, horizontal ? chartWidth : chartHeight])]));
  const catScales = d3.scalePoint(keys, [0, horizontal ? chartHeight : chartWidth]);
  const line = d3.line();
  if (horizontal) {
    line.x((d, i) => axesScales.get(keys[i])(d)).y((d, i) => catScales(keys[i]));
  } else {
    line.y((d, i) => axesScales.get(keys[i])(d)).x((d, i) => catScales(keys[i]));
  }

  //add lines
  viz.append('g').attr('id', 'lines').attr('fill', 'none').selectAll('path').data(data).join('path').attr('d', d => line(d.dimensions)).attr('stroke', d => colorScale(d.color)).attr('stroke-width', strokeWidth).attr('stroke-opacity', strokeOpacity);

  // add axes
  viz.append('g').selectAll('g').data(keys).join('g').attr('transform', d => horizontal ? `translate(0,${catScales(d)})` : `translate(${catScales(d)},0)`).each(function (d) {
    if (horizontal) {
      d3.select(this).call(d3.axisBottom(axesScales.get(d)));
    } else {
      d3.select(this).call(d3.axisLeft(axesScales.get(d)));
    }
  }).call(g => g.append('text').attr('y', -6).attr('text-anchor', horizontal ? 'start' : 'middle').attr('fill', 'currentColor').text(d => d).styles(styles.axisLabel));
  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = svg.append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$u = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 20,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 20,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 20,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  orientation: {
    type: 'text',
    label: 'Orientation',
    group: 'chart',
    options: [{
      label: 'Vertical',
      value: 'vertical'
    }, {
      label: 'Horizontal',
      value: 'horizontal'
    }],
    default: 'vertical'
  },
  strokeWidth: {
    type: 'number',
    label: 'Stroke width',
    default: 1.5,
    group: 'chart'
  },
  strokeOpacity: {
    group: 'chart',
    type: 'number',
    label: 'Lines opacity (0-1)',
    default: 0.8,
    step: 0.1,
    min: 0,
    max: 1
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var parallelcoordinates = {
  metadata: metadata$u,
  dimensions: dimensions$t,
  mapData: mapData$t,
  render: render$u,
  visualOptions: visualOptions$u,
  styles
};

var img$X = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M29%2c7.0059A20.3962%2c20.3962%2c0%2c0%2c1%2c47.9209%2c20.92L29%2c26.82Z'/%3e %3cpath class='cls-1' d='M30.4805%2c27.4062%2c48.2178%2c21.875a20.556%2c20.556%2c0%2c0%2c1%2c.4384%2c9.36Z'/%3e %3c/g%3e %3cg id='primary'%3e %3cpath class='cls-2' d='M28.5%2c48A20.5%2c20.5%2c0%2c0%2c1%2c28%2c7.0059v20.9l20.4512%2c4.3086A20.5831%2c20.5831%2c0%2c0%2c1%2c28.5%2c48Z'/%3e %3c/g%3e%3c/svg%3e";

var img$W = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cg transform='translate(102 80)'%3e%3cpath d='M12.3%2c-58.7A60%2c60%2c0%2c0%2c1%2c32.2%2c50.6L0%2c0Z' fill='%23136E86' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3cpath d='M31.6%2c51A60%2c60%2c0%2c0%2c1%2c-54.2%2c25.6L0%2c0Z' fill='%236CC5C0' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3cpath d='M-54.5%2c25A60%2c60%2c0%2c0%2c1%2c-41%2c-43.8L0%2c0Z' fill='%23A9B8C4' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3cpath d='M-40.5%2c-44.3A60%2c60%2c0%2c0%2c1%2c11.6%2c-58.9L0%2c0Z' fill='%23F98466' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3c/g%3e%3cg transform='translate(240 86)'%3e%3cpath d='M40%2c1.4A40%2c40%2c0%2c0%2c1%2c-13.3%2c37.7L0%2c0Z' fill='%23136E86' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3cpath d='M-13.7%2c37.6A40%2c40%2c0%2c0%2c1%2c-24.7%2c-31.4L0%2c0Z' fill='%236CC5C0' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3cpath d='M-24.4%2c-31.7A40%2c40%2c0%2c0%2c1%2c40%2c0.9L0%2c0Z' fill='%23A9B8C4' stroke='white' stroke-width='1.75' stroke-linejoin='round'/%3e%3c/g%3e%3c/svg%3e";

const metadata$t = {
  name: 'Pie chart',
  id: 'rawgraphs.piechart',
  thumbnail: img$W,
  icon: img$X,
  categories: ['proportions'],
  description: 'It allows you to see the proportions between values that make up a whole, by using arcs composing a circle.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/piechart',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-pie-chart/'
};

const dimensions$s = [{
  id: 'arcs',
  name: 'Arcs',
  validTypes: ['number'],
  required: true,
  multiple: true,
  operation: 'get',
  aggregation: true,
  aggregationDefault: {
    number: 'sum'
  }
}, {
  id: 'series',
  name: 'Series',
  validTypes: ['number', 'date', 'string'],
  required: false,
  operation: 'get'
}];

// export const mapData = {
//   name: 'get',
//   arcs: 'get',
// }


// copied from radarchart

const mapData$s = function (data, mapping, dataTypes, dimensions) {
  // define aggregators
  // as we are working on a multiple dimension (bars), `getDimensionAggregator` will return an array of aggregator functions
  // the order of aggregators is the same as the value of the mapping
  const arcsAggregators = getDimensionAggregator('arcs', mapping, dataTypes, dimensions);

  // we will use rollup to populate a flat array of objects
  // that will be passed to the render
  let results = [];
  d3.rollups(data, v => {
    let item = {
      series: v[0][mapping.series.value]
    };
    mapping.arcs.value.forEach((arcName, i) => {
      // getting i-th aggregator
      const aggregator = arcsAggregators[i];
      // use it
      item[arcName] = aggregator(v.map(d => d[arcName]));
    });
    results.push(item);
  }, d => d[mapping.series.value] // series grouping
  );
  return results;
};

// a number as written on an arc: whole numbers as they are, others with up to 2 decimals
const formatValue$2 = v => Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.2~f')(v);

// text colour that reads on a fill: dark on light colours, white on dark ones
function readableOn$5(color) {
  const c = d3.rgb(color);
  if (Number.isNaN(c.r)) return '#1b1f27';
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  return lum > 0.6 ? '#1b1f27' : '#ffffff';
}
function colorDomain(data, mapping) {
  const domain = mapping.arcs.value;
  return {
    domain,
    type: 'number'
  };
}
function render$t(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // Series
    columnsNumber,
    showGrid,
    showSeriesLabels,
    sortPiesBy,
    // chart
    showArcValues,
    arcValuesAs,
    equalSizes,
    drawDonut,
    arcTichkness,
    sortArcsBy,
    // legend
    showLegend,
    legendWidth,
    // color
    colorScale
  } = visualOptions;

  // Margin convention
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  data.forEach(d => {
    // compute the total value for each pie
    d.totalValue = d3.sum(mapping.arcs.value.map(arc => d[arc]));
  });

  // arcs sorting functions
  const arcsSortings = {
    totalDescending: function (a, b) {
      return d3.descending(a.value, b.value);
    },
    totalAscending: function (a, b) {
      return d3.ascending(a.value, b.value);
    },
    name: function (a, b) {
      return d3.ascending(a.name, b.name);
    },
    original: function (a, b) {
      return true;
    }
  };

  // computet the total value for each dimension mapped as arc
  let arcsSize = mapping.arcs.value.map(arc => ({
    name: arc,
    value: d3.sum(data.map(d => d[arc]))
  }));
  // sort it, will be used later
  arcsSize.sort(arcsSortings[sortArcsBy]);

  // pies sorting functions
  const pieSortings = {
    totalDescending: function (a, b) {
      return d3.descending(a.totalValue, b.totalValue);
    },
    totalAscending: function (a, b) {
      return d3.ascending(a.totalValue, b.totalValue);
    },
    name: function (a, b) {
      return d3.ascending(a.series, b.series);
    },
    original: function (a, b) {
      return true;
    }
  };
  data.sort(pieSortings[sortPiesBy]);

  // select the SVG element
  const svg = d3.select(svgNode).attr('width', showLegend ? width + legendWidth : width).attr('height', height);

  // add background
  svg.append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const vizLayer = svg.append('g').attr('id', 'viz');
  // create the grid

  // set up grid
  const gridding = d3Gridding.gridding().size([width, height]).mode('grid').padding(0) // no padding, margins will be applied inside
  .cols(columnsNumber);
  const griddingData = gridding(data);
  const series = vizLayer.selectAll('g').data(griddingData).join('g').attr('id', d => d.name).attr('transform', d => 'translate(' + d.x + ',' + d.y + ')');

  // the title of each pie sits above it: the pie gives it the room the top margin does not have
  const titleRoom = showSeriesLabels && mapping.series.value ? 18 : 0;

  //get max radius
  const maxRadius = d3.min([griddingData[0].width - margin.right - margin.left, griddingData[0].height - margin.top - margin.bottom - titleRoom]) / 2;

  //create size scale
  const sizeScale = d3.scaleSqrt().domain([0, d3.max(data, d => d.totalValue)]).range([0, maxRadius]);
  // every pie as big as the biggest, when the sizes are not to show the totals
  const radiusOf = d => equalSizes ? maxRadius : sizeScale(d.totalValue);

  // add grid
  // the frame around each panel only separates panels: a single one needs none
  if (showGrid && griddingData.length > 1) {
    svg.append('g').attr('id', 'grid').selectAll('rect').data(griddingData).enter().append('rect').attr('x', d => d.x).attr('y', d => d.y).attr('width', d => d.width).attr('height', d => d.height).attr('fill', 'none').attr('stroke', '#ccc');
  }

  // do stuff for each pie
  series.each(function (d, seriesIndex) {
    // make a local selection for each serie
    const selection = d3.select(this);

    // compute each serie width and height
    const seriesWidth = d.width - margin.right - margin.left;
    const seriesHeight = d.height - margin.top - margin.bottom - titleRoom;

    //create the pie
    //extrtactt arcs values
    let arcs = arcsSize.map(arc => d[arc.name]);
    // computet angles, using tthte give order and setting sort to null
    let angles = d3.pie().sort(null)(arcs);
    // compuet biggest radius
    let radius = radiusOf(d);
    const total = d3.sum(arcs);
    let arc = d3.arc().innerRadius(drawDonut && radius > arcTichkness ? radius - arcTichkness : 0).outerRadius(radius);
    let pie = selection.append('g').attr('id', 'pie').attr('transform', 'translate(' + (margin.left + seriesWidth / 2) + ',' + (margin.top + titleRoom + seriesHeight / 2) + ')');
    pie.selectAll('path').data(angles).join('path').attr('fill', (d, i) => {
      return colorScale(arcsSize[i].name);
    }).attr('stroke', background).attr('data-seg', (e, i) => `pie${seriesIndex}-${i}`).attr('d', e => arc.startAngle(e.startAngle).endAngle(e.endAngle)());

    // add arcs labels (an arc too thin for its number has none)
    if (showArcValues) {
      let pieLabels = pie.append('g').attr('id', 'labels').selectAll('g').data(angles.filter(e => total > 0 && e.value / total >= 0.03)).join('g').attr('transform', e => {
        return `translate(${arc.startAngle(e.startAngle).endAngle(e.endAngle).centroid(e)})`;
      });
      pieLabels.append('text').attr('class', 'ig-onfill').attr('data-seg', e => `pie${seriesIndex}-${e.index}`).text(e => arcValuesAs === 'percent' ? d3.format('.1~%')(e.value / total) : formatValue$2(e.data)).attr('text-anchor', 'middle').attr('dy', '0.35em').styles(styles.labelSecondary).style('fill', e => readableOn$5(colorScale(arcsSize[e.index].name)));
    }
    if (showSeriesLabels) {
      selection.append('text').text(d => d.series ? d.series : '').attr('y', margin.top + titleRoom + seriesHeight / 2 - radius - 4).attr('x', margin.left + seriesWidth / 2).styles(styles.seriesLabel).style('text-anchor', 'middle').style('dominant-baseline', 'auto');
    }
  });

  // add legend
  if (showLegend) {
    const legendLayer = svg.append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    chartLegend.addColor('Arcs colors', colorScale);
    if (mapping.series.value && !equalSizes) {
      // the circles of the legend are the size of the pies, unless that is too big for a legend
      const fit = Math.min(1, Math.min(45, legendWidth / 2 - 30) / maxRadius);
      const legendSizeScale = sizeScale.copy();
      legendSizeScale.domain(d3.extent(data, d => d.totalValue)).rangeRound([sizeScale(d3.min(data, d => d.totalValue)) * fit, maxRadius * fit]);
      chartLegend.addSize('Area', legendSizeScale, 'circle');
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$t = {
  // Artboard
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 2,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 2,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 2,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: true,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    }
  },
  // chart

  equalSizes: {
    type: 'boolean',
    label: 'Same size for all pies',
    default: false,
    group: 'chart',
    requiredDimensions: ['series']
  },
  drawDonut: {
    type: 'boolean',
    label: 'Draw as donuts',
    default: false,
    group: 'chart'
  },
  arcTichkness: {
    type: 'number',
    label: 'Donut thickness',
    default: 10,
    group: 'chart',
    disabled: {
      drawDonut: false
    }
  },
  sortArcsBy: {
    type: 'text',
    label: 'Sort arcs by',
    group: 'chart',
    options: [{
      label: 'Size (descending)',
      value: 'totalDescending'
    }, {
      label: 'Size (ascending)',
      value: 'totalAscending'
    }, {
      label: 'Name',
      value: 'name'
    }, {
      label: 'Original',
      value: 'original'
    }],
    default: 'name'
  },
  // colors

  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    domain: 'colorDomain',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  // labels

  showSeriesLabels: {
    type: 'boolean',
    label: 'Show pies titles',
    default: true,
    group: 'labels'
  },
  showArcValues: {
    type: 'boolean',
    label: 'Show values on arcs',
    default: false,
    group: 'labels'
  },
  arcValuesAs: {
    type: 'text',
    label: 'Arc labels show',
    group: 'labels',
    options: [{
      label: 'Values',
      value: 'value'
    }, {
      label: 'Percentages',
      value: 'percent'
    }],
    default: 'value',
    disabled: {
      showArcValues: false
    }
  },
  // series

  sortPiesBy: {
    type: 'text',
    label: 'Sort pies by',
    group: 'series',
    options: [{
      label: 'Size (descending)',
      value: 'totalDescending'
    }, {
      label: 'Size (ascending)',
      value: 'totalAscending'
    }, {
      label: 'Name',
      value: 'name'
    }, {
      label: 'Original',
      value: 'original'
    }],
    default: 'name'
  },
  columnsNumber: {
    type: 'number',
    label: 'Grid columns',
    default: 0,
    group: 'series'
  },
  showGrid: {
    type: 'boolean',
    label: 'Show grid',
    default: false,
    group: 'series'
  }
};

var piechart = {
  metadata: metadata$t,
  dimensions: dimensions$s,
  mapData: mapData$s,
  render: render$t,
  visualOptions: visualOptions$t,
  styles,
  colorDomain
};

var img$V = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpolygon class='cls-1' points='16.863 25.576 7.179 23.448 14.631 46.387 20.616 37.13 16.863 25.576'/%3e %3cpolygon class='cls-1' points='34.039 25.453 47.459 22.504 28 8.363 28 17.532 34.039 25.453'/%3e %3cpolygon class='cls-1' points='37.474 41.908 40.369 46.387 47.821 23.448 34.42 26.393 37.474 41.908'/%3e %3cpolygon class='cls-1' points='27 17.447 27 8.363 7.541 22.504 17.137 24.613 27 17.447'/%3e %3cpolygon class='cls-1' points='21.379 37.791 15.426 47 39.574 47 36.682 42.525 21.379 37.791'/%3e %3c/g%3e %3cg id='primary'%3e %3cpolygon class='cls-2' points='36.009 39.642 33.443 26.608 28.311 27.736 36.009 39.642'/%3e %3cpolygon class='cls-2' points='17.995 25.825 21.316 36.047 26.689 27.736 17.995 25.825'/%3e %3cpolygon class='cls-2' points='27 18.682 18.444 24.9 27 26.781 27 18.682'/%3e %3cpolygon class='cls-2' points='21.943 36.918 35.835 41.216 27.5 28.323 21.943 36.918'/%3e %3cpolygon class='cls-2' points='28 26.781 32.962 25.69 28 19.182 28 26.781'/%3e %3c/g%3e%3c/svg%3e";

var img$U = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cg transform='translate(160 82)'%3e%3cpath d='M0 -20.5L19.5 -6.3L12 16.6L-12 16.6L-19.5 -6.3Z' fill='none' stroke='%23DFE5EA' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M0 -40.9L38.9 -12.6L24.1 33.1L-24.1 33.1L-38.9 -12.6Z' fill='none' stroke='%23DFE5EA' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M0 -62L59 -19.2L36.4 50.2L-36.4 50.2L-59 -19.2Z' fill='none' stroke='%23DFE5EA' stroke-width='1.25' stroke-linejoin='round'/%3e%3cline x1='0' y1='0' x2='0' y2='-62' stroke='%23DFE5EA' stroke-width='1.25' stroke-linecap='round'/%3e%3cline x1='0' y1='0' x2='59' y2='-19.2' stroke='%23DFE5EA' stroke-width='1.25' stroke-linecap='round'/%3e%3cline x1='0' y1='0' x2='36.4' y2='50.2' stroke='%23DFE5EA' stroke-width='1.25' stroke-linecap='round'/%3e%3cline x1='0' y1='0' x2='-36.4' y2='50.2' stroke='%23DFE5EA' stroke-width='1.25' stroke-linecap='round'/%3e%3cline x1='0' y1='0' x2='-59' y2='-19.2' stroke='%23DFE5EA' stroke-width='1.25' stroke-linecap='round'/%3e%3cpath d='M0 -31L50.1 -16.3L14.6 20.1L-29.2 40.1L-20.6 -6.7Z' fill='%236CC5C0' fill-opacity='0.3' stroke='%232FA39E' stroke-width='2.25' stroke-linejoin='round'/%3e%3cpath d='M0 -55.8L32.4 -10.5L29.2 40.1L-16.4 22.6L-41.3 -13.4Z' fill='%23136E86' fill-opacity='0.3' stroke='%230D5468' stroke-width='2.25' stroke-linejoin='round'/%3e%3ccircle cx='0' cy='-55.8' r='3.6' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='32.4' cy='-10.5' r='3.6' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='29.2' cy='40.1' r='3.6' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='-16.4' cy='22.6' r='3.6' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='-41.3' cy='-13.4' r='3.6' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='0' cy='-31' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='50.1' cy='-16.3' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='14.6' cy='20.1' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='-29.2' cy='40.1' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='-20.6' cy='-6.7' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3c/g%3e%3c/svg%3e";

const metadata$s = {
  name: 'Radar Chart',
  id: 'rawgraphs.radarchart',
  thumbnail: img$U,
  icon: img$V,
  categories: ['correlations'],
  description: 'It displays multiple continuous dimensions as axes starting from the same point and by disposing them radially. Each dimension is represented as an axis starting from the center of the cart. The same scale is applied to all the axes.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/radarchart',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-radar-chart/'
};

const dimensions$r = [{
  id: 'axes',
  name: 'Spokes',
  validTypes: ['number'],
  required: true,
  multiple: true,
  minValues: 3
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}, {
  id: 'series',
  name: 'Series',
  validTypes: ['number', 'string', 'date'],
  required: false,
  operation: 'get'
}];

const mapData$r = function (data, mapping, dataTypes, dimensions) {
  // define aggregators
  getDimensionAggregator('color', mapping, dataTypes, dimensions);

  // we will use rollup to populate a flat array of objects
  // that will be passed to the render
  let results = [];
  let index = 0;
  d3.rollups(data, v => {
    //@TODO: find a better way to assing a unique index to each entry
    return v.map(d => {
      mapping.axes.value.forEach(axisName => {
        let item = {
          name: index,
          // each line will create a radar
          color: d[mapping.color.value],
          series: d[mapping.series.value],
          axes: axisName,
          value: d[axisName]
        };
        results.push(item);
      });
      index++;
      return 'done';
    });
  }, d => d[mapping.series.value] // series grouping
  );
  return results;
};

// width of a text in the label font, to leave room for the names of the axes
function textWidth$6(text, size = 12) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${size}px Arial, sans-serif`;
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * size * 0.55;
  }
}
function render$s(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    showLegend,
    legendWidth,
    // visual model options
    showDots,
    dotsDiameter,
    interpolation,
    innerDiameter,
    fillOpacity,
    //labels
    labelsPadding,
    //series options
    columnsNumber,
    sortSeriesBy,
    showSeriesLabels,
    showGrid,
    // color otpions
    colorScale
  } = visualOptions;

  // Margin convention
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };

  //check if there are negative values, in case throw error
  data.forEach(d => {
    if (d.value < 0) {
      throw new Error('Values cannot be negative');
    }
  });

  // convert string to d3 functions
  const curveType = {
    Linear: d3.curveLinearClosed,
    Basis: d3.curveBasisClosed,
    Cardinal: d3.curveCardinalClosed,
    'Catmull–Rom': d3.curveCatmullRomClosed
  };

  // if series is exposed, recreate the nested structure
  const nestedData = d3.rollups(data, v => v, d => d.series, d => d.name).map(d => {
    //calc the total values
    d.totalSize = d3.sum(d[1].map(e => e[1]).flat(), e => e.value);
    return d;
  });
  // sort series
  nestedData.sort((a, b) => {
    return {
      valueDescending: d3.descending(a.totalSize, b.totalSize),
      valueAscending: d3.ascending(a.totalSize, b.totalSize),
      name: d3.ascending(a[0], b[0])
    }[sortSeriesBy];
  });

  // select the SVG element
  const svg = d3.select(svgNode);

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');

  // set up grid
  const gridding = d3Gridding.gridding().size([width, height]).mode('grid').padding(0) // no padding, margins will be applied inside
  .cols(mapping.series.value ? columnsNumber : 1);
  const griddingData = gridding(nestedData);

  // create the clip path
  svg.append('clipPath').attr('id', 'serieClipPath').append('rect').attr('x', 0).attr('y', 0).attr('width', griddingData[0].width).attr('height', griddingData[0].height);

  // create the grid
  const series = svg.selectAll('g').data(griddingData).join('g').attr('id', d => d[0]).attr('transform', d => 'translate(' + d.x + ',' + d.y + ')');

  /*
    CODE FOR ALL THE SERIES
   */
  const axesDomain = mapping.axes.value;
  // create the radial scale to dispose axes
  const radialScale = d3.scalePoint().domain(axesDomain).range([-Math.PI / 2, Math.PI * 1.5]) // starts from -PI/2 (upper part of circle)
  .padding(0.5) // calculate half padding at beginning and half at end
  .align(0) // put all the apdding at the end
  .round(false);
  const maxValue = d3.max(data, d => d.value);
  const innerRadius = innerDiameter / 2;

  // The names of the axes stand outside the circle: the circle leaves them the room (the widest
  // name at the sides, one line above and below) and the title of the radar the top.
  const widestName = d3.max(axesDomain, n => textWidth$6(n)) || 0;
  const titleRoom = showSeriesLabels && mapping.series.value ? 16 : 0;
  const half = d3.min([(griddingData[0].width - margin.right - margin.left) / 2, (griddingData[0].height - margin.top - margin.bottom - titleRoom) / 2]);
  // at most half of the cell goes to the names: a small cell keeps a readable circle
  const outerRadius = Math.max(20, d3.min([half - Math.min(widestName + labelsPadding, half * 0.5), half - Math.min(12 + labelsPadding, half * 0.3)]));
  // the circle sits in the middle of its cell
  const centerX = margin.left + (griddingData[0].width - margin.right - margin.left) / 2;
  const centerY = margin.top + titleRoom + (griddingData[0].height - margin.top - margin.bottom - titleRoom) / 2;
  const axesScale = d3.scaleLinear().domain([0, maxValue]).nice().rangeRound([innerRadius, outerRadius]);
  const axesGrid = d3.scaleLinear().domain([maxValue, 0]).rangeRound([innerRadius, outerRadius]);

  // add grid
  // the frame around each panel only separates panels: a single one needs none
  if (showGrid && griddingData.length > 1) {
    svg.append('g').attr('id', 'grid').selectAll('rect').data(griddingData).enter().append('rect').attr('x', d => d.x).attr('y', d => d.y).attr('width', d => d.width).attr('height', d => d.height).attr('fill', 'none').attr('stroke', '#ccc');
  }
  /*
    CODE FOR EACH SERIE
  */
  series.each(function (d, seriesIndex) {
    // make a local selection for each serie
    const selection = d3.select(this);
    // apply clipPath
    selection.attr('clip-path', 'url(#serieClipPath)');

    // compute each serie width and height
    d.width - margin.right - margin.left;
    d.height - margin.top - margin.bottom;
    // use the smallest dimension as diameter

    // get the array containing all the data for each radar chart
    let radarData = d[1];

    // create the axis and the grid
    let viz = selection.append('g').attr('id', d[0]).attr('transform', `translate(${centerX}, ${centerY})`);
    let axesLayer = viz.append('g').attr('id', 'axes');
    let axisFunction = d3.axisLeft(axesGrid);

    // add a circle for each tick on the axis
    axesLayer.selectAll('.grid').data(axisFunction.scale().ticks()).enter().append('circle').attr('r', d => axesScale(d)).attr('fill', 'none').attr('stroke', 'LightGray').attr('class', 'grid').attr('id', d => d);

    // add axes
    let axesGroups = axesLayer.selectAll('g').data(axesDomain).enter().append('g');

    // draw a line for each axis
    axesGroups.append('line').attr('x1', d => {
      return Math.cos(radialScale(d)) * innerRadius;
    }).attr('y1', d => {
      return Math.sin(radialScale(d)) * innerRadius;
    }).attr('x2', d => {
      return Math.cos(radialScale(d)) * outerRadius;
    }).attr('y2', d => {
      return Math.sin(radialScale(d)) * outerRadius;
    }).attr('stroke', 'black');

    //add a label for each axis
    axesGroups.append('text').attr('text-anchor', d => {
      const c = Math.cos(radialScale(d));
      return c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle';
    }).attr('dy', '0.35em').attr('x', d => {
      return Math.cos(radialScale(d)) * (outerRadius + labelsPadding);
    }).attr('y', d => {
      return Math.sin(radialScale(d)) * (outerRadius + labelsPadding);
    }).text(d => d).attr('font-family', 'Arial, sans-serif').attr('font-size', 12);

    //draw scale for first axis
    axesLayer.append('g').attr('id', 'y axis').call(axisFunction).attr('transform', `translate(${0}, ${-outerRadius - innerRadius})`);

    // draw each radar chart
    let plots = viz.append('g').attr('id', 'radars').selectAll('g').data(radarData).enter().append('g').attr('id', d => d[0]);
    let radarLine = d3.lineRadial().curve(curveType[interpolation]).radius(d => axesScale(d.value)).angle(d => radialScale(d.axes) + Math.PI / 2);
    plots.append('path').attr('d', d => radarLine(d[1])).attr('stroke', d => colorScale(d[1][0].color)) //first item of the data list
    .attr('fill', d => colorScale(d[1][0].color)).attr('fill-opacity', fillOpacity);
    if (showDots) {
      plots.append('g').attr('id', 'dots').selectAll('circle').data(d => d[1]).enter().append('circle').attr('cx', d => Math.cos(radialScale(d.axes)) * axesScale(d.value)).attr('cy', d => Math.sin(radialScale(d.axes)) * axesScale(d.value)).attr('r', dotsDiameter / 2).attr('stroke', 'none').attr('fill', d => colorScale(d.color));
    }

    // add series titles
    if (showSeriesLabels) {
      selection.append('text').attr('x', 5).attr('y', 5).text(d => d[0]).styles(styles.seriesLabel);
    }
  });

  // show legends
  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$s = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 30,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 20,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 0,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 20,
    group: 'artboard'
  },
  showDots: {
    type: 'boolean',
    label: 'Show dots on data values',
    default: true,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Dots diameter',
    default: 2,
    group: 'chart',
    disabled: {
      showDots: false
    }
  },
  innerDiameter: {
    type: 'number',
    label: 'Inner diameter',
    default: 0,
    group: 'chart'
  },
  interpolation: {
    type: 'text',
    label: 'Curve type',
    default: 'Catmull–Rom',
    options: ['Basis', 'Cardinal', 'Catmull–Rom', 'Linear'],
    group: 'chart'
  },
  fillOpacity: {
    type: 'number',
    label: 'Fill opacity',
    default: 0.5,
    step: 0.1,
    min: 0,
    max: 1,
    group: 'chart'
  },
  labelsPadding: {
    type: 'number',
    label: 'Axis labels padding',
    default: 10,
    group: 'labels'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'schemeCategory10'
    },
    group: 'colors'
  },
  columnsNumber: {
    type: 'number',
    label: 'Number of columns',
    default: 0,
    group: 'series'
  },
  sortSeriesBy: {
    type: 'text',
    label: 'Sort series by',
    group: 'series',
    options: [{
      label: 'Total value (descending)',
      value: 'valueDescending'
    }, {
      label: 'Total value (ascending)',
      value: 'valueAscending'
    }, {
      label: 'Name',
      value: 'nameAscending'
    }, {
      label: 'Original',
      value: 'none'
    }],
    default: 'valueDescending'
  },
  showSeriesLabels: {
    type: 'boolean',
    label: 'Show series titles',
    default: true,
    group: 'series'
  },
  showGrid: {
    type: 'boolean',
    label: 'Show series grid',
    default: true,
    group: 'series'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  }
};

var radarchart = {
  metadata: metadata$s,
  dimensions: dimensions$r,
  mapData: mapData$r,
  render: render$s,
  visualOptions: visualOptions$s,
  styles
};

var img$T = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M45%2c25a90.3265%2c90.3265%2c0%2c0%2c1-18.2163-1.6064A77.3649%2c77.3649%2c0%2c0%2c0%2c11%2c22V8A90.3265%2c90.3265%2c0%2c0%2c1%2c29.2163%2c9.6064%2c77.3649%2c77.3649%2c0%2c0%2c0%2c45%2c11Z'/%3e %3cpath class='cls-1' d='M20%2c34a11.2837%2c11.2837%2c0%2c0%2c1-6.6768-2.1445A3.5143%2c3.5143%2c0%2c0%2c0%2c11%2c31V23a11.2837%2c11.2837%2c0%2c0%2c1%2c6.6768%2c2.1445A3.5143%2c3.5143%2c0%2c0%2c0%2c20%2c26Z'/%3e %3cpath class='cls-1' d='M11%2c40V38a6.3605%2c6.3605%2c0%2c0%2c0%2c3.9556-1.3389A8.3093%2c8.3093%2c0%2c0%2c1%2c20%2c35v2a6.3605%2c6.3605%2c0%2c0%2c0-3.9556%2c1.3389A8.3093%2c8.3093%2c0%2c0%2c1%2c11%2c40Z'/%3e %3cpath class='cls-1' d='M11%2c48V41a46.4412%2c46.4412%2c0%2c0%2c0%2c9.8623-.9414A53.0311%2c53.0311%2c0%2c0%2c1%2c32%2c39v7a46.4412%2c46.4412%2c0%2c0%2c0-9.8623.9414A53.0311%2c53.0311%2c0%2c0%2c1%2c11%2c48Z'/%3e %3cpath class='cls-1' d='M32%2c38a19.419%2c19.419%2c0%2c0%2c1-5.334-.6641A8.857%2c8.857%2c0%2c0%2c0%2c24%2c37V26a19.419%2c19.419%2c0%2c0%2c1%2c5.334.6641A8.857%2c8.857%2c0%2c0%2c0%2c32%2c27Z'/%3e %3cpath class='cls-1' d='M36%2c46V27a9.243%2c9.243%2c0%2c0%2c0%2c2.4922-.2852A27.6609%2c27.6609%2c0%2c0%2c1%2c45%2c26V45a9.243%2c9.243%2c0%2c0%2c0-2.4922.2852A27.6609%2c27.6609%2c0%2c0%2c1%2c36%2c46Z'/%3e %3c/g%3e %3cg id='primary'%3e %3crect class='cls-2' x='8' y='8' width='2' height='23'/%3e %3crect class='cls-2' x='8' y='38' width='2' height='10'/%3e %3crect class='cls-2' x='46' y='11' width='2' height='34'/%3e %3crect class='cls-2' x='21' y='26' width='2' height='11'/%3e %3crect class='cls-2' x='33' y='27' width='2' height='19'/%3e %3c/g%3e%3c/svg%3e";

var img$S = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cpath d='M33%2c30.3C94.3%2c30.3%2c94.3%2c30.3%2c155.5%2c30.3' fill='none' stroke='%23136E86' stroke-opacity='0.38' stroke-width='28.7'/%3e%3cpath d='M33%2c51.9C94.3%2c51.9%2c94.3%2c74.6%2c155.5%2c74.6' fill='none' stroke='%23136E86' stroke-opacity='0.38' stroke-width='14.3'/%3e%3cpath d='M33%2c81.8C94.3%2c81.8%2c94.3%2c92.6%2c155.5%2c92.6' fill='none' stroke='%236CC5C0' stroke-opacity='0.38' stroke-width='21.5'/%3e%3cpath d='M33%2c97.9C94.3%2c97.9%2c94.3%2c120.7%2c155.5%2c120.7' fill='none' stroke='%236CC5C0' stroke-opacity='0.38' stroke-width='10.8'/%3e%3cpath d='M33%2c120.7C94.3%2c120.7%2c94.3%2c50.1%2c155.5%2c50.1' fill='none' stroke='%23A9B8C4' stroke-opacity='0.38' stroke-width='10.8'/%3e%3cpath d='M33%2c135C94.3%2c135%2c94.3%2c135%2c155.5%2c135' fill='none' stroke='%23A9B8C4' stroke-opacity='0.38' stroke-width='17.9'/%3e%3cpath d='M164.5%2c28.6C225.8%2c28.6%2c225.8%2c30.4%2c287%2c30.4' fill='none' stroke='%23136E86' stroke-opacity='0.38' stroke-width='25.1'/%3e%3cpath d='M164.5%2c48.3C225.8%2c48.3%2c225.8%2c74.7%2c287%2c74.7' fill='none' stroke='%23136E86' stroke-opacity='0.38' stroke-width='14.3'/%3e%3cpath d='M164.5%2c72.8C225.8%2c72.8%2c225.8%2c48.3%2c287%2c48.3' fill='none' stroke='%23F98466' stroke-opacity='0.38' stroke-width='10.8'/%3e%3cpath d='M164.5%2c90.8C225.8%2c90.8%2c225.8%2c94.4%2c287%2c94.4' fill='none' stroke='%23F98466' stroke-opacity='0.38' stroke-width='25.1'/%3e%3cpath d='M164.5%2c129.7C225.8%2c129.7%2c225.8%2c121.3%2c287%2c121.3' fill='none' stroke='%231C3D57' stroke-opacity='0.38' stroke-width='28.7'/%3e%3crect x='24' y='16' width='9' height='43' rx='2.5' fill='%23136E86'/%3e%3crect x='24' y='71' width='9' height='32.3' rx='2.5' fill='%236CC5C0'/%3e%3crect x='24' y='115.3' width='9' height='28.7' rx='2.5' fill='%23A9B8C4'/%3e%3crect x='155.5' y='16' width='9' height='39.4' rx='2.5' fill='%23136E86'/%3e%3crect x='155.5' y='67.4' width='9' height='35.9' rx='2.5' fill='%23F98466'/%3e%3crect x='155.5' y='115.3' width='9' height='28.7' rx='2.5' fill='%231C3D57'/%3e%3crect x='287' y='17.8' width='9' height='35.9' rx='2.5' fill='%236CC5C0'/%3e%3crect x='287' y='67.5' width='9' height='68.1' rx='2.5' fill='%23A9B8C4'/%3e%3c/svg%3e";

const metadata$r = {
  name: 'Sankey Diagram',
  id: 'rawgraphs.sankeydiagram',
  thumbnail: img$S,
  icon: img$T,
  categories: ['networks'],
  description: 'It represents flows among nodes of a network. Nodes are represented as rectangles, the height represents their value. Flows are represented with curved lines whose width is proportional to their value.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/sankeydiagram',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-sankey-diagram/'
};

const dimensions$q = [{
  id: 'source',
  name: 'Source node',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'target',
  name: 'Target node',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'size',
  name: 'Size',
  validTypes: ['number'],
  required: false,
  aggregation: true,
  aggregationDefault: 'sum'
}];

const mapData$q = function (data, mapping, dataTypes, dimensions) {
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);
  const results = [];
  d3.rollups(data, v => {
    const item = {
      source: v[0][mapping.source.value],
      target: v[0][mapping.target.value],
      value: mapping.size.value ? sizeAggregator(v.map(d => d[mapping.size.value])) : 1
    };
    results.push(item);
    return item;
  }, d => d[mapping.source.value] + d[mapping.target.value] // crossgrup functions. aggregate links among same source and target
  );
  return results;
};

/*
Credits:
Inspired by https://observablehq.com/@d3/sankey-diagram
*/

// a node's value as written on it: whole numbers as they are, others with up to 2 decimals
const formatValue$1 = v => Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.2~f')(v);
function render$r(svgNode, data, visualOptions, mapping, originalData, styles) {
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
    colorScale
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;

  // links are a deep copy of the dataset, to avoid modification of origina data variable
  const links = data.map(d => Object.assign({}, d));

  //get nodes from links
  const nodes = Array.from(new Set(links.flatMap(l => [l.source, l.target])), id => ({
    id
  }));

  // convert option with alignment function names
  const alignments = {
    Left: 'sankeyLeft',
    Right: 'sankeyRight',
    Center: 'sankeyCenter',
    Justify: 'sankeyJustify'
  };
  const sankey = d3Sankey$1.sankeyCircular().nodeId(d => d.id).nodeAlign(d3Sankey$1[alignments[alignment]]).nodeWidth(nodesWidth).nodePadding(nodesPadding).circularLinkGap(circularLinkGap).extent([[0, 0], [chartWidth, chartHeight]]).iterations(iterations);
  const network = sankey({
    nodes,
    links
  });

  // add background
  d3.select(svgNode).append('rect').attr('width', width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + margin.left + ',' + margin.top + ')').attr('id', 'viz');
  svg.append('g').selectAll('rect').data(network.nodes).join('rect').attr('x', d => d.x0).attr('y', d => d.y0).attr('height', d => d.y1 - d.y0).attr('width', d => d.x1 - d.x0).attr('fill', d => colorNodes ? colorScale(d.sourceLinks.length ? d.id : d.targetLinks.length ? d.targetLinks[0].source.id : d.id) : 'black').append('title').text(d => `${d.id}: ${d.value}`);
  const link = svg.append('g').attr('class', 'links').attr('fill', 'none').attr('stroke-opacity', linksOpacity).selectAll('path').data(network.links).enter().append('path').attr('d', d => d.path).style('stroke-width', link => Math.max(1, link.width)).style('mix-blend-mode', linksBlendMode).attr('stroke', d => colorScale(d.source.id));
  link.append('title').text(d => `${d.source.id} → ${d.target.id}: ${d.value}`);
  const nodesLabels = svg.append('g').attr('id', 'labels').selectAll('text').data(showLabels ? network.nodes : []).join('text').attr('class', 'ig-label').attr('x', d => d.x0 < chartWidth / 2 ? d.x1 + 4 : d.x0 - 4).attr('y', d => d.y0 + (d.y1 - d.y0) / 2).attr('text-anchor', d => d.x0 < chartWidth / 2 ? 'start' : 'end');
  nodesLabels.append('tspan').attr('alignment-baseline', 'middle').text(d => d.id).styles(styles.labelPrimary);
  if (showValues) {
    nodesLabels.append('tspan').attr('alignment-baseline', 'middle').attr('x', d => d.x0 < chartWidth / 2 ? d.x1 + 4 : d.x0 - 4).attr('dy', parseFloat(styles.labelPrimary.fontSize) + 2).text(d => formatValue$1(d.value)).styles(styles.labelSecondary);
    nodesLabels.attr('transform', `translate(0,${-parseFloat(styles.labelSecondary.fontSize) / 2})`);
  }
  if (showLabels && showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    nodesLabels.styles(styles.labelOutline);
  }
  if (showLabels && autoHideLabels) {
    labelsOcclusion(nodesLabels, d => d.value);
  }
}

const visualOptions$r = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 10,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 10,
    group: 'artboard'
  },
  nodesWidth: {
    type: 'number',
    label: 'Nodes width',
    default: 5,
    group: 'chart'
  },
  nodesPadding: {
    type: 'number',
    label: 'Min. vertical padding',
    default: 5,
    group: 'chart'
  },
  linksOpacity: {
    type: 'number',
    label: 'Links opacity (0-1)',
    default: 1,
    step: 0.1,
    min: 0,
    max: 1,
    group: 'chart'
  },
  circularLinkGap: {
    type: 'number',
    label: 'Circular links gap',
    default: 2,
    step: 1,
    min: 0,
    group: 'chart'
  },
  linksBlendMode: {
    type: 'text',
    label: 'Links blend mode',
    group: 'chart',
    options: ['normal', 'multiply'],
    default: 'multiply'
  },
  alignment: {
    type: 'text',
    label: 'Nodes alignment',
    group: 'chart',
    options: ['Left', 'Right', 'Center', 'Justify'],
    default: 'Left'
  },
  iterations: {
    type: 'number',
    label: 'Iterations (attempts to solve overlaps)',
    default: 6,
    group: 'chart'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'source',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  showValues: {
    type: 'boolean',
    label: 'Show nodes values',
    default: false,
    group: 'Labels'
  },
  showLabels: {
    type: 'boolean',
    label: 'Show node names',
    default: true,
    group: 'Labels'
  },
  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'Labels',
    disabled: {
      showLabels: false
    }
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: true,
    group: 'Labels',
    disabled: {
      showLabels: false
    }
  },
  colorNodes: {
    type: 'boolean',
    label: 'Colour the nodes like their flows',
    default: false,
    group: 'chart'
  }
};

var sankeydiagram = {
  metadata: metadata$r,
  dimensions: dimensions$q,
  mapData: mapData$q,
  render: render$r,
  visualOptions: visualOptions$r,
  styles
};

var img$R = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3crect class='cls-1' x='8' y='8' width='1' height='40'/%3e %3crect class='cls-1' x='47' y='8' width='1' height='40'/%3e %3cg%3e %3cpath class='cls-2' d='M47.5%2c21A1.5%2c1.5%2c0%2c1%2c0%2c46%2c19.5a1.47578%2c1.47578%2c0%2c0%2c0%2c.01672.16595l-10.73986%2c5.2323L28.6474%2c22.68848%2c46.56372%2c11.66327a1.48885%2c1.48885%2c0%2c1%2c0-.52924-.848L27.41028%2c22.27606%2c9.99713%2c16.47168a1.5103%2c1.5103%2c0%2c1%2c0-.32013.948l16.62152%2c5.54053L9.43628%2c33.33673a1.48885%2c1.48885%2c0%2c1%2c0%2c.52924.848L27.53564%2c23.37256l6.45588%2c2.152L9.55121%2c37.43152A1.49891%2c1.49891%2c0%2c1%2c0%2c10%2c38.5a1.47578%2c1.47578%2c0%2c0%2c0-.01672-.166L35.348%2c25.97668l10.65491%2c3.55164a1.5103%2c1.5103%2c0%2c1%2c0%2c.32013-.948l-9.68964-3.22986%2c9.81543-4.782A1.49419%2c1.49419%2c0%2c0%2c0%2c47.5%2c21Z'/%3e %3cpath class='cls-2' d='M47.5%2c40a1.4975%2c1.4975%2c0%2c0%2c0-1.45349%2c1.14606L9.851%2c44.85883a1.49887%2c1.49887%2c0%2c1%2c0%2c.10248.99511L46.149%2c42.14117A1.498%2c1.498%2c0%2c1%2c0%2c47.5%2c40Z'/%3e %3c/g%3e%3c/svg%3e";

var img$Q = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='100' y1='16' x2='100' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cline x1='220' y1='16' x2='220' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cpath d='M100 30L220 40' fill='none' stroke='%230D5468' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='100' cy='30' r='4.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='220' cy='40' r='4.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cpath d='M100 48L220 30' fill='none' stroke='%232FA39E' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='100' cy='48' r='4.8' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='220' cy='30' r='4.8' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3cpath d='M100 64L220 96' fill='none' stroke='%23708394' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='100' cy='64' r='4.8' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='220' cy='96' r='4.8' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3cpath d='M100 86L220 70' fill='none' stroke='%23E0633F' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='100' cy='86' r='4.8' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='220' cy='70' r='4.8' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3cpath d='M100 106L220 124' fill='none' stroke='%231C3D57' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='100' cy='106' r='4.8' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='220' cy='124' r='4.8' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3cpath d='M100 128L220 104' fill='none' stroke='%230D5468' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='100' cy='128' r='4.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='220' cy='104' r='4.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3c/svg%3e";

const metadata$q = {
  name: 'Slope chart',
  id: 'rawgraphs.slopechart',
  thumbnail: img$Q,
  icon: img$R,
  categories: ['correlations'],
  description: 'It allows the comparison of two continuous dimensions showing them as axes, and using a line to show the relationship.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/slopechart',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-slope-graph/'
};

const dimensions$p = [{
  id: 'source',
  name: 'Source',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'target',
  name: 'Target',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'name',
  name: 'Label',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'color',
  name: 'Color',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'series',
  name: 'Series',
  validTypes: ['number', 'string', 'date'],
  required: false
}];

const mapData$p = {
  source: 'get',
  target: 'get',
  name: 'get',
  color: 'get',
  series: 'get'
};

// width of a text in the label font, to leave room for the names beside the lines
function textWidth$5(text, size = 10) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${size}px Arial, sans-serif`;
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * size * 0.55;
  }
}
function render$q(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    showLegend,
    legendWidth,
    // chart
    nonOverlap,
    showDots,
    dotsDiameter,
    // series
    columnsNumber,
    showSeriesLabels,
    showGrid,
    // color dimension option, defined in visualOptions.js
    colorScale
  } = visualOptions;

  // Margin convention
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const dotsRadius = dotsDiameter / 2;

  // due to the way rawgraphs core handles empty dimensions
  // check if the value is an array that means "no values"
  // @TODO: fix this in core
  data.forEach(d => {
    d.series = Array.isArray(d.series) ? '' : d.series;
  });
  // if series is exposed, recreate the nested structure
  const nestedData = d3.groups(data, d => d.series);

  // select the SVG element
  const svg = d3.select(svgNode);

  // add background
  svg.append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');

  // add the visualization layer
  const vizLayer = svg.append('g').attr('id', 'viz');

  // set up grid
  const gridding = d3Gridding.gridding().size([width, height]).mode('grid').padding(0) // no padding, margins will be applied inside
  .cols(columnsNumber);
  const griddingData = gridding(nestedData);

  // create the clip path
  svg.append('clipPath').attr('id', 'serieClipPath').append('rect').attr('x', 0).attr('y', 0).attr('width', griddingData[0].width).attr('height', griddingData[0].height);

  // draw the grid if asked
  // the frame around each panel only separates panels: a single one needs none
  if (showGrid && griddingData.length > 1) {
    svg.append('g').attr('id', 'grid').selectAll('rect').data(griddingData).enter().append('rect').attr('x', d => d.x).attr('y', d => d.y).attr('width', d => d.width).attr('height', d => d.height).attr('fill', 'none').attr('stroke', '#ccc');
  }

  // create the grid
  const series = vizLayer.selectAll('g').data(griddingData).join('g').attr('id', d => d[0]).attr('transform', d => 'translate(' + d.x + ',' + d.y + ')');

  // get info on series
  griddingData[0].width - margin.right - margin.left;
  griddingData[0].height - margin.top - margin.bottom;

  // scales
  let columns = [mapping.source.value, mapping.target.value];
  // the labels stand beside the dots, outside the two columns: the plot leaves them the room
  const fontSize = parseFloat(styles.labelSecondary.fontSize) || 10;
  const labelOf = (d, v) => mapping.name.value != undefined ? d.name + ' ' + v : v;
  const roomLeft = (d3.max(data, d => textWidth$5(labelOf(d, d.source), fontSize)) || 0) + dotsRadius + 8;
  const roomRight = (d3.max(data, d => textWidth$5(labelOf(d, d.target), fontSize)) || 0) + dotsRadius + 8;
  const extraLeft = Math.max(0, roomLeft - margin.left);
  const extraRight = Math.max(0, roomRight - margin.right);
  let xScale = d3.scalePoint().domain(columns).range([margin.left + extraLeft, griddingData[0].width - margin.right - extraRight]);
  let yGlobalScale = d3.scaleLinear().domain(d3.extent(data.flatMap(d => [d.source, d.target]))).range([griddingData[0].height - margin.bottom, margin.top]);

  /*
      YOU CAN PUT HERE CODE THAT APPLIES TO ALL THE SERIES
    */

  // do stuff for each serie
  series.each(function (d, seriesIndex) {
    // make a local selection for each serie
    const selection = d3.select(this);
    selection.attr('clip-path', 'url(#serieClipPath)');

    // add axes ticks
    selection.append('g').attr('text-anchor', 'middle').styles(styles.axisLabel).selectAll('g').data(columns).join('g').attr('transform', (d, i) => `translate(${xScale(d)},${margin.top})`).call(g => g.append('text').attr('y', -9).text(d => d)).call(g => g.append('line').attr('y1', 0).attr('y2', -6).attr('stroke', 'currentColor'));

    //add lines
    let slopes = selection.append('g').selectAll('g').data(d[1]).join('g').attr('id', (d, i) => d.name);
    slopes.append('line').attr('x1', d => xScale(mapping.source.value)).attr('x2', d => xScale(mapping.target.value)).attr('y1', d => yGlobalScale(d.source)).attr('y2', d => yGlobalScale(d.target)).attr('stroke', d => colorScale(d.color)).attr('fill', 'none');
    if (showDots) {
      slopes.append('circle').attr('cx', d => xScale(mapping.source.value)).attr('cy', d => yGlobalScale(d.source)).attr('r', dotsRadius).attr('fill', d => colorScale(d.color));
      slopes.append('circle').attr('cx', d => xScale(mapping.target.value)).attr('cy', d => yGlobalScale(d.target)).attr('r', dotsRadius).attr('fill', d => colorScale(d.color));
    }

    // create a single flat dataset containing all the labels
    let labels = d[1].flatMap(d => {
      // return the couple for source and target
      return [{
        label: mapping.name.value != undefined ? d.name + ' ' + d.source : d.source,
        type: 'source',
        originalX: xScale(mapping.source.value) - dotsRadius - 4,
        x: xScale(mapping.source.value),
        y: yGlobalScale(d.source) + parseInt(styles.labelSecondary.fontSize) / 2
      }, {
        label: mapping.name.value != undefined ? d.name + ' ' + d.target : d.target,
        type: 'target',
        originalX: xScale(mapping.target.value) + dotsRadius + 4,
        x: xScale(mapping.target.value),
        y: yGlobalScale(d.target) + parseInt(styles.labelSecondary.fontSize) / 2
      }];
    });

    // use forces to avoid overlaps
    d3.forceSimulation(labels).force('y', d3.forceY().y(d => d.y)).force('x', d3.forceX().x(d => d.x).strength(1)).force('collision', d3.forceCollide().radius(nonOverlap)).stop().tick(150); // precalculate positions

    // add labels
    selection.append('g').selectAll('text').data(labels).join('text').text(d => d.label).attr('transform', d => `translate(${d.originalX},${d.y})`).attr('text-anchor', d => d.type == 'source' ? 'end' : 'start').styles(styles.labelSecondary);

    // add series titles
    if (showSeriesLabels) {
      selection.append('text').attr('x', 5).attr('y', 5).text(d => d[0]).styles(styles.seriesLabel);
    }
  });

  // show legends
  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$q = {
  // Artboard
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 40,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 40,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 10,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 40,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  // chart
  nonOverlap: {
    type: 'number',
    label: 'Label repelling force',
    default: 5,
    group: 'chart'
  },
  showDots: {
    type: 'boolean',
    label: 'Show dots',
    default: true,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Dots diameter',
    default: 5,
    group: 'chart',
    disabled: {
      showDots: false
    }
  },
  // series

  columnsNumber: {
    type: 'number',
    label: 'Grid columns',
    default: 0,
    group: 'series'
  },
  showSeriesLabels: {
    type: 'boolean',
    label: 'Show series titles',
    default: true,
    group: 'series'
  },
  showGrid: {
    type: 'boolean',
    label: 'Show grid',
    default: false,
    group: 'series'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var slopechart = {
  metadata: metadata$q,
  dimensions: dimensions$p,
  mapData: mapData$p,
  render: render$q,
  visualOptions: visualOptions$q,
  styles
};

var img$P = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M32%2c34c-4%2c0-4%2c3-8%2c3s-4-3-8-3-4-2-8-2v1c4%2c0%2c4%2c3%2c8%2c3s4%2c8%2c8%2c8%2c4-9%2c8-9%2c4%2c5%2c8%2c5%2c4-7%2c8-7V32c-4%2c0-4%2c4-8%2c4S36%2c34%2c32%2c34Z'/%3e %3cpath class='cls-1' d='M32%2c29c-4%2c0-4%2c1-8%2c1s-4-1-8-1H8v2c4%2c0%2c4%2c2%2c8%2c2s4%2c3%2c8%2c3%2c4-3%2c8-3%2c4%2c2%2c8%2c2%2c4-4%2c8-4V29c-4%2c0-4%2c2-8%2c2S36%2c29%2c32%2c29Z'/%3e %3c/g%3e %3cg id='primary'%3e %3cpolygon class='cls-2' points='46.305 46.805 44.865 46.805 46.061 48 7.5 48 7.5 49 46.061 49 44.865 50.195 46.305 50.195 48 48.5 46.305 46.805'/%3e %3cpath class='cls-2' d='M40%2c16c-4%2c0-4%2c5-8%2c5s-4-9-8-9-4%2c8-8%2c8-4%2c3-8%2c3v2c4%2c0%2c4-2%2c8-2s4-3%2c8-3%2c4%2c3%2c8%2c3h8c4%2c0%2c4%2c2%2c8%2c2V23C44%2c23%2c44%2c16%2c40%2c16Z'/%3e %3cpath class='cls-2' d='M32%2c24c-4%2c0-4-3-8-3s-4%2c3-8%2c3-4%2c2-8%2c2v2h8c4%2c0%2c4%2c1%2c8%2c1s4-1%2c8-1%2c4%2c2%2c8%2c2%2c4-2%2c8-2V26c-4%2c0-4-2-8-2Z'/%3e %3c/g%3e%3c/svg%3e";

var img$O = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cpath d='M24%2c114.6L24.8%2c114.2C25.5%2c113.8%2c27.1%2c113.1%2c28.6%2c112.3C30.1%2c111.6%2c31.7%2c110.8%2c33.2%2c110C34.8%2c109.2%2c36.3%2c108.4%2c37.8%2c107.6C39.4%2c106.8%2c40.9%2c106%2c42.4%2c105.1C44%2c104.3%2c45.5%2c103.5%2c47.1%2c102.7C48.6%2c101.9%2c50.1%2c101.1%2c51.7%2c100.3C53.2%2c99.5%2c54.7%2c98.7%2c56.3%2c98C57.8%2c97.2%2c59.3%2c96.5%2c60.9%2c95.7C62.4%2c95%2c64%2c94.3%2c65.5%2c93.7C67%2c93%2c68.6%2c92.4%2c70.1%2c91.8C71.6%2c91.2%2c73.2%2c90.6%2c74.7%2c90.1C76.2%2c89.6%2c77.8%2c89.1%2c79.3%2c88.6C80.9%2c88.2%2c82.4%2c87.8%2c83.9%2c87.4C85.5%2c87%2c87%2c86.7%2c88.5%2c86.5C90.1%2c86.2%2c91.6%2c86%2c93.2%2c85.8C94.7%2c85.6%2c96.2%2c85.5%2c97.8%2c85.4C99.3%2c85.4%2c100.8%2c85.4%2c102.4%2c85.4C103.9%2c85.4%2c105.4%2c85.5%2c107%2c85.6C108.5%2c85.7%2c110.1%2c85.9%2c111.6%2c86.1C113.1%2c86.3%2c114.7%2c86.6%2c116.2%2c86.9C117.7%2c87.2%2c119.3%2c87.6%2c120.8%2c88C122.3%2c88.4%2c123.9%2c88.8%2c125.4%2c89.3C127%2c89.8%2c128.5%2c90.3%2c130%2c90.8C131.6%2c91.4%2c133.1%2c92%2c134.6%2c92.6C136.2%2c93.2%2c137.7%2c93.8%2c139.3%2c94.5C140.8%2c95.2%2c142.3%2c95.9%2c143.9%2c96.6C145.4%2c97.3%2c146.9%2c98%2c148.5%2c98.7C150%2c99.5%2c151.5%2c100.2%2c153.1%2c101C154.6%2c101.7%2c156.2%2c102.5%2c157.7%2c103.3C159.2%2c104%2c160.8%2c104.8%2c162.3%2c105.6C163.8%2c106.3%2c165.4%2c107.1%2c166.9%2c107.8C168.5%2c108.6%2c170%2c109.3%2c171.5%2c110C173.1%2c110.8%2c174.6%2c111.5%2c176.1%2c112.1C177.7%2c112.8%2c179.2%2c113.5%2c180.7%2c114.1C182.3%2c114.8%2c183.8%2c115.4%2c185.4%2c116C186.9%2c116.5%2c188.4%2c117.1%2c190%2c117.6C191.5%2c118.1%2c193%2c118.6%2c194.6%2c119.1C196.1%2c119.5%2c197.7%2c119.9%2c199.2%2c120.3C200.7%2c120.7%2c202.3%2c121%2c203.8%2c121.3C205.3%2c121.6%2c206.9%2c121.8%2c208.4%2c122C209.9%2c122.2%2c211.5%2c122.4%2c213%2c122.5C214.6%2c122.6%2c216.1%2c122.7%2c217.6%2c122.8C219.2%2c122.8%2c220.7%2c122.8%2c222.2%2c122.7C223.8%2c122.7%2c225.3%2c122.6%2c226.8%2c122.5C228.4%2c122.4%2c229.9%2c122.2%2c231.5%2c122C233%2c121.8%2c234.5%2c121.5%2c236.1%2c121.3C237.6%2c121%2c239.1%2c120.7%2c240.7%2c120.3C242.2%2c120%2c243.8%2c119.6%2c245.3%2c119.2C246.8%2c118.8%2c248.4%2c118.3%2c249.9%2c117.9C251.4%2c117.4%2c253%2c117%2c254.5%2c116.4C256%2c115.9%2c257.6%2c115.4%2c259.1%2c114.9C260.7%2c114.3%2c262.2%2c113.8%2c263.7%2c113.2C265.3%2c112.7%2c266.8%2c112.1%2c268.3%2c111.5C269.9%2c110.9%2c271.4%2c110.3%2c272.9%2c109.7C274.5%2c109.2%2c276%2c108.6%2c277.6%2c108C279.1%2c107.4%2c280.6%2c106.8%2c282.2%2c106.2C283.7%2c105.7%2c285.2%2c105.1%2c286.8%2c104.5C288.3%2c104%2c289.9%2c103.4%2c291.4%2c102.9C292.9%2c102.4%2c294.5%2c101.9%2c295.2%2c101.6L296%2c101.3L296%2c137.2L295.2%2c137.2C294.5%2c137.2%2c292.9%2c137.1%2c291.4%2c137C289.9%2c136.9%2c288.3%2c136.9%2c286.8%2c136.8C285.2%2c136.7%2c283.7%2c136.6%2c282.2%2c136.5C280.6%2c136.4%2c279.1%2c136.3%2c277.6%2c136.2C276%2c136.1%2c274.5%2c136%2c272.9%2c135.9C271.4%2c135.8%2c269.9%2c135.7%2c268.3%2c135.6C266.8%2c135.5%2c265.3%2c135.4%2c263.7%2c135.3C262.2%2c135.2%2c260.7%2c135%2c259.1%2c134.9C257.6%2c134.8%2c256%2c134.7%2c254.5%2c134.5C253%2c134.4%2c251.4%2c134.3%2c249.9%2c134.1C248.4%2c134%2c246.8%2c133.9%2c245.3%2c133.7C243.8%2c133.6%2c242.2%2c133.4%2c240.7%2c133.3C239.1%2c133.1%2c237.6%2c133%2c236.1%2c132.8C234.5%2c132.7%2c233%2c132.5%2c231.5%2c132.4C229.9%2c132.2%2c228.4%2c132%2c226.8%2c131.9C225.3%2c131.7%2c223.8%2c131.5%2c222.2%2c131.3C220.7%2c131.2%2c219.2%2c131%2c217.6%2c130.8C216.1%2c130.6%2c214.6%2c130.4%2c213%2c130.3C211.5%2c130.1%2c209.9%2c129.9%2c208.4%2c129.7C206.9%2c129.5%2c205.3%2c129.3%2c203.8%2c129.1C202.3%2c128.9%2c200.7%2c128.7%2c199.2%2c128.6C197.7%2c128.4%2c196.1%2c128.2%2c194.6%2c128C193%2c127.8%2c191.5%2c127.6%2c190%2c127.4C188.4%2c127.2%2c186.9%2c127%2c185.4%2c126.8C183.8%2c126.7%2c182.3%2c126.5%2c180.7%2c126.3C179.2%2c126.1%2c177.7%2c126%2c176.1%2c125.8C174.6%2c125.6%2c173.1%2c125.5%2c171.5%2c125.3C170%2c125.2%2c168.5%2c125%2c166.9%2c124.9C165.4%2c124.8%2c163.8%2c124.6%2c162.3%2c124.5C160.8%2c124.4%2c159.2%2c124.3%2c157.7%2c124.2C156.2%2c124.1%2c154.6%2c124%2c153.1%2c124C151.5%2c123.9%2c150%2c123.8%2c148.5%2c123.8C146.9%2c123.7%2c145.4%2c123.7%2c143.9%2c123.7C142.3%2c123.7%2c140.8%2c123.7%2c139.3%2c123.7C137.7%2c123.7%2c136.2%2c123.7%2c134.6%2c123.8C133.1%2c123.8%2c131.6%2c123.9%2c130%2c124C128.5%2c124%2c127%2c124.1%2c125.4%2c124.2C123.9%2c124.3%2c122.3%2c124.5%2c120.8%2c124.6C119.3%2c124.7%2c117.7%2c124.9%2c116.2%2c125.1C114.7%2c125.2%2c113.1%2c125.4%2c111.6%2c125.6C110.1%2c125.8%2c108.5%2c126.1%2c107%2c126.3C105.4%2c126.5%2c103.9%2c126.8%2c102.4%2c127C100.8%2c127.3%2c99.3%2c127.5%2c97.8%2c127.8C96.2%2c128.1%2c94.7%2c128.4%2c93.2%2c128.7C91.6%2c129%2c90.1%2c129.3%2c88.5%2c129.6C87%2c129.9%2c85.5%2c130.2%2c83.9%2c130.6C82.4%2c130.9%2c80.9%2c131.2%2c79.3%2c131.6C77.8%2c131.9%2c76.2%2c132.2%2c74.7%2c132.6C73.2%2c132.9%2c71.6%2c133.2%2c70.1%2c133.6C68.6%2c133.9%2c67%2c134.2%2c65.5%2c134.5C64%2c134.9%2c62.4%2c135.2%2c60.9%2c135.5C59.3%2c135.8%2c57.8%2c136.1%2c56.3%2c136.4C54.7%2c136.7%2c53.2%2c136.9%2c51.7%2c137.2C50.1%2c137.5%2c48.6%2c137.7%2c47.1%2c137.9C45.5%2c138.2%2c44%2c138.4%2c42.4%2c138.6C40.9%2c138.8%2c39.4%2c139%2c37.8%2c139.1C36.3%2c139.3%2c34.8%2c139.4%2c33.2%2c139.5C31.7%2c139.7%2c30.1%2c139.8%2c28.6%2c139.8C27.1%2c139.9%2c25.5%2c140%2c24.8%2c140L24%2c140Z' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M24%2c58.9L24.8%2c58.5C25.5%2c58.1%2c27.1%2c57.3%2c28.6%2c56.5C30.1%2c55.7%2c31.7%2c54.9%2c33.2%2c54.1C34.8%2c53.3%2c36.3%2c52.6%2c37.8%2c51.9C39.4%2c51.2%2c40.9%2c50.5%2c42.4%2c49.9C44%2c49.3%2c45.5%2c48.7%2c47.1%2c48.1C48.6%2c47.6%2c50.1%2c47%2c51.7%2c46.6C53.2%2c46.1%2c54.7%2c45.7%2c56.3%2c45.3C57.8%2c45%2c59.3%2c44.6%2c60.9%2c44.4C62.4%2c44.1%2c64%2c43.9%2c65.5%2c43.7C67%2c43.6%2c68.6%2c43.5%2c70.1%2c43.5C71.6%2c43.4%2c73.2%2c43.4%2c74.7%2c43.5C76.2%2c43.6%2c77.8%2c43.7%2c79.3%2c43.9C80.9%2c44.1%2c82.4%2c44.4%2c83.9%2c44.7C85.5%2c45%2c87%2c45.4%2c88.5%2c45.8C90.1%2c46.3%2c91.6%2c46.8%2c93.2%2c47.3C94.7%2c47.8%2c96.2%2c48.4%2c97.8%2c49.1C99.3%2c49.7%2c100.8%2c50.4%2c102.4%2c51.2C103.9%2c51.9%2c105.4%2c52.7%2c107%2c53.5C108.5%2c54.4%2c110.1%2c55.3%2c111.6%2c56.2C113.1%2c57.1%2c114.7%2c58%2c116.2%2c59C117.7%2c60%2c119.3%2c61%2c120.8%2c62C122.3%2c63.1%2c123.9%2c64.1%2c125.4%2c65.2C127%2c66.3%2c128.5%2c67.4%2c130%2c68.5C131.6%2c69.5%2c133.1%2c70.7%2c134.6%2c71.8C136.2%2c72.9%2c137.7%2c74%2c139.3%2c75.1C140.8%2c76.2%2c142.3%2c77.3%2c143.9%2c78.3C145.4%2c79.4%2c146.9%2c80.5%2c148.5%2c81.5C150%2c82.6%2c151.5%2c83.6%2c153.1%2c84.6C154.6%2c85.6%2c156.2%2c86.5%2c157.7%2c87.5C159.2%2c88.4%2c160.8%2c89.3%2c162.3%2c90.1C163.8%2c91%2c165.4%2c91.8%2c166.9%2c92.5C168.5%2c93.3%2c170%2c94%2c171.5%2c94.6C173.1%2c95.3%2c174.6%2c95.9%2c176.1%2c96.4C177.7%2c97%2c179.2%2c97.5%2c180.7%2c97.9C182.3%2c98.3%2c183.8%2c98.6%2c185.4%2c98.9C186.9%2c99.2%2c188.4%2c99.5%2c190%2c99.6C191.5%2c99.8%2c193%2c99.9%2c194.6%2c99.9C196.1%2c99.9%2c197.7%2c99.9%2c199.2%2c99.8C200.7%2c99.6%2c202.3%2c99.5%2c203.8%2c99.2C205.3%2c99%2c206.9%2c98.7%2c208.4%2c98.3C209.9%2c97.9%2c211.5%2c97.5%2c213%2c97C214.6%2c96.5%2c216.1%2c95.9%2c217.6%2c95.3C219.2%2c94.6%2c220.7%2c94%2c222.2%2c93.2C223.8%2c92.5%2c225.3%2c91.7%2c226.8%2c90.9C228.4%2c90%2c229.9%2c89.2%2c231.5%2c88.2C233%2c87.3%2c234.5%2c86.3%2c236.1%2c85.3C237.6%2c84.3%2c239.1%2c83.3%2c240.7%2c82.2C242.2%2c81.2%2c243.8%2c80.1%2c245.3%2c79C246.8%2c77.9%2c248.4%2c76.8%2c249.9%2c75.6C251.4%2c74.5%2c253%2c73.3%2c254.5%2c72.2C256%2c71%2c257.6%2c69.9%2c259.1%2c68.7C260.7%2c67.6%2c262.2%2c66.4%2c263.7%2c65.3C265.3%2c64.1%2c266.8%2c63%2c268.3%2c61.9C269.9%2c60.8%2c271.4%2c59.7%2c272.9%2c58.7C274.5%2c57.6%2c276%2c56.6%2c277.6%2c55.6C279.1%2c54.6%2c280.6%2c53.6%2c282.2%2c52.7C283.7%2c51.8%2c285.2%2c50.9%2c286.8%2c50.1C288.3%2c49.3%2c289.9%2c48.5%2c291.4%2c47.8C292.9%2c47%2c294.5%2c46.4%2c295.2%2c46L296%2c45.7L296%2c101.3L295.2%2c101.6C294.5%2c101.9%2c292.9%2c102.4%2c291.4%2c102.9C289.9%2c103.4%2c288.3%2c104%2c286.8%2c104.5C285.2%2c105.1%2c283.7%2c105.7%2c282.2%2c106.2C280.6%2c106.8%2c279.1%2c107.4%2c277.6%2c108C276%2c108.6%2c274.5%2c109.2%2c272.9%2c109.7C271.4%2c110.3%2c269.9%2c110.9%2c268.3%2c111.5C266.8%2c112.1%2c265.3%2c112.7%2c263.7%2c113.2C262.2%2c113.8%2c260.7%2c114.3%2c259.1%2c114.9C257.6%2c115.4%2c256%2c115.9%2c254.5%2c116.4C253%2c117%2c251.4%2c117.4%2c249.9%2c117.9C248.4%2c118.3%2c246.8%2c118.8%2c245.3%2c119.2C243.8%2c119.6%2c242.2%2c120%2c240.7%2c120.3C239.1%2c120.7%2c237.6%2c121%2c236.1%2c121.3C234.5%2c121.5%2c233%2c121.8%2c231.5%2c122C229.9%2c122.2%2c228.4%2c122.4%2c226.8%2c122.5C225.3%2c122.6%2c223.8%2c122.7%2c222.2%2c122.7C220.7%2c122.8%2c219.2%2c122.8%2c217.6%2c122.8C216.1%2c122.7%2c214.6%2c122.6%2c213%2c122.5C211.5%2c122.4%2c209.9%2c122.2%2c208.4%2c122C206.9%2c121.8%2c205.3%2c121.6%2c203.8%2c121.3C202.3%2c121%2c200.7%2c120.7%2c199.2%2c120.3C197.7%2c119.9%2c196.1%2c119.5%2c194.6%2c119.1C193%2c118.6%2c191.5%2c118.1%2c190%2c117.6C188.4%2c117.1%2c186.9%2c116.5%2c185.4%2c116C183.8%2c115.4%2c182.3%2c114.8%2c180.7%2c114.1C179.2%2c113.5%2c177.7%2c112.8%2c176.1%2c112.1C174.6%2c111.5%2c173.1%2c110.8%2c171.5%2c110C170%2c109.3%2c168.5%2c108.6%2c166.9%2c107.8C165.4%2c107.1%2c163.8%2c106.3%2c162.3%2c105.6C160.8%2c104.8%2c159.2%2c104%2c157.7%2c103.3C156.2%2c102.5%2c154.6%2c101.7%2c153.1%2c101C151.5%2c100.2%2c150%2c99.5%2c148.5%2c98.7C146.9%2c98%2c145.4%2c97.3%2c143.9%2c96.6C142.3%2c95.9%2c140.8%2c95.2%2c139.3%2c94.5C137.7%2c93.8%2c136.2%2c93.2%2c134.6%2c92.6C133.1%2c92%2c131.6%2c91.4%2c130%2c90.8C128.5%2c90.3%2c127%2c89.8%2c125.4%2c89.3C123.9%2c88.8%2c122.3%2c88.4%2c120.8%2c88C119.3%2c87.6%2c117.7%2c87.2%2c116.2%2c86.9C114.7%2c86.6%2c113.1%2c86.3%2c111.6%2c86.1C110.1%2c85.9%2c108.5%2c85.7%2c107%2c85.6C105.4%2c85.5%2c103.9%2c85.4%2c102.4%2c85.4C100.8%2c85.4%2c99.3%2c85.4%2c97.8%2c85.4C96.2%2c85.5%2c94.7%2c85.6%2c93.2%2c85.8C91.6%2c86%2c90.1%2c86.2%2c88.5%2c86.5C87%2c86.7%2c85.5%2c87%2c83.9%2c87.4C82.4%2c87.8%2c80.9%2c88.2%2c79.3%2c88.6C77.8%2c89.1%2c76.2%2c89.6%2c74.7%2c90.1C73.2%2c90.6%2c71.6%2c91.2%2c70.1%2c91.8C68.6%2c92.4%2c67%2c93%2c65.5%2c93.7C64%2c94.3%2c62.4%2c95%2c60.9%2c95.7C59.3%2c96.5%2c57.8%2c97.2%2c56.3%2c98C54.7%2c98.7%2c53.2%2c99.5%2c51.7%2c100.3C50.1%2c101.1%2c48.6%2c101.9%2c47.1%2c102.7C45.5%2c103.5%2c44%2c104.3%2c42.4%2c105.1C40.9%2c106%2c39.4%2c106.8%2c37.8%2c107.6C36.3%2c108.4%2c34.8%2c109.2%2c33.2%2c110C31.7%2c110.8%2c30.1%2c111.6%2c28.6%2c112.3C27.1%2c113.1%2c25.5%2c113.8%2c24.8%2c114.2L24%2c114.6Z' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M24%2c28.2L24.8%2c28.1C25.5%2c28%2c27.1%2c27.8%2c28.6%2c27.6C30.1%2c27.5%2c31.7%2c27.3%2c33.2%2c27.2C34.8%2c27.2%2c36.3%2c27.1%2c37.8%2c27.1C39.4%2c27.1%2c40.9%2c27.1%2c42.4%2c27.2C44%2c27.3%2c45.5%2c27.4%2c47.1%2c27.5C48.6%2c27.6%2c50.1%2c27.8%2c51.7%2c28C53.2%2c28.2%2c54.7%2c28.5%2c56.3%2c28.7C57.8%2c29%2c59.3%2c29.3%2c60.9%2c29.6C62.4%2c30%2c64%2c30.3%2c65.5%2c30.7C67%2c31.1%2c68.6%2c31.5%2c70.1%2c31.9C71.6%2c32.4%2c73.2%2c32.8%2c74.7%2c33.3C76.2%2c33.7%2c77.8%2c34.2%2c79.3%2c34.7C80.9%2c35.2%2c82.4%2c35.8%2c83.9%2c36.3C85.5%2c36.8%2c87%2c37.4%2c88.5%2c37.9C90.1%2c38.5%2c91.6%2c39%2c93.2%2c39.6C94.7%2c40.2%2c96.2%2c40.8%2c97.8%2c41.3C99.3%2c41.9%2c100.8%2c42.5%2c102.4%2c43.1C103.9%2c43.6%2c105.4%2c44.2%2c107%2c44.8C108.5%2c45.4%2c110.1%2c45.9%2c111.6%2c46.5C113.1%2c47.1%2c114.7%2c47.6%2c116.2%2c48.2C117.7%2c48.7%2c119.3%2c49.3%2c120.8%2c49.8C122.3%2c50.3%2c123.9%2c50.9%2c125.4%2c51.4C127%2c51.9%2c128.5%2c52.4%2c130%2c52.8C131.6%2c53.3%2c133.1%2c53.8%2c134.6%2c54.2C136.2%2c54.7%2c137.7%2c55.1%2c139.3%2c55.5C140.8%2c56%2c142.3%2c56.4%2c143.9%2c56.7C145.4%2c57.1%2c146.9%2c57.5%2c148.5%2c57.8C150%2c58.2%2c151.5%2c58.5%2c153.1%2c58.8C154.6%2c59.1%2c156.2%2c59.4%2c157.7%2c59.6C159.2%2c59.9%2c160.8%2c60.1%2c162.3%2c60.4C163.8%2c60.6%2c165.4%2c60.8%2c166.9%2c61C168.5%2c61.1%2c170%2c61.3%2c171.5%2c61.4C173.1%2c61.6%2c174.6%2c61.7%2c176.1%2c61.8C177.7%2c61.9%2c179.2%2c61.9%2c180.7%2c62C182.3%2c62%2c183.8%2c62.1%2c185.4%2c62.1C186.9%2c62.1%2c188.4%2c62.1%2c190%2c62.1C191.5%2c62%2c193%2c62%2c194.6%2c61.9C196.1%2c61.9%2c197.7%2c61.8%2c199.2%2c61.7C200.7%2c61.6%2c202.3%2c61.4%2c203.8%2c61.3C205.3%2c61.1%2c206.9%2c61%2c208.4%2c60.8C209.9%2c60.6%2c211.5%2c60.4%2c213%2c60.2C214.6%2c60%2c216.1%2c59.7%2c217.6%2c59.5C219.2%2c59.2%2c220.7%2c59%2c222.2%2c58.7C223.8%2c58.4%2c225.3%2c58.1%2c226.8%2c57.8C228.4%2c57.5%2c229.9%2c57.2%2c231.5%2c56.8C233%2c56.5%2c234.5%2c56.1%2c236.1%2c55.8C237.6%2c55.4%2c239.1%2c55%2c240.7%2c54.6C242.2%2c54.2%2c243.8%2c53.8%2c245.3%2c53.4C246.8%2c53%2c248.4%2c52.5%2c249.9%2c52.1C251.4%2c51.7%2c253%2c51.2%2c254.5%2c50.8C256%2c50.3%2c257.6%2c49.8%2c259.1%2c49.4C260.7%2c48.9%2c262.2%2c48.4%2c263.7%2c47.9C265.3%2c47.5%2c266.8%2c47%2c268.3%2c46.5C269.9%2c46%2c271.4%2c45.5%2c272.9%2c45C274.5%2c44.5%2c276%2c44%2c277.6%2c43.5C279.1%2c43%2c280.6%2c42.5%2c282.2%2c42C283.7%2c41.5%2c285.2%2c41%2c286.8%2c40.5C288.3%2c40%2c289.9%2c39.6%2c291.4%2c39.1C292.9%2c38.6%2c294.5%2c38.1%2c295.2%2c37.9L296%2c37.7L296%2c45.7L295.2%2c46C294.5%2c46.4%2c292.9%2c47%2c291.4%2c47.8C289.9%2c48.5%2c288.3%2c49.3%2c286.8%2c50.1C285.2%2c50.9%2c283.7%2c51.8%2c282.2%2c52.7C280.6%2c53.6%2c279.1%2c54.6%2c277.6%2c55.6C276%2c56.6%2c274.5%2c57.6%2c272.9%2c58.7C271.4%2c59.7%2c269.9%2c60.8%2c268.3%2c61.9C266.8%2c63%2c265.3%2c64.1%2c263.7%2c65.3C262.2%2c66.4%2c260.7%2c67.6%2c259.1%2c68.7C257.6%2c69.9%2c256%2c71%2c254.5%2c72.2C253%2c73.3%2c251.4%2c74.5%2c249.9%2c75.6C248.4%2c76.8%2c246.8%2c77.9%2c245.3%2c79C243.8%2c80.1%2c242.2%2c81.2%2c240.7%2c82.2C239.1%2c83.3%2c237.6%2c84.3%2c236.1%2c85.3C234.5%2c86.3%2c233%2c87.3%2c231.5%2c88.2C229.9%2c89.2%2c228.4%2c90%2c226.8%2c90.9C225.3%2c91.7%2c223.8%2c92.5%2c222.2%2c93.2C220.7%2c94%2c219.2%2c94.6%2c217.6%2c95.3C216.1%2c95.9%2c214.6%2c96.5%2c213%2c97C211.5%2c97.5%2c209.9%2c97.9%2c208.4%2c98.3C206.9%2c98.7%2c205.3%2c99%2c203.8%2c99.2C202.3%2c99.5%2c200.7%2c99.6%2c199.2%2c99.8C197.7%2c99.9%2c196.1%2c99.9%2c194.6%2c99.9C193%2c99.9%2c191.5%2c99.8%2c190%2c99.6C188.4%2c99.5%2c186.9%2c99.2%2c185.4%2c98.9C183.8%2c98.6%2c182.3%2c98.3%2c180.7%2c97.9C179.2%2c97.5%2c177.7%2c97%2c176.1%2c96.4C174.6%2c95.9%2c173.1%2c95.3%2c171.5%2c94.6C170%2c94%2c168.5%2c93.3%2c166.9%2c92.5C165.4%2c91.8%2c163.8%2c91%2c162.3%2c90.1C160.8%2c89.3%2c159.2%2c88.4%2c157.7%2c87.5C156.2%2c86.5%2c154.6%2c85.6%2c153.1%2c84.6C151.5%2c83.6%2c150%2c82.6%2c148.5%2c81.5C146.9%2c80.5%2c145.4%2c79.4%2c143.9%2c78.3C142.3%2c77.3%2c140.8%2c76.2%2c139.3%2c75.1C137.7%2c74%2c136.2%2c72.9%2c134.6%2c71.8C133.1%2c70.7%2c131.6%2c69.5%2c130%2c68.5C128.5%2c67.4%2c127%2c66.3%2c125.4%2c65.2C123.9%2c64.1%2c122.3%2c63.1%2c120.8%2c62C119.3%2c61%2c117.7%2c60%2c116.2%2c59C114.7%2c58%2c113.1%2c57.1%2c111.6%2c56.2C110.1%2c55.3%2c108.5%2c54.4%2c107%2c53.5C105.4%2c52.7%2c103.9%2c51.9%2c102.4%2c51.2C100.8%2c50.4%2c99.3%2c49.7%2c97.8%2c49.1C96.2%2c48.4%2c94.7%2c47.8%2c93.2%2c47.3C91.6%2c46.8%2c90.1%2c46.3%2c88.5%2c45.8C87%2c45.4%2c85.5%2c45%2c83.9%2c44.7C82.4%2c44.4%2c80.9%2c44.1%2c79.3%2c43.9C77.8%2c43.7%2c76.2%2c43.6%2c74.7%2c43.5C73.2%2c43.4%2c71.6%2c43.4%2c70.1%2c43.5C68.6%2c43.5%2c67%2c43.6%2c65.5%2c43.7C64%2c43.9%2c62.4%2c44.1%2c60.9%2c44.4C59.3%2c44.6%2c57.8%2c45%2c56.3%2c45.3C54.7%2c45.7%2c53.2%2c46.1%2c51.7%2c46.6C50.1%2c47%2c48.6%2c47.6%2c47.1%2c48.1C45.5%2c48.7%2c44%2c49.3%2c42.4%2c49.9C40.9%2c50.5%2c39.4%2c51.2%2c37.8%2c51.9C36.3%2c52.6%2c34.8%2c53.3%2c33.2%2c54.1C31.7%2c54.9%2c30.1%2c55.7%2c28.6%2c56.5C27.1%2c57.3%2c25.5%2c58.1%2c24.8%2c58.5L24%2c58.9Z' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M24%2c20L24.8%2c20C25.5%2c20%2c27.1%2c20.1%2c28.6%2c20.2C30.1%2c20.2%2c31.7%2c20.3%2c33.2%2c20.5C34.8%2c20.6%2c36.3%2c20.7%2c37.8%2c20.9C39.4%2c21%2c40.9%2c21.2%2c42.4%2c21.4C44%2c21.6%2c45.5%2c21.8%2c47.1%2c22.1C48.6%2c22.3%2c50.1%2c22.5%2c51.7%2c22.8C53.2%2c23.1%2c54.7%2c23.3%2c56.3%2c23.6C57.8%2c23.9%2c59.3%2c24.2%2c60.9%2c24.5C62.4%2c24.8%2c64%2c25.1%2c65.5%2c25.5C67%2c25.8%2c68.6%2c26.1%2c70.1%2c26.4C71.6%2c26.8%2c73.2%2c27.1%2c74.7%2c27.4C76.2%2c27.8%2c77.8%2c28.1%2c79.3%2c28.4C80.9%2c28.8%2c82.4%2c29.1%2c83.9%2c29.4C85.5%2c29.8%2c87%2c30.1%2c88.5%2c30.4C90.1%2c30.7%2c91.6%2c31%2c93.2%2c31.3C94.7%2c31.6%2c96.2%2c31.9%2c97.8%2c32.2C99.3%2c32.5%2c100.8%2c32.7%2c102.4%2c33C103.9%2c33.2%2c105.4%2c33.5%2c107%2c33.7C108.5%2c33.9%2c110.1%2c34.2%2c111.6%2c34.4C113.1%2c34.6%2c114.7%2c34.8%2c116.2%2c34.9C117.7%2c35.1%2c119.3%2c35.3%2c120.8%2c35.4C122.3%2c35.5%2c123.9%2c35.7%2c125.4%2c35.8C127%2c35.9%2c128.5%2c36%2c130%2c36C131.6%2c36.1%2c133.1%2c36.2%2c134.6%2c36.2C136.2%2c36.3%2c137.7%2c36.3%2c139.3%2c36.3C140.8%2c36.3%2c142.3%2c36.3%2c143.9%2c36.3C145.4%2c36.3%2c146.9%2c36.3%2c148.5%2c36.2C150%2c36.2%2c151.5%2c36.1%2c153.1%2c36C154.6%2c36%2c156.2%2c35.9%2c157.7%2c35.8C159.2%2c35.7%2c160.8%2c35.6%2c162.3%2c35.5C163.8%2c35.4%2c165.4%2c35.2%2c166.9%2c35.1C168.5%2c35%2c170%2c34.8%2c171.5%2c34.7C173.1%2c34.5%2c174.6%2c34.4%2c176.1%2c34.2C177.7%2c34%2c179.2%2c33.9%2c180.7%2c33.7C182.3%2c33.5%2c183.8%2c33.3%2c185.4%2c33.2C186.9%2c33%2c188.4%2c32.8%2c190%2c32.6C191.5%2c32.4%2c193%2c32.2%2c194.6%2c32C196.1%2c31.8%2c197.7%2c31.6%2c199.2%2c31.4C200.7%2c31.3%2c202.3%2c31.1%2c203.8%2c30.9C205.3%2c30.7%2c206.9%2c30.5%2c208.4%2c30.3C209.9%2c30.1%2c211.5%2c29.9%2c213%2c29.7C214.6%2c29.6%2c216.1%2c29.4%2c217.6%2c29.2C219.2%2c29%2c220.7%2c28.8%2c222.2%2c28.7C223.8%2c28.5%2c225.3%2c28.3%2c226.8%2c28.1C228.4%2c28%2c229.9%2c27.8%2c231.5%2c27.6C233%2c27.5%2c234.5%2c27.3%2c236.1%2c27.2C237.6%2c27%2c239.1%2c26.9%2c240.7%2c26.7C242.2%2c26.6%2c243.8%2c26.4%2c245.3%2c26.3C246.8%2c26.1%2c248.4%2c26%2c249.9%2c25.9C251.4%2c25.7%2c253%2c25.6%2c254.5%2c25.5C256%2c25.3%2c257.6%2c25.2%2c259.1%2c25.1C260.7%2c25%2c262.2%2c24.8%2c263.7%2c24.7C265.3%2c24.6%2c266.8%2c24.5%2c268.3%2c24.4C269.9%2c24.3%2c271.4%2c24.2%2c272.9%2c24.1C274.5%2c24%2c276%2c23.9%2c277.6%2c23.8C279.1%2c23.7%2c280.6%2c23.6%2c282.2%2c23.5C283.7%2c23.4%2c285.2%2c23.3%2c286.8%2c23.2C288.3%2c23.1%2c289.9%2c23.1%2c291.4%2c23C292.9%2c22.9%2c294.5%2c22.8%2c295.2%2c22.8L296%2c22.8L296%2c37.7L295.2%2c37.9C294.5%2c38.1%2c292.9%2c38.6%2c291.4%2c39.1C289.9%2c39.6%2c288.3%2c40%2c286.8%2c40.5C285.2%2c41%2c283.7%2c41.5%2c282.2%2c42C280.6%2c42.5%2c279.1%2c43%2c277.6%2c43.5C276%2c44%2c274.5%2c44.5%2c272.9%2c45C271.4%2c45.5%2c269.9%2c46%2c268.3%2c46.5C266.8%2c47%2c265.3%2c47.5%2c263.7%2c47.9C262.2%2c48.4%2c260.7%2c48.9%2c259.1%2c49.4C257.6%2c49.8%2c256%2c50.3%2c254.5%2c50.8C253%2c51.2%2c251.4%2c51.7%2c249.9%2c52.1C248.4%2c52.5%2c246.8%2c53%2c245.3%2c53.4C243.8%2c53.8%2c242.2%2c54.2%2c240.7%2c54.6C239.1%2c55%2c237.6%2c55.4%2c236.1%2c55.8C234.5%2c56.1%2c233%2c56.5%2c231.5%2c56.8C229.9%2c57.2%2c228.4%2c57.5%2c226.8%2c57.8C225.3%2c58.1%2c223.8%2c58.4%2c222.2%2c58.7C220.7%2c59%2c219.2%2c59.2%2c217.6%2c59.5C216.1%2c59.7%2c214.6%2c60%2c213%2c60.2C211.5%2c60.4%2c209.9%2c60.6%2c208.4%2c60.8C206.9%2c61%2c205.3%2c61.1%2c203.8%2c61.3C202.3%2c61.4%2c200.7%2c61.6%2c199.2%2c61.7C197.7%2c61.8%2c196.1%2c61.9%2c194.6%2c61.9C193%2c62%2c191.5%2c62%2c190%2c62.1C188.4%2c62.1%2c186.9%2c62.1%2c185.4%2c62.1C183.8%2c62.1%2c182.3%2c62%2c180.7%2c62C179.2%2c61.9%2c177.7%2c61.9%2c176.1%2c61.8C174.6%2c61.7%2c173.1%2c61.6%2c171.5%2c61.4C170%2c61.3%2c168.5%2c61.1%2c166.9%2c61C165.4%2c60.8%2c163.8%2c60.6%2c162.3%2c60.4C160.8%2c60.1%2c159.2%2c59.9%2c157.7%2c59.6C156.2%2c59.4%2c154.6%2c59.1%2c153.1%2c58.8C151.5%2c58.5%2c150%2c58.2%2c148.5%2c57.8C146.9%2c57.5%2c145.4%2c57.1%2c143.9%2c56.7C142.3%2c56.4%2c140.8%2c56%2c139.3%2c55.5C137.7%2c55.1%2c136.2%2c54.7%2c134.6%2c54.2C133.1%2c53.8%2c131.6%2c53.3%2c130%2c52.8C128.5%2c52.4%2c127%2c51.9%2c125.4%2c51.4C123.9%2c50.9%2c122.3%2c50.3%2c120.8%2c49.8C119.3%2c49.3%2c117.7%2c48.7%2c116.2%2c48.2C114.7%2c47.6%2c113.1%2c47.1%2c111.6%2c46.5C110.1%2c45.9%2c108.5%2c45.4%2c107%2c44.8C105.4%2c44.2%2c103.9%2c43.6%2c102.4%2c43.1C100.8%2c42.5%2c99.3%2c41.9%2c97.8%2c41.3C96.2%2c40.8%2c94.7%2c40.2%2c93.2%2c39.6C91.6%2c39%2c90.1%2c38.5%2c88.5%2c37.9C87%2c37.4%2c85.5%2c36.8%2c83.9%2c36.3C82.4%2c35.8%2c80.9%2c35.2%2c79.3%2c34.7C77.8%2c34.2%2c76.2%2c33.7%2c74.7%2c33.3C73.2%2c32.8%2c71.6%2c32.4%2c70.1%2c31.9C68.6%2c31.5%2c67%2c31.1%2c65.5%2c30.7C64%2c30.3%2c62.4%2c30%2c60.9%2c29.6C59.3%2c29.3%2c57.8%2c29%2c56.3%2c28.7C54.7%2c28.5%2c53.2%2c28.2%2c51.7%2c28C50.1%2c27.8%2c48.6%2c27.6%2c47.1%2c27.5C45.5%2c27.4%2c44%2c27.3%2c42.4%2c27.2C40.9%2c27.1%2c39.4%2c27.1%2c37.8%2c27.1C36.3%2c27.1%2c34.8%2c27.2%2c33.2%2c27.2C31.7%2c27.3%2c30.1%2c27.5%2c28.6%2c27.6C27.1%2c27.8%2c25.5%2c28%2c24.8%2c28.1L24%2c28.2Z' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3c/svg%3e";

const metadata$p = {
  name: 'Streamgraph (area chart)',
  id: 'rawgraphs.streamgraph',
  thumbnail: img$O,
  icon: img$P,
  categories: ['time series', 'correlations', 'proportions'],
  description: 'It allows the comparison of multiple categories over a continuous dimension.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/streamgraph',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-streamgraph/'
};

const dimensions$o = [{
  id: 'x',
  name: 'X Axis',
  operation: 'get',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'size',
  name: 'Size',
  operation: 'get',
  validTypes: ['number'],
  aggregation: true,
  aggregationDefault: 'sum'
}, {
  id: 'streams',
  name: 'Streams',
  validTypes: ['number', 'string', 'date'],
  required: false,
  operation: 'get'
}, {
  id: 'series',
  name: 'Series',
  validTypes: ['number', 'string', 'date'],
  required: false,
  operation: 'get'
}];

const mapData$o = function (data, mapping, dataTypes, dimensions) {
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);
  let results = [];
  d3.rollups(data, v => d3.rollups(v, vv => {
    const item = {
      x: vv[0][mapping.x.value],
      //get the first one since it's grouped
      size: sizeAggregator(vv.map(d => d[mapping.size.value])),
      // aggregate
      series: vv[0][mapping.series.value],
      //get the first one since it's grouped
      streams: vv[0][mapping.streams.value] //get the first one since it's grouped
    };
    results.push(item);
  }, d => d[mapping.x.value].toString() // sub-group functions. toString() to enable grouping on dates
  ), d => d[mapping.series.value],
  // series grouping
  d => d[mapping.streams.value] // group functions
  );
  return results;
};

/*
Credits:
Inspired by https://observablehq.com/@d3/streamgraph
*/

// width of a text in the label font, to keep the names of the streams inside the figure
function textWidth$4(text) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '10px Arial, sans-serif';
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * 5.5;
  }
}

// text colour that reads on a fill: dark on light colours, white on dark ones
function readableOn$4(color) {
  const c = d3.rgb(color);
  if (Number.isNaN(c.r)) return '#1b1f27';
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  return lum > 0.6 ? '#1b1f27' : '#ffffff';
}
function render$p(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // chart options
    streamsOrder,
    streamsOffset,
    interpolation,
    showYAxis,
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
    // series options
    columnsNumber,
    useSameScale,
    sortSeriesBy,
    showSeriesLabels,
    repeatAxesLabels,
    showGrid,
    // color options
    colorScale,
    // legend
    showLegend,
    legendWidth,
    // labels
    showLabels,
    labelsType,
    showLabelsOutline,
    autoHideLabels
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };

  //check if there are negative values, in case throw error
  data.forEach(d => {
    if (d.size < 0) {
      throw new Error('Values cannot be negative');
    }
  });
  const streamsDomain = [...new Set(data.map(d => d.streams))];
  // create the stack function
  // define the function to retrieve the value
  // inspired by https://observablehq.com/@stevndegwa/stack-chart
  let stack = d3.stack().keys(streamsDomain).value((data, key) => data[1].has(key) ? data[1].get(key).size : 0).order(d3[streamsOrder]).offset(d3[streamsOffset]);

  // create nest structure
  const nestedData = d3.rollups(data, v => {
    let localStack = Array.from(d3.rollup(v.sort((a, b) => d3.ascending(a.x, b.x)),
    // check that x axis is properly sorted
    ([e]) => e, e => e.x, e => e.streams));
    return stack(localStack);
  }, d => d.series).map(d => ({
    data: d,
    totalSize: d3.sum(d[1].flat(), e => e[1] - e[0]),
    // compute the total size (in pixels) for each stream
    name: d[0]
  }));

  // series sorting functions
  const seriesSortings = {
    totalDescending: function (a, b) {
      return d3.descending(a.totalSize, b.totalSize);
    },
    totalAscending: function (a, b) {
      return d3.ascending(a.totalSize, b.totalSize);
    },
    name: function (a, b) {
      return d3.ascending(a.name, b.name);
    },
    original: function (a, b) {
      return 1;
    }
  };
  // sort series
  nestedData.sort(seriesSortings[sortSeriesBy]);

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');

  // The titles used to sit over the streams. The plot gives them the room the margins do not have:
  // the title of the values above the axis, the title of the x axis below the ticks.
  const extraTop = Math.max(0, (mapping['size'].value ? 18 : 0) + (showSeriesLabels && mapping.series.value ? 14 : 0) - margin.top);
  const extraBottom = Math.max(0, 15 + (mapping.x.value ? 16 : 0) - margin.bottom);
  const extraRight = Math.max(0, 14 - margin.right); // the last tick label

  // set up grid
  const gridding = d3Gridding.gridding().size([width, height]).mode('grid').padding(0) // no padding, margins will be applied inside
  .cols(columnsNumber);
  const griddingData = gridding(nestedData);
  const svg = d3.select(svgNode).append('g').attr('id', 'viz');
  const series = svg.selectAll('g').data(griddingData).join('g').attr('id', d => d[0]).attr('transform', d => 'translate(' + d.x + ',' + d.y + ')');

  // calculate global stacks value
  const stacksValues = nestedData.map(d => d.data[1]).flat(2);
  const globalDomain = [d3.min(stacksValues, d => d[0]), d3.max(stacksValues, d => d[1])];

  // x scale
  const xDomain = d3.extent(data, e => e.x);
  const xScale = mapping.x.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear();
  xScale.domain(xDomain).range([0, griddingData[0].width - margin.right - margin.left - extraRight]);

  // add grid
  // the frame around each panel only separates panels: a single one needs none
  if (showGrid && griddingData.length > 1) {
    svg.append('g').attr('id', 'grid').selectAll('rect').data(griddingData).enter().append('rect').attr('x', d => d.x).attr('y', d => d.y).attr('width', d => d.width).attr('height', d => d.height).attr('fill', 'none').attr('stroke', '#ccc');
  }

  /*
      YOU CAN PUT HERE CODE THAT APPLIES TO ALL THE SERIES
    */

  series.each(function (d, serieIndex) {
    // make a local selection for each serie
    const selection = d3.select(this).append('g').attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')');

    // compute each serie width and height
    const serieWidth = d.width - margin.right - margin.left - extraRight;
    const serieHeight = d.height - margin.top - margin.bottom - extraTop - extraBottom;
    const stackedData = d.data[1];
    stackedData.forEach((e, i) => e.segId = `st${serieIndex}-${i}`);
    let localDomain = [d3.min(stackedData, d => d3.min(d, d => d[0])), d3.max(stackedData, d => d3.max(d, d => d[1]))];
    const sizeScale = d3.scaleLinear().domain(useSameScale ? globalDomain : localDomain).nice().range([serieHeight, 0]);
    selection.append('g').selectAll('path').data(stackedData).join('path').attr('data-seg', e => e.segId).attr('fill', ({
      key
    }) => {
      return colorScale(key);
    }).attr('d', d3.area().curve(d3[interpolation]).x(d => xScale(d.data[0])).y0(d => sizeScale(d[0])).y1(d => sizeScale(d[1]))).append('title').text(({
      key
    }) => key);
    selection.append('g').attr('id', 'xAxis').call(createXAxis({
      xScale,
      yScale: sizeScale,
      serieHeight,
      serieWidth,
      yDomain: sizeScale.domain(),
      xTicksAuto,
      xTicksAmount,
      xTicksOuter,
      label: mapping.x.value,
      labelOffset: 15 + 12,
      showLabel: serieIndex == 0 || repeatAxesLabels,
      axisLabelStyles: styles.axisLabel,
      tickSizeOuter: 0
    }));
    if (showYAxis) {
      selection.append('g').attr('id', 'yAxis').call(createYAxis({
        yScale: sizeScale,
        yTicksAuto,
        yTicksAmount,
        yTicksOuter,
        label: null,
        showLabel: false,
        tickSizeOuter: 0
      }));
    }
    if (showSeriesLabels) {
      d3.select(this).append('text').attr('x', 4).attr('y', 4).text(d => d.data[0]).styles(styles.seriesLabel);
    }

    // add the axes titles
    selection.append('text').styles(styles.axisLabel).attr('x', 0).attr('y', -6).attr('text-anchor', 'start').attr('display', serieIndex == 0 || repeatAxesLabels ? null : 'none').text(mapping['size'].value);
    if (showLabels) {
      // if is on path, add paths to defs and then add texts
      if (labelsType == 'On path') {
        let defs = d3.select(svgNode).append('defs');
        defs.selectAll('path').data(stackedData.filter(d => d3.sum(d, e => e[1] - e[0]) > 0)).join('path').attr('id', (d, i) => 'path-' + serieIndex + '-' + i).attr('d', d3.line().curve(d3[interpolation]).x(d => xScale(d.data[0])).y(d => sizeScale((d[0] + d[1]) / 2)));
        const labels = selection.append('g').attr('id', 'labels').selectAll('text').data(stackedData.filter(d => d3.sum(d, e => e[1] - e[0]) > 0)).join('text').attr('dy', '0.5ex').attr('class', 'label ig-label ig-onfill').attr('data-seg', d => d.segId).attr('data-priority', d => d3.max(d, e => e[1] - e[0])).style('fill', d => readableOn$4(colorScale(d.key))).append('textPath').attr('xlink:xlink:href', (d, i) => '#path-' + serieIndex + '-' + i).attr('startOffset', d => {
          // find max value
          const maxIndex = d3.maxIndex(d, e => e[1] - e[0]);
          // get x position
          d.offset = Math.round(maxIndex / d.length * 100);
          //clamp offset between 5% and 95%, return it
          return Math.min(95, Math.max(5, d.offset)) + '%';
        }).attr('alignment-baseline', 'middle').attr('text-anchor', d => d.offset > 90 ? 'end' : d.offset < 10 ? 'start' : 'middle').text(d => d.key).styles(styles.labelPrimary).style('fill', d => readableOn$4(colorScale(d.key)));
        if (showLabelsOutline) {
          labels.styles(styles.labelOutline)
          // the outline is the opposite of the name's colour, so a white name does not melt into it
          .style('stroke', d => readableOn$4(colorScale(d.key)) === '#ffffff' ? '#1b1f27' : '#ffffff');
        }
      }
      // if it is on point, find the maximum point
      if (labelsType == 'On point') {
        let labels = selection.append('g').attr('id', 'labels').selectAll('text').data(stackedData.filter(d => d3.sum(d, e => e[1] - e[0]) > 0)).join('text').attr('class', 'ig-label ig-onfill').attr('data-seg', d => d.segId).attr('data-priority', d => d3.max(d, e => e[1] - e[0])).attr('x', d => {
          // find max value index
          const maxIndex = d3.maxIndex(d, e => e[1] - e[0]);
          d.maxElement = d[maxIndex];
          // get x position
          return xScale(d.maxElement.data[0]);
        }).attr('y', d => sizeScale((d.maxElement[0] + d.maxElement[1]) / 2)).attr('text-anchor', d => {
          // a name at either end of the plot stays inside the figure
          const x = xScale(d.maxElement.data[0]);
          const half = textWidth$4(d.key) / 2;
          if (x + half > serieWidth + margin.right + extraRight) return 'end';
          if (x - half < -margin.left) return 'start';
          return 'middle';
        }).attr('alignment-baseline', 'middle').text(d => d.key).styles(styles.labelPrimary).style('fill', d => readableOn$4(colorScale(d.key)));
        if (showLabelsOutline) {
          labels.styles(styles.labelOutline)
          // the outline is the opposite of the name's colour, so a white name does not melt into it
          .style('stroke', d => readableOn$4(colorScale(d.key)) === '#ffffff' ? '#1b1f27' : '#ffffff');
        }
      }
    }
  });

  // names that would be written over each other: the thickest streams keep theirs
  if (showLabels && autoHideLabels) {
    hideOverlappingLabels(svgNode.querySelectorAll('#labels text'), node => +node.getAttribute('data-priority'), 2, svgNode.querySelectorAll('.tick text'));
  }

  // add legend
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    chartLegend.addColor('Colors', colorScale);
    legendLayer.call(chartLegend);
  }
}

const visualOptions$p = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 20,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 10,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  streamsOrder: {
    type: 'text',
    label: 'Sort streams by',
    group: 'chart',
    options: [{
      label: 'Earliest',
      value: 'stackOrderAppearance'
    }, {
      label: 'Ascending',
      value: 'stackOrderAscending'
    }, {
      label: 'Descending',
      value: 'stackOrderDescending'
    }, {
      label: 'Inside out',
      value: 'stackOrderInsideOut'
    }, {
      label: 'None',
      value: 'stackOrderNone'
    }, {
      label: 'Reverse',
      value: 'stackOrderReverse'
    }],
    default: 'stackOrderNone'
  },
  interpolation: {
    type: 'text',
    label: 'Curve type',
    default: 'curveBumpX',
    options: [{
      label: 'Basis',
      value: 'curveBasis'
    }, {
      label: 'Bump',
      value: 'curveBumpX'
    }, {
      label: 'Cardinal',
      value: 'curveCardinal'
    }, {
      label: 'Catmull–Rom',
      value: 'curveCatmullRom'
    }, {
      label: 'Linear',
      value: 'curveLinear'
    }, {
      label: 'Monotone X',
      value: 'curveMonotoneX'
    }, {
      label: 'Natural',
      value: 'curveNatural'
    }, {
      label: 'Step',
      value: 'curveStep'
    }, {
      label: 'Step After',
      value: 'curveStepAfter'
    }, {
      label: 'Step Before',
      value: 'curveStepBefore'
    }],
    group: 'chart'
  },
  streamsOffset: {
    type: 'text',
    label: 'Streams vertical alignment',
    group: 'chart',
    options: [{
      label: 'Expand',
      value: 'stackOffsetExpand'
    },
    // { label: 'Diverging', value: 'stackOffsetDiverging' },
    {
      label: 'Silhouette',
      value: 'stackOffsetSilhouette'
    }, {
      label: 'Wiggle',
      value: 'stackOffsetWiggle'
    }, {
      label: 'None',
      value: 'stackOffsetNone'
    }],
    default: 'stackOffsetNone'
  },
  showYAxis: {
    type: 'boolean',
    label: 'Show Y axis',
    default: false,
    group: 'chart'
  },
  useSameScale: {
    type: 'boolean',
    label: 'Use same scale',
    default: true,
    group: 'series'
  },
  columnsNumber: {
    type: 'number',
    label: 'Number of columns',
    default: 0,
    group: 'series'
  },
  sortSeriesBy: {
    type: 'text',
    label: 'Sort series by',
    group: 'series',
    options: [{
      label: 'Total value (descending)',
      value: 'totalDescending'
    }, {
      label: 'Total value (ascending)',
      value: 'totalAscending'
    }, {
      label: 'Name',
      value: 'name'
    }, {
      label: 'Original',
      value: 'original'
    }],
    default: 'totalDescending'
  },
  showSeriesLabels: {
    type: 'boolean',
    label: 'Show series titles',
    default: true,
    group: 'series'
  },
  showGrid: {
    type: 'boolean',
    label: 'Show series grid',
    default: false,
    group: 'series'
  },
  xTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on x axis',
    default: true,
    group: 'axes'
  },
  xTicksAmount: {
    type: 'number',
    label: 'Max. ticks on x axis',
    default: 1,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  xTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on x axis',
    default: false,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  yTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on y axis',
    default: true,
    group: 'axes'
  },
  yTicksAmount: {
    type: 'number',
    label: 'Max. ticks on y axis',
    default: 1,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  yTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on y axis',
    default: false,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'streams',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  showLabels: {
    type: 'boolean',
    label: 'Show streams labels',
    default: true,
    group: 'Labels'
  },
  labelsType: {
    type: 'text',
    label: 'Labels position',
    group: 'Labels',
    options: ['On path', 'On point'],
    default: 'On point',
    disabled: {
      showLabels: false
    }
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'Labels',
    disabled: {
      showLabels: false
    }
  },
  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'labels',
    disabled: {
      showLabels: false
    }
  }
};

var streamgraph = {
  metadata: metadata$p,
  dimensions: dimensions$o,
  mapData: mapData$o,
  render: render$p,
  visualOptions: visualOptions$p,
  styles
};

var img$N = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M21.3809%2c16.8352l-3.3315-6.1467A20.0207%2c20.0207%2c0%2c0%2c0%2c9.2866%2c20.9942L15.96%2c23.1183A13.0486%2c13.0486%2c0%2c0%2c1%2c21.3809%2c16.8352Z'/%3e %3cpath class='cls-1' d='M27%2c15.0507v-7a19.8756%2c19.8756%2c0%2c0%2c0-8.0724%2c2.16l3.3317%2c6.1473A12.9065%2c12.9065%2c0%2c0%2c1%2c27%2c15.0507Z'/%3e %3cpath class='cls-1' d='M36.288%2c9.8245l-2.7429%2c6.4376A13.07%2c13.07%2c0%2c0%2c1%2c39.0645%2c21.2l6.0944-3.4295A20.0446%2c20.0446%2c0%2c0%2c0%2c36.288%2c9.8245Z'/%3e %3cpath class='cls-1' d='M29%2c8.0505v7a12.93%2c12.93%2c0%2c0%2c1%2c3.6276.8141l2.7346-6.4183A19.9179%2c19.9179%2c0%2c0%2c0%2c29%2c8.0505Z'/%3e %3cpath class='cls-1' d='M45.6652%2c18.6337l-6.102%2c3.4337a12.9061%2c12.9061%2c0%2c0%2c1%2c.102%2c11.634l6.052%2c3.56a19.941%2c19.941%2c0%2c0%2c0-.052-18.6275Z'/%3e %3cpath class='cls-1' d='M33.049%2c39.9792A12.915%2c12.915%2c0%2c0%2c1%2c30.87%2c40.67l1.2833%2c6.8863a20.1278%2c20.1278%2c0%2c0%2c0%2c4.1029-1.3548Z'/%3e %3cpath class='cls-1' d='M28%2c41a12.9119%2c12.9119%2c0%2c0%2c1-4.6613-.8786L20.5742%2c46.56a19.8067%2c19.8067%2c0%2c0%2c0%2c10.5965%2c1.1831l-1.2851-6.8956A12.9706%2c12.9706%2c0%2c0%2c1%2c28%2c41Z'/%3e %3cpath class='cls-1' d='M15%2c28a12.9514%2c12.9514%2c0%2c0%2c1%2c.3568-2.9746L8.6812%2c22.9005A19.8792%2c19.8792%2c0%2c0%2c0%2c19.6576%2c46.16l2.7634-6.4355A13.0035%2c13.0035%2c0%2c0%2c1%2c15%2c28Z'/%3e %3cpath class='cls-1' d='M34.8188%2c39.0472l3.2137%2c6.2356a20.08%2c20.08%2c0%2c0%2c0%2c6.6712-6.2971l-6.0495-3.5583A13.0845%2c13.0845%2c0%2c0%2c1%2c34.8188%2c39.0472Z'/%3e %3c/g%3e %3cg id='primary'%3e %3cpath class='cls-2' d='M27%2c22.5956V16.0507a12.0185%2c12.0185%2c0%2c0%2c0-10.0878%2c7.3709l6.24%2c1.9861A5.513%2c5.513%2c0%2c0%2c1%2c27%2c22.5956Z'/%3e %3cpath class='cls-2' d='M33.5%2c28a5.46%2c5.46%2c0%2c0%2c1-.3369%2c1.8768l5.6382%2c3.3164A11.9619%2c11.9619%2c0%2c0%2c0%2c29%2c16.0507v6.5449A5.5059%2c5.5059%2c0%2c0%2c1%2c33.5%2c28Z'/%3e %3cpath class='cls-2' d='M22.5%2c28a5.5033%2c5.5033%2c0%2c0%2c1%2c.0475-.6858L16.31%2c25.3289A11.9871%2c11.9871%2c0%2c0%2c0%2c32.5878%2c39.0844l-3-5.82A5.4953%2c5.4953%2c0%2c0%2c1%2c22.5%2c28Z'/%3e %3cpath class='cls-2' d='M31.3632%2c32.3423%2c34.36%2c38.1572a12.0783%2c12.0783%2c0%2c0%2c0%2c3.428-3.2393L32.1481%2c31.6A5.5383%2c5.5383%2c0%2c0%2c1%2c31.3632%2c32.3423Z'/%3e %3c/g%3e%3c/svg%3e";

var img$M = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cg transform='translate(160 80)'%3e%3cpath d='M0.4%2c-40A40%2c40%2c0%2c0%2c1%2c34.9%2c19.6L15.8%2c8.6A18%2c18%2c0%2c0%2c0%2c0.4%2c-18Z' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M34.4%2c20.4A40%2c40%2c0%2c0%2c1%2c-23.2%2c32.6L-10.2%2c14.8A18%2c18%2c0%2c0%2c0%2c15.4%2c9.4Z' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M-23.9%2c32.1A40%2c40%2c0%2c0%2c1%2c-34.9%2c-19.6L-15.8%2c-8.6A18%2c18%2c0%2c0%2c0%2c-10.9%2c14.3Z' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M-34.4%2c-20.4A40%2c40%2c0%2c0%2c1%2c-0.4%2c-40L-0.4%2c-18A18%2c18%2c0%2c0%2c0%2c-15.4%2c-9.4Z' fill='%23F98466' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M0.8%2c-66A66%2c66%2c0%2c0%2c1%2c56.8%2c-33.7L36.8%2c-22.2A43%2c43%2c0%2c0%2c0%2c0.8%2c-43Z' fill='%23136E86' fill-opacity='0.47' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M57.5%2c-32.3A66%2c66%2c0%2c0%2c1%2c65.7%2c6.1L42.8%2c3.7A43%2c43%2c0%2c0%2c0%2c37.6%2c-20.8Z' fill='%23136E86' fill-opacity='0.47' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M65.6%2c7.7A66%2c66%2c0%2c0%2c1%2c57.5%2c32.3L37.6%2c20.8A43%2c43%2c0%2c0%2c0%2c42.7%2c5.3Z' fill='%23136E86' fill-opacity='0.47' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M56.8%2c33.7A66%2c66%2c0%2c0%2c1%2c14.5%2c64.4L9.7%2c41.9A43%2c43%2c0%2c0%2c0%2c36.8%2c22.2Z' fill='%236CC5C0' fill-opacity='0.47' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M13%2c64.7A66%2c66%2c0%2c0%2c1%2c-38.2%2c53.9L-24.6%2c35.2A43%2c43%2c0%2c0%2c0%2c8.2%2c42.2Z' fill='%236CC5C0' fill-opacity='0.47' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M-39.4%2c52.9A66%2c66%2c0%2c0%2c1%2c-62.5%2c21.1L-40.6%2c14A43%2c43%2c0%2c0%2c0%2c-25.9%2c34.3Z' fill='%23A9B8C4' fill-opacity='0.47' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M-63%2c19.6A66%2c66%2c0%2c0%2c1%2c-65.7%2c-6.1L-42.8%2c-3.7A43%2c43%2c0%2c0%2c0%2c-41.1%2c12.5Z' fill='%23A9B8C4' fill-opacity='0.47' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M-65.6%2c-7.7A66%2c66%2c0%2c0%2c1%2c-57.5%2c-32.3L-37.6%2c-20.8A43%2c43%2c0%2c0%2c0%2c-42.7%2c-5.3Z' fill='%23A9B8C4' fill-opacity='0.47' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M-56.8%2c-33.7A66%2c66%2c0%2c0%2c1%2c-27.6%2c-60L-18.2%2c-39A43%2c43%2c0%2c0%2c0%2c-36.8%2c-22.2Z' fill='%23F98466' fill-opacity='0.47' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cpath d='M-26.1%2c-60.6A66%2c66%2c0%2c0%2c1%2c-0.8%2c-66L-0.8%2c-43A43%2c43%2c0%2c0%2c0%2c-16.8%2c-39.6Z' fill='%23F98466' fill-opacity='0.47' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3c/g%3e%3c/svg%3e";

const metadata$o = {
  name: 'Sunburst diagram',
  id: 'rawgraphs.sunburst',
  thumbnail: img$M,
  icon: img$N,
  categories: ['hierarchies', 'proportions'],
  description: 'It displays hierarchically structured data and a related quantitative dimension using concentric circles. The circle in the center represents the root node, with the hierarchies moving outward from the center. The angle of each arc corresponds to the qualitative dimension.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/sunburst',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-sunburst-diagram/'
};

const dimensions$n = [{
  id: 'hierarchy',
  name: 'Hierarchy',
  validTypes: ['number', 'date', 'string'],
  required: true,
  multiple: true
}, {
  id: 'size',
  name: 'Size',
  validTypes: ['number'],
  required: false,
  aggregation: true,
  aggregationDefault: 'sum'
}, {
  id: 'color',
  name: 'Color',
  validTypes: ['number', 'date', 'string'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}, {
  id: 'label',
  name: 'Leaf label',
  validTypes: ['number', 'date', 'string'],
  required: false,
  multiple: true,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

const mapData$n = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);
  const labelAggregators = getDimensionAggregator('label', mapping, dataTypes, dimensions);

  // add the non-compulsory dimensions.
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  'size' in mapping ? null : mapping.size = {
    value: undefined
  };
  'label' in mapping ? null : mapping.label = {
    value: undefined
  };
  const results = [];
  d3.rollups(data, v => {
    const item = {
      hierarchy: new Map(mapping.hierarchy.value.map(d => [d, v[0][d]])),
      //get the first one since it's grouped
      size: mapping.size.value ? sizeAggregator(v.map(d => d[mapping.size.value])) : v.length,
      color: mapping.color.value ? colorAggregator(v.map(d => d[mapping.color.value])) : 'cells color',
      label: mapping.label.value ? mapping.label.value.map((label, i) => {
        return labelAggregators[i](v.map(d => d[label]));
      }) : undefined // create array of strings
    };
    results.push(item);
    return item;
  }, ...mapping.hierarchy.value.map(level => d => d[level]) // create a grouping for each level of the hierarchy
  );
  return results;
};

/*
Credits:
Inspired by https://observablehq.com/@d3/sunburst
*/

// text colour that reads on a fill: dark on light colours, white on dark ones
function readableOn$3(color) {
  const c = d3.rgb(color);
  if (Number.isNaN(c.r)) return '#1b1f27';
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  return lum > 0.6 ? '#1b1f27' : '#ffffff';
}
function render$o(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // legend
    showLegend,
    legendWidth,
    // chart
    padding,
    // labels
    label1Style,
    label2Style,
    label3Style,
    // colors
    colorScale,
    // labels
    showHierarchyLabels,
    labelHierarchyStyle,
    labelStyles,
    showLabelsOutline,
    autoHideLabels
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  const radius = chartWidth > chartHeight ? chartHeight / 2 : chartWidth / 2;

  // create the hierarchical structure
  const nest = d3.rollup(data, v => v[0], ...mapping.hierarchy.value.map(level => d => d.hierarchy.get(level)));
  const hierarchy = d3.hierarchy(nest).sum(d => d[1] instanceof Map ? 0 : d[1].size); // since maps have also a .size porperty, sum only values for leaves, and not for Maps
  //@TODO: find a way to filter hierarchy

  const partition = nest => d3.partition() // copied from example of d3v6, not clear the meaning
  .size([2 * Math.PI, radius])(hierarchy);
  const root = partition();
  root.descendants().forEach((d, i) => d.segId = 'sb' + i);
  // the colour of an arc: its own, or the one all its leaves share (grey when they differ)
  const fillOf = d => {
    if ('children' in d) {
      const childrenColors = [...new Set(d.leaves().map(l => l.data[1].color))];
      return childrenColors.length == 1 ? colorScale(childrenColors[0]) : '#cccccc';
    }
    return colorScale(d.data[1].color);
  };
  const arc = d3.arc().startAngle(d => d.x0).endAngle(d => d.x1).padAngle(padding / (radius / 2)) // convert padding in radians
  .padRadius(radius / 2).innerRadius(d => d.y0).outerRadius(d => d.y1 - padding);
  const svg = d3.select(svgNode);

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`).attr('id', 'viz').selectAll('path').data(root.descendants().filter(d => d.depth)).join('path').attr('fill', fillOf).attr('data-seg', d => d.segId).attr('display', d => d.data[0] != '' ? '' : 'none').attr('d', arc).append('title').text(d => d.data[0]);
  const textGroups = svg.append('g').attr('id', 'labels').attr('transform', `translate(${width / 2},${height / 2})`).attr('text-anchor', 'middle').selectAll('text').data(root.descendants()).join('text').attr('class', 'ig-label ig-onfill') // ig-onfill: the text colour follows the arc's fill
  .attr('data-seg', d => d.segId).filter(d => showHierarchyLabels ? true : !d.children) // if showHierarchyLabels is false, hide non-leaf nodes
  .filter(d => d.data[0] != '').attr('transform', function (d) {
    const x = (d.x0 + d.x1) / 2 * 180 / Math.PI;
    const y = (d.y0 + d.y1) / 2;
    return `rotate(${x - 90}) translate(${y},0) rotate(${x < 180 ? 0 : 180})`;
  });
  textGroups.selectAll('tspan')
  // if node not a leaf, show just its name.
  .data(d => {
    if (d.children) {
      return [{
        string: d.data[0],
        hierarchy: true
      }];
    } else {
      // if labels are mapped, return them
      if (mapping.label.value.length > 0) {
        return d.data[1].label.map(d => ({
          string: d,
          hierarchy: false
        }));
      } else {
        //otherwise, return just leaf name
        return [{
          string: d.data[0],
          hierarchy: true
        }];
      }
    }
  }).join('tspan').attr('x', 0).attr('y', (d, i, n) => (i + 1) * 12 - n.length / 2 * 12 - 2) // @TODO: 12 is the font size. we should expose this
  .text(d => d.string).styles((d, i) => d.hierarchy ? styles[labelHierarchyStyle] : styles[labelStyles[i]]);

  // the name takes the colour that reads on its arc
  textGroups.each(function (d) {
    const ink = readableOn$3(fillOf(d));
    d3.select(this).style('fill', ink).selectAll('tspan').style('fill', ink);
  });
  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    textGroups.selectAll('text').styles(styles.labelOutline);
  }
  if (autoHideLabels) {
    labelsOcclusion(textGroups, d => d.value);
  }
  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$o = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 10,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 10,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  padding: {
    type: 'number',
    label: 'Padding',
    default: 2,
    group: 'chart'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  showHierarchyLabels: {
    type: 'boolean',
    label: 'Show hierarchy labels',
    default: true,
    group: 'labels'
  },
  labelHierarchyStyle: {
    type: 'text',
    label: 'Hierarchy labels',
    group: 'labels',
    options: [{
      label: 'Primary',
      value: 'labelPrimary'
    }, {
      label: 'Secondary',
      value: 'labelSecondary'
    }, {
      label: 'Italic',
      value: 'labelItalic'
    }],
    default: 'labelItalic',
    disabled: {
      showHierarchyLabels: false
    }
  },
  labelStyles: {
    type: 'text',
    label: 'Label',
    group: 'labels',
    options: [{
      label: 'Primary',
      value: 'labelPrimary'
    }, {
      label: 'Secondary',
      value: 'labelSecondary'
    }, {
      label: 'Italic',
      value: 'labelItalic'
    }],
    default: 'labelPrimary',
    repeatFor: 'label',
    repeatDefault: ['labelPrimary', 'labelSecondary', 'labelItalic']
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels'
  },
  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'labels'
  }
};

var sunburst = {
  metadata: metadata$o,
  dimensions: dimensions$n,
  mapData: mapData$n,
  render: render$o,
  visualOptions: visualOptions$o,
  styles
};

var img$L = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3crect class='cls-1' x='8' y='30' width='19' height='18'/%3e %3crect class='cls-1' x='35' y='8' width='13' height='4'/%3e %3crect class='cls-1' x='35' y='13' width='13' height='9'/%3e %3crect class='cls-1' x='42' y='42' width='6' height='6'/%3e %3crect class='cls-1' x='29' y='42' width='12' height='6'/%3e %3c/g%3e %3cg id='primary'%3e %3crect class='cls-2' x='8' y='8' width='19' height='21'/%3e %3crect class='cls-2' x='29' y='8' width='5' height='14'/%3e %3crect class='cls-2' x='29' y='24' width='19' height='17'/%3e %3c/g%3e%3c/svg%3e";

var img$K = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cg transform='translate(24 16)'%3e%3crect x='0' y='0' width='74.7' height='89.2' rx='5' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='78.7' y='0' width='43.2' height='89.2' rx='5' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='0' y='93.2' width='71.6' height='34.8' rx='5' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='75.6' y='93.2' width='46.4' height='34.8' rx='5' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='126' y='0' width='69.4' height='69.3' rx='5' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='199.3' y='0' width='72.7' height='40.6' rx='5' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='199.3' y='44.6' width='72.7' height='24.7' rx='5' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='126' y='73.3' width='62.7' height='54.7' rx='5' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='192.6' y='73.3' width='62.7' height='32.7' rx='5' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='192.6' y='110' width='62.7' height='18' rx='5' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='259.3' y='73.3' width='12.7' height='54.7' rx='5' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3c/g%3e%3c/svg%3e";

const metadata$n = {
  name: 'Treemap',
  id: 'rawgraphs.treemap',
  thumbnail: img$K,
  icon: img$L,
  categories: ['hierarchies', 'proportions'],
  description: 'It displays hierarchically structured data and a related quantitative dimension. It is composed of an area divided into small rectangles, representing the last level of the tree structure. The rectangles’ size depends on the quantitative dimension.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/treemap',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-treemap/'
};

const dimensions$m = [{
  id: 'hierarchy',
  name: 'Hierarchy',
  validTypes: ['number', 'date', 'string'],
  required: true,
  multiple: true
}, {
  id: 'size',
  name: 'Size',
  validTypes: ['number'],
  required: false,
  aggregation: true,
  aggregationDefault: 'sum'
}, {
  id: 'color',
  name: 'Color',
  validTypes: ['number', 'date', 'string'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}, {
  id: 'label',
  name: 'Label',
  validTypes: ['number', 'date', 'string'],
  required: false,
  multiple: true,
  aggregation: true,
  aggregationDefault: 'csvDistinct'
}];

const mapData$m = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);
  const labelAggregators = getDimensionAggregator('label', mapping, dataTypes, dimensions);

  // add the non-compulsory dimensions.
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  'size' in mapping ? null : mapping.size = {
    value: undefined
  };
  'label' in mapping ? null : mapping.label = {
    value: undefined
  };
  const results = [];
  d3.rollups(data, v => {
    const item = {
      hierarchy: new Map(mapping.hierarchy.value.map(d => [d, v[0][d]])),
      //get the first one since it's grouped
      size: mapping.size.value ? sizeAggregator(v.map(d => d[mapping.size.value])) : v.length,
      color: mapping.color.value ? colorAggregator(v.map(d => d[mapping.color.value])) : 'cells color',
      label: mapping.label.value ? mapping.label.value.map((label, i) => {
        return labelAggregators[i](v.map(d => d[label]));
      }) : undefined // create array of strings
    };
    results.push(item);
    return item;
  }, ...mapping.hierarchy.value.map(level => d => d[level]) // create a grouping for each level of the hierarchy
  );
  return results;
};

/*
Credits:
Inspired by https://observablehq.com/@d3/treemap
*/

// text colour that reads on a fill: dark on light colours, white on dark ones
function readableOn$2(color) {
  const c = d3.rgb(color);
  if (Number.isNaN(c.r)) return '#1b1f27';
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  return lum > 0.6 ? '#1b1f27' : '#ffffff';
}
function render$n(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard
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
    // chart options
    tiling,
    padding,
    // labels
    showLabelsOutline,
    showHierarchyLabels,
    showLeafNames,
    labelStyles
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;

  // create the hierarchical structure
  const nest = d3.rollup(data, v => v[0], ...mapping.hierarchy.value.map(level => d => d.hierarchy.get(level)));
  const hierarchy = d3.hierarchy(nest).sum(d => d[1] instanceof Map ? 0 : d[1].size); // since maps have a .size porperty in native javascript, sum only values for leaves, and not for Maps

  //@TODO: understand how to handle empty values

  const treemap = d3.treemap().tile(d3[tiling]).size([chartWidth, chartHeight]).padding(padding).round(true);
  if (showHierarchyLabels) {
    treemap.paddingTop(12);
  }
  const root = treemap(hierarchy);

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + margin.left + ',' + margin.top + ')').attr('id', 'viz');

  // if selected, draw a rectangle for each level in the hierarchy

  if (showHierarchyLabels) {
    const ancestorData = root.descendants().filter(d => d.children);
    const depthScale = d3.scaleLinear().domain([0, root.leaves()[0].depth + 1]);
    const ancestors = svg.append('g').attr('id', 'ancestors').selectAll('rect').data(ancestorData).join('g').attr('transform', d => `translate(${d.x0},${d.y0})`);
    ancestors.append('rect').attr('width', d => d.x1 - d.x0).attr('height', d => d.y1 - d.y0).attr('id', (d, i) => 'path_ancestor' + i).attr('fill', '#ccc').attr('fill-opacity', d => depthScale(d.depth)).attr('stroke', '#ccc').attr('stroke-opacity', d => depthScale(d.depth) + 0.1);
    if (showHierarchyLabels) {
      ancestors.append('clipPath').attr('id', (d, i) => 'clip_ancestor' + i).append('use').attr('xlink:href', (d, i) => '#path_ancestor' + i);
      ancestors.append('text').attr('x', padding).attr('y', 2).attr('clip-path', (d, i) => 'url(#clip_ancestor' + i + ')').attr('font-family', 'Arial, sans-serif').attr('font-size', 8).attr('dominant-baseline', 'text-before-edge').attr('class', 'txt').text(d => {
        return d.depth === 0 && !d.data[0] ? '' : d.data[0];
      });
    }
  }
  const leaves = svg.append('g').attr('id', 'leaves').selectAll('g').data(root.leaves()).join('g').attr('transform', d => `translate(${d.x0},${d.y0})`);
  leaves.append('rect').attr('id', (d, i) => 'path' + i).attr('data-seg', (d, i) => 'tm' + i).attr('fill', d => colorScale(d.data[1].color)).attr('width', d => d.x1 - d.x0).attr('height', d => d.y1 - d.y0);
  leaves.append('clipPath').attr('id', (d, i) => 'clip' + i).append('use').attr('xlink:href', (d, i) => '#path' + i);
  const texts = leaves.append('text').attr('clip-path', (d, i) => 'url(#clip' + i + ')').attr('font-family', 'Arial, sans-serif').attr('font-size', 10).attr('dominant-baseline', 'text-before-edge')
  // ig-label: lets the app hide the names (see globalStyle); ig-onfill: the text colour follows the fill
  .attr('class', 'txt ig-label ig-onfill').attr('data-seg', (d, i) => 'tm' + i);

  // without a Label variable, each rectangle is named by its last level
  const hasLabel = !!(mapping.label && mapping.label.value && mapping.label.value.length);
  const leafLabel = d => hasLabel ? Array.isArray(d.data[1].label) ? d.data[1].label : [d.data[1].label] : showLeafNames ? [d.data[0]] : [];
  texts.selectAll('tspan').data(d => leafLabel(d)).join('tspan').attr('x', 3).attr('y', (d, i) => i * 1.1 + 0.2 + 'em').text((d, i) => {
    if (d && hasLabel && mapping.label.dataType[i].type === 'date') {
      return d3.timeFormat(dateFormats$1[mapping.label.dataType[i].dateFormat])(d);
    } else {
      return d;
    }
  }).styles((d, i) => styles[labelStyles[i]] || styles.labelPrimary);

  // the name takes the colour that reads on its rectangle
  texts.each(function (d) {
    const ink = readableOn$2(colorScale(d.data[1].color));
    d3.select(this).style('fill', ink).selectAll('tspan').style('fill', ink);
  });
  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    svg.selectAll('.txt').styles(styles.labelOutline);
  }
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$n = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 10,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 10,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  tiling: {
    type: 'text',
    label: 'Tiling method',
    group: 'chart',
    options: [{
      label: 'Binary',
      value: 'treemapBinary'
    }, {
      label: 'Dice',
      value: 'treemapDice'
    }, {
      label: 'Slice',
      value: 'treemapSlice'
    }, {
      label: 'Slice and dice',
      value: 'treemapSliceDice'
    }, {
      label: 'Squarify',
      value: 'treemapSquarify'
    }],
    default: 'treemapSquarify'
  },
  padding: {
    type: 'number',
    label: 'Padding',
    default: 2,
    group: 'chart'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  labelStyles: {
    type: 'text',
    label: 'Label',
    group: 'labels',
    options: [{
      label: 'Primary',
      value: 'labelPrimary'
    }, {
      label: 'Secondary',
      value: 'labelSecondary'
    }, {
      label: 'Italic',
      value: 'labelItalic'
    }],
    default: 'labelPrimary',
    repeatFor: 'label',
    repeatDefault: ['labelPrimary', 'labelSecondary', 'labelItalic']
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels'
  },
  showLeafNames: {
    type: 'boolean',
    label: 'Name the rectangles by their last level',
    default: true,
    group: 'labels'
  },
  showHierarchyLabels: {
    type: 'boolean',
    label: 'Show hierarchy labels',
    default: false,
    group: 'labels'
  }
};

var treemap = {
  metadata: metadata$n,
  dimensions: dimensions$m,
  mapData: mapData$m,
  render: render$n,
  visualOptions: visualOptions$n,
  styles
};

var img$J = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M19.9971%2c24.5a6.3078%2c6.3078%2c0%2c0%2c0-1.4239-3.6611A7.1479%2c7.1479%2c0%2c0%2c1%2c16.9971%2c16.5v-.4971h-.9942V16.5a7.1479%2c7.1479%2c0%2c0%2c1-1.5761%2c4.3389A6.3078%2c6.3078%2c0%2c0%2c0%2c13.0029%2c24.5a12.4967%2c12.4967%2c0%2c0%2c1-.4853%2c3.38%2c13.5076%2c13.5076%2c0%2c0%2c0-.5147%2c3.62%2c6.3078%2c6.3078%2c0%2c0%2c0%2c1.4239%2c3.6611A7.1479%2c7.1479%2c0%2c0%2c1%2c15.0029%2c39.5a19.2486%2c19.2486%2c0%2c0%2c0%2c.5664%2c4.7246A13.6883%2c13.6883%2c0%2c0%2c1%2c16.0029%2c47.5v.4971h.9942V47.5a13.6883%2c13.6883%2c0%2c0%2c1%2c.4336-3.2754A19.2486%2c19.2486%2c0%2c0%2c0%2c17.9971%2c39.5a7.1479%2c7.1479%2c0%2c0%2c1%2c1.5761-4.3389A6.3078%2c6.3078%2c0%2c0%2c0%2c20.9971%2c31.5a13.5076%2c13.5076%2c0%2c0%2c0-.5147-3.62A12.4967%2c12.4967%2c0%2c0%2c1%2c19.9971%2c24.5Z'/%3e %3cpath class='cls-1' d='M47.3975%2c35.7021a5.179%2c5.179%2c0%2c0%2c1-1.4-3.2021%2c14.5%2c14.5%2c0%2c0%2c0-.458-3.4932%2c18.1508%2c18.1508%2c0%2c0%2c1-.542-4.5068v-.4971h-.9942V24.5a18.1508%2c18.1508%2c0%2c0%2c1-.542%2c4.5068%2c14.5%2c14.5%2c0%2c0%2c0-.458%2c3.4932%2c5.179%2c5.179%2c0%2c0%2c1-1.4%2c3.2021%2c6.038%2c6.038%2c0%2c0%2c0-1.6%2c3.7979c0%2c1.582.9717%2c2.667%2c1.9121%2c3.7158%2c1.0264%2c1.1455%2c2.0879%2c2.3311%2c2.0879%2c4.2842v.4971h.9942V47.5c0-1.9531%2c1.0615-3.1387%2c2.0879-4.2842.94-1.0488%2c1.9121-2.1338%2c1.9121-3.7158A6.038%2c6.038%2c0%2c0%2c0%2c47.3975%2c35.7021Z'/%3e %3c/g%3e %3cg id='primary'%3e %3cpath class='cls-2' d='M34.6436%2c12.6963c-1.793-1.1426-3.6465-2.3252-3.6465-4.1963V8.0029h-.9942V8.5c0%2c1.8711-1.8535%2c3.0537-3.6465%2c4.1963-1.7246%2c1.1006-3.3535%2c2.1387-3.3535%2c3.8037%2c0%2c1.6152%2c1.2188%2c2.7031%2c2.3975%2c3.7549%2c1.2793%2c1.1426%2c2.6025%2c2.3242%2c2.6025%2c4.2451a18.1508%2c18.1508%2c0%2c0%2c1-.542%2c4.5068%2c14.5%2c14.5%2c0%2c0%2c0-.458%2c3.4932%2c6.038%2c6.038%2c0%2c0%2c0%2c1.6%2c3.7979%2c5.179%2c5.179%2c0%2c0%2c1%2c1.4%2c3.2021v.4971h.9942V39.5a5.179%2c5.179%2c0%2c0%2c1%2c1.4-3.2021%2c6.038%2c6.038%2c0%2c0%2c0%2c1.6-3.7979%2c14.5%2c14.5%2c0%2c0%2c0-.458-3.4932%2c18.1508%2c18.1508%2c0%2c0%2c1-.542-4.5068c0-1.9209%2c1.3232-3.1025%2c2.6025-4.2451%2c1.1787-1.0518%2c2.3975-2.14%2c2.3975-3.7549C37.9971%2c14.835%2c36.3682%2c13.7969%2c34.6436%2c12.6963Z'/%3e %3cpolygon class='cls-2' points='9.185 9.685 7.5 8 5.815 9.685 5.815 11.115 7.003 9.927 7.003 48 7.997 48 7.997 9.927 9.185 11.115 9.185 9.685'/%3e %3c/g%3e%3c/svg%3e";

var img$I = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cpath d='M69.4%2c22C69.4%2c22%2c69.7%2c25.1%2c70.1%2c26.6C70.4%2c28.2%2c70.8%2c29.8%2c71.4%2c31.3C72%2c32.9%2c72.8%2c34.4%2c73.8%2c35.9C74.9%2c37.5%2c76.2%2c39.1%2c77.6%2c40.6C79.1%2c42.2%2c81%2c43.7%2c82.8%2c45.2C84.7%2c46.8%2c86.8%2c48.3%2c88.8%2c49.8C90.7%2c51.4%2c92.8%2c52.9%2c94.4%2c54.5C95.9%2c56%2c97.4%2c57.5%2c98.2%2c59.1C98.8%2c60.6%2c99.2%2c62.3%2c99%2c63.8C98.8%2c65.3%2c97.7%2c66.9%2c96.6%2c68.4C95.4%2c70.1%2c93.5%2c71.5%2c91.7%2c73C89.9%2c74.6%2c87.7%2c76.1%2c85.7%2c77.7C83.8%2c79.2%2c81.8%2c80.7%2c80%2c82.3C78.4%2c83.8%2c76.8%2c85.3%2c75.5%2c87C74.3%2c88.5%2c73.3%2c90%2c72.4%2c91.6C71.7%2c93.1%2c71.1%2c94.7%2c70.6%2c96.2C70.2%2c97.8%2c69.9%2c99.3%2c69.7%2c100.9C69.5%2c102.4%2c69.4%2c104%2c69.3%2c105.5C69.2%2c107.1%2c69.1%2c108.6%2c69.1%2c110.2C69%2c111.7%2c69%2c113.3%2c69%2c114.8C69%2c116.3%2c69%2c117.9%2c69%2c119.4C69%2c121%2c69%2c122.5%2c69%2c124.1C69%2c125.6%2c69%2c127.2%2c69%2c128.7C69%2c130.3%2c69%2c131.8%2c69%2c133.4C69%2c134.9%2c69%2c138%2c69%2c138L63%2c138C63%2c138%2c63%2c134.9%2c63%2c133.4C63%2c131.8%2c63%2c130.3%2c63%2c128.7C63%2c127.2%2c63%2c125.6%2c63%2c124.1C63%2c122.5%2c63%2c121%2c63%2c119.4C63%2c117.9%2c63%2c116.3%2c63%2c114.8C63%2c113.3%2c63%2c111.7%2c62.9%2c110.2C62.9%2c108.6%2c62.8%2c107.1%2c62.7%2c105.5C62.6%2c104%2c62.5%2c102.4%2c62.3%2c100.9C62.1%2c99.3%2c61.8%2c97.8%2c61.4%2c96.2C60.9%2c94.7%2c60.3%2c93.1%2c59.6%2c91.6C58.7%2c90%2c57.7%2c88.5%2c56.5%2c87C55.2%2c85.3%2c53.6%2c83.8%2c52%2c82.3C50.2%2c80.7%2c48.2%2c79.2%2c46.3%2c77.7C44.3%2c76.1%2c42.1%2c74.6%2c40.3%2c73C38.5%2c71.5%2c36.6%2c70.1%2c35.4%2c68.4C34.3%2c66.9%2c33.2%2c65.3%2c33%2c63.8C32.8%2c62.3%2c33.2%2c60.6%2c33.8%2c59.1C34.6%2c57.5%2c36.1%2c56%2c37.6%2c54.5C39.2%2c52.9%2c41.3%2c51.4%2c43.2%2c49.8C45.2%2c48.3%2c47.3%2c46.8%2c49.2%2c45.2C51%2c43.7%2c52.9%2c42.2%2c54.4%2c40.6C55.8%2c39.1%2c57.1%2c37.5%2c58.2%2c35.9C59.2%2c34.4%2c60%2c32.9%2c60.6%2c31.3C61.2%2c29.8%2c61.6%2c28.2%2c61.9%2c26.6C62.3%2c25.1%2c62.6%2c22%2c62.6%2c22Z' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='62.5' y='66.1' width='7' height='39.4' rx='3' fill='%230D5468'/%3e%3ccircle cx='66' cy='87' r='2.6' fill='white'/%3e%3cpath d='M163.1%2c22C163.1%2c22%2c163.2%2c25.1%2c163.4%2c26.6C163.6%2c28.2%2c163.7%2c29.8%2c164.2%2c31.3C164.7%2c32.9%2c165.3%2c34.4%2c166.3%2c35.9C167.3%2c37.5%2c168.7%2c39.1%2c170.2%2c40.6C171.9%2c42.2%2c174%2c43.7%2c176%2c45.2C178%2c46.8%2c180.5%2c48.2%2c182.3%2c49.8C183.9%2c51.3%2c185.9%2c52.8%2c186.5%2c54.5C187.1%2c55.9%2c187.2%2c57.7%2c186.6%2c59.1C186.1%2c60.8%2c184.2%2c62.3%2c182.8%2c63.8C181.2%2c65.4%2c178.9%2c66.8%2c177.3%2c68.4C175.9%2c69.9%2c174.1%2c71.4%2c173.5%2c73C173%2c74.5%2c172.9%2c76.2%2c173.4%2c77.7C173.9%2c79.3%2c175.6%2c80.9%2c177.2%2c82.3C178.9%2c84%2c181.4%2c85.4%2c183.5%2c87C185.6%2c88.5%2c188%2c89.9%2c189.7%2c91.6C191.1%2c93%2c192.7%2c94.6%2c193%2c96.2C193.3%2c97.7%2c192.7%2c99.5%2c191.8%2c100.9C190.8%2c102.6%2c188.5%2c104%2c186.6%2c105.5C184.4%2c107.2%2c181.8%2c108.6%2c179.5%2c110.2C177.2%2c111.7%2c174.8%2c113.2%2c172.8%2c114.8C171%2c116.3%2c169.3%2c117.8%2c168%2c119.4C166.8%2c120.9%2c165.8%2c122.5%2c165.1%2c124.1C164.5%2c125.6%2c164.1%2c127.2%2c163.8%2c128.7C163.5%2c130.3%2c163.4%2c131.8%2c163.2%2c133.4C163.1%2c134.9%2c163.1%2c138%2c163.1%2c138L156.9%2c138C156.9%2c138%2c156.9%2c134.9%2c156.8%2c133.4C156.6%2c131.8%2c156.5%2c130.3%2c156.2%2c128.7C155.9%2c127.2%2c155.5%2c125.6%2c154.9%2c124.1C154.2%2c122.5%2c153.2%2c120.9%2c152%2c119.4C150.7%2c117.8%2c149%2c116.3%2c147.2%2c114.8C145.2%2c113.2%2c142.8%2c111.7%2c140.5%2c110.2C138.2%2c108.6%2c135.6%2c107.2%2c133.4%2c105.5C131.5%2c104%2c129.2%2c102.6%2c128.2%2c100.9C127.3%2c99.5%2c126.7%2c97.7%2c127%2c96.2C127.3%2c94.6%2c128.9%2c93%2c130.3%2c91.6C132%2c89.9%2c134.4%2c88.5%2c136.5%2c87C138.6%2c85.4%2c141.1%2c84%2c142.8%2c82.3C144.4%2c80.9%2c146.1%2c79.3%2c146.6%2c77.7C147.1%2c76.2%2c147%2c74.5%2c146.5%2c73C145.9%2c71.4%2c144.1%2c69.9%2c142.7%2c68.4C141.1%2c66.8%2c138.8%2c65.4%2c137.2%2c63.8C135.8%2c62.3%2c133.9%2c60.8%2c133.4%2c59.1C132.8%2c57.7%2c132.9%2c55.9%2c133.5%2c54.5C134.1%2c52.8%2c136.1%2c51.3%2c137.7%2c49.8C139.5%2c48.2%2c142%2c46.8%2c144%2c45.2C146%2c43.7%2c148.1%2c42.2%2c149.8%2c40.6C151.3%2c39.1%2c152.7%2c37.5%2c153.7%2c35.9C154.7%2c34.4%2c155.3%2c32.9%2c155.8%2c31.3C156.3%2c29.8%2c156.4%2c28.2%2c156.6%2c26.6C156.8%2c25.1%2c156.9%2c22%2c156.9%2c22Z' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='156.5' y='66.1' width='7' height='39.4' rx='3' fill='%232FA39E'/%3e%3ccircle cx='160' cy='87' r='2.6' fill='white'/%3e%3cpath d='M257.1%2c22C257.1%2c22%2c257.2%2c25.1%2c257.5%2c26.6C257.8%2c28.2%2c258.2%2c29.8%2c259%2c31.3C259.9%2c32.9%2c261.3%2c34.4%2c262.8%2c35.9C264.3%2c37.5%2c266.6%2c38.9%2c268.2%2c40.6C269.6%2c42%2c271.3%2c43.6%2c271.8%2c45.2C272.2%2c46.7%2c271.6%2c48.3%2c271.2%2c49.8C270.8%2c51.4%2c269.5%2c52.9%2c269.2%2c54.5C268.9%2c56%2c268.9%2c57.6%2c269.3%2c59.1C269.8%2c60.7%2c271.1%2c62.3%2c272.2%2c63.8C273.4%2c65.4%2c275%2c66.9%2c276.4%2c68.4C277.8%2c70%2c279.4%2c71.5%2c280.7%2c73C282%2c74.6%2c283.3%2c76.1%2c284.3%2c77.7C285.2%2c79.2%2c286.1%2c80.7%2c286.5%2c82.3C287%2c83.8%2c287.1%2c85.4%2c287%2c87C286.9%2c88.5%2c286.3%2c90.1%2c285.6%2c91.6C284.9%2c93.2%2c283.8%2c94.7%2c282.7%2c96.2C281.5%2c97.8%2c280%2c99.4%2c278.6%2c100.9C277.2%2c102.4%2c275.6%2c104%2c274.1%2c105.5C272.6%2c107.1%2c271.1%2c108.6%2c269.7%2c110.2C268.4%2c111.7%2c267%2c113.2%2c265.9%2c114.8C264.7%2c116.3%2c263.7%2c117.9%2c262.8%2c119.4C262%2c121%2c261.2%2c122.5%2c260.6%2c124.1C260%2c125.6%2c259.5%2c127.2%2c259.1%2c128.7C258.7%2c130.3%2c258.4%2c131.8%2c258.1%2c133.4C257.9%2c134.9%2c257.6%2c138%2c257.6%2c138L250.4%2c138C250.4%2c138%2c250.1%2c134.9%2c249.9%2c133.4C249.6%2c131.8%2c249.3%2c130.3%2c248.9%2c128.7C248.5%2c127.2%2c248%2c125.6%2c247.4%2c124.1C246.8%2c122.5%2c246%2c121%2c245.2%2c119.4C244.3%2c117.9%2c243.3%2c116.3%2c242.1%2c114.8C241%2c113.2%2c239.6%2c111.7%2c238.3%2c110.2C236.9%2c108.6%2c235.4%2c107.1%2c233.9%2c105.5C232.4%2c104%2c230.8%2c102.4%2c229.4%2c100.9C228%2c99.4%2c226.5%2c97.8%2c225.3%2c96.2C224.2%2c94.7%2c223.1%2c93.2%2c222.4%2c91.6C221.7%2c90.1%2c221.1%2c88.5%2c221%2c87C220.9%2c85.4%2c221%2c83.8%2c221.5%2c82.3C221.9%2c80.7%2c222.8%2c79.2%2c223.7%2c77.7C224.7%2c76.1%2c226%2c74.6%2c227.3%2c73C228.6%2c71.5%2c230.2%2c70%2c231.6%2c68.4C233%2c66.9%2c234.6%2c65.4%2c235.8%2c63.8C236.9%2c62.3%2c238.2%2c60.7%2c238.7%2c59.1C239.1%2c57.6%2c239.1%2c56%2c238.8%2c54.5C238.5%2c52.9%2c237.2%2c51.4%2c236.8%2c49.8C236.4%2c48.3%2c235.8%2c46.7%2c236.2%2c45.2C236.7%2c43.6%2c238.4%2c42%2c239.8%2c40.6C241.4%2c38.9%2c243.7%2c37.5%2c245.2%2c35.9C246.7%2c34.4%2c248.1%2c32.9%2c249%2c31.3C249.8%2c29.8%2c250.2%2c28.2%2c250.5%2c26.6C250.8%2c25.1%2c250.9%2c22%2c250.9%2c22Z' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='250.5' y='66.1' width='7' height='39.4' rx='3' fill='%23708394'/%3e%3ccircle cx='254' cy='87' r='2.6' fill='white'/%3e%3c/svg%3e";

const metadata$m = {
  name: 'Violin plot',
  id: 'rawgraphs.violinplot',
  thumbnail: img$I,
  icon: img$J,
  categories: ['distributions'],
  description: 'It is useful to show the distribution of a numeric dimension. The shape width represents the amount of items with the same value in the dataset.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/violinplot',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-violin-plot/'
};

const dimensions$l = [{
  id: 'value',
  name: 'Y Axis',
  validTypes: ['number'],
  required: true
}, {
  id: 'group',
  name: 'Groups',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

const mapData$l = function (data, mapping, dataTypes, dimensions) {
  // define aggregators
  // you should provide the dimension name (defined in dimensions.js)
  // and pass mapping, dataTypes, and dimensions.

  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);

  // add the non-compulsory dimensions.
  'group' in mapping ? null : mapping.group = {
    value: undefined
  };
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };

  // we will use rollup to populate a flat array of objects
  // that will be passed to the render
  let results = [];
  d3.rollups(data, v => {
    v.forEach(d => {
      const item = {
        group: d[mapping.group.value],
        value: d[mapping.value.value],
        color: colorAggregator(v.map(e => e[mapping.color.value]))
      };
      results.push(item);
    });
    return v;
  }, d => d[mapping.group.value] // groups grouping
  );
  return results;
};

function render$m(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    // charts options
    padding,
    sortGroupsBy,
    binsNumber,
    // how many 'bins' are available
    interpolation,
    smooth,
    smoothing,
    showDots,
    dotsDiameter,
    pointsJitter,
    pointsColored,
    showQuartiles,
    //legend
    showLegend,
    legendWidth,
    // color dimension option, defined in visualOptions.js
    colorScale,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
    yManual,
    yMin,
    yMax,
    refShow,
    refValue,
    refLabel,
    // significance
    sigTest,
    sigLabel,
    sigShowNs,
    sigNote
  } = visualOptions;

  // Margin convention
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };

  // The axis titles sit outside the drawing (y above the axis, x below the names); the plot
  // gives them the room the margins do not have
  const extraTop = Math.max(0, (mapping['value'].value ? 18 : 0) - margin.top);
  const noteRoom = sigNote && sigTest !== 'none' ? 20 : 0;
  const extraBottom = Math.max(0, 15 + (mapping['group'].value ? 18 : 0) + noteRoom - margin.bottom);
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom - extraTop - extraBottom;

  //get vertical scale
  // BioChartist: a manual range keeps several figures on the same scale
  const manual = yManual && Number.isFinite(yMin) && Number.isFinite(yMax) && yMin !== yMax;
  const yScale = d3.scaleLinear().domain(manual ? [Math.min(yMin, yMax), Math.max(yMin, yMax)] : d3.extent(data, d => d.value)).range([chartHeight, 0]);
  if (!manual) yScale.nice();

  // prepare the data
  const span = yScale.domain()[1] - yScale.domain()[0];
  const nestedData = d3.rollups(data, v => {
    const values = v.map(e => ({
      value: e.value,
      color: e.color,
      group: e.group
    }));
    const numbers = values.map(e => e.value).sort(d3.ascending);
    return {
      group: v[0].group,
      color: v[0].color,
      values,
      numbers,
      profile: smooth ? densityProfile(numbers, span, smoothing) : histogramProfile(numbers, yScale.domain(), binsNumber),
      totalValue: d3.sum(v, d => d.value)
    };
  }, d => d.group);

  // sort series
  nestedData.sort((a, b) => {
    return {
      valueDescending: d3.descending(a[1].totalValue, b[1].totalValue),
      valueAscending: d3.ascending(a[1].totalValue, b[1].totalValue),
      name: d3.ascending(a[0], b[0])
    }[sortGroupsBy];
  });

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')').attr('id', 'viz');
  const groupsDomain = nestedData.map(d => d[0]);
  const xScale = d3.scaleBand().range([0, chartWidth]).domain(groupsDomain).padding(padding / (chartWidth / groupsDomain.length)); // convert padding from pixel to percentage @TODO: not working, check

  // BioChartist: significance of the groups, with brackets above them and room made at the top
  const sig = runSignificance(nestedData.map(d => ({
    name: d[0],
    values: d[1].numbers
  })), sigTest);
  const brackets = placeBrackets({
    pairs: shownPairs(sig, sigShowNs),
    centerOf: i => xScale(groupsDomain[i]) + xScale.bandwidth() / 2,
    topOf: i => d3.max(nestedData[i][1].numbers),
    yScale,
    chartHeight
  });

  // get the max value in the bins
  const maxValue = d3.max(nestedData, d => d3.max(d[1].profile, e => e.w));

  // compute the scale used to draw shapes
  const shapeScale = d3.scaleLinear().range([0, xScale.bandwidth()]).domain([-maxValue, maxValue]);

  // append scales
  svg.append('g').attr('id', 'y axis').call(createYAxis({
    yScale,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
    label: mapping['value'].value,
    showLabel: true,
    axisLabelStyles: styles.axisLabel,
    labelAbove: -6
  }));
  svg.append('g').attr('id', 'x axis').attr('transform', 'translate(0,' + chartHeight + ')').call(d3.axisBottom(xScale)).call(g => {
    if (!mapping['group'].value) return;
    g.append('text').styles(styles.axisLabel).attr('x', chartWidth / 2).attr('y', 29).attr('text-anchor', 'middle').text(mapping['group'].value);
  });

  // the first and last bins are padding that closes the shape at zero: they lie outside the
  // axis and must not be drawn past it
  svg.append('clipPath').attr('id', 'ig-violin-clip').append('rect').attr('x', -margin.left).attr('width', chartWidth + margin.left + margin.right).attr('height', chartHeight);
  let shapes = svg.append('g').attr('id', 'shapes').attr('clip-path', 'url(#ig-violin-clip)').selectAll('g').data(nestedData).join('g').attr('id', d => d[0]).attr('transform', d => 'translate(' + xScale(d[0]) + ' ,0)').style('fill', d => colorScale(d[1].color));
  shapes.append('path').datum(d => d[1].profile).style('stroke', 'none').attr('d', d3.area().x0(d => shapeScale(-d.w)).x1(d => shapeScale(d.w)).y(d => yScale(d.y)).curve(smooth ? d3.curveLinear : d3[interpolation]));

  // BioChartist: every measurement, spread sideways inside the width of the shape at its height
  if (showDots) {
    const random = d3.randomLcg(42);
    const spread = Math.max(0, Math.min(1, pointsJitter || 0));
    shapes.append('g').attr('class', 'ig-points').selectAll('circle').data(d => d[1].values.map(e => ({
      ...e,
      profile: d[1].profile
    }))).join('circle').attr('cy', d => yScale(d.value)).attr('cx', d => xScale.bandwidth() / 2 + (random() * 2 - 1) * spread * (shapeScale(widthAt(d.profile, d.value)) - shapeScale(0))).attr('r', Math.max(dotsDiameter, 1) / 2 + (pointsColored ? 1 : 0.5)).attr('fill', d => pointsColored ? colorScale(d.color) : '#333333').attr('fill-opacity', pointsColored ? 0.9 : 0.6).attr('stroke', '#ffffff').attr('stroke-width', pointsColored ? 1 : 0.5);
  }

  // BioChartist: median and quartiles inside the shape (thin line = whiskers, thick = quartiles)
  if (showQuartiles) {
    shapes.each(function (d) {
      const nums = d[1].numbers;
      const q1 = d3.quantileSorted(nums, 0.25);
      const med = d3.quantileSorted(nums, 0.5);
      const q3 = d3.quantileSorted(nums, 0.75);
      const iqr = q3 - q1;
      const lo = d3.min(nums.filter(v => v >= q1 - 1.5 * iqr));
      const hi = d3.max(nums.filter(v => v <= q3 + 1.5 * iqr));
      const cx = xScale.bandwidth() / 2;
      const g = d3.select(this).append('g').attr('class', 'ig-points ig-quartiles');
      const line = (a, b, width) => g.append('line').attr('x1', cx).attr('x2', cx).attr('y1', yScale(a)).attr('y2', yScale(b)).attr('stroke', '#333333').attr('stroke-width', width);
      line(lo, hi, 1);
      line(q1, q3, 5);
      g.append('circle').attr('cx', cx).attr('cy', yScale(med)).attr('r', 3).attr('fill', '#ffffff').attr('stroke', 'none');
    });
  }
  drawBrackets(svg, brackets, {
    sigLabel,
    styles
  });
  if (refShow) {
    drawRefLine(svg, {
      scale: yScale,
      value: refValue,
      label: refLabel,
      length: chartWidth,
      styles
    });
  }

  // BioChartist: the test named under the figure, as journals ask for it
  if (sigNote && sig.test !== 'none') {
    svg.append('text').attr('class', 'ig-sig-note').attr('data-test', sig.test).attr('data-stars', sigLabel === 'p' ? '0' : '1').styles(styles.labelSecondary).attr('x', 0).attr('y', chartHeight + margin.bottom + extraBottom - 8).text(sigNoteText(sig, sigLabel));
  }
  if (showLegend) {
    // svg width is adjusted automatically because of the "container:height" annotation in legendWidth visual option

    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

// Width (items per bin) of each slice of the shape, from the lowest to the highest value; a
// slice with no data at the ends is dropped, and the shape is closed at zero just outside them
function histogramProfile(numbers, domain, binsNumber) {
  const bins = d3.bin().domain(domain).thresholds(binsNumber)(numbers);
  const first = bins.findIndex(b => b.length);
  const last = bins.length - 1 - [...bins].reverse().findIndex(b => b.length);
  const delta = bins[0].x1 - bins[0].x0;
  const slices = bins.slice(Math.max(first, 0), last + 1).map(b => ({
    y: (b.x0 + b.x1) / 2,
    w: b.length
  }));
  slices.unshift({
    y: slices[0].y - delta,
    w: 0
  });
  slices.push({
    y: slices[slices.length - 1].y + delta,
    w: 0
  });
  return slices;
}

// Gaussian kernel density estimate over the range of the data (no tails beyond it). With
// smoothing = 100 the bandwidth follows Silverman's rule of thumb; 50 is half of it, 200 twice.
function densityProfile(numbers, span, smoothing) {
  const n = numbers.length;
  const sd = d3.deviation(numbers) || 0;
  const iqr = d3.quantileSorted(numbers, 0.75) - d3.quantileSorted(numbers, 0.25);
  const spread = Math.min(sd, iqr / 1.34) || sd;
  const silverman = spread ? 0.9 * spread * Math.pow(n, -0.2) : span / 40;
  const h = Math.max(silverman * ((smoothing || 100) / 100), span / 400, 1e-9);
  let lo = numbers[0];
  let hi = numbers[n - 1];
  if (lo === hi) {
    lo -= h;
    hi += h;
  }
  const points = 80;
  const norm = 1 / (h * Math.sqrt(2 * Math.PI));
  return d3.range(points + 1).map(i => {
    const y = lo + (hi - lo) * i / points;
    return {
      y,
      w: d3.sum(numbers, x => Math.exp(-0.5 * ((y - x) / h) ** 2)) * norm
    };
  });
}

// Width of a shape at a given value, interpolated between its slices
function widthAt(profile, value) {
  const i = d3.bisector(d => d.y).left(profile, value);
  if (i <= 0) return profile[0].w;
  if (i >= profile.length) return profile[profile.length - 1].w;
  const a = profile[i - 1];
  const b = profile[i];
  return b.y === a.y ? a.w : a.w + (b.w - a.w) * (value - a.y) / (b.y - a.y);
}

const visualOptions$m = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 30,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  padding: {
    type: 'number',
    label: 'Space between violins',
    default: 10,
    group: 'chart'
  },
  // BioChartist: the shape is a smooth density curve by default; without it, a histogram of bins
  smooth: {
    type: 'boolean',
    label: 'Smooth the shape',
    default: true,
    group: 'chart'
  },
  smoothing: {
    type: 'number',
    label: 'Smoothing (100 = automatic)',
    default: 100,
    step: 10,
    min: 10,
    max: 300,
    group: 'chart',
    disabled: {
      smooth: false
    }
  },
  binsNumber: {
    type: 'number',
    label: 'Number of bins',
    default: 10,
    group: 'chart',
    disabled: {
      smooth: true
    }
  },
  sortGroupsBy: {
    type: 'text',
    label: 'Sort violins by',
    group: 'chart',
    options: [{
      label: 'Total value (descending)',
      value: 'valueDescending'
    }, {
      label: 'Total value (ascending)',
      value: 'valueAscending'
    }, {
      label: 'Name',
      value: 'name'
    }, {
      label: 'Original',
      value: 'none'
    }],
    default: 'none'
  },
  interpolation: {
    type: 'text',
    label: 'Curve type',
    default: 'curveBumpY',
    options: [{
      label: 'Basis',
      value: 'curveBasis'
    }, {
      label: 'Bump',
      value: 'curveBumpY'
    }, {
      label: 'Cardinal',
      value: 'curveCardinal'
    }, {
      label: 'Catmull–Rom',
      value: 'curveCatmullRom'
    }, {
      label: 'Linear',
      value: 'curveLinear'
    }, {
      label: 'Monotone Y',
      value: 'curveMonotoneY'
    }, {
      label: 'Natural',
      value: 'curveNatural'
    }, {
      label: 'Step',
      value: 'curveStep'
    }, {
      label: 'Step After',
      value: 'curveStepAfter'
    }, {
      label: 'Step Before',
      value: 'curveStepBefore'
    }],
    group: 'chart',
    disabled: {
      smooth: true
    }
  },
  showDots: {
    type: 'boolean',
    label: 'Show all points',
    default: false,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Dots diameter',
    disabled: {
      showDots: false
    },
    default: 2,
    group: 'chart'
  },
  pointsJitter: {
    type: 'number',
    label: 'Points spread (0-1)',
    default: 0.6,
    step: 0.1,
    min: 0,
    max: 1,
    group: 'chart',
    disabled: {
      showDots: false
    }
  },
  pointsColored: {
    type: 'boolean',
    label: 'Points in the colour of their group',
    default: false,
    group: 'chart',
    disabled: {
      showDots: false
    }
  },
  showQuartiles: {
    type: 'boolean',
    label: 'Show median and quartiles',
    default: false,
    group: 'chart'
  },
  // BioChartist: significance marks over the groups compared
  ...refOptions,
  ...sigOptions,
  ...sigNoteOption,
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'schemeCategory10'
    },
    group: 'colors'
  },
  yTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on y axis',
    default: true,
    group: 'axes'
  },
  yTicksAmount: {
    type: 'number',
    label: 'Max. ticks on y axis',
    default: 1,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  yTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on y axis',
    default: false,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  // BioChartist: Y axis range
  yManual: {
    type: 'boolean',
    label: 'Set Y range manually',
    default: false,
    group: 'axes'
  },
  yMin: {
    type: 'number',
    label: 'Y minimum',
    default: 0,
    group: 'axes',
    disabled: {
      yManual: false
    }
  },
  yMax: {
    type: 'number',
    label: 'Y maximum',
    default: 100,
    group: 'axes',
    disabled: {
      yManual: false
    }
  }
};

var violinplot = {
  metadata: metadata$m,
  dimensions: dimensions$l,
  mapData: mapData$l,
  render: render$m,
  visualOptions: visualOptions$m,
  styles
};

var img$H = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cg fill='%2395e5c0'%3e %3crect x='13' y='26' width='8' height='22'/%3e %3crect x='35' y='18' width='8' height='30'/%3e %3c/g%3e %3cg fill='%2306c26c'%3e %3cpolygon points='9.195 9.695 7.5 8 5.805 9.695 5.805 11.135 7 9.939 7 48.5 8 48.5 8 9.939 9.195 11.135 9.195 9.695'/%3e %3crect x='24' y='14' width='8' height='34'/%3e %3c/g%3e %3cg stroke='%2306c26c' stroke-width='1' fill='none'%3e %3cpath d='M17 20v12M14.5 20h5M39 11v14M36.5 11h5M28 7v14M25.5 7h5'/%3e %3c/g%3e%3c/svg%3e";

var img$G = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3crect x='52' y='96' width='56' height='48' rx='5' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='132' y='66' width='56' height='78' rx='5' fill='%236CC5C0' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='212' y='82' width='56' height='62' rx='5' fill='%23A9B8C4' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cline x1='80' y1='82' x2='80' y2='110' stroke='%231C3D57' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='72' y1='82' x2='88' y2='82' stroke='%231C3D57' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='72' y1='110' x2='88' y2='110' stroke='%231C3D57' stroke-width='2' stroke-linecap='round'/%3e%3ccircle cx='66' cy='112.2' r='3' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='80' cy='92.4' r='3' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='94' cy='88.6' r='3' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cline x1='160' y1='54' x2='160' y2='78' stroke='%231C3D57' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='152' y1='54' x2='168' y2='54' stroke='%231C3D57' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='152' y1='78' x2='168' y2='78' stroke='%231C3D57' stroke-width='2' stroke-linecap='round'/%3e%3ccircle cx='146' cy='56' r='3' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='160' cy='60.3' r='3' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='174' cy='68.2' r='3' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3cline x1='240' y1='67' x2='240' y2='97' stroke='%231C3D57' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='232' y1='67' x2='248' y2='67' stroke='%231C3D57' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='232' y1='97' x2='248' y2='97' stroke='%231C3D57' stroke-width='2' stroke-linecap='round'/%3e%3ccircle cx='226' cy='68.8' r='3' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='240' cy='101.1' r='3' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='254' cy='88.4' r='3' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3cpath d='M80 76V40H240V61' fill='none' stroke='%231C3D57' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3e%3cline x1='145.4' y1='32' x2='152.6' y2='32' stroke='%231C3D57' stroke-width='1.4' stroke-linecap='round'/%3e%3cline x1='147.2' y1='28.9' x2='150.8' y2='35.1' stroke='%231C3D57' stroke-width='1.4' stroke-linecap='round'/%3e%3cline x1='150.8' y1='28.9' x2='147.2' y2='35.1' stroke='%231C3D57' stroke-width='1.4' stroke-linecap='round'/%3e%3cline x1='156.4' y1='32' x2='163.6' y2='32' stroke='%231C3D57' stroke-width='1.4' stroke-linecap='round'/%3e%3cline x1='158.2' y1='28.9' x2='161.8' y2='35.1' stroke='%231C3D57' stroke-width='1.4' stroke-linecap='round'/%3e%3cline x1='161.8' y1='28.9' x2='158.2' y2='35.1' stroke='%231C3D57' stroke-width='1.4' stroke-linecap='round'/%3e%3cline x1='167.4' y1='32' x2='174.6' y2='32' stroke='%231C3D57' stroke-width='1.4' stroke-linecap='round'/%3e%3cline x1='169.2' y1='28.9' x2='172.8' y2='35.1' stroke='%231C3D57' stroke-width='1.4' stroke-linecap='round'/%3e%3cline x1='172.8' y1='28.9' x2='169.2' y2='35.1' stroke='%231C3D57' stroke-width='1.4' stroke-linecap='round'/%3e%3c/svg%3e";

// BioChartist: mean of each group with its error bar (SD, SE or 95 % CI)
const metadata$l = {
  name: 'Mean and error bars',
  id: 'igraphs.meanerror',
  thumbnail: img$G,
  icon: img$H,
  categories: ['distributions'],
  description: 'The mean of each group with an error bar (standard deviation, standard error or 95% confidence interval), as bars or points, optionally with every measurement.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$k = [{
  id: 'value',
  name: 'Y Axis',
  validTypes: ['number'],
  required: true
}, {
  id: 'group',
  name: 'Groups',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

const mapData$k = function (data, mapping, dataTypes, dimensions) {
  // define aggregators
  // you should provide the dimension name (defined in dimensions.js)
  // and pass mapping, dataTypes, and dimensions.

  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);

  // add the non-compulsory dimensions.
  'group' in mapping ? null : mapping.group = {
    value: undefined
  };
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };

  // we will use rollup to populate a flat array of objects
  // that will be passed to the render
  let results = [];
  d3.rollups(data, v => {
    v.map(d => {
      const item = {
        group: d[mapping.group.value],
        value: d[mapping.value.value],
        color: colorAggregator(v.map(e => e[mapping.color.value]))
      };
      results.push(item);
      return item;
    });
    return v;
  }, d => d[mapping.group.value] // groups grouping
  );
  return results;
};

// BioChartist: the mean of each group with its error bar, as bars or points

const ERROR_NAMES = {
  sd: 'SD',
  se: 'SE',
  ci95: '95% CI'
};
function render$l(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    errorType,
    errorDirection,
    markType,
    barsWidth,
    dotsDiameter,
    capWidth,
    errorWidth,
    showPoints,
    pointsJitter,
    pointsColored,
    showNote,
    sigTest,
    sigLabel,
    sigShowNs,
    yOrigin,
    yManual,
    yLog,
    yMin,
    yMax,
    refShow,
    refValue,
    refLabel,
    showLegend,
    legendWidth,
    colorScale
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  // The axis titles sit outside the drawing (y above the axis, x below the names, then the note);
  // the plot gives them the room the margins do not have
  const extraTop = Math.max(0, (mapping['value'].value ? 18 : 0) - margin.top);
  const extraBottom = Math.max(0, 15 + (mapping['group'].value ? 18 : 0) + (showNote ? 20 : 0) - margin.bottom);
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom - extraTop - extraBottom;
  const bars = markType !== 'points';

  // one summary per group, in the order the groups appear
  const groups = d3.groups(data, d => d.group).map(([group, rows]) => {
    const stats = summarize(rows.map(d => d.value));
    const err = errorType === 'none' ? NaN : errorOf(stats, errorType);
    return {
      group,
      color: rows[0].color,
      rows,
      ...stats,
      err
    };
  });
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')').attr('id', 'viz');

  // Y range: means with their errors, the points when shown, and 0 for bars
  const hasErr = g => Number.isFinite(g.err);
  const reach = groups.flatMap(g => [g.mean, hasErr(g) ? g.mean + g.err : g.mean, hasErr(g) && errorDirection !== 'up' ? g.mean - g.err : g.mean, ...(showPoints ? g.rows.map(d => d.value) : [])]).filter(Number.isFinite);
  if ((bars || yOrigin) && !yLog) reach.push(0);
  const manual = yManual && Number.isFinite(yMin) && Number.isFinite(yMax) && yMin !== yMax;
  // BioChartist: a logarithmic axis needs positive values; the rest are left out of it
  const positive = reach.filter(v => v > 0);
  const log = !!yLog && positive.length > 0;
  const logLow = log ? manual ? Math.max(Math.min(yMin, yMax), d3.min(positive)) : d3.min(positive) / 1.1 : 0;
  const yScale = (log ? d3.scaleLog() : d3.scaleLinear()).domain(manual ? [log ? logLow : Math.min(yMin, yMax), Math.max(yMin, yMax)] : log ? [logLow, d3.max(positive) * 1.1] : d3.extent(reach)).range([chartHeight, 0]);
  if (!manual && !log) yScale.nice();
  // a value that cannot be drawn on a log axis sits at the foot of it
  const ys = v => yScale(log ? Math.max(v, yScale.domain()[0]) : v);
  const xScale = d3.scaleBand().range([0, chartWidth]).domain(groups.map(g => g.group)).paddingInner(1 - Math.max(0.1, Math.min(1, barsWidth))).paddingOuter(0.5);
  const center = g => xScale(g.group) + xScale.bandwidth() / 2;

  // significance: brackets stacked above the groups, with room made at the top
  const sig = runSignificance(groups.map(g => ({
    name: g.group,
    values: g.rows.map(d => d.value)
  })), sigTest);
  const topOf = i => {
    const g = groups[i];
    return Math.max(g.mean, hasErr(g) ? g.mean + g.err : g.mean, ...(showPoints ? g.rows.map(d => d.value).filter(Number.isFinite) : []));
  };
  const brackets = placeBrackets({
    pairs: shownPairs(sig, sigShowNs),
    centerOf: i => center(groups[i]),
    topOf,
    yScale,
    chartHeight
  });
  svg.append('g').attr('id', 'y axis').call(log ? d3.axisLeft(yScale).ticks(6, '~g') : d3.axisLeft(yScale)).append('text').styles(styles.axisLabel).attr('x', 0).attr('y', -6).attr('text-anchor', 'start').text(mapping['value'].value);
  svg.append('g').attr('id', 'x axis').attr('transform', 'translate(0,' + chartHeight + ')').call(d3.axisBottom(xScale)).call(g => {
    if (!mapping['group'].value) return;
    g.append('text').styles(styles.axisLabel).attr('x', chartWidth / 2).attr('y', 29).attr('text-anchor', 'middle').text(mapping['group'].value);
  });
  const clipId = 'ig-mean-clip-' + Math.random().toString(36).slice(2, 8);
  svg.append('clipPath').attr('id', clipId).append('rect').attr('x', -margin.left).attr('width', chartWidth + margin.left + margin.right).attr('height', chartHeight);
  const marks = svg.append('g').attr('id', 'means').attr('clip-path', manual ? `url(#${clipId})` : null).selectAll('g').data(groups).join('g');
  const base = yScale(log ? yScale.domain()[0] : Math.max(yScale.domain()[0], Math.min(0, yScale.domain()[1])));
  if (bars) {
    marks.append('rect').attr('class', 'ig-bar-mark').attr('x', g => xScale(g.group)).attr('width', xScale.bandwidth()).attr('y', g => Math.min(base, ys(g.mean))).attr('height', g => Math.abs(base - ys(g.mean))).attr('fill', g => colorScale(g.color));
  }
  if (showPoints) {
    const spread = xScale.bandwidth() * Math.max(0, Math.min(1, pointsJitter || 0));
    const random = d3.randomLcg(42);
    marks.append('g').attr('class', 'ig-points').selectAll('circle').data(g => g.rows.filter(d => Number.isFinite(d.value))).join('circle').attr('r', pointsColored ? 3.5 : 2.5).attr('cx', d => xScale(d.group) + xScale.bandwidth() / 2 + (random() - 0.5) * spread).attr('cy', d => ys(d.value)).attr('fill', bars && !pointsColored ? '#333333' : d => colorScale(d.color)).attr('fill-opacity', pointsColored ? 0.9 : 0.6).attr('stroke', '#ffffff').attr('stroke-width', pointsColored ? 1 : 0.5);
  }

  // error bars: a vertical line with a cap at each end
  const errorColor = g => bars ? '#1b1f27' : colorScale(g.color);
  const withErr = marks.filter(hasErr).append('g').attr('class', 'ig-error');
  const top = g => ys(g.mean + g.err);
  const bottom = g => errorDirection === 'up' ? ys(g.mean) : ys(g.mean - g.err);
  withErr.append('line').attr('x1', center).attr('x2', center).attr('y1', top).attr('y2', bottom);
  withErr.append('line').attr('x1', g => center(g) - capWidth / 2).attr('x2', g => center(g) + capWidth / 2).attr('y1', top).attr('y2', top);
  if (errorDirection !== 'up') {
    withErr.append('line').attr('x1', g => center(g) - capWidth / 2).attr('x2', g => center(g) + capWidth / 2).attr('y1', bottom).attr('y2', bottom);
  }
  withErr.selectAll('line').attr('stroke', function () {
    return errorColor(d3.select(this.parentNode).datum());
  }).attr('stroke-width', errorWidth);
  if (!bars) {
    marks.append('circle').attr('class', 'ig-mean').attr('cx', center).attr('cy', g => ys(g.mean)).attr('r', dotsDiameter / 2).attr('fill', g => colorScale(g.color)).attr('stroke', background);
  }
  drawBrackets(svg, brackets, {
    sigLabel,
    styles
  });
  if (refShow) {
    drawRefLine(svg, {
      scale: yScale,
      value: refValue,
      label: refLabel,
      length: chartWidth,
      styles
    });
  }

  // what the error bars are and how many values each mean has: journals ask for it
  if (showNote && groups.length) {
    const ns = groups.map(g => g.n);
    const nMin = d3.min(ns);
    const nMax = d3.max(ns);
    const n = nMin === nMax ? `${nMin}` : `${nMin}–${nMax}`;
    const kind = ERROR_NAMES[errorType];
    svg.append('text').attr('class', 'ig-note').attr('data-error', kind ? errorType : 'none').attr('data-n', n).attr('data-test', sig.test).attr('data-stars', sigLabel === 'p' ? '0' : '1').styles(styles.labelSecondary).attr('x', 0).attr('y', chartHeight + margin.bottom + extraBottom - 8).text((kind ? `Mean ± ${kind} (n = ${n})` : `Mean (n = ${n})`) + (sig.test !== 'none' ? ` · ${TEST_NAMES[sig.test]}` : '') + (sig.test !== 'none' && sigLabel !== 'p' ? ': * p < 0.05, ** p < 0.01, *** p < 0.001' : ''));
  }
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

// BioChartist: options of the mean ± error chart
const visualOptions$l = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 20,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  errorType: {
    type: 'text',
    label: 'Error bars',
    default: 'sd',
    options: [{
      label: 'Standard deviation (SD)',
      value: 'sd'
    }, {
      label: 'Standard error (SE)',
      value: 'se'
    }, {
      label: '95% confidence interval',
      value: 'ci95'
    }, {
      label: 'None',
      value: 'none'
    }],
    group: 'chart'
  },
  errorDirection: {
    type: 'text',
    label: 'Error bar direction',
    default: 'both',
    options: [{
      label: 'Up and down',
      value: 'both'
    }, {
      label: 'Up only',
      value: 'up'
    }],
    group: 'chart',
    disabled: {
      errorType: 'none'
    }
  },
  markType: {
    type: 'text',
    label: 'Show the mean as',
    default: 'bars',
    options: [{
      label: 'Bars',
      value: 'bars'
    }, {
      label: 'Points',
      value: 'points'
    }],
    group: 'chart'
  },
  barsWidth: {
    type: 'number',
    label: 'Bars width (0-1)',
    default: 0.6,
    step: 0.05,
    min: 0.1,
    max: 1,
    group: 'chart',
    disabled: {
      markType: 'points'
    }
  },
  dotsDiameter: {
    type: 'number',
    label: 'Mean point diameter',
    default: 8,
    group: 'chart',
    disabled: {
      markType: 'bars'
    }
  },
  capWidth: {
    type: 'number',
    label: 'Error bar cap width',
    default: 10,
    group: 'chart',
    disabled: {
      errorType: 'none'
    }
  },
  errorWidth: {
    type: 'number',
    label: 'Error bar line width',
    default: 1.5,
    step: 0.5,
    group: 'chart',
    disabled: {
      errorType: 'none'
    }
  },
  showPoints: {
    type: 'boolean',
    label: 'Show all points',
    default: false,
    group: 'chart'
  },
  pointsJitter: {
    type: 'number',
    label: 'Points spread (0-1)',
    default: 0.6,
    step: 0.1,
    min: 0,
    max: 1,
    group: 'chart',
    disabled: {
      showPoints: false
    }
  },
  pointsColored: {
    type: 'boolean',
    label: 'Points in the colour of their group',
    default: false,
    group: 'chart',
    disabled: {
      showPoints: false
    }
  },
  // BioChartist: significance marks over the groups compared
  ...refOptions,
  ...sigOptions,
  showNote: {
    type: 'boolean',
    label: 'Show what the error bars are',
    default: true,
    group: 'labels'
  },
  // bars always start at 0; this is for points
  yOrigin: {
    type: 'boolean',
    label: 'Set Y origin to 0',
    default: false,
    group: 'chart',
    disabled: {
      markType: 'bars'
    }
  },
  yLog: {
    type: 'boolean',
    label: 'Logarithmic Y scale',
    default: false,
    group: 'chart'
  },
  yManual: {
    type: 'boolean',
    label: 'Set Y range manually',
    default: false,
    group: 'chart'
  },
  yMin: {
    type: 'number',
    label: 'Y minimum',
    default: 0,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  yMax: {
    type: 'number',
    label: 'Y maximum',
    default: 100,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'schemeCategory10'
    },
    group: 'colors'
  }
};

var meanerror = {
  metadata: metadata$l,
  dimensions: dimensions$k,
  mapData: mapData$k,
  render: render$l,
  visualOptions: visualOptions$l,
  styles
};

var img$F = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cpath d='M8 8v40h40' fill='none' stroke='%2306c26c' stroke-width='1'/%3e %3cpath d='M10 44C14 28 20 22 28 19L46 12L46 22L28 30C20 34 14 40 10 44Z' fill='%2395e5c0'/%3e %3cpath d='M10 44C14 32 20 26 28 24' fill='none' stroke='%2306c26c' stroke-width='2'/%3e %3cpath d='M28 24L46 17' fill='none' stroke='%2306c26c' stroke-width='2' stroke-dasharray='4 3'/%3e %3ccircle cx='28' cy='24' r='3' fill='%2306c26c'/%3e%3c/svg%3e";

var img$E = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cpath d='M24%2c144L28%2c137.1L32%2c130.5L36%2c124.3L40%2c118.4L44%2c112.8L48%2c107.6L52%2c102.6L56%2c97.9L60%2c93.4L64%2c89.2L68%2c85.2L72%2c81.5L76%2c77.9L80%2c74.5L84%2c71.3L88%2c68.2L92%2c65.3L96%2c62.6L100%2c60L104%2c57.6L108%2c55.2L112%2c53L116%2c50.9L120%2c49L124%2c47.1L128%2c45.3L132%2c43.6L136%2c42L140%2c40.4L144%2c39L148%2c37.6L152%2c36.3L156%2c35L160%2c33.8L164%2c32.7L168%2c31.6L172%2c30.6L176%2c29.6L180%2c28.6L184%2c27.7L188%2c26.9L192%2c26.1L196%2c25.3L200%2c24.5L204%2c23.8L208%2c23.1L212%2c22.5L216%2c21.9L220%2c21.3L224%2c20.7L228%2c20.1L232%2c19.6L236%2c19.1L240%2c18.6L244%2c18.1L248%2c17.6L252%2c17.2L256%2c16.8L260%2c16.4L264%2c16L268%2c15.6L272%2c15.2L276%2c14.8L280%2c14.5L284%2c14.1L288%2c13.8L292%2c13.5L296%2c13.2L296%2c35.8L292%2c35.8L288%2c35.8L284%2c35.8L280%2c35.8L276%2c35.8L272%2c35.9L268%2c35.9L264%2c36L260%2c36L256%2c36.1L252%2c36.2L248%2c36.3L244%2c36.4L240%2c36.6L236%2c36.7L232%2c36.9L228%2c37.1L224%2c37.3L220%2c37.6L216%2c37.9L212%2c38.1L208%2c38.5L204%2c38.8L200%2c39.2L196%2c39.6L192%2c40.1L188%2c40.6L184%2c41.1L180%2c41.6L176%2c42.2L172%2c42.9L168%2c43.6L164%2c44.3L160%2c45.1L156%2c46L152%2c46.9L148%2c47.9L144%2c49L140%2c50.1L136%2c51.3L132%2c52.6L128%2c53.9L124%2c55.4L120%2c57L116%2c58.6L112%2c60.4L108%2c62.2L104%2c64.2L100%2c66.4L96%2c68.6L92%2c71L88%2c73.6L84%2c76.3L80%2c79.2L76%2c82.2L72%2c85.5L68%2c88.9L64%2c92.6L60%2c96.4L56%2c100.6L52%2c104.9L48%2c109.6L44%2c114.5L40%2c119.7L36%2c125.3L32%2c131.2L28%2c137.4L24%2c144Z' fill='%23136E86' fill-opacity='0.2'/%3e%3cpath d='M24%2c144L28%2c137.2L32%2c130.8L36%2c124.8L40%2c119.1L44%2c113.7L48%2c108.6L52%2c103.8L56%2c99.2L60%2c94.9L64%2c90.9L68%2c87.1L72%2c83.5L76%2c80L80%2c76.8L84%2c73.8L88%2c70.9L92%2c68.2L96%2c65.6L100%2c63.2L104%2c60.9L108%2c58.7L112%2c56.7L116%2c54.8L120%2c53L124%2c51.2L128%2c49.6L132%2c48.1L136%2c46.6L140%2c45.3L144%2c44L148%2c42.8L152%2c41.6L156%2c40.5L160%2c39.5L164%2c38.5L168%2c37.6L172%2c36.7L176%2c35.9L180%2c35.1L184%2c34.4L188%2c33.7L192%2c33.1L196%2c32.5L200%2c31.9' fill='none' stroke='%230D5468' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3cpath d='M200%2c31.9L204%2c31.3L208%2c30.8L212%2c30.3L216%2c29.9L220%2c29.4L224%2c29L228%2c28.6L232%2c28.3L236%2c27.9L240%2c27.6L244%2c27.3L248%2c27L252%2c26.7L256%2c26.4L260%2c26.2L264%2c26L268%2c25.7L272%2c25.5L276%2c25.3L280%2c25.1L284%2c25L288%2c24.8L292%2c24.7L296%2c24.5' fill='none' stroke='%230D5468' stroke-width='3' stroke-linejoin='round' stroke-dasharray='6 4'/%3e%3ccircle cx='200' cy='31.9' r='5' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cpath d='M24%2c144L28%2c137.7L32%2c131.8L36%2c126.3L40%2c121.1L44%2c116.3L48%2c111.9L52%2c107.7L56%2c103.8L60%2c100.2L64%2c96.9L68%2c93.7L72%2c90.8L76%2c88L80%2c85.5L84%2c83.1L88%2c80.8L92%2c78.7L96%2c76.8L100%2c74.9L104%2c73.2L108%2c71.6L112%2c70.1L116%2c68.7L120%2c67.4L124%2c66.1L128%2c64.9L132%2c63.9L136%2c62.8L140%2c61.8L144%2c60.9L148%2c60.1L152%2c59.3L156%2c58.5L160%2c57.8L164%2c57.1L168%2c56.4L172%2c55.8L176%2c55.2L180%2c54.7L184%2c54.1L188%2c53.6L192%2c53.1L196%2c52.7L200%2c52.3L204%2c51.8L208%2c51.4L212%2c51.1L216%2c50.7L220%2c50.3L224%2c50L228%2c49.7L232%2c49.3L236%2c49L240%2c48.7L244%2c48.4L248%2c48.2L252%2c47.9L256%2c47.6L260%2c47.4L264%2c47.1L268%2c46.9L272%2c46.6L276%2c46.4L280%2c46.2L284%2c45.9L288%2c45.7L292%2c45.5L296%2c45.3L296%2c68L292%2c67.8L288%2c67.7L284%2c67.6L280%2c67.5L276%2c67.4L272%2c67.3L268%2c67.2L264%2c67.1L260%2c67L256%2c67L252%2c66.9L248%2c66.8L244%2c66.8L240%2c66.7L236%2c66.7L232%2c66.7L228%2c66.7L224%2c66.7L220%2c66.7L216%2c66.7L212%2c66.7L208%2c66.8L204%2c66.8L200%2c66.9L196%2c67L192%2c67.1L188%2c67.3L184%2c67.5L180%2c67.7L176%2c67.9L172%2c68.1L168%2c68.4L164%2c68.7L160%2c69.1L156%2c69.5L152%2c69.9L148%2c70.4L144%2c70.9L140%2c71.5L136%2c72.2L132%2c72.9L128%2c73.6L124%2c74.5L120%2c75.4L116%2c76.4L112%2c77.4L108%2c78.6L104%2c79.9L100%2c81.3L96%2c82.8L92%2c84.4L88%2c86.2L84%2c88.1L80%2c90.1L76%2c92.4L72%2c94.8L68%2c97.4L64%2c100.2L60%2c103.2L56%2c106.5L52%2c110.1L48%2c113.9L44%2c118L40%2c122.5L36%2c127.3L32%2c132.4L28%2c138L24%2c144Z' fill='%236CC5C0' fill-opacity='0.2'/%3e%3cpath d='M24%2c144L28%2c137.8L32%2c132.1L36%2c126.8L40%2c121.8L44%2c117.2L48%2c112.9L52%2c108.9L56%2c105.2L60%2c101.7L64%2c98.5L68%2c95.5L72%2c92.8L76%2c90.2L80%2c87.8L84%2c85.6L88%2c83.5L92%2c81.6L96%2c79.8L100%2c78.1L104%2c76.5L108%2c75.1L112%2c73.8L116%2c72.5L120%2c71.4L124%2c70.3L128%2c69.3L132%2c68.4L136%2c67.5L140%2c66.7L144%2c65.9L148%2c65.2L152%2c64.6L156%2c64L160%2c63.4L164%2c62.9L168%2c62.4L172%2c62L175%2c61.7' fill='none' stroke='%232FA39E' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3cpath d='M175%2c61.7L179%2c61.3L183%2c60.9L187%2c60.5L191%2c60.2L195%2c59.9L199%2c59.7L203%2c59.4L207%2c59.2L211%2c58.9L215%2c58.7L219%2c58.5L223%2c58.4L227%2c58.2L231%2c58L235%2c57.9L239%2c57.8L243%2c57.6L247%2c57.5L251%2c57.4L255%2c57.3L259%2c57.2L263%2c57.1L267%2c57.1L271%2c57L275%2c56.9L279%2c56.9L283%2c56.8L287%2c56.7L291%2c56.7L295%2c56.6L296%2c56.6' fill='none' stroke='%232FA39E' stroke-width='3' stroke-linejoin='round' stroke-dasharray='6 4'/%3e%3ccircle cx='175' cy='61.7' r='5' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3cpath d='M24%2c144L28%2c138.5L32%2c133.5L36%2c129L40%2c124.9L44%2c121.1L48%2c117.7L52%2c114.6L56%2c111.8L60%2c109.3L64%2c106.9L68%2c104.8L72%2c102.9L76%2c101.1L80%2c99.5L84%2c98L88%2c96.6L92%2c95.4L96%2c94.3L100%2c93.2L104%2c92.2L108%2c91.4L112%2c90.5L116%2c89.8L120%2c89.1L124%2c88.4L128%2c87.8L132%2c87.3L136%2c86.7L140%2c86.2L144%2c85.8L148%2c85.4L152%2c84.9L156%2c84.6L160%2c84.2L164%2c83.9L168%2c83.5L172%2c83.2L176%2c82.9L180%2c82.6L184%2c82.4L188%2c82.1L192%2c81.8L196%2c81.6L200%2c81.4L204%2c81.1L208%2c80.9L212%2c80.7L216%2c80.5L220%2c80.3L224%2c80L228%2c79.8L232%2c79.6L236%2c79.4L240%2c79.3L244%2c79.1L248%2c78.9L252%2c78.7L256%2c78.5L260%2c78.3L264%2c78.1L268%2c78L272%2c77.8L276%2c77.6L280%2c77.4L284%2c77.3L288%2c77.1L292%2c76.9L296%2c76.7L296%2c99.4L292%2c99.2L288%2c99.1L284%2c98.9L280%2c98.8L276%2c98.6L272%2c98.4L268%2c98.3L264%2c98.1L260%2c98L256%2c97.8L252%2c97.7L248%2c97.5L244%2c97.4L240%2c97.3L236%2c97.1L232%2c97L228%2c96.8L224%2c96.7L220%2c96.6L216%2c96.5L212%2c96.3L208%2c96.2L204%2c96.1L200%2c96L196%2c95.9L192%2c95.8L188%2c95.8L184%2c95.7L180%2c95.6L176%2c95.6L172%2c95.6L168%2c95.5L164%2c95.5L160%2c95.5L156%2c95.6L152%2c95.6L148%2c95.7L144%2c95.8L140%2c95.9L136%2c96.1L132%2c96.3L128%2c96.5L124%2c96.8L120%2c97.1L116%2c97.4L112%2c97.9L108%2c98.4L104%2c98.9L100%2c99.5L96%2c100.3L92%2c101.1L88%2c102L84%2c103L80%2c104.1L76%2c105.4L72%2c106.9L68%2c108.5L64%2c110.3L60%2c112.3L56%2c114.5L52%2c117L48%2c119.7L44%2c122.8L40%2c126.2L36%2c130L32%2c134.2L28%2c138.8L24%2c144Z' fill='%23F98466' fill-opacity='0.2'/%3e%3cpath d='M24%2c144L28%2c138.7L32%2c133.8L36%2c129.5L40%2c125.5L44%2c122L48%2c118.7L52%2c115.8L56%2c113.2L60%2c110.8L64%2c108.6L68%2c106.6L72%2c104.9L76%2c103.3L80%2c101.8L84%2c100.5L88%2c99.3L92%2c98.2L96%2c97.3L100%2c96.4L104%2c95.6L108%2c94.9L112%2c94.2L116%2c93.6L120%2c93.1L124%2c92.6L128%2c92.2L132%2c91.8L136%2c91.4L140%2c91.1L144%2c90.8L148%2c90.5L150%2c90.4' fill='none' stroke='%23E0633F' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3cpath d='M150%2c90.4L154%2c90.2L158%2c90L162%2c89.8L166%2c89.6L170%2c89.5L174%2c89.3L178%2c89.2L182%2c89.1L186%2c89L190%2c88.9L194%2c88.8L198%2c88.7L202%2c88.7L206%2c88.6L210%2c88.5L214%2c88.5L218%2c88.4L222%2c88.4L226%2c88.4L230%2c88.3L234%2c88.3L238%2c88.3L242%2c88.2L246%2c88.2L250%2c88.2L254%2c88.2L258%2c88.2L262%2c88.1L266%2c88.1L270%2c88.1L274%2c88.1L278%2c88.1L282%2c88.1L286%2c88.1L290%2c88.1L294%2c88.1L296%2c88.1' fill='none' stroke='%23E0633F' stroke-width='3' stroke-linejoin='round' stroke-dasharray='6 4'/%3e%3ccircle cx='150' cy='90.4' r='5' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3c/svg%3e";

// BioChartist: species accumulation (rarefaction and extrapolation) curves from records
const metadata$k = {
  name: 'Rarefaction curves',
  id: 'igraphs.rarefaction',
  thumbnail: img$E,
  icon: img$F,
  categories: ['distributions'],
  description: 'Species richness against sampling effort, computed from the records (one row per species found in each sampling unit). Solid line: rarefaction; dashed line: extrapolation; band: 95% confidence interval; label: sample coverage.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$j = [{
  id: 'sample',
  name: 'Sampling units',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'species',
  name: 'Species / taxa',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'group',
  name: 'Curves (sites)',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'count',
  name: 'Abundance (optional)',
  validTypes: ['number'],
  required: false
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

// one row per record; the curves are computed in the render, which knows the options
const mapData$j = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  'group' in mapping ? null : mapping.group = {
    value: undefined
  };
  'count' in mapping ? null : mapping.count = {
    value: undefined
  };
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  const results = [];
  d3.rollups(data, v => {
    const color = mapping.color.value ? colorAggregator(v.map(e => e[mapping.color.value])) : v[0][mapping.group.value];
    v.forEach(d => {
      results.push({
        sample: d[mapping.sample.value],
        species: d[mapping.species.value],
        group: d[mapping.group.value],
        count: mapping.count.value ? d[mapping.count.value] : undefined,
        color
      });
    });
  }, d => d[mapping.group.value]);
  return results;
};

// BioChartist: sample-based (incidence) rarefaction and Chao2 extrapolation. No dependencies.
// units: one array of species ids (0..nSpecies-1) per sampling unit.

function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = Math.imul(s, 1664525) + 1013904223 >>> 0;
    return s / 4294967296;
  };
}

// Q[k]: number of species found in exactly k units
function frequencies(counts, T) {
  const Q = new Array(T + 2).fill(0);
  for (let j = 0; j < counts.length; j++) if (counts[j] > 0) Q[counts[j]]++;
  return Q;
}

// expected richness in m units: rarefaction when m <= T, Chao2 extrapolation beyond
function expected(Q, T, m) {
  let sObs = 0;
  for (let k = 1; k <= T; k++) sObs += Q[k];
  if (m >= T) {
    if (m === T) return sObs;
    const q1 = Q[1];
    const q2 = Q[2];
    const q0 = (T - 1) / T * (q2 > 0 ? q1 * q1 / (2 * q2) : q1 * (q1 - 1) / 2);
    if (!(q0 > 0) || !(q1 > 0)) return sObs;
    return sObs + q0 * (1 - Math.pow(1 - q1 / (T * q0 + q1), m - T));
  }
  // probability that a species found in k units is missed by m units: C(T-k, m) / C(T, m),
  // through the gamma function so m can be fractional and the curve comes out smooth
  const lgT = lgamma(T + 1) - lgamma(T - m + 1);
  let s = 0;
  for (let k = 1; k <= T; k++) {
    if (!Q[k]) continue;
    const room = T - k - m + 1;
    const absent = room > 0 ? Math.exp(lgamma(T - k + 1) - lgamma(room) - lgT) : 0;
    s += Q[k] * (1 - absent);
  }
  return s;
}

// log gamma (Lanczos approximation)
const LANCZOS = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function lgamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
  x -= 1;
  let a = 0.99999999999980993;
  const t = x + 7.5;
  for (let i = 0; i < 8; i++) a += LANCZOS[i] / (x + i + 1);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

// estimated sample coverage of the T units (Chao & Jost 2012, incidence data)
function coverage(Q, T) {
  let u = 0;
  for (let k = 1; k <= T; k++) u += k * Q[k];
  const q1 = Q[1];
  const q2 = Q[2];
  if (!u || !q1) return 1;
  return 1 - q1 / u * ((T - 1) * q1 / ((T - 1) * q1 + 2 * q2));
}

// curve over m = 1..maxM on a fine grid (so it draws smooth) with a bootstrap
// (resampling the units) 95% interval
function rarefaction$1(units, nSpecies, maxM, reps = 100, seed = 7) {
  const T = units.length;
  const M = Math.max(T, Math.round(maxM));
  const step = Math.max(0.25, (M - 1) / 200);
  const grid = [];
  for (let m = 1; m < M; m += step) grid.push(m);
  grid.push(M);
  if (!grid.includes(T)) grid.push(T);
  grid.sort((a, b) => a - b);
  const tally = pick => {
    const counts = new Int32Array(nSpecies);
    for (let i = 0; i < T; i++) {
      const u = units[pick(i)];
      for (let j = 0; j < u.length; j++) counts[u[j]]++;
    }
    return frequencies(counts, T);
  };
  const Q = tally(i => i);
  const est = grid.map(m => expected(Q, T, m));
  const sum = new Array(grid.length).fill(0);
  const sum2 = new Array(grid.length).fill(0);
  const next = lcg(seed);
  const n = T > 1 ? reps : 0;
  for (let r = 0; r < n; r++) {
    const Qb = tally(() => Math.floor(next() * T));
    grid.forEach((m, i) => {
      const v = expected(Qb, T, m);
      sum[i] += v;
      sum2[i] += v * v;
    });
  }
  const sd = grid.map((_, i) => {
    const mean = n ? sum[i] / n : 0;
    return n ? Math.sqrt(Math.max(0, sum2[i] / n - mean * mean)) : 0;
  });
  // the spread of a bootstrap is noisy from point to point: average it over about two units
  const half = Math.max(1, Math.round(2 / step));
  const smooth = sd.map((_, i) => {
    let a = 0;
    let c = 0;
    for (let j = Math.max(0, i - half); j <= Math.min(sd.length - 1, i + half); j++) {
      a += sd[j];
      c++;
    }
    return a / c;
  });
  const curve = grid.map((m, i) => ({
    m,
    y: est[i],
    lo: Math.max(0, est[i] - 1.96 * smooth[i]),
    hi: est[i] + 1.96 * smooth[i]
  }));
  let observed = 0;
  for (let k = 1; k <= T; k++) observed += Q[k];
  return {
    T,
    observed,
    coverage: coverage(Q, T),
    curve
  };
}

// BioChartist: species accumulation curves; solid = rarefaction, dashed = extrapolation

function render$k(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    extrapolateTo,
    showBand,
    bandOpacity,
    bootstrapReps,
    strokeWidth,
    dotsDiameter,
    differentMarkers,
    showCoverage,
    showNote,
    yManual,
    yMin,
    yMax,
    showLegend,
    legendWidth,
    colorScale
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  // the method note sits under the x axis title; the plot gives it room when the margin has none
  const extraBottom = Math.max(0, (showNote ? 48 : 30) - margin.bottom);
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom - extraBottom;

  // incidence per sampling unit, one curve per group
  const curves = d3.groups(data.filter(d => d.species !== null && d.species !== undefined && d.species !== ''), d => d.group).map(([group, rows]) => {
    const ids = new Map();
    const bySample = new Map();
    rows.forEach(d => {
      const key = String(d.sample);
      // units with no species still count as units
      if (!bySample.has(key)) bySample.set(key, new Set());
      if (mapping.count.value && !(Number(d.count) > 0)) return;
      const s = String(d.species);
      if (!ids.has(s)) ids.set(s, ids.size);
      bySample.get(key).add(ids.get(s));
    });
    const units = Array.from(bySample.values(), s => Array.from(s));
    const T = units.length;
    const result = rarefaction$1(units, ids.size, T * Math.max(1, extrapolateTo), showBand ? bootstrapReps : 0);
    return {
      group,
      color: rows[0].color,
      ...result
    };
  }).filter(c => c.T > 0);
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', `translate(${margin.left},${margin.top})`).attr('id', 'viz');
  const shapeSize = Math.max(2, dotsDiameter) * 0.6;
  const maxM = d3.max(curves, c => c.curve[c.curve.length - 1].m) || 1;
  const xScale = d3.scaleLinear().domain([0, maxM]).range([0, chartWidth]).nice();
  const manual = yManual && Number.isFinite(yMin) && Number.isFinite(yMax) && yMin !== yMax;
  const top = d3.max(curves, c => d3.max(c.curve, p => showBand ? p.hi : p.y)) || 1;
  const yScale = d3.scaleLinear().domain(manual ? [Math.min(yMin, yMax), Math.max(yMin, yMax)] : [0, top]).range([chartHeight, 0]);
  if (!manual) yScale.nice();
  svg.append('g').attr('id', 'y axis').call(d3.axisLeft(yScale)).append('text').styles(styles.axisLabel).attr('x', 0).attr('y', -6).attr('text-anchor', 'start').text(`${mapping.species.value} richness`);
  svg.append('g').attr('id', 'x axis').attr('transform', `translate(0,${chartHeight})`).call(d3.axisBottom(xScale).ticks(Math.min(10, Math.ceil(xScale.domain()[1]))).tickFormat(d3.format('d'))).append('text').styles(styles.axisLabel).attr('x', chartWidth / 2).attr('y', 32).attr('text-anchor', 'middle').text(mapping.sample.value);
  const clipId = 'ig-rare-clip-' + Math.random().toString(36).slice(2, 8);
  svg.append('clipPath').attr('id', clipId).append('rect').attr('x', -4).attr('y', -4).attr('width', chartWidth + 8).attr('height', chartHeight + 8);
  const layer = svg.append('g').attr('id', 'curves').attr('clip-path', `url(#${clipId})`);
  // the curves are computed on a fine grid; a monotone spline keeps them smooth without overshoot
  const line = d3.line().curve(d3.curveMonotoneX).x(p => xScale(p.m)).y(p => yScale(p.y));
  const area = d3.area().curve(d3.curveMonotoneX).x(p => xScale(p.m)).y0(p => yScale(p.lo)).y1(p => yScale(p.hi));
  // The marker sits on the curve where the solid line turns dashed, turned along the curve.
  // Where a shape has vertices they face the curve (the line enters and leaves through
  // them); the square would then be the same figure as the rhombus, so it faces with its sides.
  const polygon = (n, r, start) => d3.range(n).map(i => {
    const a = start + 2 * Math.PI * i / n;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const star = r => d3.range(10).map(i => {
    const a = Math.PI + Math.PI * i / 5;
    const k = i % 2 ? 0.45 * r : r;
    return [k * Math.cos(a), k * Math.sin(a)];
  });
  const SHAPES = [r => polygon(24, r * 0.9, 0),
  // circle
  r => polygon(3, r * 1.1, Math.PI),
  // triangle, apex toward the solid line
  r => polygon(4, r * 1.1, Math.PI / 4),
  // square, sides toward the curve
  r => [[-r * 1.5, 0], [0, -r * 0.9], [r * 1.5, 0], [0, r * 0.9]],
  // rhombus
  r => polygon(5, r, Math.PI),
  // pentagon, apex toward the solid line
  r => polygon(6, r, 0),
  // hexagon, vertices on the curve
  star];
  const outline = points => 'M' + points.map(p => p.join(',')).join('L') + 'Z';
  const markers = svg.append('g').attr('id', 'markers');
  curves.forEach((c, index) => {
    const g = layer.append('g').attr('class', 'ig-curve');
    const color = colorScale(c.color);
    if (showBand) {
      g.append('path').attr('class', 'ig-band').attr('d', area(c.curve)).attr('fill', color).attr('fill-opacity', bandOpacity);
    }
    const interp = c.curve.filter(p => p.m <= c.T);
    const extra = c.curve.filter(p => p.m >= c.T);
    g.append('path').attr('class', 'ig-rarefaction').attr('d', line(interp)).attr('fill', 'none').attr('stroke', color).attr('stroke-width', strokeWidth);
    if (extra.length > 1) {
      g.append('path').attr('class', 'ig-extrapolation').attr('d', line(extra)).attr('fill', 'none').attr('stroke', color).attr('stroke-width', strokeWidth).attr('stroke-dasharray', '5,4');
    }
    const at = c.curve.findIndex(p => p.m === c.T);
    const ref = c.curve[at];
    const near = k => c.curve[Math.max(0, Math.min(c.curve.length - 1, at + k))];
    const a = near(-4);
    const b = near(4);
    const angle = Math.atan2(yScale(b.y) - yScale(a.y), xScale(b.m) - xScale(a.m));
    const build = differentMarkers ? SHAPES[index % SHAPES.length] : SHAPES[0];
    markers.append('path').attr('class', 'ig-reference').attr('transform', `translate(${xScale(ref.m)},${yScale(ref.y)}) rotate(${angle * 180 / Math.PI})`).attr('d', outline(build(shapeSize))).attr('fill', index >= SHAPES.length ? background : color).attr('stroke', index >= SHAPES.length ? color : background).attr('stroke-width', index >= SHAPES.length ? 1.5 : 1).attr('stroke-linejoin', 'miter');
    if (showCoverage) {
      const end = c.curve[c.curve.length - 1];
      g.append('text').attr('class', 'ig-coverage').styles(styles.labelSecondary).attr('x', xScale(end.m) - 2).attr('y', yScale(showBand ? end.hi : end.y) - 5).attr('text-anchor', 'end').text(`SC=${Math.round(c.coverage * 100)}%`);
    }
  });
  if (showNote && curves.length) {
    const T = curves.map(c => c.T);
    const n = d3.min(T) === d3.max(T) ? `${T[0]}` : `${d3.min(T)}–${d3.max(T)}`;
    svg.append('text').attr('class', 'ig-rare-note').attr('data-units', n).attr('data-reps', showBand ? bootstrapReps : 0).styles(styles.labelSecondary).attr('x', 0).attr('y', chartHeight + margin.bottom + extraBottom - 8).text(`Sample-based rarefaction (solid) and Chao2 extrapolation (dashed), n = ${n} sampling units.` + (showBand ? ` 95% CI from ${bootstrapReps} bootstrap resamples.` : '') + ' SC = sample coverage.');
  }
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    const name = mapping.color.value || mapping.group.value;
    if (name) chartLegend.addColor(name, colorScale);
    legendLayer.call(chartLegend);
  }
}

// BioChartist: options of the rarefaction chart
const visualOptions$k = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 40,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 55,
    group: 'artboard'
  },
  extrapolateTo: {
    type: 'number',
    label: 'Extrapolate to (times the units)',
    default: 2,
    min: 1,
    max: 5,
    step: 0.5,
    group: 'chart'
  },
  showBand: {
    type: 'boolean',
    label: 'Show 95% confidence band',
    default: true,
    group: 'chart'
  },
  bandOpacity: {
    type: 'number',
    label: 'Band opacity',
    default: 0.25,
    min: 0,
    max: 1,
    step: 0.05,
    group: 'chart',
    disabled: {
      showBand: false
    }
  },
  bootstrapReps: {
    type: 'number',
    label: 'Bootstrap resamples',
    default: 100,
    min: 20,
    max: 500,
    step: 10,
    group: 'chart',
    disabled: {
      showBand: false
    }
  },
  strokeWidth: {
    type: 'number',
    label: 'Line width',
    default: 2,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Marker size',
    default: 14,
    group: 'chart'
  },
  differentMarkers: {
    type: 'boolean',
    label: 'Different marker shape per curve',
    default: true,
    group: 'chart'
  },
  showCoverage: {
    type: 'boolean',
    label: 'Show sample coverage',
    default: true,
    group: 'labels'
  },
  showNote: {
    type: 'boolean',
    label: 'Show method note',
    default: true,
    group: 'labels'
  },
  yManual: {
    type: 'boolean',
    label: 'Set Y range manually',
    default: false,
    group: 'chart'
  },
  yMin: {
    type: 'number',
    label: 'Y minimum',
    default: 0,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  yMax: {
    type: 'number',
    label: 'Y maximum',
    default: 100,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var rarefaction = {
  metadata: metadata$k,
  dimensions: dimensions$j,
  mapData: mapData$j,
  render: render$k,
  visualOptions: visualOptions$k,
  styles
};

var img$D = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3ccircle cx='21' cy='24' r='14' fill='%2395e5c0' fill-opacity='0.75'/%3e %3ccircle cx='35' cy='24' r='14' fill='%2306c26c' fill-opacity='0.55'/%3e %3ccircle cx='28' cy='36' r='14' fill='%23a5a5a5' fill-opacity='0.55'/%3e%3c/svg%3e";

var img$C = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3ccircle cx='132' cy='60' r='48' fill='%23136E86' fill-opacity='0.5' stroke='%230D5468' stroke-width='2'/%3e%3ccircle cx='188' cy='60' r='48' fill='%236CC5C0' fill-opacity='0.5' stroke='%232FA39E' stroke-width='2'/%3e%3ccircle cx='160' cy='104' r='48' fill='%23F98466' fill-opacity='0.5' stroke='%23E0633F' stroke-width='2'/%3e%3c/svg%3e";

// BioChartist: how many elements each set has and how many are shared (2 to 4 sets)
const metadata$j = {
  name: 'Venn diagram',
  id: 'igraphs.venn',
  thumbnail: img$C,
  icon: img$D,
  categories: ['proportions'],
  description: 'Overlaps between 2 to 4 sets: the number of elements exclusive to each set and shared by each combination, from a table with one row per element found in each set.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$i = [{
  id: 'set',
  name: 'Sets',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'element',
  name: 'Elements',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

// one row per element found in a set; the regions are worked out in the render
const mapData$i = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  const results = [];
  d3.rollups(data, v => {
    const color = mapping.color.value ? colorAggregator(v.map(e => e[mapping.color.value])) : v[0][mapping.set.value];
    v.forEach(d => {
      results.push({
        set: d[mapping.set.value],
        element: d[mapping.element.value],
        color
      });
    });
  }, d => d[mapping.set.value]);
  return results;
};

// BioChartist: shapes of the Venn diagram for 2, 3 and 4 sets, in a box from -1 to 1.
// Each shape is an ellipse {cx, cy, a, b, rot} (rot in radians); circles have a = b.
// The 4-set layout is the classic one with four tilted ellipses: all 15 regions exist.

const circle = (cx, cy, r) => ({
  cx,
  cy,
  a: r,
  b: r,
  rot: 0
});
function layoutFor(n) {
  if (n === 2) return [circle(-0.32, 0, 0.6), circle(0.32, 0, 0.6)];
  if (n === 3) return [circle(0, -0.3, 0.62), circle(-0.27, 0.16, 0.62), circle(0.27, 0.16, 0.62)];
  if (n === 4) {
    const a = 0.8;
    const b = a * 0.45;
    const t = 40 * Math.PI / 180;
    return [{
      cx: -0.35,
      cy: 0.05,
      a,
      b,
      rot: t
    }, {
      cx: -0.15,
      cy: -0.1,
      a,
      b,
      rot: t
    }, {
      cx: 0.15,
      cy: -0.1,
      a,
      b,
      rot: -t
    }, {
      cx: 0.35,
      cy: 0.05,
      a,
      b,
      rot: -t
    }];
  }
  return null;
}
function inside(e, x, y) {
  const c = Math.cos(-e.rot);
  const s = Math.sin(-e.rot);
  const dx = x - e.cx;
  const dy = y - e.cy;
  const u = dx * c - dy * s;
  const v = dx * s + dy * c;
  return u * u / (e.a * e.a) + v * v / (e.b * e.b) <= 1;
}

// SVG path of an ellipse in the box's units
function ellipsePath(e) {
  const deg = e.rot * 180 / Math.PI;
  return `M${e.cx - e.a * Math.cos(e.rot)},${e.cy - e.a * Math.sin(e.rot)}` + `a${e.a},${e.b} ${deg} 1,0 ${2 * e.a * Math.cos(e.rot)},${2 * e.a * Math.sin(e.rot)}` + `a${e.a},${e.b} ${deg} 1,0 ${ -2 * e.a * Math.cos(e.rot)},${ -2 * e.a * Math.sin(e.rot)}Z`;
}

// For every region (a bit mask of the sets it belongs to) the point farthest from its
// borders, found on a grid: that is where its number fits best, also for crescent shapes.
function regionAnchors(shapes, size = 200) {
  const grid = new Int32Array(size * size);
  const cell = 2 / size;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = -1 + (i + 0.5) * cell;
      const y = -1 + (j + 0.5) * cell;
      let mask = 0;
      shapes.forEach((e, n) => {
        if (inside(e, x, y)) mask |= 1 << n;
      });
      grid[j * size + i] = mask;
    }
  }
  const masks = Array.from(new Set(grid)).filter(m => m !== 0);
  const anchors = new Map();
  masks.forEach(mask => {
    // distance to the nearest cell outside the region (two-pass chamfer)
    const d = new Float32Array(size * size);
    const big = 1e6;
    for (let k = 0; k < d.length; k++) d[k] = grid[k] === mask ? big : 0;
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const k = j * size + i;
        if (!d[k]) continue;
        let v = d[k];
        v = Math.min(v, i > 0 ? d[k - 1] + 1 : 1);
        v = Math.min(v, j > 0 ? d[k - size] + 1 : 1);
        v = Math.min(v, i > 0 && j > 0 ? d[k - size - 1] + 1.4 : 1);
        v = Math.min(v, i < size - 1 && j > 0 ? d[k - size + 1] + 1.4 : 1);
        d[k] = v;
      }
    }
    for (let j = size - 1; j >= 0; j--) {
      for (let i = size - 1; i >= 0; i--) {
        const k = j * size + i;
        if (!d[k]) continue;
        let v = d[k];
        v = Math.min(v, i < size - 1 ? d[k + 1] + 1 : 1);
        v = Math.min(v, j < size - 1 ? d[k + size] + 1 : 1);
        v = Math.min(v, i < size - 1 && j < size - 1 ? d[k + size + 1] + 1.4 : 1);
        v = Math.min(v, i > 0 && j < size - 1 ? d[k + size - 1] + 1.4 : 1);
        d[k] = v;
      }
    }
    let best = -1;
    let at = 0;
    let cells = 0;
    for (let k = 0; k < d.length; k++) {
      if (grid[k] !== mask) continue;
      cells++;
      if (d[k] > best) {
        best = d[k];
        at = k;
      }
    }
    anchors.set(mask, {
      x: -1 + (at % size + 0.5) * cell,
      y: -1 + (Math.floor(at / size) + 0.5) * cell,
      room: best * cell,
      area: cells * cell * cell
    });
  });
  return anchors;
}

// BioChartist: Venn diagram of 2 to 4 sets, with the number of elements in each region

function render$j(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    showCounts,
    valueFormat,
    hideZeros,
    labelSize,
    showSetNames,
    showSetTotals,
    showLegend,
    legendWidth,
    colorScale
  } = visualOptions;
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const chartWidth = width - marginLeft - marginRight;
  const chartHeight = height - marginTop - marginBottom;

  // which sets each element belongs to
  const sets = d3.groups(data, d => d.set).map(([name, rows]) => ({
    name,
    color: rows[0].color
  }));
  const members = new Map();
  data.forEach(d => {
    if (d.element === null || d.element === undefined || d.element === '') return;
    const index = sets.findIndex(s => s.name === d.set);
    members.set(d.element, (members.get(d.element) || 0) | 1 << index);
  });
  const shapes = layoutFor(sets.length);
  if (!shapes) {
    d3.select(svgNode).append('text').attr('class', 'ig-venn-message').attr('data-found', sets.length).styles(styles.labelSecondary).attr('x', width / 2).attr('y', height / 2).attr('text-anchor', 'middle').text(`A Venn diagram needs 2 to 4 sets (found ${sets.length}).`);
    return;
  }

  // elements per region and per set
  const counts = new Map();
  members.forEach(mask => counts.set(mask, (counts.get(mask) || 0) + 1));
  const total = members.size;
  const setTotals = sets.map((_, i) => d3.sum(Array.from(counts), ([m, n]) => m & 1 << i ? n : 0));

  // the drawing keeps its proportions, leaving room around it for the set names
  const names = showSetNames ? 1 : 0;
  const extent = Math.min(chartWidth, chartHeight) / 2 - names * 16;
  const scale = Math.max(20, extent);
  const svg = d3.select(svgNode).append('g').attr('id', 'viz').attr('transform', `translate(${marginLeft + chartWidth / 2},${marginTop + chartHeight / 2})`);

  // drawn in pixels, not in a scaled group: the Shapes outline and the Colors opacity of the
  // panel are set on these paths and must mean pixels and percent
  const shapesLayer = svg.append('g').attr('class', 'ig-venn-shapes');
  shapes.forEach((e, i) => {
    shapesLayer.append('path').attr('class', 'ig-venn-set').attr('d', ellipsePath({
      ...e,
      cx: e.cx * scale,
      cy: e.cy * scale,
      a: e.a * scale,
      b: e.b * scale
    })).attr('fill', colorScale(sets[i].color));
  });

  // the text is drawn in pixels over the scaled shapes
  const overlay = d3.select(svgNode).append('g').attr('id', 'labels').attr('transform', `translate(${marginLeft + chartWidth / 2},${marginTop + chartHeight / 2})`);
  const pct = n => `${(100 * n / (total || 1)).toFixed(total && n / total < 0.1 ? 1 : 0)}%`;
  if (showCounts) {
    const anchors = regionAnchors(shapes);
    anchors.forEach((a, mask) => {
      const n = counts.get(mask) || 0;
      if (hideZeros && n === 0) return;
      const text = valueFormat === 'percent' ? pct(n) : valueFormat === 'both' ? `${n}` : `${n}`;
      const g = overlay.append('g').attr('class', 'ig-venn-count').attr('data-mask', mask).attr('transform', `translate(${a.x * scale},${a.y * scale})`);
      g.append('text').styles(styles.labelPrimary).attr('text-anchor', 'middle').attr('dominant-baseline', valueFormat === 'both' ? 'auto' : 'middle').attr('y', valueFormat === 'both' ? -1 : 0).style('font-size', `${labelSize}px`).text(text);
      if (valueFormat === 'both') {
        g.append('text').styles(styles.labelSecondary).attr('text-anchor', 'middle').attr('y', labelSize * 0.95).style('font-size', `${Math.max(8, labelSize * 0.75)}px`).text(pct(n));
      }
    });
  }
  if (showSetNames) {
    shapes.forEach((e, i) => {
      // the point of the outline farthest from the center, and the name just beyond it
      let far = null;
      for (let k = 0; k < 360; k++) {
        const t = k * Math.PI / 180;
        const u = e.a * Math.cos(t);
        const v = e.b * Math.sin(t);
        const x = e.cx + u * Math.cos(e.rot) - v * Math.sin(e.rot);
        const y = e.cy + u * Math.sin(e.rot) + v * Math.cos(e.rot);
        const dist = Math.hypot(x, y);
        if (!far || dist > far.dist) far = {
          x,
          y,
          dist
        };
      }
      const dx = far.x / (far.dist || 1);
      const dy = far.y / (far.dist || 1);
      const px = far.x * scale + dx * 10;
      const py = far.y * scale + dy * 10;
      const anchor = Math.abs(dx) < 0.35 ? 'middle' : dx > 0 ? 'start' : 'end';
      const label = overlay.append('text').attr('class', 'ig-venn-name').styles(styles.labelPrimary).attr('x', px).attr('y', py + (dy > 0.35 ? 10 : dy < -0.35 ? -2 : 4)).attr('text-anchor', anchor).style('font-weight', 'bold').text(String(sets[i].name));
      if (showSetTotals) {
        label.append('tspan').style('font-weight', 'normal').text(` (${setTotals[i]})`);
      }
    });
  }
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    const name = mapping.color.value || mapping.set.value;
    if (name) chartLegend.addColor(name, colorScale);
    legendLayer.call(chartLegend);
  }
}

// BioChartist: options of the Venn diagram
const visualOptions$j = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 40,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 40,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 40,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 40,
    group: 'artboard'
  },
  showCounts: {
    type: 'boolean',
    label: 'Show the numbers',
    default: true,
    group: 'labels'
  },
  valueFormat: {
    type: 'text',
    label: 'Numbers show',
    group: 'labels',
    options: [{
      label: 'Count',
      value: 'count'
    }, {
      label: 'Percentage of all elements',
      value: 'percent'
    }, {
      label: 'Count and percentage',
      value: 'both'
    }],
    default: 'count',
    disabled: {
      showCounts: false
    }
  },
  hideZeros: {
    type: 'boolean',
    label: 'Hide empty regions',
    default: false,
    group: 'labels',
    disabled: {
      showCounts: false
    }
  },
  labelSize: {
    type: 'number',
    label: 'Numbers size',
    default: 13,
    group: 'labels',
    disabled: {
      showCounts: false
    }
  },
  showSetNames: {
    type: 'boolean',
    label: 'Show set names',
    default: true,
    group: 'labels'
  },
  showSetTotals: {
    type: 'boolean',
    label: 'Show the total of each set',
    default: true,
    group: 'labels',
    disabled: {
      showSetNames: false
    }
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var venn = {
  metadata: metadata$j,
  dimensions: dimensions$i,
  mapData: mapData$i,
  render: render$j,
  visualOptions: visualOptions$j,
  styles
};

var img$B = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3crect x='10' y='8' width='7' height='22' fill='%2306c26c'/%3e %3crect x='21' y='16' width='7' height='14' fill='%2306c26c'/%3e %3crect x='32' y='22' width='7' height='8' fill='%2306c26c'/%3e %3crect x='43' y='26' width='7' height='4' fill='%2306c26c'/%3e %3ccircle cx='13.5' cy='37' r='3' fill='%23a5a5a5'/%3e%3ccircle cx='24.5' cy='37' r='3' fill='%23a5a5a5'/%3e%3ccircle cx='35.5' cy='37' r='3' fill='%23a5a5a5'/%3e%3ccircle cx='46.5' cy='37' r='3' fill='%23a5a5a5'/%3e %3ccircle cx='13.5' cy='45' r='3' fill='%23a5a5a5'/%3e%3ccircle cx='24.5' cy='45' r='3' fill='%23a5a5a5'/%3e%3ccircle cx='35.5' cy='45' r='3' fill='%23a5a5a5'/%3e%3ccircle cx='46.5' cy='45' r='3' fill='%23a5a5a5'/%3e %3ccircle cx='13.5' cy='37' r='3' fill='%2306c26c'/%3e%3ccircle cx='24.5' cy='37' r='3' fill='%2306c26c'/%3e%3ccircle cx='24.5' cy='45' r='3' fill='%2306c26c'/%3e%3ccircle cx='35.5' cy='45' r='3' fill='%2306c26c'/%3e %3cpath d='M24.5 37V45' stroke='%2306c26c' stroke-width='2'/%3e%3c/svg%3e";

var img$A = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3crect x='115' y='16' width='18' height='66' rx='2' fill='%23136E86'/%3e%3ccircle cx='124' cy='98' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='124' cy='116' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='124' cy='134' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='124' cy='98' r='5' fill='%231C3D57'/%3e%3crect x='145' y='30' width='18' height='52' rx='2' fill='%236CC5C0'/%3e%3ccircle cx='154' cy='98' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='154' cy='116' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='154' cy='134' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='154' cy='116' r='5' fill='%231C3D57'/%3e%3crect x='175' y='42' width='18' height='40' rx='2' fill='%231C3D57'/%3e%3ccircle cx='184' cy='98' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='184' cy='116' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='184' cy='134' r='5' fill='%23BFCAD3'/%3e%3cline x1='184' y1='98' x2='184' y2='116' stroke='%231C3D57' stroke-width='2.5' stroke-linecap='round'/%3e%3ccircle cx='184' cy='98' r='5' fill='%231C3D57'/%3e%3ccircle cx='184' cy='116' r='5' fill='%231C3D57'/%3e%3crect x='205' y='52' width='18' height='30' rx='2' fill='%231C3D57'/%3e%3ccircle cx='214' cy='98' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='214' cy='116' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='214' cy='134' r='5' fill='%23BFCAD3'/%3e%3cline x1='214' y1='116' x2='214' y2='134' stroke='%231C3D57' stroke-width='2.5' stroke-linecap='round'/%3e%3ccircle cx='214' cy='116' r='5' fill='%231C3D57'/%3e%3ccircle cx='214' cy='134' r='5' fill='%231C3D57'/%3e%3crect x='235' y='62' width='18' height='20' rx='2' fill='%231C3D57'/%3e%3ccircle cx='244' cy='98' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='244' cy='116' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='244' cy='134' r='5' fill='%23BFCAD3'/%3e%3cline x1='244' y1='98' x2='244' y2='134' stroke='%231C3D57' stroke-width='2.5' stroke-linecap='round'/%3e%3ccircle cx='244' cy='98' r='5' fill='%231C3D57'/%3e%3ccircle cx='244' cy='116' r='5' fill='%231C3D57'/%3e%3ccircle cx='244' cy='134' r='5' fill='%231C3D57'/%3e%3crect x='265' y='70' width='18' height='12' rx='2' fill='%23A9B8C4'/%3e%3ccircle cx='274' cy='98' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='274' cy='116' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='274' cy='134' r='5' fill='%23BFCAD3'/%3e%3ccircle cx='274' cy='134' r='5' fill='%231C3D57'/%3e%3crect x='26' y='93' width='78' height='10' rx='2' fill='%23136E86'/%3e%3crect x='42' y='111' width='62' height='10' rx='2' fill='%236CC5C0'/%3e%3crect x='60' y='129' width='44' height='10' rx='2' fill='%23A9B8C4'/%3e%3c/svg%3e";

// BioChartist: the intersections of many sets (a Venn diagram stops at four)
const metadata$i = {
  name: 'UpSet plot',
  id: 'igraphs.upset',
  thumbnail: img$A,
  icon: img$B,
  categories: ['proportions'],
  description: 'Intersections of 2 or more sets: bars with the number of elements exclusive to each combination of sets, a dot matrix naming the sets in each, and the size of every set. From a table with one row per element found in each set.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$h = [{
  id: 'set',
  name: 'Sets',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'element',
  name: 'Elements',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

// one row per element found in a set; the regions are worked out in the render
const mapData$h = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  const results = [];
  d3.rollups(data, v => {
    const color = mapping.color.value ? colorAggregator(v.map(e => e[mapping.color.value])) : v[0][mapping.set.value];
    v.forEach(d => {
      results.push({
        set: d[mapping.set.value],
        element: d[mapping.element.value],
        color
      });
    });
  }, d => d[mapping.set.value]);
  return results;
};

// BioChartist: UpSet plot. Every element belongs to exactly one combination of sets; the bars give
// the size of each combination, the dot matrix names its sets, and the bars on the left give the
// size of every set.

const textWidth$3 = text => String(text).length * 6;

/**
 * The combinations of sets in the data, each with the elements that belong to those sets and no others.
 * @param data rows {set, element, color}
 * @returns {{sets: {name, color, total}[], combos: {members: number[], size: number}[]}}
 */
function upsetCombinations(data) {
  const sets = d3.groups(data, d => d.set).map(([name, rows]) => ({
    name,
    color: rows[0].color
  }));
  const memberOf = new Map();
  data.forEach(d => {
    if (d.element === null || d.element === undefined || d.element === '') return;
    const index = sets.findIndex(s => s.name === d.set);
    if (!memberOf.has(d.element)) memberOf.set(d.element, new Set());
    memberOf.get(d.element).add(index);
  });
  const bySets = new Map();
  memberOf.forEach(members => {
    const list = Array.from(members).sort((a, b) => a - b);
    const key = list.join(',');
    if (!bySets.has(key)) bySets.set(key, {
      members: list,
      size: 0
    });
    bySets.get(key).size++;
  });
  sets.forEach((s, i) => {
    s.total = d3.sum(Array.from(bySets.values()), c => c.members.includes(i) ? c.size : 0);
  });
  return {
    sets,
    combos: Array.from(bySets.values())
  };
}
function render$i(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    sortBy,
    maxIntersections,
    minSize,
    setsWidth,
    colorExclusive,
    showCounts,
    labelSize,
    showLegend,
    legendWidth,
    colorScale
  } = visualOptions;
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const found = upsetCombinations(data);
  if (found.sets.length < 2) {
    d3.select(svgNode).append('text').attr('class', 'ig-upset-message').attr('data-found', found.sets.length).styles(styles.labelSecondary).attr('x', width / 2).attr('y', height / 2).attr('text-anchor', 'middle').text(`An UpSet plot needs 2 or more sets (found ${found.sets.length}).`);
    return;
  }

  // the sets, the largest at the top
  const order = found.sets.map((s, i) => i).sort((a, b) => found.sets[b].total - found.sets[a].total || a - b);
  const sets = order.map(i => found.sets[i]);
  const row = new Map(order.map((original, r) => [original, r]));
  const floor = Math.max(1, Number(minSize) || 1);
  const combos = found.combos.filter(c => c.size >= floor).map(c => ({
    ...c,
    rows: c.members.map(m => row.get(m)).sort((a, b) => a - b)
  })).sort((a, b) => sortBy === 'degree' ? a.members.length - b.members.length || b.size - a.size : b.size - a.size || a.members.length - b.members.length).slice(0, Math.max(1, Number(maxIntersections) || 30));
  const chartWidth = width - marginLeft - marginRight;
  const chartHeight = height - marginTop - marginBottom;
  const nameRoom = d3.max(sets, s => textWidth$3(s.name)) + 12;
  const barsRoom = Math.max(40, Number(setsWidth) || 110);
  const matrixLeft = nameRoom + barsRoom + 12;
  const matrixWidth = Math.max(40, chartWidth - matrixLeft);
  const rowH = Math.max(12, Math.min(26, chartHeight * 0.45 / sets.length));
  const matrixTop = Math.max(60, chartHeight - rowH * sets.length);
  const barsHeight = matrixTop - 24;
  const colW = matrixWidth / Math.max(1, combos.length);
  const cx = i => matrixLeft + colW * (i + 0.5);
  const cy = r => matrixTop + rowH * (r + 0.5);
  const svg = d3.select(svgNode).append('g').attr('id', 'viz').attr('transform', `translate(${marginLeft},${marginTop})`);

  // intersection sizes
  const yScale = d3.scaleLinear().domain([0, (d3.max(combos, c => c.size) || 1) * 1.1]).nice().range([barsHeight, 0]);
  svg.append('g').attr('id', 'y axis').attr('transform', `translate(${matrixLeft},0)`).call(d3.axisLeft(yScale).ticks(Math.max(2, Math.floor(barsHeight / 40))).tickFormat(d3.format('~s')));
  const barW = Math.max(2, Math.min(36, colW * 0.62));
  const bars = svg.append('g').attr('class', 'ig-upset-bars');
  combos.forEach((c, i) => {
    const single = c.rows.length === 1;
    const fill = colorExclusive && single ? colorScale(sets[c.rows[0]].color) : '#2d3340';
    bars.append('rect').attr('class', 'ig-upset-bar').attr('data-sets', c.rows.map(r => sets[r].name).join(' ∩ ')).attr('data-size', c.size).attr('x', cx(i) - barW / 2).attr('y', yScale(c.size)).attr('width', barW).attr('height', barsHeight - yScale(c.size)).attr('fill', fill);
    if (showCounts) {
      bars.append('text').attr('class', 'ig-upset-count').styles(styles.labelSecondary).style('font-size', `${labelSize}px`).attr('x', cx(i)).attr('y', yScale(c.size) - 3).attr('text-anchor', 'middle').text(c.size);
    }
  });

  // the matrix: a stripe per set, a dot per set and combination, joined when a combination has several
  const matrix = svg.append('g').attr('class', 'ig-upset-matrix');
  sets.forEach((s, r) => {
    if (r % 2 === 0) {
      matrix.append('rect').attr('x', 0).attr('y', matrixTop + rowH * r).attr('width', matrixLeft + matrixWidth).attr('height', rowH).attr('fill', '#000').attr('fill-opacity', 0.05);
    }
  });
  const dot = Math.max(3, Math.min(rowH * 0.32, colW * 0.3));
  combos.forEach((c, i) => {
    sets.forEach((s, r) => {
      const on = c.rows.includes(r);
      matrix.append('circle').attr('class', on ? 'ig-upset-dot on' : 'ig-upset-dot off').attr('cx', cx(i)).attr('cy', cy(r)).attr('r', dot).attr('fill', on ? '#2d3340' : '#000').attr('fill-opacity', on ? 1 : 0.12);
    });
    if (c.rows.length > 1) {
      matrix.append('line').attr('class', 'ig-upset-link').attr('x1', cx(i)).attr('x2', cx(i)).attr('y1', cy(c.rows[0])).attr('y2', cy(c.rows[c.rows.length - 1])).attr('stroke', '#2d3340').attr('stroke-width', Math.max(1.5, dot * 0.6));
    }
  });

  // the sets: the name and the size of each one
  const maxTotal = d3.max(sets, s => s.total) || 1;
  const sizeScale = d3.scaleLinear().domain([0, maxTotal]).range([0, barsRoom - 26]);
  const names = svg.append('g').attr('class', 'ig-upset-sets');
  sets.forEach((s, r) => {
    names.append('text').attr('class', 'ig-upset-name').styles(styles.labelPrimary).attr('x', 0).attr('y', cy(r)).attr('dominant-baseline', 'middle').text(String(s.name));
    names.append('rect').attr('class', 'ig-upset-setbar').attr('x', nameRoom).attr('y', cy(r) - rowH * 0.3).attr('width', sizeScale(s.total)).attr('height', rowH * 0.6).attr('fill', colorScale(s.color));
    if (showCounts) {
      names.append('text').styles(styles.labelSecondary).style('font-size', `${labelSize}px`).attr('x', nameRoom + sizeScale(s.total) + 4).attr('y', cy(r)).attr('dominant-baseline', 'middle').text(s.total);
    }
  });
  const axisTitle = mapping.element && mapping.element.value;
  if (axisTitle) {
    svg.append('text').styles(styles.axisLabel).attr('x', matrixLeft).attr('y', -14).attr('text-anchor', 'start').text(axisTitle);
  }
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    const name = mapping.color.value || mapping.set.value;
    if (name) chartLegend.addColor(name, colorScale);
    legendLayer.call(chartLegend);
  }
}

// BioChartist: options of the UpSet plot
const visualOptions$i = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 30,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 30,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 30,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 30,
    group: 'artboard'
  },
  sortBy: {
    type: 'text',
    label: 'Sort the intersections by',
    group: 'chart',
    options: [{
      label: 'Size (largest first)',
      value: 'size'
    }, {
      label: 'Number of sets, then size',
      value: 'degree'
    }],
    default: 'size'
  },
  maxIntersections: {
    type: 'number',
    label: 'Most intersections shown',
    default: 30,
    group: 'chart'
  },
  minSize: {
    type: 'number',
    label: 'Smallest intersection shown',
    default: 1,
    group: 'chart'
  },
  setsWidth: {
    type: 'number',
    label: 'Width of the set size bars',
    default: 110,
    group: 'chart'
  },
  colorExclusive: {
    type: 'boolean',
    label: 'Color the bars of one set with its color',
    default: true,
    group: 'chart'
  },
  showCounts: {
    type: 'boolean',
    label: 'Show the numbers',
    default: true,
    group: 'labels'
  },
  labelSize: {
    type: 'number',
    label: 'Numbers size',
    default: 11,
    group: 'labels',
    disabled: {
      showCounts: false
    }
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var upset = {
  metadata: metadata$i,
  dimensions: dimensions$h,
  mapData: mapData$h,
  render: render$i,
  visualOptions: visualOptions$i,
  styles
};

var img$z = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cpath d='M8 10C12 26 16 34 24 38S42 44 50 46' fill='none' stroke='%2306c26c' stroke-width='3' stroke-linecap='round'/%3e %3cpath d='M8 22C16 30 26 34 34 38S46 40 50 41' fill='none' stroke='%23a5a5a5' stroke-width='3' stroke-linecap='round'/%3e%3c/svg%3e";

var img$y = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cpath d='M38 22L67 61.2L96 86.3L125 102.2L154 112.4L183 118.9L212 123L241 125.7L270 127.3' fill='none' stroke='%230D5468' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='38' cy='22' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='67' cy='61.2' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='96' cy='86.3' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='125' cy='102.2' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='154' cy='112.4' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='183' cy='118.9' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='212' cy='123' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='241' cy='125.7' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='270' cy='127.3' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cpath d='M38 22L59.1 37.8L80.2 50.4L101.3 60.6L122.4 68.7L143.5 75.2L164.5 80.5L185.6 84.7L206.7 88.1L227.8 90.8L248.9 93L270 94.7' fill='none' stroke='%232FA39E' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='38' cy='22' r='3.2' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='59.1' cy='37.8' r='3.2' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='80.2' cy='50.4' r='3.2' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='101.3' cy='60.6' r='3.2' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='122.4' cy='68.7' r='3.2' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='143.5' cy='75.2' r='3.2' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='164.5' cy='80.5' r='3.2' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='185.6' cy='84.7' r='3.2' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='206.7' cy='88.1' r='3.2' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='227.8' cy='90.8' r='3.2' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='248.9' cy='93' r='3.2' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='270' cy='94.7' r='3.2' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3cpath d='M38 22L55.8 27.2L73.7 31.7L91.5 35.8L109.4 39.4L127.2 42.6L145.1 45.4L162.9 47.9L180.8 50.1L198.6 52.1L216.5 53.9L234.3 55.4L252.2 56.8L270 58' fill='none' stroke='%23E0633F' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='38' cy='22' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='55.8' cy='27.2' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='73.7' cy='31.7' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='91.5' cy='35.8' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='109.4' cy='39.4' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='127.2' cy='42.6' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='145.1' cy='45.4' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='162.9' cy='47.9' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='180.8' cy='50.1' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='198.6' cy='52.1' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='216.5' cy='53.9' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='234.3' cy='55.4' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='252.2' cy='56.8' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='270' cy='58' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3c/svg%3e";

// BioChartist: Whittaker rank-abundance (dominance-diversity) curves
const metadata$h = {
  name: 'Rank-abundance curves',
  id: 'igraphs.rankabundance',
  thumbnail: img$y,
  icon: img$z,
  categories: ['distributions'],
  description: 'Species ranked from the most to the least abundant, one curve per site (Whittaker plot). A steep curve means a few species dominate; a flat one, an even community. From the records: one row per individual, or a column with the abundance.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$g = [{
  id: 'species',
  name: 'Species / taxa',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'group',
  name: 'Curves (sites)',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'count',
  name: 'Abundance (optional)',
  validTypes: ['number'],
  required: false
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

// one row per record; the abundance of each species is worked out in the render
const mapData$g = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  'group' in mapping ? null : mapping.group = {
    value: undefined
  };
  'count' in mapping ? null : mapping.count = {
    value: undefined
  };
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  const results = [];
  d3.rollups(data, v => {
    const color = mapping.color.value ? colorAggregator(v.map(e => e[mapping.color.value])) : v[0][mapping.group.value];
    v.forEach(d => {
      results.push({
        species: d[mapping.species.value],
        group: d[mapping.group.value],
        count: mapping.count.value ? d[mapping.count.value] : undefined,
        color
      });
    });
  }, d => d[mapping.group.value]);
  return results;
};

// BioChartist: rank-abundance (Whittaker) curves, one per group

/**
 * The species of each group from the most to the least abundant.
 * Without an abundance column every record is one individual.
 * @param data rows {species, group, count, color}
 * @returns {{group, color, total, species: {name, abundance, rank}[]}[]}
 */
function rankAbundance(data, hasCount) {
  const valid = data.filter(d => d.species !== null && d.species !== undefined && d.species !== '');
  return d3.groups(valid, d => d.group).map(([group, rows]) => {
    const byName = new Map();
    rows.forEach(d => {
      const add = hasCount ? Number(d.count) : 1;
      if (!(add > 0)) return;
      byName.set(String(d.species), (byName.get(String(d.species)) || 0) + add);
    });
    const species = Array.from(byName, ([name, abundance]) => ({
      name,
      abundance
    })).sort((a, b) => b.abundance - a.abundance || (a.name < b.name ? -1 : 1)).map((s, i) => ({
      ...s,
      rank: i + 1
    }));
    return {
      group,
      color: rows[0].color,
      total: d3.sum(species, s => s.abundance),
      species
    };
  }).filter(c => c.species.length > 0);
}
function render$h(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    relative,
    yLog,
    strokeWidth,
    showLine,
    dotsDiameter,
    labelTop,
    yManual,
    yMin,
    yMax,
    showLegend,
    legendWidth,
    colorScale
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  const curves = rankAbundance(data, !!mapping.count.value);
  const valueOf = (c, s) => relative ? 100 * s.abundance / c.total : s.abundance;
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', `translate(${margin.left},${margin.top})`).attr('id', 'viz');
  const maxRank = d3.max(curves, c => c.species.length) || 1;
  const xScale = d3.scaleLinear().domain([0.5, maxRank + 0.5]).range([0, chartWidth]);
  const all = curves.flatMap(c => c.species.map(s => valueOf(c, s)));
  const manual = yManual && Number.isFinite(yMin) && Number.isFinite(yMax) && yMin !== yMax;
  const log = !!yLog && all.length > 0 && d3.min(all) > 0;
  const lo = d3.min(all) || 1;
  const hi = d3.max(all) || 1;
  let domain;
  if (manual) {
    domain = [Math.min(yMin, yMax), Math.max(yMin, yMax)];
    if (log && domain[0] <= 0) domain[0] = lo;
  } else if (log) {
    domain = [lo / 1.5, hi * 1.5];
  } else {
    domain = [0, hi];
  }
  const yScale = (log ? d3.scaleLog() : d3.scaleLinear()).domain(domain).range([chartHeight, 0]);
  if (!manual && !log) yScale.nice();
  if (manual) yScale.clamp(true);
  const yAxis = d3.axisLeft(yScale);
  if (log) yAxis.ticks(6, '~g');
  svg.append('g').attr('id', 'y axis').call(yAxis).append('text').attr('class', 'ig-rank-ylabel').attr('data-measure', relative ? 'relative' : 'count').styles(styles.axisLabel).attr('x', 0).attr('y', -6).attr('text-anchor', 'start').text(relative ? 'Relative abundance (%)' : 'Abundance');
  svg.append('g').attr('id', 'x axis').attr('transform', `translate(0,${chartHeight})`).call(d3.axisBottom(xScale).ticks(Math.min(12, maxRank)).tickFormat(d3.format('d'))).append('text').attr('class', 'ig-rank-xlabel').styles(styles.axisLabel).attr('x', chartWidth / 2).attr('y', 32).attr('text-anchor', 'middle').text('Species rank (most abundant first)');
  const clipId = 'ig-rank-clip-' + Math.random().toString(36).slice(2, 8);
  svg.append('clipPath').attr('id', clipId).append('rect').attr('x', -4).attr('y', -4).attr('width', chartWidth + 8).attr('height', chartHeight + 8);
  const layer = svg.append('g').attr('id', 'curves').attr('clip-path', manual ? `url(#${clipId})` : null);
  const line = d3.line().x(p => xScale(p.rank)).y(p => yScale(p.value));
  curves.forEach(c => {
    const g = layer.append('g').attr('class', 'ig-rank-curve');
    const color = colorScale(c.color);
    const points = c.species.map(s => ({
      ...s,
      value: valueOf(c, s)
    }));
    if (showLine) {
      g.append('path').attr('class', 'ig-rank-line').attr('d', line(points)).attr('fill', 'none').attr('stroke', color).attr('stroke-width', strokeWidth);
    }
    g.selectAll('circle').data(points).join('circle').attr('class', 'ig-rank-dot').attr('cx', p => xScale(p.rank)).attr('cy', p => yScale(p.value)).attr('r', Math.max(1, dotsDiameter / 2)).attr('fill', color).attr('stroke', background).attr('stroke-width', 0.75);
    // the most abundant species are named beside their point
    points.slice(0, Math.max(0, Math.floor(Number(labelTop) || 0))).forEach(p => {
      g.append('text').attr('class', 'ig-rank-name').styles(styles.labelSecondary).attr('x', xScale(p.rank) + dotsDiameter / 2 + 3).attr('y', yScale(p.value) - 3).text(p.name);
    });
  });
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    const name = mapping.color.value || mapping.group.value;
    if (name) chartLegend.addColor(name, colorScale);
    legendLayer.call(chartLegend);
  }
}

// BioChartist: options of the rank-abundance curves
const visualOptions$h = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 40,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 55,
    group: 'artboard'
  },
  relative: {
    type: 'boolean',
    label: 'Relative abundance (% of the site)',
    default: false,
    group: 'chart'
  },
  yLog: {
    type: 'boolean',
    label: 'Logarithmic Y scale',
    default: true,
    group: 'chart'
  },
  strokeWidth: {
    type: 'number',
    label: 'Line width',
    default: 2,
    group: 'chart'
  },
  showLine: {
    type: 'boolean',
    label: 'Join the points with a line',
    default: true,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Points diameter',
    default: 7,
    group: 'chart'
  },
  labelTop: {
    type: 'number',
    label: 'Name the most abundant species (how many)',
    default: 0,
    group: 'labels'
  },
  yManual: {
    type: 'boolean',
    label: 'Set Y range manually',
    default: false,
    group: 'chart'
  },
  yMin: {
    type: 'number',
    label: 'Y minimum',
    default: 1,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  yMax: {
    type: 'number',
    label: 'Y maximum',
    default: 100,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var rankabundance = {
  metadata: metadata$h,
  dimensions: dimensions$g,
  mapData: mapData$g,
  render: render$h,
  visualOptions: visualOptions$h,
  styles
};

var img$x = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cpath d='M8 40L48 14L48 24L8 48Z' fill='%2306c26c' fill-opacity='0.3'/%3e %3cpath d='M8 44L48 19' fill='none' stroke='%2306c26c' stroke-width='2.5' stroke-linecap='round'/%3e %3ccircle cx='12' cy='42' r='2.5' fill='%23a5a5a5'/%3e%3ccircle cx='18' cy='36' r='2.5' fill='%23a5a5a5'/%3e%3ccircle cx='24' cy='38' r='2.5' fill='%23a5a5a5'/%3e%3ccircle cx='30' cy='28' r='2.5' fill='%23a5a5a5'/%3e%3ccircle cx='36' cy='30' r='2.5' fill='%23a5a5a5'/%3e%3ccircle cx='43' cy='20' r='2.5' fill='%23a5a5a5'/%3e%3c/svg%3e";

var img$w = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cpath d='M40 102L52 100.5L64 98.6L76 96.5L88 94.2L100 91.5L112 88.6L124 85.3L136 81.8L148 78.1L160 74L172 69.7L184 65L196 60.1L208 55L220 49.5L232 43.8L244 37.7L256 31.4L268 24.9L280 18L280 58L268 59.5L256 61.4L244 63.5L232 65.8L220 68.5L208 71.4L196 74.7L184 78.2L172 81.9L160 86L148 90.3L136 95L124 99.9L112 105L100 110.5L88 116.2L76 122.3L64 128.6L52 135.1L40 142Z' fill='%23136E86' fill-opacity='0.22'/%3e%3cpath d='M40 122L280 38' fill='none' stroke='%230D5468' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3ccircle cx='46' cy='110.9' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='66.7' cy='118.6' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='87.5' cy='102.4' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='108.2' cy='108.1' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='128.9' cy='78.9' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='149.6' cy='87.6' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='170.4' cy='70.4' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='191.1' cy='80.1' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='211.8' cy='59.9' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='232.5' cy='61.6' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='253.3' cy='37.4' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='274' cy='43.1' r='3.6' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3c/svg%3e";

// BioChartist: scatter plot with a least squares line and its 95% interval
const metadata$g = {
  name: 'Scatter with regression',
  id: 'igraphs.regression',
  thumbnail: img$w,
  icon: img$x,
  categories: ['correlations'],
  description: 'Two numeric variables as points, with the least squares line, the 95% confidence interval of the line (or the prediction interval) as a band, and the equation, R², p value and n written under the plot. One line per group when a group is chosen.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$f = [{
  id: 'x',
  name: 'X axis',
  validTypes: ['number'],
  required: true
}, {
  id: 'y',
  name: 'Y axis',
  validTypes: ['number'],
  required: true
}, {
  id: 'group',
  name: 'Groups (one line each)',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

// one row per record; the lines are fitted in the render, which knows the options
const mapData$f = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  'group' in mapping ? null : mapping.group = {
    value: undefined
  };
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  const results = [];
  d3.rollups(data, v => {
    const color = mapping.color.value ? colorAggregator(v.map(e => e[mapping.color.value])) : v[0][mapping.group.value];
    v.forEach(d => {
      results.push({
        x: d[mapping.x.value],
        y: d[mapping.y.value],
        group: d[mapping.group.value],
        color
      });
    });
  }, d => d[mapping.group.value]);
  return results;
};

// BioChartist: scatter plot with a least squares line per group and its 95% interval

/** "y = 1.23x + 4.5" with the sign of the intercept in the middle. */
const equationText = (fit, yName = 'y', xName = 'x') => {
  const f = v => Math.abs(v) >= 100 || Math.abs(v) < 0.01 ? v.toPrecision(3) : String(+v.toFixed(2));
  const minus = text => text.replace('-', '−');
  const sign = fit.intercept < 0 ? '−' : '+';
  return `${yName} = ${minus(f(fit.slope))}·${xName} ${sign} ${f(Math.abs(fit.intercept))}`;
};
const pValueText = p => p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`;
function render$g(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    showPoints,
    dotsDiameter,
    pointsOpacity,
    showLine,
    strokeWidth,
    bandKind,
    bandOpacity,
    showStats,
    xManual,
    xMin,
    xMax,
    yManual,
    yMin,
    yMax,
    refShow,
    refAxis,
    refValue,
    refLabel,
    showLegend,
    legendWidth,
    colorScale
  } = visualOptions;
  const valid = data.filter(d => Number.isFinite(d.x) && Number.isFinite(d.y));
  const groups = d3.groups(valid, d => d.group).map(([group, rows]) => ({
    group,
    color: rows[0].color,
    rows,
    fit: showLine ? linearFit(rows) : null
  }));
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  // one line of numbers per group under the x axis title: the plot gives them the room
  const statsLines = showLine && showStats ? groups.filter(g => g.fit).length : 0;
  const extraBottom = statsLines ? 8 + statsLines * 14 : 0;
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom - extraBottom;
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', `translate(${margin.left},${margin.top})`).attr('id', 'viz');
  const showBand = showLine && bandKind !== 'none';
  const bandAt = (g, x) => {
    const e = g.fit.at(x);
    const h = bandKind === 'prediction' ? e.pi : bandKind === 'sd' ? e.sd : e.ci;
    return {
      x,
      y: e.y,
      lo: e.y - h,
      hi: e.y + h
    };
  };
  const lineXs = (g, k = 40) => {
    const [a, b] = d3.extent(g.rows, d => d.x);
    return d3.range(k + 1).map(i => a + (b - a) * i / k);
  };
  const bands = groups.filter(g => g.fit && showBand).map(g => lineXs(g).map(x => bandAt(g, x)));
  const xRange = manualRange(xManual, xMin, xMax);
  const yRange = manualRange(yManual, yMin, yMax);
  const xScale = d3.scaleLinear().domain(xRange || d3.extent(valid, d => d.x)).range([0, chartWidth]);
  const yValues = [...valid.map(d => d.y), ...bands.flatMap(b => b.flatMap(p => [p.lo, p.hi])), ...groups.filter(g => g.fit && !showBand).flatMap(g => lineXs(g).map(x => g.fit.at(x).y))];
  const yScale = d3.scaleLinear().domain(yRange || d3.extent(yValues)).range([chartHeight, 0]);
  if (!xRange) xScale.nice();
  if (!yRange) yScale.nice();
  svg.append('g').attr('id', 'y axis').call(d3.axisLeft(yScale)).append('text').styles(styles.axisLabel).attr('x', 0).attr('y', -6).attr('text-anchor', 'start').text(mapping.y.value);
  svg.append('g').attr('id', 'x axis').attr('transform', `translate(0,${chartHeight})`).call(d3.axisBottom(xScale)).append('text').styles(styles.axisLabel).attr('x', chartWidth / 2).attr('y', 32).attr('text-anchor', 'middle').text(mapping.x.value);
  const clipId = 'ig-reg-clip-' + Math.random().toString(36).slice(2, 8);
  svg.append('clipPath').attr('id', clipId).append('rect').attr('x', -4).attr('y', -4).attr('width', chartWidth + 8).attr('height', chartHeight + 8);
  const layer = svg.append('g').attr('id', 'fits').attr('clip-path', xRange || yRange ? `url(#${clipId})` : null);
  const area = d3.area().x(p => xScale(p.x)).y0(p => yScale(p.lo)).y1(p => yScale(p.hi));
  const line = d3.line().x(p => xScale(p.x)).y(p => yScale(p.y));
  groups.forEach(g => {
    const color = colorScale(g.color);
    const one = layer.append('g').attr('class', 'ig-reg-group');
    if (g.fit && showBand) {
      one.append('path').attr('class', 'ig-reg-band').attr('d', area(lineXs(g).map(x => bandAt(g, x)))).attr('fill', color).attr('fill-opacity', bandOpacity);
    }
    if (showPoints) {
      one.selectAll('circle').data(g.rows).join('circle').attr('class', 'ig-reg-point').attr('cx', d => xScale(d.x)).attr('cy', d => yScale(d.y)).attr('r', Math.max(1, dotsDiameter / 2)).attr('fill', color).attr('fill-opacity', pointsOpacity);
    }
    if (g.fit) {
      one.append('path').attr('class', 'ig-reg-line').attr('d', line(lineXs(g, 1).map(x => ({
        x,
        y: g.fit.at(x).y
      })))).attr('fill', 'none').attr('stroke', color).attr('stroke-width', strokeWidth);
    }
  });
  if (refShow) {
    drawRefLine(svg, refAxis === 'x' ? {
      scale: xScale,
      value: refValue,
      label: refLabel,
      length: chartHeight,
      styles,
      horizontal: true
    } : {
      scale: yScale,
      value: refValue,
      label: refLabel,
      length: chartWidth,
      styles
    });
  }

  // the numbers a paper reports, one line per group under the x axis title
  if (statsLines) {
    const multiple = groups.length > 1;
    groups.filter(g => g.fit).forEach((g, i) => {
      const f = g.fit;
      const text = svg.append('text').attr('class', 'ig-reg-stats').attr('data-r2', f.r2).attr('data-p', f.p).attr('data-n', f.n).styles(styles.labelSecondary).attr('x', 0).attr('y', chartHeight + margin.bottom + 4 + i * 14);
      const parts = [equationText(f, mapping.y.value || 'y', mapping.x.value || 'x'), `R² = ${f.r2.toFixed(3)}`, pValueText(f.p), `n = ${f.n}`];
      text.text((multiple ? `${g.group}: ` : '') + parts.join(';  '));
    });
  }
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    const name = mapping.color.value || mapping.group.value;
    if (name) chartLegend.addColor(name, colorScale);
    legendLayer.call(chartLegend);
  }
}

// BioChartist: options of the scatter plot with regression
const visualOptions$g = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 40,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 55,
    group: 'artboard'
  },
  showPoints: {
    type: 'boolean',
    label: 'Show the points',
    default: true,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Points diameter',
    default: 7,
    group: 'chart',
    disabled: {
      showPoints: false
    }
  },
  pointsOpacity: {
    type: 'number',
    label: 'Points opacity (0-1)',
    default: 0.7,
    group: 'chart',
    disabled: {
      showPoints: false
    }
  },
  showLine: {
    type: 'boolean',
    label: 'Show the regression line',
    default: true,
    group: 'chart'
  },
  strokeWidth: {
    type: 'number',
    label: 'Line width',
    default: 2,
    group: 'chart',
    disabled: {
      showLine: false
    }
  },
  bandKind: {
    type: 'text',
    label: 'Interval around the line',
    group: 'chart',
    options: [{
      label: 'None',
      value: 'none'
    }, {
      label: '95% confidence interval of the line',
      value: 'confidence'
    }, {
      label: '95% prediction interval',
      value: 'prediction'
    }, {
      label: '±1 standard deviation of the residuals',
      value: 'sd'
    }],
    default: 'confidence',
    disabled: {
      showLine: false
    }
  },
  bandOpacity: {
    type: 'number',
    label: 'Interval opacity (0-1)',
    default: 0.2,
    group: 'chart',
    disabled: {
      showLine: false
    }
  },
  showStats: {
    type: 'boolean',
    label: 'Write equation, R², p and n under the plot',
    default: true,
    group: 'labels',
    disabled: {
      showLine: false
    }
  },
  ...refOptionsXY,
  xManual: {
    type: 'boolean',
    label: 'Set X range manually',
    default: false,
    group: 'chart'
  },
  xMin: {
    type: 'number',
    label: 'X minimum',
    default: 0,
    group: 'chart',
    disabled: {
      xManual: false
    }
  },
  xMax: {
    type: 'number',
    label: 'X maximum',
    default: 100,
    group: 'chart',
    disabled: {
      xManual: false
    }
  },
  yManual: {
    type: 'boolean',
    label: 'Set Y range manually',
    default: false,
    group: 'chart'
  },
  yMin: {
    type: 'number',
    label: 'Y minimum',
    default: 0,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  yMax: {
    type: 'number',
    label: 'Y maximum',
    default: 100,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var regression = {
  metadata: metadata$g,
  dimensions: dimensions$f,
  mapData: mapData$f,
  render: render$g,
  visualOptions: visualOptions$g,
  styles
};

var img$v = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cellipse cx='20' cy='22' rx='13' ry='7' transform='rotate(-25 20 22)' fill='%2306c26c' fill-opacity='0.35' stroke='%2306c26c' stroke-width='2'/%3e %3cellipse cx='37' cy='36' rx='12' ry='7' transform='rotate(20 37 36)' fill='%23a5a5a5' fill-opacity='0.45' stroke='%23a5a5a5' stroke-width='2'/%3e %3ccircle cx='16' cy='25' r='2.2' fill='%2306c26c'/%3e%3ccircle cx='22' cy='19' r='2.2' fill='%2306c26c'/%3e%3ccircle cx='26' cy='23' r='2.2' fill='%2306c26c'/%3e %3ccircle cx='33' cy='38' r='2.2' fill='%236b6b6b'/%3e%3ccircle cx='39' cy='33' r='2.2' fill='%236b6b6b'/%3e%3ccircle cx='42' cy='39' r='2.2' fill='%236b6b6b'/%3e%3c/svg%3e";

var img$u = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cellipse cx='112' cy='62' rx='56' ry='28' transform='rotate(-22 112 62)' fill='%23136E86' fill-opacity='0.22' stroke='%230D5468' stroke-width='2'/%3e%3ccircle cx='81.9' cy='67.7' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='102' cy='74.7' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='108.3' cy='52.7' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='129.1' cy='61.6' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='138.3' cy='47.1' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='112' cy='72.8' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='129' cy='45.4' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cline x1='106' y1='62' x2='118' y2='62' stroke='%231C3D57' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='112' y1='56' x2='112' y2='68' stroke='%231C3D57' stroke-width='2' stroke-linecap='round'/%3e%3cellipse cx='208' cy='104' rx='52' ry='26' transform='rotate(18 208 104)' fill='%23F98466' fill-opacity='0.22' stroke='%23E0633F' stroke-width='2'/%3e%3ccircle cx='181.3' cy='89' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='192.2' cy='107.3' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='211.1' cy='94.5' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='221.4' cy='114.7' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='237.8' cy='109.5' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='201.1' cy='112.3' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='231.7' cy='102.2' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3cline x1='202' y1='104' x2='214' y2='104' stroke='%231C3D57' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='208' y1='98' x2='208' y2='110' stroke='%231C3D57' stroke-width='2' stroke-linecap='round'/%3e%3c/svg%3e";

// BioChartist: ordination plot (PCoA, NMDS, PCA scores) with confidence ellipses of the groups
const metadata$f = {
  name: 'Ordination plot',
  id: 'igraphs.ordination',
  thumbnail: img$u,
  icon: img$v,
  categories: ['correlations'],
  description: 'Samples placed by two axes of an ordination (PCoA, NMDS or PCA) you have already computed, with one confidence ellipse per group and an optional centroid. The two axes keep the same scale, so distances mean the same in both directions.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$e = [{
  id: 'x',
  name: 'First axis',
  validTypes: ['number'],
  required: true
}, {
  id: 'y',
  name: 'Second axis',
  validTypes: ['number'],
  required: true
}, {
  id: 'group',
  name: 'Groups (one ellipse each)',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'label',
  name: 'Point labels',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

// one row per record; the ellipses are fitted in the render, which knows the options
const mapData$e = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  'group' in mapping ? null : mapping.group = {
    value: undefined
  };
  'label' in mapping ? null : mapping.label = {
    value: undefined
  };
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  const results = [];
  d3.rollups(data, v => {
    const color = mapping.color.value ? colorAggregator(v.map(e => e[mapping.color.value])) : v[0][mapping.group.value];
    v.forEach(d => {
      results.push({
        x: d[mapping.x.value],
        y: d[mapping.y.value],
        group: d[mapping.group.value],
        label: mapping.label.value ? d[mapping.label.value] : undefined,
        color
      });
    });
  }, d => d[mapping.group.value]);
  return results;
};

// BioChartist: confidence ellipses of the groups of an ordination.

/** The f with upper tail `tail` in F(df1, df2), by bisection (fUpper falls as f grows). */
function fQuantileUpper(tail, df1, df2) {
  let lo = 0;
  let hi = 1;
  while (fUpper(hi, df1, df2) > tail && hi < 1e12) hi *= 2;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (fUpper(mid, df1, df2) > tail) lo = mid;else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * The ellipse of a group of points.
 *  kind 'data': where `level` of the points are expected to fall (normal theory; the radius is
 *  sqrt(2 F(level; 2, n - 1)), as in the "norm" ellipse of ggplot2)
 *  kind 'mean': the confidence region of the centroid (Hotelling T squared)
 * @returns null with fewer than 3 points or no spread; else
 *   {n, cx, cy, a, b, angle} semi-axes a >= b and the angle of a from the x axis, in radians
 */
function confidenceEllipse(points, level = 0.95, kind = 'data') {
  const pts = points.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y));
  const n = pts.length;
  if (n < 3) return null;
  const cx = pts.reduce((s, p) => s + p.x, 0) / n;
  const cy = pts.reduce((s, p) => s + p.y, 0) / n;
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  pts.forEach(p => {
    sxx += (p.x - cx) ** 2;
    sxy += (p.x - cx) * (p.y - cy);
    syy += (p.y - cy) ** 2;
  });
  sxx /= n - 1;
  sxy /= n - 1;
  syy /= n - 1;
  const half = (sxx + syy) / 2;
  const spread = Math.sqrt(((sxx - syy) / 2) ** 2 + sxy ** 2);
  const l1 = half + spread;
  const l2 = half - spread;
  if (!(l2 > 1e-12 * Math.max(1, l1))) return null;
  const tail = 1 - level;
  const radius2 = kind === 'mean' ? 2 * (n - 1) / (n * (n - 2)) * fQuantileUpper(tail, 2, n - 2) : 2 * fQuantileUpper(tail, 2, n - 1);
  const r = Math.sqrt(radius2);
  return {
    n,
    cx,
    cy,
    a: r * Math.sqrt(l1),
    b: r * Math.sqrt(l2),
    angle: 0.5 * Math.atan2(2 * sxy, sxx - syy)
  };
}

/** Points along the ellipse, to draw it as a closed path. */
function ellipsePoints(e, steps = 90) {
  const c = Math.cos(e.angle);
  const s = Math.sin(e.angle);
  return Array.from({
    length: steps
  }, (_, i) => {
    const t = 2 * Math.PI * i / steps;
    const u = e.a * Math.cos(t);
    const v = e.b * Math.sin(t);
    return {
      x: e.cx + u * c - v * s,
      y: e.cy + u * s + v * c
    };
  });
}

// BioChartist: ordination plot with a confidence ellipse per group

function render$f(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    xTitle,
    yTitle,
    equalAspect,
    showPoints,
    dotsDiameter,
    pointsOpacity,
    ellipseKind,
    ellipseOpacity,
    strokeWidth,
    showCentroids,
    showPointLabels,
    showZeroLines,
    showLegend,
    legendWidth,
    colorScale
  } = visualOptions;
  const valid = data.filter(d => Number.isFinite(d.x) && Number.isFinite(d.y));
  const withEllipse = ellipseKind === 'data' || ellipseKind === 'mean';
  const groups = d3.groups(valid, d => d.group).map(([group, rows]) => {
    const e = withEllipse ? confidenceEllipse(rows, 0.95, ellipseKind) : null;
    return {
      group,
      color: rows[0].color,
      rows,
      ellipse: e,
      outline: e ? ellipsePoints(e) : null,
      centroid: {
        x: d3.mean(rows, d => d.x),
        y: d3.mean(rows, d => d.y)
      }
    };
  });
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', `translate(${margin.left},${margin.top})`).attr('id', 'viz');

  // the extent holds the points and the ellipses, with a little room around
  const xs = [...valid.map(d => d.x), ...groups.flatMap(g => g.outline ? g.outline.map(p => p.x) : [])];
  const ys = [...valid.map(d => d.y), ...groups.flatMap(g => g.outline ? g.outline.map(p => p.y) : [])];
  const pad = extent => {
    const [a, b] = extent;
    const room = (b - a || 1) * 0.06;
    return [a - room, b + room];
  };
  const xDomain = pad(d3.extent(xs));
  const yDomain = pad(d3.extent(ys));
  let xRange = [0, chartWidth];
  let yRange = [chartHeight, 0];
  if (equalAspect) {
    // one unit takes the same pixels on both axes: the plot is as wide and tall as the data need
    const k = Math.min(chartWidth / (xDomain[1] - xDomain[0]), chartHeight / (yDomain[1] - yDomain[0]));
    const w = k * (xDomain[1] - xDomain[0]);
    const h = k * (yDomain[1] - yDomain[0]);
    xRange = [(chartWidth - w) / 2, (chartWidth + w) / 2];
    yRange = [(chartHeight + h) / 2, (chartHeight - h) / 2];
  }
  const xScale = d3.scaleLinear().domain(xDomain).range(xRange);
  const yScale = d3.scaleLinear().domain(yDomain).range(yRange);
  const bottom = yRange[0];
  svg.append('g').attr('id', 'y axis').attr('transform', `translate(${xRange[0]},0)`).call(d3.axisLeft(yScale)).append('text').styles(styles.axisLabel).attr('x', 0).attr('y', yRange[1] - 6).attr('text-anchor', 'start').text(yTitle || mapping.y.value);
  svg.append('g').attr('id', 'x axis').attr('transform', `translate(0,${bottom})`).call(d3.axisBottom(xScale)).append('text').styles(styles.axisLabel).attr('x', (xRange[0] + xRange[1]) / 2).attr('y', 32).attr('text-anchor', 'middle').text(xTitle || mapping.x.value);
  if (showZeroLines) {
    const zero = svg.append('g').attr('class', 'ig-ord-zero');
    if (xDomain[0] < 0 && xDomain[1] > 0) {
      zero.append('line').attr('x1', xScale(0)).attr('x2', xScale(0)).attr('y1', yRange[0]).attr('y2', yRange[1]).attr('stroke', '#999').attr('stroke-dasharray', '4 3');
    }
    if (yDomain[0] < 0 && yDomain[1] > 0) {
      zero.append('line').attr('x1', xRange[0]).attr('x2', xRange[1]).attr('y1', yScale(0)).attr('y2', yScale(0)).attr('stroke', '#999').attr('stroke-dasharray', '4 3');
    }
  }
  const outline = d3.line().x(p => xScale(p.x)).y(p => yScale(p.y)).curve(d3.curveLinearClosed);
  const layer = svg.append('g').attr('id', 'groups');
  groups.forEach(g => {
    const color = colorScale(g.color);
    const one = layer.append('g').attr('class', 'ig-ord-group');
    if (g.outline) {
      one.append('path').attr('class', 'ig-ord-ellipse').attr('d', outline(g.outline)).attr('fill', color).attr('fill-opacity', ellipseOpacity).attr('stroke', color).attr('stroke-width', strokeWidth);
    }
    if (showPoints) {
      one.selectAll('circle').data(g.rows).join('circle').attr('class', 'ig-ord-point').attr('cx', d => xScale(d.x)).attr('cy', d => yScale(d.y)).attr('r', Math.max(1, dotsDiameter / 2)).attr('fill', color).attr('fill-opacity', pointsOpacity).attr('stroke', background).attr('stroke-width', 0.75);
    }
    if (showPointLabels && mapping.label.value) {
      one.selectAll('text').data(g.rows.filter(d => d.label !== undefined && d.label !== null && d.label !== '')).join('text').attr('class', 'ig-ord-label').styles(styles.labelSecondary).attr('x', d => xScale(d.x) + dotsDiameter / 2 + 3).attr('y', d => yScale(d.y) + 3).text(d => d.label);
    }
    if (showCentroids) {
      const cx = xScale(g.centroid.x);
      const cy = yScale(g.centroid.y);
      const r = Math.max(4, dotsDiameter * 0.8);
      one.append('path').attr('class', 'ig-ord-centroid').attr('d', `M${cx - r},${cy}H${cx + r}M${cx},${cy - r}V${cy + r}`).attr('stroke', '#1b1f27').attr('stroke-width', 2).attr('fill', 'none');
    }
  });
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    const name = mapping.color.value || mapping.group.value;
    if (name) chartLegend.addColor(name, colorScale);
    legendLayer.call(chartLegend);
  }
}

// BioChartist: options of the ordination plot
const visualOptions$f = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 40,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 55,
    group: 'artboard'
  },
  xTitle: {
    type: 'text',
    label: 'First axis title',
    default: '',
    group: 'labels'
  },
  yTitle: {
    type: 'text',
    label: 'Second axis title',
    default: '',
    group: 'labels'
  },
  equalAspect: {
    type: 'boolean',
    label: 'Same scale on both axes',
    default: true,
    group: 'chart'
  },
  showPoints: {
    type: 'boolean',
    label: 'Show the points',
    default: true,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Points diameter',
    default: 8,
    group: 'chart',
    disabled: {
      showPoints: false
    }
  },
  pointsOpacity: {
    type: 'number',
    label: 'Points opacity (0-1)',
    default: 0.85,
    group: 'chart',
    disabled: {
      showPoints: false
    }
  },
  ellipseKind: {
    type: 'text',
    label: 'Ellipse',
    group: 'chart',
    options: [{
      label: 'None',
      value: 'none'
    }, {
      label: 'Where 95% of the samples fall',
      value: 'data'
    }, {
      label: '95% confidence of the centroid',
      value: 'mean'
    }],
    default: 'data'
  },
  ellipseOpacity: {
    type: 'number',
    label: 'Ellipse fill opacity (0-1)',
    default: 0.15,
    group: 'chart',
    disabled: {
      ellipseKind: 'none'
    }
  },
  strokeWidth: {
    type: 'number',
    label: 'Ellipse line width',
    default: 1.5,
    group: 'chart',
    disabled: {
      ellipseKind: 'none'
    }
  },
  showCentroids: {
    type: 'boolean',
    label: 'Mark the centroid of each group',
    default: true,
    group: 'chart'
  },
  showPointLabels: {
    type: 'boolean',
    label: 'Show the point labels',
    default: true,
    group: 'labels',
    requiredDimensions: ['label']
  },
  showZeroLines: {
    type: 'boolean',
    label: 'Draw the axes through zero',
    default: false,
    group: 'chart'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var ordination = {
  metadata: metadata$f,
  dimensions: dimensions$e,
  mapData: mapData$e,
  render: render$f,
  visualOptions: visualOptions$f,
  styles
};

var img$t = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cpath d='M6 20C14 20 16 8 26 8S38 20 50 20' fill='%2306c26c' fill-opacity='0.45' stroke='%2306c26c' stroke-width='2'/%3e %3cpath d='M6 34C16 34 22 20 32 20S42 34 50 34' fill='%23a5a5a5' fill-opacity='0.55' stroke='%238a8a8a' stroke-width='2'/%3e %3cpath d='M6 48C18 48 26 34 38 34S46 48 50 48' fill='%2395e5c0' fill-opacity='0.6' stroke='%2306c26c' stroke-width='2'/%3e%3c/svg%3e";

var img$s = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cpath d='M32 50L32 47.8L38.4 46.7L44.8 45.2L51.2 43.3L57.6 40.9L64 38L70.4 34.8L76.8 31.4L83.2 28L89.6 24.9L96 22.4L102.4 20.7L108.8 20L115.2 20.3L121.6 21.7L128 23.9L134.4 26.8L140.8 30.1L147.2 33.5L153.6 36.8L160 39.8L166.4 42.4L172.8 44.6L179.2 46.2L185.6 47.5L192 48.4L198.4 49L204.8 49.4L211.2 49.6L217.6 49.8L224 49.9L230.4 49.9L236.8 50L243.2 50L249.6 50L256 50L262.4 50L268.8 50L275.2 50L281.6 50L288 50L288 50Z' fill='%23136E86' fill-opacity='0.75' stroke='%230D5468' stroke-width='2' stroke-linejoin='round'/%3e%3cpath d='M32 78L32 77.6L38.4 77.3L44.8 76.9L51.2 76.4L57.6 75.6L64 74.6L70.4 73.3L76.8 71.6L83.2 69.6L89.6 67.1L96 64.3L102.4 61.3L108.8 58L115.2 54.7L121.6 51.6L128 48.8L134.4 46.5L140.8 44.9L147.2 44.1L153.6 44.1L160 45L166.4 46.7L172.8 49.1L179.2 52L185.6 55.1L192 58.4L198.4 61.6L204.8 64.7L211.2 67.5L217.6 69.8L224 71.9L230.4 73.5L236.8 74.8L243.2 75.7L249.6 76.5L256 77L262.4 77.3L268.8 77.6L275.2 77.7L281.6 77.8L288 77.9L288 78Z' fill='%236CC5C0' fill-opacity='0.75' stroke='%232FA39E' stroke-width='2' stroke-linejoin='round'/%3e%3cpath d='M32 106L32 106L38.4 106L44.8 106L51.2 106L57.6 106L64 105.9L70.4 105.9L76.8 105.8L83.2 105.6L89.6 105.3L96 104.9L102.4 104.3L108.8 103.5L115.2 102.3L121.6 100.7L128 98.7L134.4 96.3L140.8 93.4L147.2 90.2L153.6 86.8L160 83.4L166.4 80.2L172.8 77.5L179.2 75.4L185.6 74.2L192 74L198.4 74.9L204.8 76.6L211.2 79.1L217.6 82.1L224 85.5L230.4 89L236.8 92.3L243.2 95.3L249.6 97.9L256 100L262.4 101.8L268.8 103.1L275.2 104.1L281.6 104.7L288 105.2L288 106Z' fill='%23A9B8C4' fill-opacity='0.75' stroke='%23708394' stroke-width='2' stroke-linejoin='round'/%3e%3cpath d='M32 134L32 134L38.4 134L44.8 134L51.2 134L57.6 134L64 134L70.4 134L76.8 134L83.2 134L89.6 134L96 134L102.4 134L108.8 134L115.2 133.9L121.6 133.9L128 133.7L134.4 133.5L140.8 133.1L147.2 132.5L153.6 131.6L160 130.2L166.4 128.3L172.8 125.9L179.2 122.9L185.6 119.5L192 115.9L198.4 112.4L204.8 109.4L211.2 107.2L217.6 106.1L224 106.2L230.4 107.6L236.8 110.1L243.2 113.2L249.6 116.8L256 120.4L262.4 123.7L268.8 126.5L275.2 128.8L281.6 130.6L288 131.9L288 134Z' fill='%23F98466' fill-opacity='0.75' stroke='%23E0633F' stroke-width='2' stroke-linejoin='round'/%3e%3c/svg%3e";

// BioChartist: ridgeline plot, the density of a variable for each group stacked in rows
const metadata$e = {
  name: 'Ridgeline plot',
  id: 'igraphs.ridgeline',
  thumbnail: img$s,
  icon: img$t,
  categories: ['distributions'],
  description: 'The distribution of a number for each group as overlapping density curves stacked in rows, which makes it easy to compare many groups. The curve is a Gaussian kernel density estimate.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$d = [{
  id: 'value',
  name: 'X Axis',
  validTypes: ['number'],
  required: true
}, {
  id: 'group',
  name: 'Groups (one ridge each)',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

const mapData$d = function (data, mapping, dataTypes, dimensions) {
  // define aggregators
  // you should provide the dimension name (defined in dimensions.js)
  // and pass mapping, dataTypes, and dimensions.

  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);

  // add the non-compulsory dimensions.
  'group' in mapping ? null : mapping.group = {
    value: undefined
  };
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };

  // we will use rollup to populate a flat array of objects
  // that will be passed to the render
  let results = [];
  d3.rollups(data, v => {
    v.forEach(d => {
      const item = {
        group: d[mapping.group.value],
        value: d[mapping.value.value],
        color: colorAggregator(v.map(e => e[mapping.color.value]))
      };
      results.push(item);
    });
    return v;
  }, d => d[mapping.group.value] // groups grouping
  );
  return results;
};

// BioChartist: Gaussian kernel density estimate of a list of numbers, no dependencies.

const mean$1 = v => v.reduce((a, b) => a + b, 0) / v.length;

/** Linear-interpolated quantile of a sorted list (the same rule as numpy percentile). */
function quantileSorted(sorted, p) {
  const k = (sorted.length - 1) * p;
  const lo = Math.floor(k);
  const hi = Math.ceil(k);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (k - lo);
}

/**
 * Bandwidth of the rule of thumb of Silverman: 0.9 min(sd, IQR / 1.34) n^(-1/5).
 * `smoothing` scales it (100 = the rule itself, 50 = half, 200 = twice).
 */
function silvermanBandwidth(values, smoothing = 100) {
  const v = values.filter(Number.isFinite).sort((a, b) => a - b);
  const n = v.length;
  if (n < 2) return NaN;
  const m = mean$1(v);
  const sd = Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / (n - 1));
  const iqr = quantileSorted(v, 0.75) - quantileSorted(v, 0.25);
  const spread = Math.min(sd, iqr / 1.34) || sd;
  const span = v[n - 1] - v[0];
  const rule = spread ? 0.9 * spread * Math.pow(n, -0.2) : span / 40;
  return Math.max(rule * ((smoothing || 100) / 100), span / 400, 1e-9);
}

/** Density at x: the mean of Gaussian bumps of width h centred on the values. */
function densityAt(values, h, x) {
  const norm = 1 / (h * Math.sqrt(2 * Math.PI));
  let s = 0;
  for (const v of values) s += Math.exp(-0.5 * ((x - v) / h) ** 2);
  return s * norm / values.length;
}

/**
 * The density curve over [lo, hi].
 * @returns {{x: number, d: number}[]}
 */
function densityCurve(values, h, lo, hi, points = 120) {
  return Array.from({
    length: points + 1
  }, (_, i) => {
    const x = lo + (hi - lo) * i / points;
    return {
      x,
      d: densityAt(values, h, x)
    };
  });
}

// BioChartist: ridgeline plot, one density curve per group stacked in rows

function render$e(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    sortBy,
    overlap,
    smoothing,
    sameScale,
    trimToData,
    fillOpacity,
    strokeWidth,
    showMedian,
    showRug,
    refShow,
    refValue,
    refLabel,
    xManual,
    xMin,
    xMax,
    showLegend,
    legendWidth,
    colorScale
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  const valid = data.filter(d => Number.isFinite(d.value));
  let groups = d3.groups(valid, d => d.group).map(([group, rows]) => {
    const values = rows.map(d => d.value).sort((a, b) => a - b);
    const h = values.length > 1 ? silvermanBandwidth(values, smoothing) : NaN;
    return {
      group,
      color: rows[0].color,
      values,
      h,
      median: quantileSorted(values, 0.5)
    };
  });
  if (sortBy === 'name') groups.sort((a, b) => d3.ascending(String(a.group), String(b.group)));
  if (sortBy === 'median') groups.sort((a, b) => a.median - b.median);
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', `translate(${margin.left},${margin.top})`).attr('id', 'viz');

  // the curves reach two bandwidths beyond their data (or stop at it)
  const reach = g => trimToData || !Number.isFinite(g.h) ? 0 : 2 * g.h;
  const lo = d3.min(groups, g => g.values[0] - reach(g));
  const hi = d3.max(groups, g => g.values[g.values.length - 1] + reach(g));
  const range = manualRange(xManual, xMin, xMax);
  const xScale = d3.scaleLinear().domain(range || [lo, hi]).range([0, chartWidth]);
  if (!range) xScale.nice();
  const curves = groups.map(g => {
    if (g.values.length < 2 || !Number.isFinite(g.h)) return [];
    const a = g.values[0] - reach(g);
    const b = g.values[g.values.length - 1] + reach(g);
    return densityCurve(g.values, g.h, a, b);
  });
  const peak = c => d3.max(c, p => p.d) || 1;
  const globalPeak = d3.max(curves, peak) || 1;

  // rows are one step apart; a curve rises `overlap` steps above its baseline at its highest
  const n = Math.max(1, groups.length);
  const top = Math.max(0.2, Number(overlap) || 0);
  const step = chartHeight / (n - 1 + top);
  const baseline = i => top * step + i * step;
  const heightOf = (i, d) => d / (sameScale ? globalPeak : peak(curves[i])) * top * step;
  svg.append('g').attr('id', 'x axis').attr('transform', `translate(0,${chartHeight})`).call(d3.axisBottom(xScale)).append('text').styles(styles.axisLabel).attr('x', chartWidth / 2).attr('y', 32).attr('text-anchor', 'middle').text(mapping.value.value);
  const clipId = 'ig-ridge-clip-' + Math.random().toString(36).slice(2, 8);
  svg.append('clipPath').attr('id', clipId).append('rect').attr('x', 0).attr('y', -margin.top).attr('width', chartWidth).attr('height', chartHeight + margin.top);
  const layer = svg.append('g').attr('id', 'ridges').attr('clip-path', range ? `url(#${clipId})` : null);

  // the lowest group is drawn last, so it lies over the one above it
  groups.forEach((g, i) => {
    const color = colorScale(g.color);
    const y0 = baseline(i);
    const one = layer.append('g').attr('class', 'ig-ridge');
    const curve = curves[i];
    if (curve.length) {
      const area = d3.area().x(p => xScale(p.x)).y0(y0).y1(p => y0 - heightOf(i, p.d));
      one.append('path').attr('class', 'ig-ridge-area').attr('d', area(curve)).attr('fill', color).attr('fill-opacity', fillOpacity);
      one.append('path').attr('class', 'ig-ridge-line').attr('d', d3.line().x(p => xScale(p.x)).y(p => y0 - heightOf(i, p.d))(curve)).attr('fill', 'none').attr('stroke', color).attr('stroke-width', strokeWidth).attr('stroke-opacity', 1);
    }
    one.append('line').attr('class', 'ig-ridge-base').attr('x1', 0).attr('x2', chartWidth).attr('y1', y0).attr('y2', y0).attr('stroke', color).attr('stroke-width', 0.75).attr('stroke-opacity', 0.6);
    if (showRug) {
      one.selectAll('line.ig-ridge-tick').data(g.values).join('line').attr('class', 'ig-ridge-tick').attr('x1', v => xScale(v)).attr('x2', v => xScale(v)).attr('y1', y0).attr('y2', y0 + 5).attr('stroke', color).attr('stroke-opacity', 0.7);
    }
    if (showMedian) {
      const near = curve.length ? d3.least(curve, p => Math.abs(p.x - g.median)) : null;
      one.append('line').attr('class', 'ig-ridge-median').attr('x1', xScale(g.median)).attr('x2', xScale(g.median)).attr('y1', y0).attr('y2', near ? y0 - heightOf(i, near.d) : y0 - 8).attr('stroke', '#1b1f27').attr('stroke-width', 1.5);
    }
  });

  // the names of the groups, at the foot of their ridge
  const names = svg.append('g').attr('class', 'ig-ridge-names');
  groups.forEach((g, i) => {
    names.append('text').attr('class', 'ig-ridge-name').styles(styles.labelPrimary).attr('x', -8).attr('y', baseline(i)).attr('text-anchor', 'end').attr('dominant-baseline', 'alphabetic').text(String(g.group));
  });
  if (refShow) {
    drawRefLine(svg, {
      scale: xScale,
      value: refValue,
      label: refLabel,
      length: chartHeight,
      styles,
      horizontal: true
    });
  }
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    const name = mapping.color.value || mapping.group.value;
    if (name) chartLegend.addColor(name, colorScale);
    legendLayer.call(chartLegend);
  }
}

// BioChartist: options of the ridgeline plot
const visualOptions$e = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 30,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 100,
    group: 'artboard'
  },
  sortBy: {
    type: 'text',
    label: 'Sort the ridges by',
    group: 'chart',
    options: [{
      label: 'Original order',
      value: 'original'
    }, {
      label: 'Name',
      value: 'name'
    }, {
      label: 'Median (lowest first)',
      value: 'median'
    }],
    default: 'original'
  },
  overlap: {
    type: 'number',
    label: 'Overlap between ridges',
    default: 1.5,
    group: 'chart'
  },
  smoothing: {
    type: 'number',
    label: 'Smoothing (100 = automatic)',
    default: 100,
    group: 'chart'
  },
  sameScale: {
    type: 'boolean',
    label: 'Same density scale for all the ridges',
    default: true,
    group: 'chart'
  },
  trimToData: {
    type: 'boolean',
    label: 'Cut the curves at the range of each group',
    default: false,
    group: 'chart'
  },
  fillOpacity: {
    type: 'number',
    label: 'Fill opacity (0-1)',
    default: 0.7,
    group: 'chart'
  },
  strokeWidth: {
    type: 'number',
    label: 'Line width',
    default: 1.5,
    group: 'chart'
  },
  showMedian: {
    type: 'boolean',
    label: 'Mark the median',
    default: false,
    group: 'chart'
  },
  showRug: {
    type: 'boolean',
    label: 'Show each value as a tick',
    default: false,
    group: 'chart'
  },
  ...refOptions,
  xManual: {
    type: 'boolean',
    label: 'Set X range manually',
    default: false,
    group: 'chart'
  },
  xMin: {
    type: 'number',
    label: 'X minimum',
    default: 0,
    group: 'chart',
    disabled: {
      xManual: false
    }
  },
  xMax: {
    type: 'number',
    label: 'X maximum',
    default: 100,
    group: 'chart',
    disabled: {
      xManual: false
    }
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var ridgeline = {
  metadata: metadata$e,
  dimensions: dimensions$d,
  mapData: mapData$d,
  render: render$e,
  visualOptions: visualOptions$e,
  styles
};

var img$r = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cpath d='M30 6V50' stroke='%23a5a5a5' stroke-width='1.5' stroke-dasharray='3 2'/%3e %3cpath d='M14 14H34M14 11V17M34 11V17' stroke='%2306c26c' stroke-width='2' fill='none'/%3e%3crect x='21' y='11' width='6' height='6' fill='%2306c26c'/%3e %3cpath d='M22 26H46M22 23V29M46 23V29' stroke='%2306c26c' stroke-width='2' fill='none'/%3e%3crect x='31' y='23' width='6' height='6' fill='%2306c26c'/%3e %3cpath d='M10 38H26M10 35V41M26 35V41' stroke='%2306c26c' stroke-width='2' fill='none'/%3e%3crect x='15' y='35' width='6' height='6' fill='%2306c26c'/%3e %3cpath d='M18 48L28 44L38 48L28 52Z' fill='%236b6b6b'/%3e%3c/svg%3e";

var img$q = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cline x1='168' y1='16' x2='168' y2='138' stroke='%237F909E' stroke-width='1.5' stroke-dasharray='5 4'/%3e%3cline x1='170' y1='24' x2='222' y2='24' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3cline x1='170' y1='20' x2='170' y2='28' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3cline x1='222' y1='20' x2='222' y2='28' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3crect x='191.5' y='19.5' width='9' height='9' rx='1' fill='%23136E86'/%3e%3cline x1='120' y1='44' x2='160' y2='44' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3cline x1='120' y1='40' x2='120' y2='48' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3cline x1='160' y1='40' x2='160' y2='48' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3crect x='134' y='38' width='12' height='12' rx='1' fill='%23136E86'/%3e%3cline x1='180' y1='64' x2='244' y2='64' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3cline x1='180' y1='60' x2='180' y2='68' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3cline x1='244' y1='60' x2='244' y2='68' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3crect x='208.5' y='60.5' width='7' height='7' rx='1' fill='%23136E86'/%3e%3cline x1='159' y1='84' x2='193' y2='84' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3cline x1='159' y1='80' x2='159' y2='88' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3cline x1='193' y1='80' x2='193' y2='88' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3crect x='169.5' y='77.5' width='13' height='13' rx='1' fill='%23136E86'/%3e%3cline x1='122' y1='104' x2='178' y2='104' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3cline x1='122' y1='100' x2='122' y2='108' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3cline x1='178' y1='100' x2='178' y2='108' stroke='%230D5468' stroke-width='2.5' stroke-linecap='round'/%3e%3crect x='146' y='100' width='8' height='8' rx='1' fill='%23136E86'/%3e%3cpath d='M174 132L196 124L218 132L196 140Z' fill='%231C3D57'/%3e%3c/svg%3e";

// BioChartist: forest plot of estimates with their confidence intervals, with an optional pooled effect
const metadata$d = {
  name: 'Forest plot',
  id: 'igraphs.forestplot',
  thumbnail: img$q,
  icon: img$r,
  categories: ['correlations'],
  description: 'One row per study or effect: the estimate as a square (sized by its weight) with its confidence interval, a line at the null value, and optionally the pooled effect as a diamond (fixed or random effects) with the heterogeneity (Q and I squared). For effects or ratios you have already estimated.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$c = [{
  id: 'label',
  name: 'Study / effect',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'estimate',
  name: 'Estimate',
  validTypes: ['number'],
  required: true
}, {
  id: 'lower',
  name: 'Lower limit of the interval',
  validTypes: ['number'],
  required: true
}, {
  id: 'upper',
  name: 'Upper limit of the interval',
  validTypes: ['number'],
  required: true
}, {
  id: 'weight',
  name: 'Weight (size of the square)',
  validTypes: ['number'],
  required: false
}, {
  id: 'group',
  name: 'Subgroups',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

// one row per estimate: nothing is aggregated, the render lays the rows out as they come
const mapData$c = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  ['weight', 'group', 'color'].forEach(id => {
    id in mapping ? null : mapping[id] = {
      value: undefined
    };
  });
  return data.map(d => ({
    label: d[mapping.label.value],
    estimate: d[mapping.estimate.value],
    lower: d[mapping.lower.value],
    upper: d[mapping.upper.value],
    weight: mapping.weight.value ? d[mapping.weight.value] : undefined,
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    color: mapping.color.value ? colorAggregator([d[mapping.color.value]]) : mapping.group.value ? d[mapping.group.value] : 'estimates'
  }));
};

// BioChartist: pooled effect of a set of studies from their estimates and 95% intervals.
const Z975 = 1.959964;

/**
 * Inverse-variance pooling, fixed effect and random effects (DerSimonian-Laird).
 * The standard error of each study comes from the width of its 95% interval, as the
 * estimates of a published forest plot do. With `log` the estimates are ratios (odds, risk or
 * hazard ratios): they are pooled on the log scale and returned as ratios.
 * @param {{estimate: number, lower: number, upper: number}[]} studies
 * @returns {null | {k, fixed: {estimate, lower, upper, se}, random: {estimate, lower, upper, se},
 *   Q, df, p, i2, tau2}}  null with fewer than 2 usable studies
 */
function pool(studies, {
  log = false
} = {}) {
  const f = log ? Math.log : v => v;
  const g = log ? Math.exp : v => v;
  const rows = studies.map(s => ({
    y: f(s.estimate),
    se: (f(s.upper) - f(s.lower)) / (2 * Z975)
  })).filter(r => Number.isFinite(r.y) && Number.isFinite(r.se) && r.se > 0);
  const k = rows.length;
  if (k < 2) return null;
  const w = rows.map(r => 1 / (r.se * r.se));
  const sw = w.reduce((a, b) => a + b, 0);
  const yFixed = rows.reduce((a, r, i) => a + w[i] * r.y, 0) / sw;
  const Q = rows.reduce((a, r, i) => a + w[i] * (r.y - yFixed) ** 2, 0);
  const df = k - 1;
  const sw2 = w.reduce((a, b) => a + b * b, 0);
  const tau2 = Math.max(0, (Q - df) / (sw - sw2 / sw));
  const wr = rows.map(r => 1 / (r.se * r.se + tau2));
  const swr = wr.reduce((a, b) => a + b, 0);
  const yRandom = rows.reduce((a, r, i) => a + wr[i] * r.y, 0) / swr;
  const summary = (y, se) => ({
    estimate: g(y),
    lower: g(y - Z975 * se),
    upper: g(y + Z975 * se),
    se
  });
  return {
    k,
    fixed: summary(yFixed, 1 / Math.sqrt(sw)),
    random: summary(yRandom, 1 / Math.sqrt(swr)),
    Q,
    df,
    p: chi2Upper(Q, df),
    i2: Q > 0 ? Math.max(0, (Q - df) / Q) : 0,
    tau2
  };
}

// BioChartist: forest plot, one row per estimate with its interval and an optional pooled effect

const textWidth$2 = text => String(text).length * 6.2;
const intervalText = (e, decimals) => `${e.estimate.toFixed(decimals)} [${e.lower.toFixed(decimals)}, ${e.upper.toFixed(decimals)}]`;
const pText = p => p < 0.001 ? 'p < 0.001' : `p = ${p.toFixed(p < 0.01 ? 3 : 2)}`;
function render$d(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    isRatio,
    nullValue,
    summary,
    showHeterogeneity,
    sizeByWeight,
    squareSize,
    strokeWidth,
    showValues,
    decimals,
    showLegend,
    legendWidth,
    colorScale
  } = visualOptions;
  const rows = data.filter(d => [d.estimate, d.lower, d.upper].every(Number.isFinite));
  const log = !!isRatio && rows.length > 0 && rows.every(d => d.estimate > 0 && d.lower > 0 && d.upper > 0);
  const nullAt = Number.isFinite(nullValue) ? log && nullValue <= 0 ? 1 : nullValue : log ? 1 : 0;
  const dec = Math.max(0, Math.min(6, Math.round(Number(decimals)) || 0));
  const pooled = summary === 'fixed' || summary === 'random' ? pool(rows, {
    log
  }) : null;
  const total = pooled ? pooled[summary] : null;

  // rows in the order of the data, grouped under a header when there are subgroups
  const hasGroups = !!mapping.group.value;
  const items = [];
  if (hasGroups) {
    d3.groups(rows, d => d.group).forEach(([group, list]) => {
      items.push({
        header: String(group)
      });
      list.forEach(d => items.push({
        row: d
      }));
    });
  } else rows.forEach(d => items.push({
    row: d
  }));
  const slots = items.length + (total ? 2 : 0);
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  const rowH = Math.max(14, Math.min(30, chartHeight / Math.max(1, slots + 1)));
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', `translate(${margin.left},${margin.top})`).attr('id', 'viz');
  const labelW = Math.min(chartWidth * 0.38, (d3.max(items, it => it.header ? textWidth$2(it.header) : textWidth$2(it.row.label) + 12) || 0) + 8, chartWidth * 0.5);
  const valuesW = showValues ? textWidth$2(`-00.${'0'.repeat(dec)} [-00.${'0'.repeat(dec)}, -00.${'0'.repeat(dec)}]`) + 6 : 0;
  const plotLeft = labelW + 14;
  const plotRight = Math.max(plotLeft + 60, chartWidth - valuesW - 10);
  const all = [...rows.flatMap(d => [d.lower, d.upper]), nullAt, ...(total ? [total.lower, total.upper] : [])];
  const [lo, hi] = d3.extent(all);
  const xScale = log ? d3.scaleLog().domain([lo / 1.1, hi * 1.1]) : d3.scaleLinear().domain([lo - (hi - lo || 1) * 0.05, hi + (hi - lo || 1) * 0.05]);
  xScale.range([plotLeft, plotRight]);
  const axisY = slots * rowH + rowH * 0.4;
  const maxW = d3.max(rows, d => Number(d.weight)) || 1;
  const side = d => sizeByWeight && mapping.weight.value && Number.isFinite(Number(d.weight)) ? Math.max(3, squareSize * Math.sqrt(Math.max(0, Number(d.weight)) / maxW)) : Math.max(3, squareSize * 0.6);

  // the line of no effect
  svg.append('line').attr('class', 'ig-forest-null').attr('x1', xScale(nullAt)).attr('x2', xScale(nullAt)).attr('y1', 0).attr('y2', axisY).attr('stroke', '#777').attr('stroke-dasharray', '4 3');
  const axis = d3.axisBottom(xScale);
  if (log) axis.ticks(6, '~g');
  svg.append('g').attr('id', 'x axis').attr('transform', `translate(0,${axisY})`).call(axis);
  const body = svg.append('g').attr('class', 'ig-forest-rows');
  const cap = Math.min(5, rowH * 0.22);
  items.forEach((it, i) => {
    const y = rowH * (i + 0.5);
    if (it.header) {
      body.append('text').attr('class', 'ig-forest-group').styles(styles.labelPrimary).style('font-weight', 'bold').attr('x', 0).attr('y', y).attr('dominant-baseline', 'middle').text(it.header);
      return;
    }
    const d = it.row;
    const color = colorScale(d.color);
    const g = body.append('g').attr('class', 'ig-forest-row');
    g.append('text').attr('class', 'ig-forest-label').styles(styles.labelPrimary).attr('x', hasGroups ? 12 : 0).attr('y', y).attr('dominant-baseline', 'middle').text(String(d.label));
    const x1 = xScale(d.lower);
    const x2 = xScale(d.upper);
    g.append('path').attr('class', 'ig-forest-interval').attr('d', `M${x1},${y}H${x2}M${x1},${y - cap}V${y + cap}M${x2},${y - cap}V${y + cap}`).attr('stroke', color).attr('stroke-width', strokeWidth).attr('fill', 'none');
    const s = side(d);
    g.append('rect').attr('class', 'ig-forest-square').attr('x', xScale(d.estimate) - s / 2).attr('y', y - s / 2).attr('width', s).attr('height', s).attr('fill', color);
    if (showValues) {
      g.append('text').attr('class', 'ig-forest-value').styles(styles.labelSecondary).attr('x', plotRight + 10).attr('y', y).attr('dominant-baseline', 'middle').text(intervalText(d, dec));
    }
  });
  if (total) {
    const y = rowH * (items.length + 1.5);
    const half = rowH * 0.32;
    const g = body.append('g').attr('class', 'ig-forest-summary');
    g.append('path').attr('class', 'ig-forest-diamond').attr('d', `M${xScale(total.lower)},${y}L${xScale(total.estimate)},${y - half}L${xScale(total.upper)},${y}L${xScale(total.estimate)},${y + half}Z`).attr('fill', '#1b1f27');
    g.append('text').attr('class', 'ig-forest-summary-label').attr('data-model', summary).styles(styles.labelPrimary).style('font-weight', 'bold').attr('x', 0).attr('y', y).attr('dominant-baseline', 'middle').text(summary === 'fixed' ? 'Fixed effect' : 'Random effects');
    if (showValues) {
      g.append('text').attr('class', 'ig-forest-value').styles(styles.labelSecondary).style('font-weight', 'bold').attr('x', plotRight + 10).attr('y', y).attr('dominant-baseline', 'middle').text(intervalText(total, dec));
    }
    if (showHeterogeneity) {
      svg.append('text').attr('class', 'ig-forest-het').attr('data-q', pooled.Q).attr('data-df', pooled.df).attr('data-p', pooled.p).attr('data-i2', pooled.i2).styles(styles.labelSecondary).attr('x', 0).attr('y', axisY + 40).text(`Heterogeneity: Q = ${pooled.Q.toFixed(2)} (df = ${pooled.df}), ${pText(pooled.p)}; I² = ${Math.round(pooled.i2 * 100)}%`);
    }
  }
  if (showLegend && hasGroups) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    const name = mapping.color.value || mapping.group.value;
    if (name) chartLegend.addColor(name, colorScale);
    legendLayer.call(chartLegend);
  }
}

// BioChartist: options of the forest plot
const visualOptions$d = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 20,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 60,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 20,
    group: 'artboard'
  },
  isRatio: {
    type: 'boolean',
    label: 'The estimates are ratios (logarithmic scale)',
    default: false,
    group: 'chart'
  },
  nullValue: {
    type: 'number',
    label: 'Null value (line of no effect)',
    default: 0,
    group: 'chart'
  },
  summary: {
    type: 'text',
    label: 'Pooled effect',
    group: 'chart',
    options: [{
      label: 'None',
      value: 'none'
    }, {
      label: 'Fixed effect',
      value: 'fixed'
    }, {
      label: 'Random effects (DerSimonian-Laird)',
      value: 'random'
    }],
    default: 'none'
  },
  showHeterogeneity: {
    type: 'boolean',
    label: 'Write Q, I squared and p under the plot',
    default: true,
    group: 'labels',
    disabled: {
      summary: 'none'
    }
  },
  sizeByWeight: {
    type: 'boolean',
    label: 'Size the squares by their weight',
    default: true,
    group: 'chart',
    requiredDimensions: ['weight']
  },
  squareSize: {
    type: 'number',
    label: 'Largest square (px)',
    default: 12,
    group: 'chart'
  },
  strokeWidth: {
    type: 'number',
    label: 'Interval line width',
    default: 1.5,
    group: 'chart'
  },
  showValues: {
    type: 'boolean',
    label: 'Write the estimate and its interval on the right',
    default: true,
    group: 'labels'
  },
  decimals: {
    type: 'number',
    label: 'Decimals of the numbers',
    default: 2,
    group: 'labels'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var forestplot = {
  metadata: metadata$d,
  dimensions: dimensions$c,
  mapData: mapData$c,
  render: render$d,
  visualOptions: visualOptions$d,
  styles
};

var img$p = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cpath d='M20 4V10H30V4M25 10V13M38 4V10H48V4M43 10V13' stroke='%236b6b6b' stroke-width='1.6' fill='none'/%3e %3cpath d='M4 20H10V30M4 38H10V46M10 25H13M10 42H13' stroke='%236b6b6b' stroke-width='1.6' fill='none'/%3e %3crect x='16' y='16' width='10' height='10' fill='%23136e86'/%3e%3crect x='26' y='16' width='10' height='10' fill='%2395e5c0'/%3e%3crect x='36' y='16' width='10' height='10' fill='%23a5a5a5'/%3e %3crect x='16' y='26' width='10' height='10' fill='%2395e5c0'/%3e%3crect x='26' y='26' width='10' height='10' fill='%23136e86'/%3e%3crect x='36' y='26' width='10' height='10' fill='%2395e5c0'/%3e %3crect x='16' y='36' width='10' height='10' fill='%23a5a5a5'/%3e%3crect x='26' y='36' width='10' height='10' fill='%2395e5c0'/%3e%3crect x='36' y='36' width='10' height='10' fill='%23136e86'/%3e%3c/svg%3e";

var img$o = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3crect x='97' y='57' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='1.02'/%3e%3crect x='123' y='57' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='149' y='57' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.56'/%3e%3crect x='175' y='57' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='201' y='57' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.79'/%3e%3crect x='227' y='57' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='97' y='74' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='123' y='74' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='1.02'/%3e%3crect x='149' y='74' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='175' y='74' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.79'/%3e%3crect x='201' y='74' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='227' y='74' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.56'/%3e%3crect x='97' y='91' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.56'/%3e%3crect x='123' y='91' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='149' y='91' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='1.02'/%3e%3crect x='175' y='91' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='201' y='91' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.56'/%3e%3crect x='227' y='91' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='97' y='108' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='123' y='108' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.79'/%3e%3crect x='149' y='108' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='175' y='108' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='1.02'/%3e%3crect x='201' y='108' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='227' y='108' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.79'/%3e%3crect x='97' y='125' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.79'/%3e%3crect x='123' y='125' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='149' y='125' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.56'/%3e%3crect x='175' y='125' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3crect x='201' y='125' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='1.02'/%3e%3crect x='227' y='125' width='24' height='15' rx='1.5' fill='%23136E86' fill-opacity='0.34'/%3e%3cpath d='M109 52V38H161V52M135 38V26H226V38M187 52V44H239V52' fill='none' stroke='%237F909E' stroke-width='2' stroke-linejoin='round'/%3e%3cpath d='M92 64.5H76V98.5H92M76 81.5H62V124H82V132.5H92M82 115.5H92' fill='none' stroke='%237F909E' stroke-width='2' stroke-linejoin='round'/%3e%3c/svg%3e";

// BioChartist: heat map with the rows and columns grouped by similarity and their dendrograms
const metadata$c = {
  name: 'Heat map with dendrograms',
  id: 'igraphs.clustermap',
  thumbnail: img$o,
  icon: img$p,
  categories: ['correlations', 'hierarchies'],
  description: 'A matrix of values (for instance species by sites) colored by value, with the rows and the columns reordered by hierarchical clustering and drawn with their dendrograms. Choose the distance and the linkage, and standardize the rows or the columns.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$b = [{
  id: 'rows',
  name: 'Rows',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'columns',
  name: 'Columns',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'color',
  name: 'Value (color)',
  validTypes: ['number'],
  required: true,
  aggregation: true,
  aggregationDefault: 'sum'
}];

// one value per cell of the matrix (rows x columns); the clustering is done in the render
const mapData$b = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  return d3.rollups(data, v => ({
    row: v[0][mapping.rows.value],
    column: v[0][mapping.columns.value],
    color: colorAggregator(v.map(d => d[mapping.color.value]))
  }), d => d[mapping.rows.value] + '\u0001' + d[mapping.columns.value]).map(d => d[1]);
};

// BioChartist: hierarchical clustering of the rows and columns of a matrix, no dependencies.
// The merges follow the conventions of scipy.cluster.hierarchy.linkage so they can be compared.

const sum = v => v.reduce((a, b) => a + b, 0);
const mean = v => sum(v) / v.length;

/** Distance between two vectors. metric: euclidean | cityblock | correlation | braycurtis */
function distance(a, b, metric = 'euclidean') {
  const n = a.length;
  switch (metric) {
    case 'cityblock':
      return sum(a.map((x, i) => Math.abs(x - b[i])));
    case 'braycurtis':
      {
        const den = sum(a.map((x, i) => Math.abs(x + b[i])));
        return den === 0 ? 0 : sum(a.map((x, i) => Math.abs(x - b[i]))) / den;
      }
    case 'correlation':
      {
        const ma = mean(a);
        const mb = mean(b);
        let ab = 0;
        let aa = 0;
        let bb = 0;
        for (let i = 0; i < n; i++) {
          ab += (a[i] - ma) * (b[i] - mb);
          aa += (a[i] - ma) ** 2;
          bb += (b[i] - mb) ** 2;
        }
        return aa > 0 && bb > 0 ? 1 - ab / Math.sqrt(aa * bb) : 0;
      }
    default:
      return Math.sqrt(sum(a.map((x, i) => (x - b[i]) ** 2)));
  }
}

/** Square matrix of the distances between the vectors. */
function distanceMatrix(vectors, metric = 'euclidean') {
  const n = vectors.length;
  const d = Array.from({
    length: n
  }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) d[i][j] = d[j][i] = distance(vectors[i], vectors[j], metric);
  }
  return d;
}

/**
 * Agglomerative clustering from a distance matrix.
 * method: average (UPGMA) | complete | single | ward (the distances must be euclidean)
 * @returns {number[][]} n - 1 rows [a, b, distance, size]; the leaves are 0..n-1 and the cluster
 *   made in row i is n + i, with a < b in every row (the linkage matrix of SciPy)
 */
function linkage(dist, method = 'average') {
  const n = dist.length;
  if (n < 2) return [];
  const d = new Map();
  const key = (i, j) => i < j ? `${i}|${j}` : `${j}|${i}`;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) d.set(key(i, j), dist[i][j]);
  const size = new Map(Array.from({
    length: n
  }, (_, i) => [i, 1]));
  let active = Array.from({
    length: n
  }, (_, i) => i);
  const rows = [];
  for (let step = 0; step < n - 1; step++) {
    let best = Infinity;
    let bi = -1;
    let bj = -1;
    for (let x = 0; x < active.length; x++) {
      for (let y = x + 1; y < active.length; y++) {
        const v = d.get(key(active[x], active[y]));
        if (v < best) {
          best = v;
          bi = active[x];
          bj = active[y];
        }
      }
    }
    const id = n + step;
    const ni = size.get(bi);
    const nj = size.get(bj);
    active.forEach(k => {
      if (k === bi || k === bj) return;
      const dik = d.get(key(bi, k));
      const djk = d.get(key(bj, k));
      const nk = size.get(k);
      let v;
      if (method === 'single') v = Math.min(dik, djk);else if (method === 'complete') v = Math.max(dik, djk);else if (method === 'ward') v = Math.sqrt(Math.max(0, ((ni + nk) * dik * dik + (nj + nk) * djk * djk - nk * best * best) / (ni + nj + nk)));else v = (ni * dik + nj * djk) / (ni + nj);
      d.set(key(id, k), v);
    });
    size.set(id, ni + nj);
    active = active.filter(k => k !== bi && k !== bj).concat(id);
    rows.push([Math.min(bi, bj), Math.max(bi, bj), best, ni + nj]);
  }
  return rows;
}

/** Order of the leaves: the first of the two joined clusters comes first (as leaves_list of SciPy). */
function leafOrder(Z) {
  const n = Z.length + 1;
  if (n === 1) return [0];
  const walk = id => id < n ? [id] : [...walk(Z[id - n][0]), ...walk(Z[id - n][1])];
  return walk(2 * n - 2);
}

/**
 * The segments of the dendrogram: each merge joins two branches at its distance.
 * @returns {{a: {pos, h}, b: {pos, h}, h}[]} pos is the place along the leaves (0 = the first leaf)
 *   and h the height each branch starts from (0 for a leaf)
 */
function dendrogramSegments(Z) {
  const n = Z.length + 1;
  const order = leafOrder(Z);
  const place = new Map(order.map((leaf, i) => [leaf, i]));
  const at = new Map();
  const node = id => id < n ? {
    pos: place.get(id),
    h: 0
  } : at.get(id);
  const out = [];
  Z.forEach(([a, b, h], i) => {
    const na = node(a);
    const nb = node(b);
    out.push({
      a: na,
      b: nb,
      h
    });
    at.set(n + i, {
      pos: (na.pos + nb.pos) / 2,
      h
    });
  });
  return out;
}

/** Standardise a matrix by rows or columns as z scores (n - 1); missing values (null) are left alone. */
function zScore(matrix, by) {
  if (by !== 'rows' && by !== 'columns') return matrix.map(r => r.slice());
  const lines = by === 'rows' ? matrix : matrix[0].map((_, j) => matrix.map(r => r[j]));
  const scaled = lines.map(line => {
    const v = line.filter(x => Number.isFinite(x));
    if (v.length < 2) return line.map(x => Number.isFinite(x) ? 0 : x);
    const m = mean(v);
    const sd = Math.sqrt(sum(v.map(x => (x - m) ** 2)) / (v.length - 1));
    return line.map(x => Number.isFinite(x) ? sd > 0 ? (x - m) / sd : 0 : x);
  });
  return by === 'rows' ? scaled : matrix.map((_, i) => scaled.map(col => col[i]));
}

// BioChartist: heat map whose rows and columns are grouped by similarity, with their dendrograms

const textWidth$1 = text => String(text).length * 6.2;
const order = n => Array.from({
  length: n
}, (_, i) => i);

/**
 * Cluster the lines of a matrix (missing values count as 0) and return the order of the lines
 * and the dendrogram.
 */
function clusterLines(lines, metric, method) {
  if (lines.length < 2) return {
    order: order(lines.length),
    Z: []
  };
  const vectors = lines.map(l => l.map(v => Number.isFinite(v) ? v : 0));
  // Ward needs Euclidean distances
  const Z = linkage(distanceMatrix(vectors, metric), method === 'ward' && metric !== 'euclidean' ? 'average' : method);
  return {
    order: leafOrder(Z),
    Z
  };
}
function render$c(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    clusterRows,
    clusterColumns,
    metric,
    method,
    standardize,
    dendrogramSize,
    showValues,
    decimals,
    cellGap,
    showLegend,
    legendWidth,
    colorScale
  } = visualOptions;
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const rowNames = [...new Set(data.map(d => d.row))];
  const colNames = [...new Set(data.map(d => d.column))];
  const rowIndex = new Map(rowNames.map((r, i) => [r, i]));
  const colIndex = new Map(colNames.map((c, i) => [c, i]));
  const matrix = rowNames.map(() => colNames.map(() => null));
  data.forEach(d => {
    if (Number.isFinite(d.color)) matrix[rowIndex.get(d.row)][colIndex.get(d.column)] = d.color;
  });
  const shown = zScore(matrix, standardize);

  // the lines of the clusterings are the standardized ones, as in the usual clustermaps
  const rows = clusterRows ? clusterLines(shown, metric, method) : {
    order: order(rowNames.length),
    Z: []
  };
  const cols = clusterColumns ? clusterLines(colNames.map((_, j) => shown.map(r => r[j])), metric, method) : {
    order: order(colNames.length),
    Z: []
  };
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  const leftDend = rows.Z.length ? dendrogramSize : 0;
  const topDend = cols.Z.length ? dendrogramSize : 0;
  const rowLabelRoom = (d3.max(rowNames, r => textWidth$1(r)) || 0) + 8;
  const colLabelRoom = Math.min(110, (d3.max(colNames, c => textWidth$1(c)) || 0) + 8);
  const gridLeft = leftDend + (leftDend ? 6 : 0);
  const gridTop = topDend + (topDend ? 6 : 0);
  const gridWidth = Math.max(20, chartWidth - gridLeft - rowLabelRoom);
  const gridHeight = Math.max(20, chartHeight - gridTop - colLabelRoom);
  const cellW = gridWidth / colNames.length;
  const cellH = gridHeight / rowNames.length;
  const svg = d3.select(svgNode).append('g').attr('transform', `translate(${margin.left},${margin.top})`).attr('id', 'viz');

  // a standardized matrix is painted through the same scale, stretched over its own range
  const values = shown.flat().filter(Number.isFinite);
  const [vMin, vMax] = d3.extent(values);
  const dom = colorScale.domain ? colorScale.domain() : [];
  const d0 = dom[0];
  const d1 = dom[dom.length - 1];
  const paint = v => {
    if (standardize === 'none' || !Number.isFinite(d0) || !Number.isFinite(d1) || vMax === vMin) return colorScale(v);
    return colorScale(d0 + (v - vMin) / (vMax - vMin) * (d1 - d0));
  };
  const cells = svg.append('g').attr('class', 'ig-cm-cells');
  const gap = Math.max(0, Math.min(Number(cellGap) || 0, cellW / 3, cellH / 3));
  rows.order.forEach((r, y) => {
    cols.order.forEach((c, x) => {
      const v = shown[r][c];
      const g = cells.append('g').attr('class', 'ig-cm-cell').attr('data-row', rowNames[r]).attr('data-column', colNames[c]);
      g.append('rect').attr('x', gridLeft + x * cellW + gap / 2).attr('y', gridTop + y * cellH + gap / 2).attr('width', Math.max(0, cellW - gap)).attr('height', Math.max(0, cellH - gap)).attr('fill', Number.isFinite(v) ? paint(v) : '#f1f1f1');
      if (showValues && Number.isFinite(matrix[r][c]) && cellW > 18 && cellH > 10) {
        const fill = Number.isFinite(v) ? paint(v) : '#f1f1f1';
        g.append('text').attr('class', 'ig-cm-value').styles(styles.labelSecondary).attr('x', gridLeft + (x + 0.5) * cellW).attr('y', gridTop + (y + 0.5) * cellH).attr('text-anchor', 'middle').attr('dominant-baseline', 'middle').attr('fill', d3.lab(fill).l < 55 ? '#ffffff' : '#1b1f27').text(matrix[r][c].toFixed(Math.max(0, Math.min(6, Math.round(Number(decimals)) || 0))));
      }
    });
  });

  // names: rows at the right of the grid, columns under it
  const rowLabels = svg.append('g').attr('class', 'ig-cm-row-labels');
  rows.order.forEach((r, y) => {
    rowLabels.append('text').attr('class', 'ig-cm-row-label').styles(styles.labelPrimary).attr('x', gridLeft + gridWidth + 6).attr('y', gridTop + (y + 0.5) * cellH).attr('dominant-baseline', 'middle').text(String(rowNames[r]));
  });
  const colLabels = svg.append('g').attr('class', 'ig-cm-column-labels');
  const turn = cellW < colLabelRoom * 0.4 || d3.max(colNames, c => textWidth$1(c)) > cellW - 2;
  cols.order.forEach((c, x) => {
    const cx = gridLeft + (x + 0.5) * cellW;
    const cy = gridTop + gridHeight + 6;
    const t = colLabels.append('text').attr('class', 'ig-cm-column-label').styles(styles.labelPrimary).text(String(colNames[c]));
    if (turn) t.attr('transform', `translate(${cx},${cy}) rotate(-90)`).attr('text-anchor', 'end').attr('dominant-baseline', 'middle');else t.attr('x', cx).attr('y', cy + 8).attr('text-anchor', 'middle');
  });

  // dendrograms: the root at the outer side, the leaves touching the grid
  const stroke = p => p.attr('fill', 'none').attr('stroke', '#5b6471').attr('stroke-width', 1.1);
  if (rows.Z.length) {
    const segs = dendrogramSegments(rows.Z);
    const hmax = d3.max(segs, s => s.h) || 1;
    const X = h => leftDend - h / hmax * leftDend;
    const Y = pos => gridTop + (pos + 0.5) * cellH;
    const g = svg.append('g').attr('class', 'ig-cm-row-tree');
    segs.forEach(s => {
      stroke(g.append('path').attr('d', `M${X(s.a.h)},${Y(s.a.pos)}H${X(s.h)}V${Y(s.b.pos)}H${X(s.b.h)}`));
    });
  }
  if (cols.Z.length) {
    const segs = dendrogramSegments(cols.Z);
    const hmax = d3.max(segs, s => s.h) || 1;
    const Y = h => topDend - h / hmax * topDend;
    const X = pos => gridLeft + (pos + 0.5) * cellW;
    const g = svg.append('g').attr('class', 'ig-cm-column-tree');
    segs.forEach(s => {
      stroke(g.append('path').attr('d', `M${X(s.a.pos)},${Y(s.a.h)}V${Y(s.h)}H${X(s.b.pos)}V${Y(s.b.h)}`));
    });
  }
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    // a standardized matrix has its own range: the legend shows it
    const legendScale = standardize !== 'none' && colorScale.copy && dom.length === 2 && Number.isFinite(vMin) ? colorScale.copy().domain([vMin, vMax]) : colorScale;
    chartLegend.addColor(standardize !== 'none' ? `${mapping.color.value} (z)` : mapping.color.value, legendScale);
    legendLayer.call(chartLegend);
  }
}

// BioChartist: options of the heat map with dendrograms
const visualOptions$c = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 20,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 20,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 20,
    group: 'artboard'
  },
  clusterRows: {
    type: 'boolean',
    label: 'Group the rows by similarity',
    default: true,
    group: 'chart'
  },
  clusterColumns: {
    type: 'boolean',
    label: 'Group the columns by similarity',
    default: true,
    group: 'chart'
  },
  metric: {
    type: 'text',
    label: 'Distance',
    group: 'chart',
    options: [{
      label: 'Euclidean',
      value: 'euclidean'
    }, {
      label: 'Manhattan',
      value: 'cityblock'
    }, {
      label: 'Bray-Curtis',
      value: 'braycurtis'
    }, {
      label: 'Correlation (1 - r)',
      value: 'correlation'
    }],
    default: 'euclidean'
  },
  method: {
    type: 'text',
    label: 'Linkage',
    group: 'chart',
    options: [{
      label: 'Average (UPGMA)',
      value: 'average'
    }, {
      label: 'Complete',
      value: 'complete'
    }, {
      label: 'Single',
      value: 'single'
    }, {
      label: 'Ward (Euclidean only)',
      value: 'ward'
    }],
    default: 'average'
  },
  standardize: {
    type: 'text',
    label: 'Standardize (z score)',
    group: 'chart',
    options: [{
      label: 'No',
      value: 'none'
    }, {
      label: 'Each row',
      value: 'rows'
    }, {
      label: 'Each column',
      value: 'columns'
    }],
    default: 'none'
  },
  dendrogramSize: {
    type: 'number',
    label: 'Size of the dendrograms (px)',
    default: 70,
    group: 'chart'
  },
  showValues: {
    type: 'boolean',
    label: 'Write the values in the cells',
    default: false,
    group: 'labels'
  },
  decimals: {
    type: 'number',
    label: 'Decimals of the numbers',
    default: 1,
    group: 'labels',
    disabled: {
      showValues: false
    }
  },
  cellGap: {
    type: 'number',
    label: 'Gap between cells (px)',
    default: 1,
    group: 'chart'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: true,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'sequential',
      interpolator: 'interpolateBlues'
    },
    group: 'colors'
  }
};

var clustermap = {
  metadata: metadata$c,
  dimensions: dimensions$b,
  mapData: mapData$b,
  render: render$c,
  visualOptions: visualOptions$c,
  styles
};

var img$n = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cpath d='M8 8v40h40' fill='none' stroke='%2306c26c' stroke-width='1'/%3e %3cg fill='%2395e5c0'%3e %3crect x='11' y='36' width='6' height='12'/%3e %3crect x='29' y='14' width='6' height='34'/%3e %3crect x='41' y='38' width='6' height='10'/%3e %3c/g%3e %3cg fill='%2306c26c'%3e %3crect x='17' y='26' width='6' height='22'/%3e %3crect x='23' y='18' width='6' height='30'/%3e %3crect x='35' y='28' width='6' height='20'/%3e %3c/g%3e%3c/svg%3e";

var img$m = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3crect x='28' y='134' width='22' height='10' rx='1.5' fill='%23136E86'/%3e%3crect x='52' y='122' width='22' height='22' rx='1.5' fill='%23136E86'/%3e%3crect x='76' y='100' width='22' height='44' rx='1.5' fill='%23136E86'/%3e%3crect x='100' y='70' width='22' height='74' rx='1.5' fill='%23136E86'/%3e%3crect x='124' y='36' width='22' height='108' rx='1.5' fill='%23136E86'/%3e%3crect x='148' y='24' width='22' height='120' rx='1.5' fill='%23136E86'/%3e%3crect x='172' y='46' width='22' height='98' rx='1.5' fill='%23136E86'/%3e%3crect x='196' y='78' width='22' height='66' rx='1.5' fill='%23136E86'/%3e%3crect x='220' y='106' width='22' height='38' rx='1.5' fill='%23136E86'/%3e%3crect x='244' y='124' width='22' height='20' rx='1.5' fill='%23136E86'/%3e%3crect x='268' y='136' width='22' height='8' rx='1.5' fill='%23136E86'/%3e%3c/svg%3e";

// BioChartist: how the values of a measurement are distributed, in bins
const metadata$b = {
  name: 'Histogram',
  id: 'igraphs.histogram',
  thumbnail: img$m,
  icon: img$n,
  categories: ['distributions'],
  description: 'The distribution of a measurement: values are grouped in intervals (bins) and each bar shows how many fall in it, or their proportion or density. Groups can be stacked or overlapped, with an optional density curve.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$a = [{
  id: 'value',
  name: 'Values',
  validTypes: ['number'],
  required: true
}, {
  id: 'group',
  name: 'Groups',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}];

// one row per measurement; the bins are worked out in the render, which knows the options
const mapData$a = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  'group' in mapping ? null : mapping.group = {
    value: undefined
  };
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  const results = [];
  d3.rollups(data, v => {
    const color = mapping.color.value ? colorAggregator(v.map(e => e[mapping.color.value])) : v[0][mapping.group.value];
    v.forEach(d => {
      results.push({
        value: d[mapping.value.value],
        group: d[mapping.group.value],
        color
      });
    });
  }, d => d[mapping.group.value]);
  return results;
};

// BioChartist: histogram of one measurement, one set of bars per group

// edges of the bins (from the first to the last) for the chosen way of setting them
function binEdges(values, [lo, hi], {
  binMethod,
  binCount,
  binWidth
}) {
  if (binMethod === 'width' && binWidth > 0) {
    const start = Math.floor(lo / binWidth) * binWidth;
    const edges = [];
    for (let x = start; x < hi + binWidth * 0.999; x += binWidth) edges.push(+x.toFixed(10));
    if (edges.length < 2) edges.push(start + binWidth);
    return edges;
  }
  let n = binCount > 0 ? Math.round(binCount) : d3.thresholdFreedmanDiaconis(values, lo, hi);
  if (!(n >= 1)) n = d3.thresholdSturges(values);
  n = Math.max(1, Math.min(200, n));
  // nice edges: ticks over the range, widened to cover it
  const edges = d3.ticks(lo, hi, n);
  if (edges.length < 2) return [lo, hi === lo ? lo + 1 : hi];
  const step = edges[1] - edges[0];
  while (edges[0] > lo) edges.unshift(+(edges[0] - step).toFixed(10));
  while (edges[edges.length - 1] < hi) edges.push(+(edges[edges.length - 1] + step).toFixed(10));
  return edges;
}

// Gaussian kernel density with Silverman's bandwidth
function density(values) {
  const sorted = values.slice().sort(d3.ascending);
  const sd = d3.deviation(sorted) || 0;
  const iqr = d3.quantile(sorted, 0.75) - d3.quantile(sorted, 0.25);
  const spread = Math.min(sd || iqr / 1.34, iqr / 1.34 || sd) || sd || 1;
  const h = Math.max(1e-9, 1.06 * spread * Math.pow(sorted.length, -0.2));
  return x => d3.sum(sorted, v => Math.exp(-0.5 * Math.pow((x - v) / h, 2))) / (sorted.length * h * Math.sqrt(2 * Math.PI));
}
function render$b(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    binMethod,
    binCount,
    binWidth,
    yMeasure,
    groupLayout,
    barPadding,
    showDensity,
    curveWidth,
    showCounts,
    xManual,
    refShow,
    refValue,
    refLabel,
    xMin,
    xMax,
    yManual,
    yMin,
    yMax,
    showLegend,
    legendWidth,
    colorScale
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', `translate(${margin.left},${margin.top})`).attr('id', 'viz');
  const numeric = data.filter(d => Number.isFinite(+d.value) && d.value !== null && d.value !== '');
  const groups = d3.groups(numeric, d => d.group).map(([name, rows]) => ({
    name,
    color: rows[0].color,
    values: rows.map(d => +d.value)
  }));
  const all = numeric.map(d => +d.value);
  if (!all.length) return;
  const manual = xManual && Number.isFinite(xMin) && Number.isFinite(xMax) && xMin !== xMax;
  const range = manual ? [Math.min(xMin, xMax), Math.max(xMin, xMax)] : d3.extent(all);
  const edges = binEdges(all, range, {
    binMethod,
    binCount,
    binWidth
  });
  // the bins keep whole widths, so the last ones can reach past a range typed by hand: they stop at its
  // ends, and only the values inside them are counted
  const bins = edges.slice(0, -1).map((x0, i) => ({
    x0: manual ? Math.max(x0, range[0]) : x0,
    x1: manual ? Math.min(edges[i + 1], range[1]) : edges[i + 1]
  })).filter(b => b.x1 > b.x0);

  // per group: how many values in each bin, as count, proportion or density
  groups.forEach(g => {
    g.n = g.values.length;
    g.bars = bins.map((b, i) => {
      const last = i === bins.length - 1;
      const count = g.values.filter(v => v >= b.x0 && (v < b.x1 || last && v <= b.x1)).length;
      const value = yMeasure === 'proportion' ? count / g.n : yMeasure === 'density' ? count / (g.n * (b.x1 - b.x0)) : count;
      return {
        x0: b.x0,
        x1: b.x1,
        count,
        value
      };
    });
  });
  const stacked = groupLayout === 'stacked' && groups.length > 1;
  if (stacked) {
    bins.forEach((_, i) => {
      let base = 0;
      groups.forEach(g => {
        g.bars[i].y0 = base;
        base += g.bars[i].value;
        g.bars[i].y1 = base;
      });
    });
  } else {
    groups.forEach(g => g.bars.forEach(b => (b.y0 = 0, b.y1 = b.value)));
  }

  // density curves, drawn in the units of the bars
  const meanWidth = (edges[edges.length - 1] - edges[0]) / bins.length;
  const xs = d3.range(0, 161).map(k => edges[0] + (edges[edges.length - 1] - edges[0]) * k / 160);
  if (showDensity) {
    groups.forEach(g => {
      const pdf = g.values.length > 1 ? density(g.values) : () => 0;
      const scale = yMeasure === 'count' ? g.n * meanWidth : yMeasure === 'proportion' ? meanWidth : 1;
      g.curve = xs.map(x => ({
        x,
        y: pdf(x) * scale
      }));
    });
  }
  const top = d3.max(groups, g => d3.max(g.bars, b => b.y1)) || 1;
  const curveTop = showDensity ? d3.max(groups, g => d3.max(g.curve, p => p.y)) || 0 : 0;
  const xScale = d3.scaleLinear().domain([bins[0].x0, bins[bins.length - 1].x1]).range([0, chartWidth]);
  // a range typed by hand cuts the bars and the curves at its ends
  const yRange = manualRange(yManual, yMin, yMax);
  const yScale = d3.scaleLinear().domain(yRange || [0, Math.max(top, curveTop) * 1.05]).range([chartHeight, 0]);
  if (yRange) yScale.clamp(true);else yScale.nice();
  svg.append('g').attr('id', 'y axis').call(d3.axisLeft(yScale).ticks(6)).append('text').attr('class', 'ig-hist-ylabel').attr('data-measure', yMeasure).styles(styles.axisLabel).attr('x', 0).attr('y', -10).attr('text-anchor', 'start').text(yMeasure === 'proportion' ? 'Proportion' : yMeasure === 'density' ? 'Density' : 'Count');
  if (refShow) {
    drawRefLine(svg, {
      scale: xScale,
      value: refValue,
      label: refLabel,
      length: chartHeight,
      styles,
      horizontal: true
    });
  }
  svg.append('g').attr('id', 'x axis').attr('transform', `translate(0,${chartHeight})`).call(d3.axisBottom(xScale).ticks(Math.max(2, Math.min(10, Math.floor(chartWidth / 70))))).append('text').styles(styles.axisLabel).attr('x', chartWidth / 2).attr('y', 36).attr('text-anchor', 'middle').text(mapping.value.value);
  const clipId = 'ig-hist-clip-' + Math.random().toString(36).slice(2, 8);
  svg.append('clipPath').attr('id', clipId).append('rect').attr('x', -1).attr('y', -1).attr('width', chartWidth + 2).attr('height', chartHeight + 2);
  const layer = svg.append('g').attr('id', 'bars').attr('clip-path', `url(#${clipId})`);
  const pad = Math.max(0, barPadding);
  const slot = groupLayout === 'dodge' ? groups.length : 1;
  groups.forEach((g, gi) => {
    const color = colorScale(g.color);
    const group = layer.append('g').attr('class', 'ig-hist-group');
    g.bars.forEach(b => {
      const full = Math.max(0, xScale(b.x1) - xScale(b.x0) - pad);
      const w = full / (groupLayout === 'dodge' ? slot : 1);
      const x = xScale(b.x0) + pad / 2 + (groupLayout === 'dodge' ? gi * w : 0);
      const y = yScale(b.y1);
      const h = Math.max(0, yScale(b.y0) - yScale(b.y1));
      // a group with nothing in this bin draws no bar: an empty one would count as stacked
      if (h <= 0) return;
      group.append('rect').attr('class', 'ig-bar-mark').attr('x', x).attr('y', y).attr('width', w).attr('height', h).attr('fill', color);
    });
    if (showDensity) {
      group.append('path').attr('class', 'ig-hist-curve').attr('d', d3.line().curve(d3.curveBasis).x(p => xScale(p.x)).y(p => yScale(p.y))(g.curve)).attr('fill', 'none').attr('stroke', d3.color(color) ? d3.color(color).darker(0.6).formatHex() : color).attr('stroke-width', curveWidth);
    }
  });
  if (showCounts) {
    const labels = svg.append('g').attr('id', 'labels');
    groups.forEach((g, gi) => {
      g.bars.forEach(b => {
        if (!b.count) return;
        const full = Math.max(0, xScale(b.x1) - xScale(b.x0) - pad);
        const w = full / (groupLayout === 'dodge' ? slot : 1);
        const x = xScale(b.x0) + pad / 2 + (groupLayout === 'dodge' ? gi * w : 0) + w / 2;
        labels.append('text').attr('class', 'ig-hist-count').styles(styles.labelSecondary).attr('x', x).attr('y', yScale(b.y1) - 3).attr('text-anchor', 'middle').text(b.count);
      });
    });
  }
  if (showLegend && groups.length > 1) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    const name = mapping.color.value || mapping.group.value;
    if (name) chartLegend.addColor(name, colorScale);
    legendLayer.call(chartLegend);
  }
}

// BioChartist: options of the histogram
const visualOptions$b = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 30,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 20,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 55,
    group: 'artboard'
  },
  binMethod: {
    type: 'text',
    label: 'Set the bins by',
    group: 'chart',
    options: [{
      label: 'Number of bins',
      value: 'count'
    }, {
      label: 'Bin width',
      value: 'width'
    }],
    default: 'count'
  },
  binCount: {
    type: 'number',
    label: 'Number of bins (0 = automatic)',
    default: 0,
    min: 0,
    max: 200,
    group: 'chart',
    disabled: {
      binMethod: 'width'
    }
  },
  binWidth: {
    type: 'number',
    label: 'Bin width',
    default: 5,
    min: 0,
    group: 'chart',
    disabled: {
      binMethod: 'count'
    }
  },
  yMeasure: {
    type: 'text',
    label: 'Bar height',
    group: 'chart',
    options: [{
      label: 'Count',
      value: 'count'
    }, {
      label: 'Proportion of the group',
      value: 'proportion'
    }, {
      label: 'Density',
      value: 'density'
    }],
    default: 'count'
  },
  groupLayout: {
    type: 'text',
    label: 'Groups',
    group: 'chart',
    options: [{
      label: 'Stacked',
      value: 'stacked'
    }, {
      label: 'Overlapped',
      value: 'overlap'
    }, {
      label: 'Side by side',
      value: 'dodge'
    }],
    default: 'stacked'
  },
  barPadding: {
    type: 'number',
    label: 'Gap between bars',
    default: 1,
    min: 0,
    group: 'chart'
  },
  showDensity: {
    type: 'boolean',
    label: 'Show a density curve',
    default: false,
    group: 'chart'
  },
  curveWidth: {
    type: 'number',
    label: 'Curve width',
    default: 2,
    group: 'chart',
    disabled: {
      showDensity: false
    }
  },
  showCounts: {
    type: 'boolean',
    label: 'Show the numbers over the bars',
    default: false,
    group: 'labels'
  },
  ...refOptions,
  xManual: {
    type: 'boolean',
    label: 'Set X range manually',
    default: false,
    group: 'chart'
  },
  xMin: {
    type: 'number',
    label: 'X minimum',
    default: 0,
    group: 'chart',
    disabled: {
      xManual: false
    }
  },
  xMax: {
    type: 'number',
    label: 'X maximum',
    default: 100,
    group: 'chart',
    disabled: {
      xManual: false
    }
  },
  yManual: {
    type: 'boolean',
    label: 'Set Y range manually',
    default: false,
    group: 'chart'
  },
  yMin: {
    type: 'number',
    label: 'Y minimum',
    default: 0,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  yMax: {
    type: 'number',
    label: 'Y maximum',
    default: 100,
    group: 'chart',
    disabled: {
      yManual: false
    }
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var histogram = {
  metadata: metadata$b,
  dimensions: dimensions$a,
  mapData: mapData$a,
  render: render$b,
  visualOptions: visualOptions$b,
  styles
};

var img$l = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cpath d='M20 8V50M36 8V50M6 36H50' stroke='%23a5a5a5' stroke-width='1.5' stroke-dasharray='3 2' fill='none'/%3e %3cg fill='%23a5a5a5'%3e%3ccircle cx='28' cy='46' r='2.2'/%3e%3ccircle cx='24' cy='42' r='2.2'/%3e%3ccircle cx='32' cy='43' r='2.2'/%3e%3ccircle cx='17' cy='45' r='2.2'/%3e%3ccircle cx='39' cy='46' r='2.2'/%3e%3c/g%3e %3cg fill='%2306c26c'%3e%3ccircle cx='40' cy='28' r='2.6'/%3e%3ccircle cx='45' cy='19' r='2.6'/%3e%3ccircle cx='48' cy='11' r='2.6'/%3e%3ccircle cx='40' cy='15' r='2.6'/%3e%3c/g%3e %3cg fill='%236b6b6b'%3e%3ccircle cx='16' cy='29' r='2.6'/%3e%3ccircle cx='12' cy='22' r='2.6'/%3e%3ccircle cx='8' cy='14' r='2.6'/%3e%3c/g%3e%3c/svg%3e";

var img$k = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3ccircle cx='165.3' cy='131.1' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='151.7' cy='127.9' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='158.2' cy='128.1' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='213.3' cy='123.6' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='231.1' cy='125.1' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='73.2' cy='134.6' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='149.9' cy='124.6' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='172.2' cy='122.2' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='177' cy='121' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='142' cy='130.5' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='151.2' cy='127.4' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='200.5' cy='100.8' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='163.3' cy='133.4' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='150.8' cy='121.9' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='149.8' cy='127.6' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='173.7' cy='118' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='197' cy='102.9' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='167.6' cy='123.9' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='142.3' cy='121.2' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='154.1' cy='134.4' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='187.4' cy='119.2' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='215.2' cy='97.2' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='189.8' cy='120' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='166.7' cy='127.6' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='159' cy='132.2' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='155.3' cy='135.3' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='136.3' cy='108.9' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='120' cy='117.1' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='153.5' cy='131.4' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='217.6' cy='86.4' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='150' cy='121' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='148.8' cy='131' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='191.5' cy='116.6' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='123.1' cy='115' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='125.5' cy='128.2' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='99.2' cy='69.2' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='120.1' cy='116.3' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='105' cy='115.2' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='187' cy='126.4' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='246.1' cy='26.1' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='182.3' cy='133.8' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='143.6' cy='126.2' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='212.5' cy='126.2' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='122.1' cy='104.2' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='152.7' cy='120.8' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='178.5' cy='129.3' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='209.2' cy='119.1' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='116.2' cy='103.3' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='114.7' cy='108.1' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='190.9' cy='122.8' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='235.1' cy='80.4' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='124.1' cy='62' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='212.9' cy='93.8' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='138.6' cy='128.7' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='152.4' cy='114.8' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='149' cy='122.5' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='167.9' cy='123.8' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='125.6' cy='102.3' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='125.1' cy='125.1' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='165.9' cy='123.3' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='199.6' cy='116.3' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='127.6' cy='116.3' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='135.9' cy='116.6' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='188.2' cy='124.2' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='177.9' cy='120.5' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='138.6' cy='119.6' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='130.1' cy='100.7' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='129.9' cy='121.4' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='106.7' cy='61.6' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='222.5' cy='119.2' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='162.1' cy='130.6' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='137.8' cy='98.2' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='165.7' cy='127' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='169.1' cy='131.6' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='189' cy='105.3' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='122' cy='109' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='170.6' cy='114' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='124.7' cy='115' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='176.9' cy='132.1' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='145.9' cy='132.7' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='171.4' cy='127.7' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='189.1' cy='103.6' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='255.7' cy='70.1' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='115.1' cy='72.1' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='99.8' cy='77.9' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='150' cy='121.4' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='110.8' cy='106' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='164.1' cy='131.9' r='3.2' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='201.1' cy='101.8' r='3.2' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='100.1' cy='94.1' r='3.2' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cline x1='124' y1='16' x2='124' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-dasharray='5 4'/%3e%3cline x1='196' y1='16' x2='196' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-dasharray='5 4'/%3e%3cline x1='24' y1='106' x2='296' y2='106' stroke='%237F909E' stroke-width='1.5' stroke-dasharray='5 4'/%3e%3c/svg%3e";

// BioChartist: volcano plot of effect sizes against their p-values
const metadata$a = {
  name: 'Volcano plot',
  id: 'igraphs.volcano',
  thumbnail: img$k,
  icon: img$l,
  categories: ['correlations'],
  description: 'One point per feature (a gene, a species, a metabolite): the effect size (usually a log2 fold change) against -log10 of its p-value, colored by direction when it passes both thresholds, with the strongest ones labelled. For p-values you have already computed (corrected for multiple tests if needed).',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$9 = [{
  id: 'effect',
  name: 'Effect (log2 fold change)',
  validTypes: ['number'],
  required: true
}, {
  id: 'pvalue',
  name: 'P-value',
  validTypes: ['number'],
  required: true
}, {
  id: 'label',
  name: 'Point labels',
  validTypes: ['number', 'date', 'string'],
  required: false
}];

// one point per row: the classes depend on the thresholds, so the render assigns them
const mapData$9 = function (data, mapping) {
  'label' in mapping ? null : mapping.label = {
    value: undefined
  };
  return data.map(d => ({
    effect: d[mapping.effect.value],
    p: d[mapping.pvalue.value],
    label: mapping.label.value ? d[mapping.label.value] : undefined
  }));
};

// BioChartist: the frame shared by the statistical charts: background, plot group, titled axes and legend.

/** The color dimension shared by the grouped charts. */
const colorDimension = {
  id: 'color',
  name: 'Color',
  operation: 'get',
  validTypes: ['number', 'string', 'date'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
};

/**
 * The color of one row: the color variable, else its group, else a single shared one.
 * @returns {(row) => any}
 */
function rowColor(mapping, dataTypes, dimensions) {
  const aggregate = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  return d => {
    if (mapping.color && mapping.color.value) return aggregate([d[mapping.color.value]]);
    return mapping.group && mapping.group.value ? d[mapping.group.value] : 'points';
  };
}
function frame(svgNode, visualOptions) {
  const {
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    showLegend,
    legendWidth
  } = visualOptions;
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', `translate(${marginLeft},${marginTop})`).attr('id', 'viz');
  return {
    svg,
    chartWidth: width - marginLeft - marginRight,
    chartHeight: height - marginTop - marginBottom
  };
}

/**
 * Left and bottom axes of a plot spanned by the ranges of the two scales.
 * @returns the two title texts, so a chart can tag them for translation
 */
function axes(svg, {
  xScale,
  yScale,
  xTitle,
  yTitle,
  styles
}) {
  const [x0, x1] = xScale.range();
  const [bottom, top] = yScale.range();
  const y = svg.append('g').attr('id', 'y axis').attr('transform', `translate(${x0},0)`).call(d3.axisLeft(yScale)).append('text').styles(styles.axisLabel).attr('x', 0).attr('y', top - 10).attr('text-anchor', 'start').text(yTitle);
  const x = svg.append('g').attr('id', 'x axis').attr('transform', `translate(0,${bottom})`).call(d3.axisBottom(xScale)).append('text').styles(styles.axisLabel).attr('x', (x0 + x1) / 2).attr('y', 34).attr('text-anchor', 'middle').text(xTitle);
  return {
    x,
    y
  };
}

/** The color legend at the right of the artboard. */
function colorLegend(svgNode, visualOptions, name, colorScale) {
  const {
    width,
    marginTop,
    showLegend,
    legendWidth
  } = visualOptions;
  if (!showLegend || !name) return;
  const layer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
  const chartLegend = legend().legendWidth(legendWidth);
  chartLegend.addColor(name, colorScale);
  layer.call(chartLegend);
}

/** The margins every one of these charts has. */
const frameOptions = ({
  top = 30,
  right = 20,
  bottom = 50,
  left = 55
} = {}) => ({
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: top,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: right,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: bottom,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: left,
    group: 'artboard'
  }
});
const legendOptions = {
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  }
};
const colorScaleOption = {
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

/** A number the user may have left empty. */
const sized = (value, fallback) => Number.isFinite(value) ? value : fallback;

/** A cell as a number; empty cells are not zeros. */
const toNumber = v => v === null || v === undefined || v === '' ? NaN : Number(v);

// BioChartist: the points of a volcano plot and their class.

/**
 * @param rows            [{effect, p, label}]
 * @param effectThreshold smallest absolute effect that counts
 * @param pThreshold      largest p-value that counts
 * @param logged          the p column already holds -log10(p)
 * @returns [{effect, y, label, kind: 'up'|'down'|'ns'}]; a p of 0 is drawn at a tenth of the
 *   smallest positive p, and rows without a usable effect or p are left out
 */
function volcanoPoints(rows, {
  effectThreshold = 1,
  pThreshold = 0.05,
  logged = false
} = {}) {
  const clean = rows.map(d => ({
    effect: toNumber(d.effect),
    v: toNumber(d.p),
    label: d.label
  })).filter(d => Number.isFinite(d.effect) && Number.isFinite(d.v) && d.v >= 0 && (logged || d.v <= 1));
  const smallest = clean.reduce((a, d) => d.v > 0 && d.v < a ? d.v : a, 1);
  const cut = -Math.log10(pThreshold);
  const size = Math.abs(effectThreshold) || 0;
  return clean.map(d => {
    const y = logged ? d.v : -Math.log10(d.v > 0 ? d.v : smallest / 10);
    const significant = y >= cut - 1e-12 && Math.abs(d.effect) >= size && d.effect !== 0;
    return {
      effect: d.effect,
      y,
      label: d.label,
      kind: significant ? d.effect > 0 ? 'up' : 'down' : 'ns'
    };
  });
}

/** The significant points that deserve a name: smallest p first, then largest effect. */
const topPoints = (points, n) => points.filter(d => d.kind !== 'ns' && d.label !== undefined && d.label !== null && d.label !== '').sort((a, b) => b.y - a.y || Math.abs(b.effect) - Math.abs(a.effect)).slice(0, Math.max(0, Math.round(n) || 0));

// BioChartist: volcano plot

function render$a(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    effectThreshold,
    pThreshold,
    pIsLogged,
    showThresholds,
    showCounts,
    labelTop,
    dotsDiameter,
    pointsOpacity,
    upColor,
    downColor,
    otherColor,
    xTitle,
    yTitle
  } = visualOptions;
  const size = Math.abs(sized(effectThreshold, 1));
  const alpha = pThreshold > 0 && pThreshold <= 1 ? pThreshold : 0.05;
  const points = volcanoPoints(data, {
    effectThreshold: size,
    pThreshold: alpha,
    logged: pIsLogged
  });
  const {
    svg,
    chartWidth,
    chartHeight
  } = frame(svgNode, visualOptions);

  // symmetric around zero, so increases and decreases compare at a glance
  const reach = Math.max(d3.max(points, d => Math.abs(d.effect)) || 1, size) * 1.08;
  const cut = -Math.log10(alpha);
  const xScale = d3.scaleLinear().domain([-reach, reach]).range([0, chartWidth]);
  const yScale = d3.scaleLinear().domain([0, Math.max(d3.max(points, d => d.y) || 1, cut) * 1.08]).range([chartHeight, 0]);
  const pName = String(mapping.pvalue.value);
  axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || String(mapping.effect.value),
    yTitle: yTitle || (pIsLogged ? pName : `−log10(${pName})`)
  });
  if (showThresholds) {
    const lines = svg.append('g').attr('class', 'ig-volcano-thresholds').attr('stroke', '#777').attr('stroke-dasharray', '4 3');
    lines.append('line').attr('x1', 0).attr('x2', chartWidth).attr('y1', yScale(cut)).attr('y2', yScale(cut));
    (size > 0 ? [-size, size] : [0]).forEach(v => lines.append('line').attr('x1', xScale(v)).attr('x2', xScale(v)).attr('y1', 0).attr('y2', chartHeight));
  }
  const colors = {
    up: upColor,
    down: downColor,
    ns: otherColor
  };
  // the significant points go over the rest; their colors are chosen here, not by the palette
  const layer = svg.append('g').attr('class', 'ig-volcano-points ig-fixed-color');
  ['ns', 'down', 'up'].forEach(kind => {
    layer.append('g').selectAll('circle').data(points.filter(d => d.kind === kind)).join('circle').attr('class', `ig-volcano-point ig-volcano-${kind}`).attr('cx', d => xScale(d.effect)).attr('cy', d => yScale(d.y)).attr('r', Math.max(1, dotsDiameter / 2)).attr('fill', colors[kind]).attr('fill-opacity', pointsOpacity);
  });
  const count = kind => points.filter(d => d.kind === kind).length;
  if (showCounts) {
    [['down', '↓', 4, 'start', downColor], ['up', '↑', chartWidth - 2, 'end', upColor]].forEach(([kind, arrow, x, anchor, color]) => {
      svg.append('text').attr('class', `ig-volcano-count ig-volcano-count-${kind}`).styles(styles.labelPrimary).style('font-weight', 'bold').style('fill', color).attr('x', x).attr('y', 12).attr('text-anchor', anchor).text(`${arrow} ${count(kind)}`);
    });
  }
  if (mapping.label.value) {
    // boxes already taken: the two counters and each name written so far
    const placed = showCounts ? [{
      x0: 0,
      y0: 0,
      w: 44
    }, {
      x0: chartWidth - 44,
      y0: 0,
      w: 44
    }] : [];
    const names = svg.append('g').attr('class', 'ig-volcano-labels');
    topPoints(points, labelTop).forEach(d => {
      const text = String(d.label);
      const w = text.length * 6.2;
      const x = xScale(d.effect);
      const y = yScale(d.y);
      const off = dotsDiameter / 2 + 3;
      // beside the point, away from the center first; then higher or lower; skipped if all collide
      const out = d.effect >= 0 ? 1 : -1;
      const spot = [[out, 3], [-out, 3], [out, -8], [out, 14], [-out, -8], [-out, 14]].map(([side, dy]) => ({
        side,
        x0: side > 0 ? x + off : x - off - w,
        y0: y + dy - 9
      })).find(b => b.x0 >= 0 && b.x0 + w <= chartWidth && placed.every(p => b.x0 > p.x0 + p.w || b.x0 + w < p.x0 || b.y0 > p.y0 + 11 || b.y0 + 11 < p.y0));
      if (!spot) return;
      placed.push({
        x0: spot.x0,
        y0: spot.y0,
        w
      });
      names.append('text').attr('class', 'ig-volcano-label').styles(styles.labelSecondary).attr('x', spot.side > 0 ? x + off : x - off).attr('y', spot.y0 + 9).attr('text-anchor', spot.side > 0 ? 'start' : 'end').text(text);
    });
  }
}

// BioChartist: options of the volcano plot
const visualOptions$a = {
  ...frameOptions(),
  effectThreshold: {
    type: 'number',
    label: 'Effect threshold (absolute value)',
    default: 1,
    group: 'chart'
  },
  pThreshold: {
    type: 'number',
    label: 'P-value threshold',
    default: 0.05,
    group: 'chart'
  },
  pIsLogged: {
    type: 'boolean',
    label: 'The p column is already -log10(p)',
    default: false,
    group: 'chart'
  },
  showThresholds: {
    type: 'boolean',
    label: 'Show the threshold lines',
    default: true,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Diameter of points',
    default: 6,
    group: 'chart'
  },
  pointsOpacity: {
    type: 'number',
    label: 'Opacity of points',
    default: 0.8,
    group: 'chart'
  },
  labelTop: {
    type: 'number',
    label: 'Names of the strongest points (how many)',
    default: 10,
    group: 'labels',
    requiredDimensions: ['label']
  },
  showCounts: {
    type: 'boolean',
    label: 'Write how many go up and down',
    default: true,
    group: 'labels'
  },
  xTitle: {
    type: 'text',
    label: 'X axis title',
    default: '',
    group: 'labels'
  },
  yTitle: {
    type: 'text',
    label: 'Y axis title',
    default: '',
    group: 'labels'
  },
  upColor: {
    type: 'color',
    label: 'Color of the increases',
    default: '#E4694B',
    group: 'colors'
  },
  downColor: {
    type: 'color',
    label: 'Color of the decreases',
    default: '#136E86',
    group: 'colors'
  },
  otherColor: {
    type: 'color',
    label: 'Color of the other points',
    default: '#B8C2CB',
    group: 'colors'
  }
};

var volcano = {
  metadata: metadata$a,
  dimensions: dimensions$9,
  mapData: mapData$9,
  render: render$a,
  visualOptions: visualOptions$a,
  styles
};

var img$j = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cpath d='M6 28H50' stroke='%236b6b6b' stroke-width='2'/%3e %3cpath d='M6 11H50M6 45H50' stroke='%23a5a5a5' stroke-width='2' stroke-dasharray='5 3'/%3e %3cg fill='%2306c26c'%3e%3ccircle cx='11' cy='26' r='2.6'/%3e%3ccircle cx='17' cy='35' r='2.6'/%3e%3ccircle cx='21' cy='21' r='2.6'/%3e%3ccircle cx='26' cy='30' r='2.6'/%3e%3ccircle cx='30' cy='38' r='2.6'/%3e%3ccircle cx='33' cy='17' r='2.6'/%3e%3ccircle cx='38' cy='26' r='2.6'/%3e%3ccircle cx='42' cy='33' r='2.6'/%3e%3ccircle cx='46' cy='23' r='2.6'/%3e%3c/g%3e%3c/svg%3e";

var img$i = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cline x1='24' y1='74' x2='296' y2='74' stroke='%23E0633F' stroke-width='2.5' stroke-linecap='round'/%3e%3cline x1='24' y1='34' x2='296' y2='34' stroke='%231C3D57' stroke-width='2' stroke-dasharray='5 4'/%3e%3cline x1='24' y1='116' x2='296' y2='116' stroke='%231C3D57' stroke-width='2' stroke-dasharray='5 4'/%3e%3ccircle cx='86.5' cy='80.8' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='238.5' cy='68.3' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='102.1' cy='79.3' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='192.3' cy='60.3' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='107.2' cy='72.4' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='216.2' cy='62' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='168.7' cy='79.9' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='149.1' cy='77.6' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='203.3' cy='100.9' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='251.8' cy='40.6' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='158.6' cy='95.8' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='209.7' cy='105.1' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='157.3' cy='58.2' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='109.3' cy='93.9' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='176.6' cy='37.9' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='117.4' cy='80.5' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='178.8' cy='55.6' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='198.2' cy='83.6' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='264.8' cy='61.8' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='172.9' cy='91.3' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='261.9' cy='68' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='61.2' cy='63.1' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='275.9' cy='86.3' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='231.9' cy='61.3' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='271.5' cy='110.3' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='205.2' cy='66.7' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='225.7' cy='67.8' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='247.2' cy='36' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='173.9' cy='46' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='107.2' cy='82.9' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='237.9' cy='59.3' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='268.2' cy='84.9' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='90.5' cy='66.4' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='86.3' cy='98.5' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3c/svg%3e";

// BioChartist: agreement between two methods that measure the same thing
const metadata$9 = {
  name: 'Bland-Altman plot',
  id: 'igraphs.blandaltman',
  thumbnail: img$i,
  icon: img$j,
  categories: ['correlations'],
  description: 'Agreement between two measurements of the same items: their difference against their mean, with the mean difference (bias), the limits of agreement and their 95% confidence intervals.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$8 = [{
  id: 'methodA',
  name: 'First method (A)',
  validTypes: ['number'],
  required: true
}, {
  id: 'methodB',
  name: 'Second method (B)',
  validTypes: ['number'],
  required: true
}, {
  id: 'group',
  name: 'Groups',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'label',
  name: 'Point labels',
  validTypes: ['number', 'date', 'string'],
  required: false
}, colorDimension];

// one point per pair of measurements; the differences and their limits are computed in the render
const mapData$8 = function (data, mapping, dataTypes, dimensions) {
  ['group', 'label', 'color'].forEach(id => {
    id in mapping ? null : mapping[id] = {
      value: undefined
    };
  });
  const color = rowColor(mapping, dataTypes, dimensions);
  return data.map(d => ({
    a: d[mapping.methodA.value],
    b: d[mapping.methodB.value],
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    label: mapping.label.value ? d[mapping.label.value] : undefined,
    color: color(d)
  }));
};

// BioChartist: agreement between two measurements (Bland and Altman 1986, 1999).

/**
 * @param pairs   [{a, b}]
 * @param options percent: differences as a percentage of the mean of the pair
 *                k: half width of the limits of agreement in standard deviations
 * @returns {{points, n, bias, sd, upper, lower, ciBias, ciLimit}} points are the rows with their
 *   mean (x) and difference (y); the ci values are half widths of 95% intervals (NaN with n < 2)
 */
function blandAltman(pairs, {
  percent = false,
  k = 1.96
} = {}) {
  const points = pairs.map(d => {
    const a = toNumber(d.a);
    const b = toNumber(d.b);
    const x = (a + b) / 2;
    return {
      ...d,
      x,
      y: percent ? 100 * (a - b) / x : a - b
    };
  }).filter(d => Number.isFinite(d.x) && Number.isFinite(d.y));
  const s = summarize(points.map(d => d.y));
  const t = s.n > 1 ? tCritical95(s.n - 1) : NaN;
  return {
    points,
    n: s.n,
    bias: s.mean,
    sd: s.sd,
    upper: s.mean + k * s.sd,
    lower: s.mean - k * s.sd,
    ciBias: s.ci95,
    ciLimit: t * s.sd * Math.sqrt(1 / s.n + k * k / (2 * (s.n - 1)))
  };
}

// BioChartist: Bland-Altman plot

/** Digits that suit the spread of the differences. */
const decimalsFor = spread => {
  if (!(spread > 0)) return 2;
  return Math.max(0, Math.min(6, 2 - Math.floor(Math.log10(spread))));
};
function render$9(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    differenceKind,
    limitsK,
    showIntervals,
    showZeroLine,
    showValues,
    trendLine,
    trendBand,
    trendStats,
    dotsDiameter,
    pointsOpacity,
    showPointLabels,
    xTitle,
    yTitle,
    colorScale
  } = visualOptions;
  const percent = differenceKind === 'percent';
  const k = Math.abs(sized(limitsK, 1.96));
  const {
    points,
    n,
    bias,
    upper,
    lower,
    ciBias,
    ciLimit,
    sd
  } = blandAltman(data, {
    percent,
    k
  });
  const spread = n > 1;
  const {
    svg,
    chartWidth,
    chartHeight
  } = frame(svgNode, visualOptions);

  // room at the right for the value of each line
  const plotWidth = chartWidth - (showValues && spread ? 70 : 0);
  const reach = spread ? [lower - (showIntervals ? ciLimit : 0), upper + (showIntervals ? ciLimit : 0)] : [];
  const [y0, y1] = d3.extent([...points.map(d => d.y), ...reach, ...(showZeroLine ? [0] : [])].filter(Number.isFinite));
  const [x0, x1] = d3.extent(points, d => d.x);
  const pad = (a = 0, b = 1) => {
    const room = (b - a || Math.abs(a) || 1) * 0.06;
    return [a - room, b + room];
  };
  const xScale = d3.scaleLinear().domain(pad(x0, x1)).range([0, plotWidth]);
  const yScale = d3.scaleLinear().domain(pad(y0, y1)).range([chartHeight, 0]);
  const nameA = String(mapping.methodA.value);
  const nameB = String(mapping.methodB.value);
  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || `Mean of ${nameA} and ${nameB}`,
    yTitle: yTitle || (percent ? `Difference (${nameA} − ${nameB}), % of the mean` : `Difference (${nameA} − ${nameB})`)
  });
  // the default titles are tagged so the app can write them in its language
  if (!xTitle) titles.x.attr('class', 'ig-ba-xlabel').attr('data-a', nameA).attr('data-b', nameB);
  if (!yTitle) {
    titles.y.attr('class', 'ig-ba-ylabel').attr('data-a', nameA).attr('data-b', nameB).attr('data-percent', percent ? 1 : 0);
  }
  const lines = spread ? [{
    kind: 'upper',
    value: upper,
    half: ciLimit
  }, {
    kind: 'bias',
    value: bias,
    half: ciBias
  }, {
    kind: 'lower',
    value: lower,
    half: ciLimit
  }] : [];
  if (showIntervals) {
    const bands = svg.append('g').attr('class', 'ig-ba-intervals');
    lines.forEach(l => {
      bands.append('rect').attr('class', 'ig-ba-interval').attr('data-kind', l.kind).attr('x', 0).attr('width', plotWidth).attr('y', yScale(l.value + l.half)).attr('height', Math.max(0, yScale(l.value - l.half) - yScale(l.value + l.half))).attr('fill', '#808080').attr('fill-opacity', 0.14);
    });
  }
  if (showZeroLine) {
    svg.append('line').attr('class', 'ig-ba-zero').attr('x1', 0).attr('x2', plotWidth).attr('y1', yScale(0)).attr('y2', yScale(0)).attr('stroke', '#999999').attr('stroke-width', 1).attr('stroke-dasharray', '2 3');
  }
  const dec = decimalsFor(sd);
  const values = svg.append('g').attr('class', 'ig-ba-values');
  lines.forEach(l => {
    const y = yScale(l.value);
    svg.append('line').attr('class', `ig-ba-line ig-ba-${l.kind}`).attr('data-value', l.value).attr('x1', 0).attr('x2', plotWidth).attr('y1', y).attr('y2', y).attr('stroke', l.kind === 'bias' ? '#1b1f27' : '#555555').attr('stroke-width', l.kind === 'bias' ? 1.6 : 1.2).attr('stroke-dasharray', l.kind === 'bias' ? null : '6 4');
    if (!showValues) return;
    values.append('text').attr('class', 'ig-ba-name').attr('data-kind', l.kind).attr('data-k', k).styles(styles.labelSecondary).attr('x', plotWidth + 6).attr('y', y - 3).text(l.kind === 'bias' ? 'Mean' : `${l.kind === 'upper' ? '+' : '−'}${k} SD`);
    values.append('text').attr('class', 'ig-ba-value').styles(styles.labelPrimary).attr('x', plotWidth + 6).attr('y', y + 11).text(l.value.toFixed(dec));
  });
  const dots = svg.append('g').attr('class', 'ig-ba-dots');
  dots.selectAll('circle').data(points).join('circle').attr('class', 'ig-ba-point').attr('cx', d => xScale(d.x)).attr('cy', d => yScale(d.y)).attr('r', Math.max(1, dotsDiameter / 2)).attr('fill', d => colorScale(d.color)).attr('fill-opacity', pointsOpacity);
  if (showPointLabels && mapping.label.value) {
    dots.selectAll('text').data(points.filter(d => d.label !== undefined && d.label !== null && d.label !== '')).join('text').attr('class', 'ig-ba-label').styles(styles.labelSecondary).attr('x', d => xScale(d.x) + dotsDiameter / 2 + 3).attr('y', d => yScale(d.y) + 3).text(d => d.label);
  }

  // a slope in the differences means the bias changes with the size of the measurement
  if (trendLine) {
    drawTrend(svg.append('g').attr('class', 'ig-ba-trend'), [{
      name: '',
      color: '#1b1f27',
      points
    }], {
      xScale,
      yScale,
      styles,
      band: trendBand,
      stats: trendStats
    });
  }
  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale);
}

// BioChartist: options of the Bland-Altman plot
const visualOptions$9 = {
  ...frameOptions({
    bottom: 55
  }),
  differenceKind: {
    type: 'text',
    label: 'Differences',
    group: 'chart',
    options: [{
      label: 'In the units of the measurement (A - B)',
      value: 'absolute'
    }, {
      label: 'As a percentage of the mean of each pair',
      value: 'percent'
    }],
    default: 'absolute'
  },
  limitsK: {
    type: 'number',
    label: 'Limits of agreement (standard deviations)',
    default: 1.96,
    group: 'chart'
  },
  showIntervals: {
    type: 'boolean',
    label: 'Shade the 95% confidence intervals',
    default: true,
    group: 'chart'
  },
  showZeroLine: {
    type: 'boolean',
    label: 'Line at zero difference',
    default: true,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Diameter of points',
    default: 8,
    group: 'chart'
  },
  pointsOpacity: {
    type: 'number',
    label: 'Opacity of points',
    default: 0.8,
    group: 'chart'
  },
  ...trendOptions,
  showValues: {
    type: 'boolean',
    label: 'Write the mean difference and its limits',
    default: true,
    group: 'labels'
  },
  showPointLabels: {
    type: 'boolean',
    label: 'Show point labels',
    default: false,
    group: 'labels',
    requiredDimensions: ['label']
  },
  xTitle: {
    type: 'text',
    label: 'X axis title',
    default: '',
    group: 'labels'
  },
  yTitle: {
    type: 'text',
    label: 'Y axis title',
    default: '',
    group: 'labels'
  },
  ...legendOptions,
  ...colorScaleOption
};

var blandaltman = {
  metadata: metadata$9,
  dimensions: dimensions$8,
  mapData: mapData$8,
  render: render$9,
  visualOptions: visualOptions$9,
  styles
};

var img$h = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cpath d='M6 46Q28 30 50 4L52 14Q28 34 8 52Z' fill='%23a5a5a5' fill-opacity='0.35'/%3e %3cpath d='M7 49L51 9' stroke='%236b6b6b' stroke-width='2'/%3e %3cg fill='%2306c26c'%3e%3ccircle cx='9' cy='51' r='2.6'/%3e%3ccircle cx='15' cy='43' r='2.6'/%3e%3ccircle cx='20' cy='37' r='2.6'/%3e%3ccircle cx='25' cy='33' r='2.6'/%3e%3ccircle cx='30' cy='29' r='2.6'/%3e%3ccircle cx='35' cy='24' r='2.6'/%3e%3ccircle cx='40' cy='19' r='2.6'/%3e%3ccircle cx='44' cy='12' r='2.6'/%3e%3ccircle cx='48' cy='5' r='2.6'/%3e%3c/g%3e%3c/svg%3e";

var img$g = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cpath d='M30 144.8L160 90.8L290 29.6L290 15.2L160 69.2L30 130.4Z' fill='%23A9B8C4' fill-opacity='0.35'/%3e%3cline x1='30' y1='140' x2='290' y2='20' stroke='%23E0633F' stroke-width='2.5' stroke-linecap='round'/%3e%3ccircle cx='36.8' cy='137.5' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='48.7' cy='126.7' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='60.5' cy='131.2' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='72.2' cy='113.6' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='83.6' cy='116.3' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='95' cy='111.6' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='106.1' cy='103.1' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='116.9' cy='100' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='127.5' cy='99.1' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='137.7' cy='88.1' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='147.4' cy='86.4' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='156.3' cy='80.6' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='163.7' cy='78.2' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='172.6' cy='76.1' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='182.3' cy='65.8' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='192.5' cy='68.6' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='203.1' cy='58.2' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='213.9' cy='56.8' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='225' cy='54.4' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='236.4' cy='50' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='247.8' cy='44.1' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='259.5' cy='28.2' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='271.3' cy='27.1' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='283.2' cy='21.4' r='3.8' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3c/svg%3e";

// BioChartist: normal quantile-quantile plot with a pointwise band
const metadata$8 = {
  name: 'Q-Q plot',
  id: 'igraphs.qqplot',
  thumbnail: img$g,
  icon: img$h,
  categories: ['distributions'],
  description: 'The sorted values against the quantiles of a normal distribution, with a reference line, a 95% pointwise band and the Shapiro-Wilk test. Shows how the data depart from normality.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$7 = [{
  id: 'value',
  name: 'Value',
  validTypes: ['number'],
  required: true
}, {
  id: 'group',
  name: 'Groups (one set of points each)',
  validTypes: ['number', 'date', 'string'],
  required: false
}, colorDimension];

// one row per record: the quantiles are computed per group in the render
const mapData$7 = function (data, mapping, dataTypes, dimensions) {
  ['group', 'color'].forEach(id => {
    id in mapping ? null : mapping[id] = {
      value: undefined
    };
  });
  const color = rowColor(mapping, dataTypes, dimensions);
  return data.map(d => ({
    value: d[mapping.value.value],
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    color: color(d)
  }));
};

// BioChartist: quantile of the standard normal distribution.
const A = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
const B = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
const C = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
const D = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
const poly = (c, x) => c.reduce((a, k) => a * x + k, 0);

/** Inverse of the normal CDF: Acklam's rational approximation plus one Halley step. */
function normQuantile(p) {
  if (!(p > 0 && p < 1)) return p === 0 ? -Infinity : p === 1 ? Infinity : NaN;
  if (p > 0.5) return -normQuantile(1 - p);
  let x;
  if (p < 0.02425) {
    const q = Math.sqrt(-2 * Math.log(p));
    x = poly(C, q) / (poly(D, q) * q + 1);
  } else {
    const q = p - 0.5;
    const r = q * q;
    x = poly(A, r) * q / (poly(B, r) * r + 1);
  }
  const e = normCdf(x) - p;
  const u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2);
  return x - u / (1 + x * u / 2);
}

// BioChartist: normal quantile-quantile points, their reference line and the Shapiro-Wilk test.
const sortNumbers = values => values.filter(v => typeof v === 'number' && Number.isFinite(v)).sort((a, b) => a - b);

/** Quantile of sorted numbers, linear between the order statistics (R type 7, NumPy default). */
function quantile(sorted, p) {
  const h = (sorted.length - 1) * p;
  const i = Math.floor(h);
  return i + 1 < sorted.length ? sorted[i] + (h - i) * (sorted[i + 1] - sorted[i]) : sorted[i];
}

/** Filliben's estimate of the median of each uniform order statistic, as scipy.stats.probplot. */
function plottingPositions(n) {
  const last = Math.pow(0.5, 1 / n);
  return Array.from({
    length: n
  }, (_, i) => i === n - 1 ? last : i === 0 ? 1 - last : (i + 1 - 0.3175) / (n + 0.365));
}

/** [{z, y, p}] theoretical normal quantile against sample value, in order. */
function qqPoints(values) {
  const v = sortNumbers(values);
  return plottingPositions(v.length).map((p, i) => ({
    z: normQuantile(p),
    y: v[i],
    p
  }));
}

/**
 * The straight line normal data would follow.
 * @param kind 'quartiles' (through the first and third quartiles, R qqline), 'fit' (least squares,
 *   scipy probplot) or 'moments' (mean and standard deviation)
 * @returns {null | {slope, intercept}}
 */
function referenceLine(values, kind = 'quartiles') {
  const v = sortNumbers(values);
  const n = v.length;
  if (n < 3 || v[0] === v[n - 1]) return null;
  if (kind === 'fit') {
    const fit = linearFit(qqPoints(v).map(q => ({
      x: q.z,
      y: q.y
    })));
    return fit && {
      slope: fit.slope,
      intercept: fit.intercept
    };
  }
  if (kind === 'moments') {
    const mean = v.reduce((a, b) => a + b, 0) / n;
    return {
      intercept: mean,
      slope: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1))
    };
  }
  const q1 = quantile(v, 0.25);
  const q3 = quantile(v, 0.75);
  const z = normQuantile(0.75);
  const slope = (q3 - q1) / (2 * z);
  return {
    slope,
    intercept: (q1 + q3) / 2
  };
}

/** Half width of the 95% pointwise band at the theoretical quantile z, for n values on a line of that slope. */
function bandHalfWidth(z, n, slope) {
  const p = normCdf(z);
  const density = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  return 1.959964 * Math.abs(slope) * Math.sqrt(p * (1 - p) / n) / density;
}
const horner = (c, x) => c.reduceRight((a, k) => a * x + k, 0);

/**
 * Shapiro-Wilk test of normality (Royston's algorithm AS R94, as R and SciPy).
 * @returns {null | {w, p, n}} null with fewer than 3 values, more than 5000 or no spread
 */
function shapiroWilk(values) {
  const x = sortNumbers(values);
  const n = x.length;
  if (n < 3 || n > 5000 || x[0] === x[n - 1]) return null;
  const a = new Array(n).fill(0);
  if (n === 3) {
    a[0] = -Math.SQRT1_2;
    a[2] = Math.SQRT1_2;
  } else {
    const m = Array.from({
      length: n
    }, (_, i) => normQuantile((i + 1 - 0.375) / (n + 0.25)));
    const mm = m.reduce((s, v) => s + v * v, 0);
    const u = 1 / Math.sqrt(n);
    const an = m[n - 1] / Math.sqrt(mm) + horner([0, 0.221157, -0.147981, -2.07119, 4.434685, -2.706056], u);
    let fixed = 1;
    let top = 2 * m[n - 1] ** 2;
    let used = 2 * an ** 2;
    if (n > 5) {
      const an1 = m[n - 2] / Math.sqrt(mm) + horner([0, 0.042981, -0.293762, -1.752461, 5.682633, -3.582633], u);
      a[n - 2] = an1;
      a[1] = -an1;
      fixed = 2;
      top += 2 * m[n - 2] ** 2;
      used += 2 * an1 ** 2;
    }
    const phi = (mm - top) / (1 - used);
    for (let i = fixed; i < n - fixed; i++) a[i] = m[i] / Math.sqrt(phi);
    a[n - 1] = an;
    a[0] = -an;
  }
  const mean = x.reduce((s, v) => s + v, 0) / n;
  const ss = x.reduce((s, v) => s + (v - mean) ** 2, 0);
  const w = Math.min(1, x.reduce((s, v, i) => s + a[i] * (v - mean), 0) ** 2 / ss);
  let p;
  if (n === 3) {
    p = Math.max(0, 6 / Math.PI * (Math.asin(Math.sqrt(w)) - Math.asin(Math.sqrt(0.75))));
  } else {
    const logN = Math.log(n);
    let y = Math.log(1 - w);
    let mu;
    let sigma;
    if (n <= 11) {
      const gamma = -2.273 + 0.459 * n;
      if (y >= gamma) return {
        w,
        p: 1e-19,
        n
      };
      y = -Math.log(gamma - y);
      mu = horner([0.544, -0.39978, 0.025054, -6714e-7], n);
      sigma = Math.exp(horner([1.3822, -0.77857, 0.062767, -20322e-7], n));
    } else {
      mu = horner([-1.5861, -0.31082, -0.083751, 0.0038915], logN);
      sigma = Math.exp(horner([-0.4803, -0.082676, 0.0030302], logN));
    }
    p = normCdf(-(y - mu) / sigma);
  }
  return {
    w,
    p,
    n
  };
}

// BioChartist: normal quantile-quantile plot

function render$8(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    lineKind,
    showBand,
    showTest,
    dotsDiameter,
    pointsOpacity,
    bandOpacity,
    strokeWidth,
    xTitle,
    yTitle,
    colorScale
  } = visualOptions;
  const groups = d3.groups(data, d => d.group).map(([group, rows]) => {
    const values = rows.map(d => toNumber(d.value)).filter(Number.isFinite);
    const points = qqPoints(values);
    const line = lineKind === 'none' ? null : referenceLine(values, lineKind);
    return {
      group,
      color: rows[0].color,
      values,
      points,
      line,
      test: shapiroWilk(values)
    };
  }).filter(g => g.points.length);
  const {
    svg,
    chartWidth,
    chartHeight
  } = frame(svgNode, visualOptions);
  const reach = (d3.max(groups, g => d3.max(g.points, p => Math.abs(p.z))) || 2) * 1.08;
  // the line and its band over the range of the group's own quantiles
  groups.forEach(g => {
    if (!g.line) return;
    const [a, b] = d3.extent(g.points, p => p.z);
    g.curve = d3.range(61).map(i => {
      const z = a + (b - a) * i / 60;
      const y = g.line.intercept + g.line.slope * z;
      const half = showBand ? bandHalfWidth(z, g.points.length, g.line.slope) : 0;
      return {
        z,
        y,
        lo: y - half,
        hi: y + half
      };
    });
  });
  const ys = groups.flatMap(g => [...g.values, ...(g.curve ? g.curve.flatMap(c => [c.lo, c.hi]) : [])]);
  const [lo = 0, hi = 1] = d3.extent(ys);
  const room = (hi - lo || 1) * 0.05;
  const xScale = d3.scaleLinear().domain([-reach, reach]).range([0, chartWidth]);
  const yScale = d3.scaleLinear().domain([lo - room, hi + room]).range([chartHeight, 0]);
  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || 'Theoretical quantiles (normal)',
    yTitle: yTitle || String(mapping.value.value)
  });
  if (!xTitle) titles.x.attr('class', 'ig-qq-xlabel');
  const area = d3.area().x(c => xScale(c.z)).y0(c => yScale(c.lo)).y1(c => yScale(c.hi));
  const path = d3.line().x(c => xScale(c.z)).y(c => yScale(c.y));
  const layer = svg.append('g').attr('id', 'groups');
  groups.forEach(g => {
    const color = colorScale(g.color);
    const one = layer.append('g').attr('class', 'ig-qq-group');
    if (g.curve) {
      if (showBand) {
        one.append('path').attr('class', 'ig-qq-band').attr('d', area(g.curve)).attr('fill', color).attr('fill-opacity', bandOpacity);
      }
      one.append('path').attr('class', 'ig-qq-line').attr('d', path(g.curve)).attr('fill', 'none').attr('stroke', color).attr('stroke-width', strokeWidth);
    }
    one.selectAll('circle').data(g.points).join('circle').attr('class', 'ig-qq-point').attr('cx', p => xScale(p.z)).attr('cy', p => yScale(p.y)).attr('r', Math.max(1, dotsDiameter / 2)).attr('fill', color).attr('fill-opacity', pointsOpacity);
  });
  if (showTest) {
    groups.filter(g => g.test).forEach((g, i) => {
      const name = g.group === undefined || g.group === null ? '' : String(g.group);
      svg.append('text').attr('class', 'ig-qq-test ig-colored').attr('data-group', name).attr('data-w', g.test.w).attr('data-p', g.test.p).attr('data-n', g.test.n).styles(styles.labelSecondary).style('fill', colorScale(g.color)).attr('x', 8).attr('y', 10 + i * 13).text(`${name ? `${name}: ` : ''}Shapiro–Wilk W = ${g.test.w.toFixed(3)}, ${pText$1(g.test.p)}, n = ${g.test.n}`);
    });
  }
  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale);
}

// BioChartist: options of the Q-Q plot
const visualOptions$8 = {
  ...frameOptions(),
  lineKind: {
    type: 'text',
    label: 'Reference line of the quantiles',
    group: 'chart',
    options: [{
      label: 'Through the quartiles',
      value: 'quartiles'
    }, {
      label: 'Least squares fit',
      value: 'fit'
    }, {
      label: 'Mean and standard deviation',
      value: 'moments'
    }, {
      label: 'None',
      value: 'none'
    }],
    default: 'quartiles'
  },
  showBand: {
    type: 'boolean',
    label: 'Shade the 95% pointwise band',
    default: true,
    group: 'chart',
    disabled: {
      lineKind: 'none'
    }
  },
  bandOpacity: {
    type: 'number',
    label: 'Opacity of the band',
    default: 0.16,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Diameter of points',
    default: 7,
    group: 'chart'
  },
  pointsOpacity: {
    type: 'number',
    label: 'Opacity of points',
    default: 0.85,
    group: 'chart'
  },
  strokeWidth: {
    type: 'number',
    label: 'Reference line width',
    default: 1.5,
    group: 'chart'
  },
  showTest: {
    type: 'boolean',
    label: 'Write the Shapiro-Wilk test',
    default: true,
    group: 'labels'
  },
  xTitle: {
    type: 'text',
    label: 'X axis title',
    default: '',
    group: 'labels'
  },
  yTitle: {
    type: 'text',
    label: 'Y axis title',
    default: '',
    group: 'labels'
  },
  ...legendOptions,
  ...colorScaleOption
};

var qqplot = {
  metadata: metadata$8,
  dimensions: dimensions$7,
  mapData: mapData$7,
  render: render$8,
  visualOptions: visualOptions$8,
  styles
};

var img$f = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cpath d='M7 49Q9 10 49 7V49Z' fill='%2306c26c' fill-opacity='0.2'/%3e %3cpath d='M7 5V49H51' stroke='%236b6b6b' stroke-width='1.5' fill='none'/%3e %3cpath d='M7 49L49 7' stroke='%23a5a5a5' stroke-width='1.5' stroke-dasharray='4 3'/%3e %3cpath d='M7 49Q9 10 49 7' stroke='%2306c26c' stroke-width='2.5' fill='none'/%3e %3ccircle cx='17' cy='21' r='3.2' fill='%2306c26c'/%3e%3c/svg%3e";

var img$e = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cpath d='M24 144L30.8 82.8L37.6 73.7L44.4 67.8L51.2 63.2L58 59.6L64.8 56.4L71.6 53.7L78.4 51.2L85.2 49L92 47L98.8 45.1L105.6 43.4L112.4 41.8L119.2 40.2L126 38.8L132.8 37.4L139.6 36.1L146.4 34.9L153.2 33.7L160 32.6L166.8 31.5L173.6 30.4L180.4 29.4L187.2 28.4L194 27.5L200.8 26.6L207.6 25.7L214.4 24.8L221.2 24L228 23.2L234.8 22.4L241.6 21.6L248.4 20.8L255.2 20.1L262 19.4L268.8 18.7L275.6 18L282.4 17.3L289.2 16.6L296 16L296 144L24 144Z' fill='%23136E86' fill-opacity='0.14'/%3e%3cline x1='24' y1='144' x2='296' y2='16' stroke='%237F909E' stroke-width='1.5' stroke-dasharray='5 4'/%3e%3cpath d='M24 144L30.8 82.8L37.6 73.7L44.4 67.8L51.2 63.2L58 59.6L64.8 56.4L71.6 53.7L78.4 51.2L85.2 49L92 47L98.8 45.1L105.6 43.4L112.4 41.8L119.2 40.2L126 38.8L132.8 37.4L139.6 36.1L146.4 34.9L153.2 33.7L160 32.6L166.8 31.5L173.6 30.4L180.4 29.4L187.2 28.4L194 27.5L200.8 26.6L207.6 25.7L214.4 24.8L221.2 24L228 23.2L234.8 22.4L241.6 21.6L248.4 20.8L255.2 20.1L262 19.4L268.8 18.7L275.6 18L282.4 17.3L289.2 16.6L296 16' fill='none' stroke='%230D5468' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3cpath d='M24 144L30.8 125.2L37.6 117L44.4 110.7L51.2 105.3L58 100.6L64.8 96.3L71.6 92.3L78.4 88.6L85.2 85.1L92 81.8L98.8 78.6L105.6 75.6L112.4 72.7L119.2 69.8L126 67.1L132.8 64.5L139.6 62L146.4 59.5L153.2 57.1L160 54.7L166.8 52.4L173.6 50.2L180.4 48L187.2 45.9L194 43.8L200.8 41.7L207.6 39.7L214.4 37.7L221.2 35.7L228 33.8L234.8 31.9L241.6 30L248.4 28.2L255.2 26.4L262 24.6L268.8 22.8L275.6 21.1L282.4 19.4L289.2 17.7L296 16' fill='none' stroke='%23E0633F' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3c/svg%3e";

// BioChartist: receiver operating characteristic curves with their area
const metadata$7 = {
  name: 'ROC curve',
  id: 'igraphs.roccurve',
  thumbnail: img$e,
  icon: img$f,
  categories: ['correlations'],
  description: 'Sensitivity against 1 - specificity for every cut of a score, one curve per score or group, with the area under the curve (AUC, 95% DeLong interval) and the best cut by the Youden index.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$6 = [{
  id: 'outcome',
  name: 'Real class (two values)',
  validTypes: ['number', 'date', 'string', 'boolean'],
  required: true
}, {
  id: 'score',
  name: 'Scores (one curve each)',
  validTypes: ['number'],
  required: true,
  multiple: true
}, {
  id: 'group',
  name: 'Groups (one curve each)',
  validTypes: ['number', 'date', 'string'],
  required: false
}];

// one row per record and score column; the name of its curve is also its color
const mapData$6 = function (data, mapping) {
  'group' in mapping ? null : mapping.group = {
    value: undefined
  };
  const scores = [].concat(mapping.score.value || []);
  return scores.flatMap(column => data.map(d => {
    const group = mapping.group.value ? d[mapping.group.value] : undefined;
    let series = column;
    if (mapping.group.value) series = scores.length > 1 ? `${column} · ${group}` : String(group);
    return {
      outcome: d[mapping.outcome.value],
      score: d[column],
      series,
      color: series
    };
  }));
};

// BioChartist: ROC curve, its area with DeLong's interval and the best cut by Youden's index.
const text$1 = v => v === null || v === undefined ? '' : String(v).trim();
const POSITIVE = ['1', 'true', 'yes', 'si', 'sí', 'positive', 'positivo', 'pos', '+', 'case', 'caso', 'disease', 'enfermo', 'present', 'presente'];

/**
 * Which value of the real class counts as positive: the one the user wrote, else a usual name for
 * it (1, yes, positive, case…), else the last one in alphabetical order.
 */
function positiveClass(values, chosen = '') {
  const found = [...new Set(values.map(text$1).filter(v => v !== ''))].sort();
  const wanted = text$1(chosen).toLowerCase();
  if (wanted) return found.find(v => v.toLowerCase() === wanted) ?? text$1(chosen);
  return found.find(v => POSITIVE.includes(v.toLowerCase())) ?? found[found.length - 1];
}

/** Rank of each value among all of them, ties sharing their average (1 based). */
function midranks(values) {
  const order = values.map((v, i) => i).sort((a, b) => values[a] - values[b]);
  const ranks = new Array(values.length);
  for (let i = 0; i < order.length;) {
    let j = i;
    while (j + 1 < order.length && values[order[j + 1]] === values[order[i]]) j++;
    for (let k = i; k <= j; k++) ranks[order[k]] = (i + j) / 2 + 1;
    i = j + 1;
  }
  return ranks;
}
const variance = v => {
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  return v.reduce((a, b) => a + (b - mean) ** 2, 0) / (v.length - 1);
};

/**
 * @param rows    [{outcome, score}]
 * @param options positive: the class that counts as positive
 *                lowerIsPositive: small scores point to the positive class
 * @returns {null | {positives, negatives, points, auc, se, lower, upper, best}} points go from
 *   (0, 0) to (1, 1) as {fpr, tpr, cut}; best is the point with the largest tpr - fpr; the interval
 *   (DeLong, 95%) is NaN with fewer than 2 of either class. null without both classes.
 */
function rocCurve(rows, {
  positive,
  lowerIsPositive = false
} = {}) {
  const sign = lowerIsPositive ? -1 : 1;
  const clean = rows.map(d => ({
    pos: text$1(d.outcome) === positive,
    known: text$1(d.outcome) !== '',
    s: sign * toNumber(d.score)
  })).filter(d => d.known && Number.isFinite(d.s));
  const x = clean.filter(d => d.pos).map(d => d.s);
  const y = clean.filter(d => !d.pos).map(d => d.s);
  const m = x.length;
  const n = y.length;
  if (!m || !n) return null;
  const sorted = [...clean].sort((a, b) => b.s - a.s);
  const points = [{
    fpr: 0,
    tpr: 0,
    cut: null
  }];
  let tp = 0;
  let fp = 0;
  sorted.forEach((d, i) => {
    if (d.pos) tp++;else fp++;
    if (i + 1 === sorted.length || sorted[i + 1].s !== d.s) points.push({
      fpr: fp / n,
      tpr: tp / m,
      cut: sign * d.s
    });
  });
  const all = midranks([...x, ...y]);
  const ownX = midranks(x);
  const ownY = midranks(y);
  const v10 = x.map((_, i) => (all[i] - ownX[i]) / n);
  const v01 = y.map((_, j) => 1 - (all[m + j] - ownY[j]) / m);
  const auc = v10.reduce((a, b) => a + b, 0) / m;
  const se = m > 1 && n > 1 ? Math.sqrt(variance(v10) / m + variance(v01) / n) : NaN;
  const best = points.slice(1).reduce((a, p) => p.tpr - p.fpr > a.tpr - a.fpr ? p : a, points[1]);
  return {
    positives: m,
    negatives: n,
    points,
    auc,
    se,
    lower: Math.max(0, auc - 1.959964 * se),
    upper: Math.min(1, auc + 1.959964 * se),
    best
  };
}

// BioChartist: receiver operating characteristic curves

const aucText = (name, curve) => `${name}: AUC = ${curve.auc.toFixed(3)}` + (Number.isFinite(curve.lower) ? ` (95% CI ${curve.lower.toFixed(3)}–${curve.upper.toFixed(3)})` : '');
function render$7(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    positiveValue,
    lowerIsPositive,
    showDiagonal,
    showArea,
    areaOpacity,
    showBest,
    showAuc,
    strokeWidth,
    xTitle,
    yTitle,
    colorScale
  } = visualOptions;
  const positive = positiveClass(data.map(d => d.outcome), positiveValue);
  const curves = d3.groups(data, d => d.series).map(([name, rows]) => ({
    name: String(name),
    color: rows[0].color,
    roc: rocCurve(rows, {
      positive,
      lowerIsPositive
    })
  })).filter(c => c.roc);
  const {
    svg,
    chartWidth,
    chartHeight
  } = frame(svgNode, visualOptions);

  // both axes go from 0 to 1, on a square
  const side = Math.max(10, Math.min(chartWidth, chartHeight));
  const left = (chartWidth - side) / 2;
  const xScale = d3.scaleLinear().domain([0, 1]).range([left, left + side]);
  const yScale = d3.scaleLinear().domain([0, 1]).range([side, 0]);
  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || '1 − specificity',
    yTitle: yTitle || 'Sensitivity'
  });
  if (!xTitle) titles.x.attr('class', 'ig-roc-xlabel');
  if (!yTitle) titles.y.attr('class', 'ig-roc-ylabel');
  if (!curves.length) {
    svg.append('text').attr('class', 'ig-roc-message').styles(styles.labelPrimary).attr('x', left + side / 2).attr('y', side / 2).attr('text-anchor', 'middle').text('The real class needs positive and negative records');
    return;
  }
  if (showDiagonal) {
    svg.append('line').attr('class', 'ig-roc-diagonal').attr('x1', xScale(0)).attr('y1', yScale(0)).attr('x2', xScale(1)).attr('y2', yScale(1)).attr('stroke', '#888888').attr('stroke-dasharray', '5 4');
  }
  const line = d3.line().x(p => xScale(p.fpr)).y(p => yScale(p.tpr));
  const layer = svg.append('g').attr('id', 'groups');
  curves.forEach(c => {
    const color = colorScale(c.color);
    const one = layer.append('g').attr('class', 'ig-roc-group');
    if (showArea) {
      one.append('path').attr('class', 'ig-roc-area').attr('d', `${line(c.roc.points)}L${xScale(1)},${yScale(0)}Z`).attr('fill', color).attr('fill-opacity', areaOpacity);
    }
    one.append('path').attr('class', 'ig-roc-curve').attr('d', line(c.roc.points)).attr('fill', 'none').attr('stroke', color).attr('stroke-width', strokeWidth);
    if (showBest) {
      one.append('circle').attr('class', 'ig-roc-best').attr('cx', xScale(c.roc.best.fpr)).attr('cy', yScale(c.roc.best.tpr)).attr('r', strokeWidth + 2.5).attr('fill', color).attr('stroke', '#ffffff').attr('stroke-width', 1.5);
    }
  });

  // the numbers go in the lower right corner, under the diagonal, where curves rarely pass
  const notes = [];
  if (showAuc) {
    curves.forEach(c => {
      notes.push({
        cls: 'ig-roc-auc',
        color: c.color,
        data: {
          name: c.name,
          auc: c.roc.auc,
          lower: c.roc.lower,
          upper: c.roc.upper
        },
        text: aucText(c.name, c.roc)
      });
      if (!showBest) return;
      const {
        cut,
        tpr,
        fpr
      } = c.roc.best;
      const sign = lowerIsPositive ? '≤' : '≥';
      notes.push({
        cls: 'ig-roc-cut',
        data: {
          cut,
          sign,
          sens: tpr,
          spec: 1 - fpr
        },
        text: `cut ${sign} ${+cut.toPrecision(4)}: sensitivity ${tpr.toFixed(2)}, specificity ${(1 - fpr).toFixed(2)}`
      });
    });
  }
  const first = side - 8 - (notes.length - 1) * 13;
  notes.forEach((note, i) => {
    const t = svg.append('text').attr('class', note.cls).styles(note.cls === 'ig-roc-auc' ? styles.labelPrimary : styles.labelSecondary).attr('x', left + side - 6).attr('y', first + i * 13).attr('text-anchor', 'end').text(note.text);
    if (note.color !== undefined) t.classed('ig-colored', true).style('fill', colorScale(note.color));
    Object.entries(note.data).forEach(([k, v]) => t.attr(`data-${k}`, v));
  });
  const {
    positives,
    negatives
  } = curves[0].roc;
  svg.append('text').attr('class', 'ig-roc-note').attr('data-positive', positive).attr('data-pos', positives).attr('data-neg', negatives).styles(styles.labelSecondary).attr('x', left + side / 2).attr('y', side + 50).attr('text-anchor', 'middle').text(`Positive class: ${positive} (${positives}); others: ${negatives}`);
  colorLegend(svgNode, visualOptions, mapping.group.value || 'Score', colorScale);
}

// BioChartist: options of the ROC curve
const visualOptions$7 = {
  ...frameOptions({
    bottom: 65
  }),
  positiveValue: {
    type: 'text',
    label: 'Positive class (empty: detect it)',
    default: '',
    group: 'chart'
  },
  lowerIsPositive: {
    type: 'boolean',
    label: 'Lower scores point to the positive class',
    default: false,
    group: 'chart'
  },
  showDiagonal: {
    type: 'boolean',
    label: 'Show the line of chance',
    default: true,
    group: 'chart'
  },
  showArea: {
    type: 'boolean',
    label: 'Shade the area under the curve',
    default: false,
    group: 'chart'
  },
  areaOpacity: {
    type: 'number',
    label: 'Opacity of the area',
    default: 0.12,
    group: 'chart',
    disabled: {
      showArea: false
    }
  },
  showBest: {
    type: 'boolean',
    label: 'Mark the best cut (Youden index)',
    default: true,
    group: 'chart'
  },
  strokeWidth: {
    type: 'number',
    label: 'Curve width',
    default: 2,
    group: 'chart'
  },
  showAuc: {
    type: 'boolean',
    label: 'Write the area under each curve',
    default: true,
    group: 'labels'
  },
  xTitle: {
    type: 'text',
    label: 'X axis title',
    default: '',
    group: 'labels'
  },
  yTitle: {
    type: 'text',
    label: 'Y axis title',
    default: '',
    group: 'labels'
  },
  ...legendOptions,
  ...colorScaleOption
};

var roccurve = {
  metadata: metadata$7,
  dimensions: dimensions$6,
  mapData: mapData$6,
  render: render$7,
  visualOptions: visualOptions$7,
  styles
};

var img$d = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cpath d='M7 5V49H51' stroke='%236b6b6b' stroke-width='1.5' fill='none'/%3e %3cpath d='M7 8H17V13H25V17H33V24H42V28H50' stroke='%2306c26c' stroke-width='2.5' fill='none'/%3e %3cpath d='M7 8H12V17H18V27H24V35H33V41H44V44H50' stroke='%23a5a5a5' stroke-width='2.5' fill='none'/%3e %3cpath d='M21 9V17M37 20V28M29 31V39' stroke='%236b6b6b' stroke-width='1.5'/%3e%3c/svg%3e";

var img$c = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cpath d='M24 20H68V28H106V38H136V45H178V56H212V62H248V71H296' fill='none' stroke='%230D5468' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3cline x1='87' y1='23' x2='87' y2='33' stroke='%230D5468' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='157' y1='40' x2='157' y2='50' stroke='%230D5468' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='230' y1='57' x2='230' y2='67' stroke='%230D5468' stroke-width='2' stroke-linecap='round'/%3e%3cpath d='M24 20H46V34H70V52H98V72H128V94H162V110H202V124H296' fill='none' stroke='%23E0633F' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3cline x1='58' y1='29' x2='58' y2='39' stroke='%23E0633F' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='113' y1='67' x2='113' y2='77' stroke='%23E0633F' stroke-width='2' stroke-linecap='round'/%3e%3cline x1='182' y1='105' x2='182' y2='115' stroke='%23E0633F' stroke-width='2' stroke-linecap='round'/%3e%3c/svg%3e";

// BioChartist: survival curves estimated by Kaplan and Meier
const metadata$6 = {
  name: 'Kaplan-Meier curve',
  id: 'igraphs.kaplanmeier',
  thumbnail: img$c,
  icon: img$d,
  categories: ['correlations'],
  description: 'The share still without the event over time, one curve per group, with its 95% interval, the censored times, the median, the number at risk and the log-rank test.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$5 = [{
  id: 'duration',
  name: 'Time to the event',
  validTypes: ['number'],
  required: true
}, {
  id: 'event',
  name: 'Event (1) or censored (0)',
  validTypes: ['number', 'date', 'string', 'boolean'],
  required: false
}, {
  id: 'group',
  name: 'Groups (one curve each)',
  validTypes: ['number', 'date', 'string'],
  required: false
}, colorDimension];

// one row per individual: the curves are estimated per group in the render
const mapData$5 = function (data, mapping, dataTypes, dimensions) {
  ['event', 'group', 'color'].forEach(id => {
    id in mapping ? null : mapping[id] = {
      value: undefined
    };
  });
  const color = rowColor(mapping, dataTypes, dimensions);
  return data.map(d => ({
    time: d[mapping.duration.value],
    event: mapping.event.value ? d[mapping.event.value] : 1,
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    color: color(d)
  }));
};

// BioChartist: the little linear algebra the statistical charts need (small dense matrices).

/**
 * Inverse by Gauss-Jordan elimination with partial pivoting.
 * @param {number[][]} matrix square
 * @returns {number[][] | null} null when it is singular
 */
function invert(matrix) {
  const n = matrix.length;
  const a = matrix.map((row, i) => [...row, ...Array.from({
    length: n
  }, (_, j) => i === j ? 1 : 0)]);
  // singular is judged against the size of each column, so units do not matter
  const size = matrix.map((_, j) => Math.max(...matrix.map(row => Math.abs(row[j]))));
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(a[r][col]) > Math.abs(a[pivot][col])) pivot = r;
    if (!(Math.abs(a[pivot][col]) > 1e-12 * size[col])) return null;
    [a[col], a[pivot]] = [a[pivot], a[col]];
    const d = a[col][col];
    a[col] = a[col].map(v => v / d);
    for (let r = 0; r < n; r++) {
      const f = a[r][col];
      if (r === col || !f) continue;
      a[r] = a[r].map((v, j) => v - f * a[col][j]);
    }
  }
  return a.map(row => row.slice(n));
}

/**
 * Eigenvalues and eigenvectors of a symmetric matrix (cyclic Jacobi rotations).
 * @returns {{values: number[], vectors: number[][]}} sorted from the largest value; vectors[k]
 *   belongs to values[k] and its largest component (in size) is positive
 */
function jacobiEigen(matrix) {
  const n = matrix.length;
  const a = matrix.map(row => [...row]);
  const v = a.map((_, i) => a.map((__, j) => i === j ? 1 : 0));
  const scale = Math.max(...a.map((row, i) => Math.abs(row[i])), 1e-300);
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += Math.abs(a[p][q]);
    if (off <= 1e-14 * scale) break;
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(a[p][q]) <= 1e-300) continue;
        const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
        const t = (theta >= 0 ? 1 : -1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let k = 0; k < n; k++) {
          const kp = a[k][p];
          const kq = a[k][q];
          a[k][p] = c * kp - s * kq;
          a[k][q] = s * kp + c * kq;
        }
        for (let k = 0; k < n; k++) {
          const pk = a[p][k];
          const qk = a[q][k];
          a[p][k] = c * pk - s * qk;
          a[q][k] = s * pk + c * qk;
        }
        for (let k = 0; k < n; k++) {
          const kp = v[k][p];
          const kq = v[k][q];
          v[k][p] = c * kp - s * kq;
          v[k][q] = s * kp + c * kq;
        }
      }
    }
  }
  const order = a.map((_, i) => i).sort((i, j) => a[j][j] - a[i][i]);
  return {
    values: order.map(i => a[i][i]),
    vectors: order.map(i => {
      const column = v.map(row => row[i]);
      const top = column.reduce((m, x) => Math.abs(x) > Math.abs(m) ? x : m, 0);
      return top < 0 ? column.map(x => -x) : column;
    })
  };
}

// BioChartist: Kaplan-Meier estimate with its interval, and the log-rank test.
const text = v => v === null || v === undefined ? '' : String(v).trim();
const EVENT = ['1', 'true', 'yes', 'si', 'sí', 'event', 'evento', 'dead', 'death', 'died', 'muerto', 'muerte', 'failed', 'fallo'];
const CENSORED = ['0', 'false', 'no', 'censored', 'censurado', 'censura', 'alive', 'vivo'];

/**
 * Which value of the event column means that the event happened: the one the user wrote, else a
 * usual name for it, else the one that is not a usual name for censored.
 */
function eventValue(values, chosen = '') {
  const found = [...new Set(values.map(text).filter(v => v !== ''))].sort();
  const wanted = text(chosen).toLowerCase();
  if (wanted) return found.find(v => v.toLowerCase() === wanted) ?? text(chosen);
  return found.find(v => EVENT.includes(v.toLowerCase())) ?? found.filter(v => !CENSORED.includes(v.toLowerCase())).pop() ?? '1';
}

/** The usable rows as {time, event: boolean}. */
const survivalRows = (rows, event) => rows.map(d => ({
  ...d,
  time: toNumber(d.time),
  event: text(d.event),
  known: text(d.event) !== ''
})).filter(d => d.known && Number.isFinite(d.time) && d.time >= 0).map(d => ({
  ...d,
  event: d.event === event
}));

/**
 * @param rows [{time, event: boolean}]
 * @returns {{n, events, steps, censored, median}} steps are the estimate after each time with an
 *   event: {time, survival, lower, upper, atRisk, events}, with the 95% interval of the
 *   exponential Greenwood formula (as lifelines and R's "log-log"); median is the first time the
 *   estimate is 0.5 or less, or null
 */
function kaplanMeier(rows) {
  const sorted = [...rows].sort((a, b) => a.time - b.time);
  const n = sorted.length;
  const steps = [];
  const censored = [];
  let survival = 1;
  let sum = 0;
  let events = 0;
  for (let i = 0; i < n;) {
    const time = sorted[i].time;
    let d = 0;
    let j = i;
    for (; j < n && sorted[j].time === time; j++) if (sorted[j].event) d++;
    const atRisk = n - i;
    if (d) {
      survival *= 1 - d / atRisk;
      sum += atRisk > d ? d / (atRisk * (atRisk - d)) : Infinity;
      events += d;
      let lower = survival;
      let upper = survival;
      if (survival > 0 && survival < 1 && Number.isFinite(sum)) {
        const half = 1.959964 * Math.sqrt(sum) / Math.abs(Math.log(survival));
        lower = Math.pow(survival, Math.exp(half));
        upper = Math.pow(survival, Math.exp(-half));
      }
      steps.push({
        time,
        survival,
        lower,
        upper,
        atRisk,
        events: d
      });
    }
    if (j - i > d) censored.push({
      time,
      survival,
      count: j - i - d
    });
    i = j;
  }
  const half = steps.find(s => s.survival <= 0.5 + 1e-12);
  return {
    n,
    events,
    steps,
    censored,
    median: half ? half.time : null
  };
}

/** How many are still followed at a time (those whose time is that or later). */
const atRiskAt = (rows, time) => rows.filter(d => d.time >= time).length;

/**
 * Log-rank test of equal survival between two or more groups.
 * @param groups array of arrays of {time, event: boolean}
 * @returns {null | {chi2, df, p}}
 */
function logRank(groups) {
  const k = groups.length;
  if (k < 2 || groups.some(g => !g.length)) return null;
  const all = groups.flatMap((rows, g) => rows.map(d => ({
    time: d.time,
    event: d.event,
    g
  })));
  all.sort((a, b) => a.time - b.time);
  const risk = groups.map(g => g.length);
  const diff = new Array(k).fill(0);
  const cov = Array.from({
    length: k
  }, () => new Array(k).fill(0));
  for (let i = 0; i < all.length;) {
    const time = all[i].time;
    const deaths = new Array(k).fill(0);
    const leaving = new Array(k).fill(0);
    for (; i < all.length && all[i].time === time; i++) {
      leaving[all[i].g]++;
      if (all[i].event) deaths[all[i].g]++;
    }
    const total = risk.reduce((a, b) => a + b, 0);
    const d = deaths.reduce((a, b) => a + b, 0);
    if (d) {
      const spread = total > 1 ? d * (total - d) / (total - 1) : 0;
      for (let g = 0; g < k; g++) {
        diff[g] += deaths[g] - d * risk[g] / total;
        for (let h = 0; h < k; h++) cov[g][h] += spread * (risk[g] / total) * ((g === h ? 1 : 0) - risk[h] / total);
      }
    }
    for (let g = 0; g < k; g++) risk[g] -= leaving[g];
  }
  // the differences add up to zero: one group is left out
  const inverse = invert(cov.slice(0, -1).map(row => row.slice(0, -1)));
  if (!inverse) return null;
  const chi2 = inverse.reduce((a, row, g) => a + row.reduce((b, v, h) => b + diff[g] * v * diff[h], 0), 0);
  return {
    chi2,
    df: k - 1,
    p: chi2Upper(chi2, k - 1)
  };
}

// BioChartist: Kaplan-Meier survival curves

const medianText = (name, curve) => `${name ? `${name}: ` : ''}${curve.median === null ? 'median not reached' : `median ${curve.median}`} (${curve.events} events of ${curve.n})`;
function render$6(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    eventText,
    cumulative,
    showInterval,
    intervalOpacity,
    showCensored,
    showMedian,
    showRiskTable,
    showLogRank,
    showMedianText,
    strokeWidth,
    xTitle,
    yTitle,
    colorScale
  } = visualOptions;
  const event = eventValue(data.map(d => d.event), eventText);
  const groups = d3.groups(survivalRows(data, event), d => d.group).map(([group, rows]) => ({
    name: group === undefined || group === null ? '' : String(group),
    color: rows[0].color,
    rows,
    curve: kaplanMeier(rows)
  }));
  const {
    svg,
    chartWidth,
    chartHeight
  } = frame(svgNode, visualOptions);
  const tableHeight = showRiskTable ? 24 + groups.length * 14 : 0;
  const height = Math.max(40, chartHeight - tableHeight);
  const end = d3.max(groups, g => d3.max(g.rows, d => d.time)) || 1;
  const xScale = d3.scaleLinear().domain([0, end]).range([0, chartWidth]);
  const yScale = d3.scaleLinear().domain([0, 1.02]).range([height, 0]);
  // the estimate, or what has accumulated of the event
  const value = s => cumulative ? 1 - s : s;
  const timeName = String(mapping.duration.value);
  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || timeName,
    yTitle: yTitle || (cumulative ? 'Cumulative proportion with the event' : 'Survival probability')
  });
  if (!yTitle) titles.y.attr('class', 'ig-km-ylabel').attr('data-kind', cumulative ? 'events' : 'survival');
  const line = d3.line().x(p => xScale(p.time)).y(p => yScale(value(p.survival))).curve(d3.curveStepAfter);
  const area = d3.area().x(p => xScale(p.time)).y0(p => yScale(value(p.lower))).y1(p => yScale(value(p.upper))).curve(d3.curveStepAfter);
  const layer = svg.append('g').attr('id', 'groups');
  groups.forEach(g => {
    const color = colorScale(g.color);
    const one = layer.append('g').attr('class', 'ig-km-group');
    const last = d3.max(g.rows, d => d.time);
    const tail = g.curve.steps[g.curve.steps.length - 1];
    const points = [{
      time: 0,
      survival: 1,
      lower: 1,
      upper: 1
    }, ...g.curve.steps, {
      ...(tail || {
        survival: 1,
        lower: 1,
        upper: 1
      }),
      time: last
    }];
    if (showInterval) {
      one.append('path').attr('class', 'ig-km-interval').attr('d', area(points)).attr('fill', color).attr('fill-opacity', intervalOpacity);
    }
    one.append('path').attr('class', 'ig-km-curve').attr('d', line(points)).attr('fill', 'none').attr('stroke', color).attr('stroke-width', strokeWidth);
    if (showCensored) {
      one.selectAll('.ig-km-censored').data(g.curve.censored).join('path').attr('class', 'ig-km-censored').attr('d', c => `M${xScale(c.time)},${yScale(value(c.survival)) - 5}v10`).attr('stroke', color).attr('stroke-width', 1.4).attr('fill', 'none');
    }
    if (showMedian && g.curve.median !== null) {
      one.append('path').attr('class', 'ig-km-median').attr('d', `M0,${yScale(0.5)}H${xScale(g.curve.median)}V${yScale(0)}`).attr('stroke', color).attr('stroke-width', 1).attr('stroke-dasharray', '4 3').attr('fill', 'none');
    }
  });

  // the numbers sit where the curves do not pass: low for survival, high for accumulated events
  const notes = [];
  if (showMedianText) {
    groups.forEach(g => notes.push({
      cls: 'ig-km-summary ig-colored',
      group: g,
      text: medianText(g.name, g.curve)
    }));
  }
  const test = showLogRank ? logRank(groups.map(g => g.rows)) : null;
  if (test) {
    notes.push({
      cls: 'ig-km-logrank',
      test,
      text: `Log-rank: χ² = ${test.chi2.toFixed(2)}, df = ${test.df}, ${pText$1(test.p)}`
    });
  }
  const first = cumulative ? 12 : height - 8 - (notes.length - 1) * 13;
  notes.forEach((note, i) => {
    const t = svg.append('text').attr('class', note.cls).styles(styles.labelSecondary).attr('x', 8).attr('y', first + i * 13).text(note.text);
    if (note.group) {
      const {
        name,
        curve,
        color
      } = {
        ...note.group
      };
      t.style('fill', colorScale(color)).attr('data-name', name).attr('data-median', curve.median === null ? '' : curve.median).attr('data-events', curve.events).attr('data-n', curve.n);
    } else t.attr('data-chi', note.test.chi2).attr('data-df', note.test.df).attr('data-p', note.test.p);
  });
  if (showRiskTable) {
    const table = svg.append('g').attr('class', 'ig-km-risk').attr('transform', `translate(0,${height + 52})`);
    table.append('text').attr('class', 'ig-km-risk-title').styles(styles.labelSecondary).style('font-weight', 'bold').attr('x', -48).attr('y', 0).text('Number at risk');
    const ticks = xScale.ticks();
    groups.forEach((g, i) => {
      const y = 14 * (i + 1);
      const color = colorScale(g.color);
      // a stroke of the group's color marks its row; the name is in the lines above and the legend
      table.append('line').attr('class', 'ig-km-risk-mark').attr('x1', -34).attr('x2', -16).attr('y1', y - 3).attr('y2', y - 3).attr('stroke', color).attr('stroke-width', 3);
      ticks.forEach(tick => {
        table.append('text').attr('class', 'ig-km-risk-value').styles(styles.labelSecondary).attr('x', xScale(tick)).attr('y', y).attr('text-anchor', 'middle').text(atRiskAt(g.rows, tick));
      });
    });
  }
  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale);
}

// BioChartist: options of the Kaplan-Meier curves
const visualOptions$6 = {
  ...frameOptions({
    bottom: 55
  }),
  eventText: {
    type: 'text',
    label: 'Value that means the event (empty: detect it)',
    default: '',
    group: 'chart'
  },
  cumulative: {
    type: 'boolean',
    label: 'Draw the events accumulated (1 − survival)',
    default: false,
    group: 'chart'
  },
  showInterval: {
    type: 'boolean',
    label: 'Shade the 95% confidence intervals',
    default: true,
    group: 'chart'
  },
  intervalOpacity: {
    type: 'number',
    label: 'Opacity of the band',
    default: 0.16,
    group: 'chart',
    disabled: {
      showInterval: false
    }
  },
  showCensored: {
    type: 'boolean',
    label: 'Mark the censored times',
    default: true,
    group: 'chart'
  },
  showMedian: {
    type: 'boolean',
    label: 'Show the median survival lines',
    default: true,
    group: 'chart'
  },
  strokeWidth: {
    type: 'number',
    label: 'Curve width',
    default: 2,
    group: 'chart'
  },
  showRiskTable: {
    type: 'boolean',
    label: 'Write the number at risk under the plot',
    default: true,
    group: 'labels'
  },
  showMedianText: {
    type: 'boolean',
    label: 'Write the median and the events of each group',
    default: true,
    group: 'labels'
  },
  showLogRank: {
    type: 'boolean',
    label: 'Write the log-rank test',
    default: true,
    group: 'labels'
  },
  xTitle: {
    type: 'text',
    label: 'X axis title',
    default: '',
    group: 'labels'
  },
  yTitle: {
    type: 'text',
    label: 'Y axis title',
    default: '',
    group: 'labels'
  },
  ...legendOptions,
  ...colorScaleOption
};

var kaplanmeier = {
  metadata: metadata$6,
  dimensions: dimensions$5,
  mapData: mapData$5,
  render: render$6,
  visualOptions: visualOptions$6,
  styles
};

var img$b = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cg fill='%2306c26c'%3e%3ccircle cx='9' cy='17' r='2.5'/%3e%3ccircle cx='15' cy='12' r='2.5'/%3e%3ccircle cx='12' cy='25' r='2.5'/%3e%3c/g%3e %3cg fill='%23a5a5a5'%3e%3ccircle cx='30' cy='36' r='2.5'/%3e%3ccircle cx='24' cy='43' r='2.5'/%3e%3ccircle cx='33' cy='44' r='2.5'/%3e%3c/g%3e %3cpath d='M20 28L33 12M33 12L27 14M33 12L33 18M20 28L7 41M7 41L7 35M7 41L13 41' stroke='%236b6b6b' stroke-width='2' fill='none'/%3e %3cpath d='M39 49V24H43V49ZM45 49V36H49V49ZM51 49V43H55V49Z' fill='%236b6b6b'/%3e%3c/svg%3e";

var img$a = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='80' x2='188' y2='80' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='104' y1='16' x2='104' y2='144' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3ccircle cx='51.3' cy='45.4' r='3.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='77.4' cy='53.3' r='3.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='68.5' cy='47.2' r='3.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='59.6' cy='72.8' r='3.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='45.9' cy='61.3' r='3.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='67.7' cy='46.4' r='3.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='53.4' cy='60.8' r='3.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='56.5' cy='47.8' r='3.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='59.7' cy='48.4' r='3.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='80.8' cy='56.2' r='3.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='78.1' cy='57' r='3.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='73.9' cy='66.3' r='3.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='141.9' cy='70.7' r='3.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='150.2' cy='72.5' r='3.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='176.7' cy='72.5' r='3.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='146.1' cy='82.3' r='3.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='163.1' cy='67.9' r='3.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='166.1' cy='69.1' r='3.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='144.7' cy='63.1' r='3.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='125.6' cy='68' r='3.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='154.8' cy='60.3' r='3.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='118.8' cy='65.5' r='3.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='144.3' cy='72.3' r='3.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='151.2' cy='76.7' r='3.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='114.2' cy='123.9' r='3.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='110.4' cy='111.5' r='3.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='80.5' cy='116.8' r='3.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='88.4' cy='108.3' r='3.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='105.2' cy='110.1' r='3.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='92.7' cy='110.9' r='3.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='105.5' cy='122.7' r='3.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='115' cy='116.8' r='3.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='110' cy='110.1' r='3.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='99.1' cy='108' r='3.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='87.5' cy='117.9' r='3.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='114.2' cy='127.5' r='3.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3cline x1='104' y1='80' x2='167.7' y2='40.6' stroke='%231C3D57' stroke-width='1.75' stroke-linecap='round'/%3e%3cpath d='M172 38L167.2 45.6L163 38.9Z' fill='%231C3D57'/%3e%3cline x1='104' y1='80' x2='47.9' y2='35.1' stroke='%231C3D57' stroke-width='1.75' stroke-linecap='round'/%3e%3cpath d='M44 32L52.8 34L47.9 40.1Z' fill='%231C3D57'/%3e%3cline x1='104' y1='80' x2='158.1' y2='122.9' stroke='%231C3D57' stroke-width='1.75' stroke-linecap='round'/%3e%3cpath d='M162 126L153.2 124L158.1 117.9Z' fill='%231C3D57'/%3e%3cline x1='104' y1='80' x2='55.5' y2='128.5' stroke='%231C3D57' stroke-width='1.75' stroke-linecap='round'/%3e%3cpath d='M52 132L55 123.5L60.5 129Z' fill='%231C3D57'/%3e%3crect x='210' y='40' width='13' height='104' rx='2' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='228' y='90' width='13' height='54' rx='2' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='246' y='112' width='13' height='32' rx='2' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='264' y='124' width='13' height='20' rx='2' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3crect x='282' y='131' width='13' height='13' rx='2' fill='%23136E86' stroke='white' stroke-width='1.5' stroke-linejoin='round'/%3e%3cline x1='204' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3c/svg%3e";

// BioChartist: principal component analysis shown as a biplot with its scree plot
const metadata$5 = {
  name: 'Biplot (PCA)',
  id: 'igraphs.biplot',
  thumbnail: img$a,
  icon: img$b,
  categories: ['correlations'],
  description: 'A principal component analysis of several measurements: the samples on two components, an arrow per variable and the variance each component explains.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$4 = [{
  id: 'variables',
  name: 'Variables (numbers)',
  validTypes: ['number'],
  required: true,
  multiple: true,
  minValues: 2
}, {
  id: 'group',
  name: 'Groups',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'label',
  name: 'Point labels',
  validTypes: ['number', 'date', 'string'],
  required: false
}, colorDimension];

// one row per sample with its measurements: the principal components are computed in the render
const mapData$4 = function (data, mapping, dataTypes, dimensions) {
  ['group', 'label', 'color'].forEach(id => {
    id in mapping ? null : mapping[id] = {
      value: undefined
    };
  });
  const color = rowColor(mapping, dataTypes, dimensions);
  const columns = [].concat(mapping.variables.value || []);
  return data.map(d => ({
    values: columns.map(c => d[c]),
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    label: mapping.label.value ? d[mapping.label.value] : undefined,
    color: color(d)
  }));
};

// BioChartist: principal component analysis of a table of measurements.

/**
 * @param rows    [{values: [...]}] one row per sample; rows with a missing value are left out
 * @param names   the name of each variable
 * @param options scale: give every variable a variance of 1 (a PCA of the correlations)
 * @returns {null | {rows, names, dropped, explained, values, loadings, scores}} variables that do
 *   not vary are dropped; explained is the share of the variance of each component; loadings[k]
 *   is the unit eigenvector of component k (its largest part positive) and values[k] its
 *   variance; scores[i][k] is sample i on component k. null with fewer than 2 variables or 3 rows.
 */
function pca(rows, names, {
  scale = true
} = {}) {
  const clean = rows.map(d => ({
    ...d,
    values: d.values.map(toNumber)
  })).filter(d => d.values.every(Number.isFinite));
  const n = clean.length;
  if (n < 3) return null;
  const columns = names.map((name, j) => {
    const x = clean.map(d => d.values[j]);
    const mean = x.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(x.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
    return {
      name,
      j,
      mean,
      sd
    };
  });
  const used = columns.filter(c => c.sd > 1e-12 * Math.max(1, Math.abs(c.mean)));
  const p = used.length;
  if (p < 2) return null;
  const z = clean.map(d => used.map(c => (d.values[c.j] - c.mean) / (scale ? c.sd : 1)));
  const cov = used.map((_, a) => used.map((__, b) => z.reduce((s, row) => s + row[a] * row[b], 0) / (n - 1)));
  const eig = jacobiEigen(cov);
  const values = eig.values.map(v => Math.max(0, v));
  const total = values.reduce((a, b) => a + b, 0);
  return {
    rows: clean,
    names: used.map(c => c.name),
    dropped: columns.filter(c => !used.includes(c)).map(c => c.name),
    values,
    explained: values.map(v => v / total),
    loadings: eig.vectors,
    scores: z.map(row => eig.vectors.map(v => v.reduce((s, w, j) => s + w * row[j], 0)))
  };
}

// BioChartist: biplot of a principal component analysis, with its scree plot

const SCREE_WIDTH = 150;
function render$5(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    scaleVariables,
    xComponent,
    yComponent,
    showArrows,
    arrowLength,
    showArrowLabels,
    ellipseKind,
    ellipseOpacity,
    showScree,
    dotsDiameter,
    pointsOpacity,
    showPointLabels,
    colorScale
  } = visualOptions;
  const names = [].concat(mapping.variables.value || []).map(String);
  const result = pca(data, names, {
    scale: scaleVariables
  });
  const {
    svg,
    chartWidth,
    chartHeight
  } = frame(svgNode, visualOptions);
  if (!result) {
    svg.append('text').attr('class', 'ig-biplot-message').styles(styles.labelPrimary).attr('x', chartWidth / 2).attr('y', chartHeight / 2).attr('text-anchor', 'middle').text('A biplot needs at least 2 numeric variables that vary and 3 rows');
    return;
  }
  const count = result.names.length;
  const pick = (v, fallback) => Math.max(0, Math.min(count - 1, Math.round(sized(v, fallback)) - 1));
  const ix = pick(xComponent, 1);
  const iy = pick(yComponent, 2);
  const title = k => `PC${k + 1} (${(result.explained[k] * 100).toFixed(1)}%)`;
  const plotWidth = Math.max(60, chartWidth - (showScree ? SCREE_WIDTH + 40 : 0));
  const points = result.rows.map((d, i) => ({
    ...d,
    x: result.scores[i][ix],
    y: result.scores[i][iy]
  }));
  const withEllipse = ellipseKind === 'data' || ellipseKind === 'mean';
  const groups = d3.groups(points, d => d.group).map(([group, rows]) => {
    const e = withEllipse ? confidenceEllipse(rows, 0.95, ellipseKind) : null;
    return {
      group,
      color: rows[0].color,
      rows,
      outline: e ? ellipsePoints(e) : null
    };
  });
  const xs = [0, ...points.map(d => d.x), ...groups.flatMap(g => (g.outline || []).map(q => q.x))];
  const ys = [0, ...points.map(d => d.y), ...groups.flatMap(g => (g.outline || []).map(q => q.y))];
  const pad = ([a, b]) => {
    const room = (b - a || 1) * 0.08;
    return [a - room, b + room];
  };
  const xDomain = pad(d3.extent(xs));
  const yDomain = pad(d3.extent(ys));
  const xScale = d3.scaleLinear().domain(xDomain).range([0, plotWidth]);
  const yScale = d3.scaleLinear().domain(yDomain).range([chartHeight, 0]);
  axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: title(ix),
    yTitle: title(iy)
  });
  const zero = svg.append('g').attr('class', 'ig-biplot-zero').attr('stroke', '#999999').attr('stroke-dasharray', '4 3');
  zero.append('line').attr('x1', xScale(0)).attr('x2', xScale(0)).attr('y1', 0).attr('y2', chartHeight);
  zero.append('line').attr('x1', 0).attr('x2', plotWidth).attr('y1', yScale(0)).attr('y2', yScale(0));
  const outline = d3.line().x(q => xScale(q.x)).y(q => yScale(q.y)).curve(d3.curveLinearClosed);
  const layer = svg.append('g').attr('id', 'groups');
  groups.forEach(g => {
    const color = colorScale(g.color);
    const one = layer.append('g').attr('class', 'ig-biplot-group');
    if (g.outline) {
      one.append('path').attr('class', 'ig-biplot-ellipse').attr('d', outline(g.outline)).attr('fill', color).attr('fill-opacity', ellipseOpacity).attr('stroke', color).attr('stroke-width', 1.3);
    }
    one.selectAll('circle').data(g.rows).join('circle').attr('class', 'ig-biplot-point').attr('cx', d => xScale(d.x)).attr('cy', d => yScale(d.y)).attr('r', Math.max(1, dotsDiameter / 2)).attr('fill', color).attr('fill-opacity', pointsOpacity);
    if (showPointLabels && mapping.label.value) {
      one.selectAll('text').data(g.rows.filter(d => d.label !== undefined && d.label !== null && d.label !== '')).join('text').attr('class', 'ig-biplot-label').styles(styles.labelSecondary).attr('x', d => xScale(d.x) + dotsDiameter / 2 + 3).attr('y', d => yScale(d.y) + 3).text(d => d.label);
    }
  });
  if (showArrows) {
    // the loadings, scaled by the spread of their component, then stretched to fill the plot
    const tips = result.names.map((name, j) => ({
      name,
      x: result.loadings[ix][j] * Math.sqrt(result.values[ix]),
      y: result.loadings[iy][j] * Math.sqrt(result.values[iy])
    }));
    const room = (v, [a, b]) => v > 0 ? b / v : v < 0 ? a / v : Infinity;
    const fit = Math.min(...tips.flatMap(t => [room(t.x, xDomain), room(t.y, yDomain)]));
    const k = (Number.isFinite(fit) ? fit : 1) * 0.86 * Math.abs(sized(arrowLength, 1));
    const arrows = svg.append('g').attr('class', 'ig-biplot-arrows');
    const placed = []; // boxes of the names written so far
    tips.forEach(t => {
      const x0 = xScale(0);
      const y0 = yScale(0);
      const x1 = xScale(t.x * k);
      const y1 = yScale(t.y * k);
      const angle = Math.atan2(y1 - y0, x1 - x0);
      const head = turn => `${x1 - 8 * Math.cos(angle + turn)},${y1 - 8 * Math.sin(angle + turn)}`;
      arrows.append('path').attr('class', 'ig-biplot-arrow').attr('d', `M${x0},${y0}L${x1},${y1}M${head(0.42)}L${x1},${y1}L${head(-0.42)}`).attr('stroke', '#333333').attr('stroke-width', 1.4).attr('fill', 'none');
      if (!showArrowLabels) return;
      const right = Math.cos(angle) >= 0;
      const down = Math.sin(angle) > 0;
      const w = t.name.length * 6.2;
      const box = {
        x: x1 + (right ? 4 : -4 - w),
        y: y1 + (down ? 10 : -3)
      };
      while (placed.some(p => box.x < p.x + p.w && p.x < box.x + w && Math.abs(box.y - p.y) < 11)) box.y += down ? 11 : -11;
      placed.push({
        ...box,
        w
      });
      arrows.append('text').attr('class', 'ig-biplot-variable').styles(styles.labelPrimary).attr('x', x1 + (right ? 4 : -4)).attr('y', box.y).attr('text-anchor', right ? 'start' : 'end').text(t.name);
    });
  }
  if (showScree) {
    const shown = result.explained.slice(0, 8);
    const scree = svg.append('g').attr('class', 'ig-biplot-scree').attr('transform', `translate(${plotWidth + 40},0)`);
    const band = d3.scaleBand().domain(shown.map((_, k) => k)).range([0, SCREE_WIDTH]).padding(0.18);
    const height = Math.min(chartHeight, 220);
    const y = d3.scaleLinear().domain([0, 100]).range([chartHeight, chartHeight - height + 24]);
    scree.append('g').attr('transform', `translate(0,${chartHeight})`).call(d3.axisBottom(band).tickFormat(k => k + 1));
    scree.append('text').attr('class', 'ig-biplot-scree-title').styles(styles.axisLabel).attr('x', SCREE_WIDTH / 2).attr('y', chartHeight - height + 8).attr('text-anchor', 'middle').text('Variance explained (%)');
    scree.append('text').attr('class', 'ig-biplot-scree-axis').styles(styles.labelSecondary).attr('x', SCREE_WIDTH / 2).attr('y', chartHeight + 34).attr('text-anchor', 'middle').text('Component');
    shown.forEach((share, k) => {
      const percent = share * 100;
      scree.append('rect').attr('class', 'ig-biplot-bar').attr('x', band(k)).attr('width', band.bandwidth()).attr('y', y(percent)).attr('height', chartHeight - y(percent))
      // the two components in the plot are darker
      .attr('fill', k === ix || k === iy ? '#4d565f' : '#b8c0c7');
      if (band.step() >= 24) {
        scree.append('text').attr('class', 'ig-biplot-share').styles(styles.labelSecondary).attr('x', band(k) + band.bandwidth() / 2).attr('y', y(percent) - 4).attr('text-anchor', 'middle').text(percent.toFixed(0));
      }
    });
  }
  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale);
}

// BioChartist: options of the biplot
const visualOptions$5 = {
  ...frameOptions(),
  scaleVariables: {
    type: 'boolean',
    label: 'Give every variable the same weight (variance 1)',
    default: true,
    group: 'chart'
  },
  xComponent: {
    type: 'number',
    label: 'Component on the X axis',
    default: 1,
    group: 'chart'
  },
  yComponent: {
    type: 'number',
    label: 'Component on the Y axis',
    default: 2,
    group: 'chart'
  },
  showArrows: {
    type: 'boolean',
    label: 'Show the arrows of the variables',
    default: true,
    group: 'chart'
  },
  arrowLength: {
    type: 'number',
    label: 'Length of the arrows',
    default: 1,
    group: 'chart',
    disabled: {
      showArrows: false
    }
  },
  ellipseKind: {
    type: 'text',
    label: '95% ellipses of the groups',
    group: 'chart',
    options: [{
      label: 'None',
      value: 'none'
    }, {
      label: 'Of the samples',
      value: 'data'
    }, {
      label: 'Of the centroid',
      value: 'mean'
    }],
    default: 'none'
  },
  ellipseOpacity: {
    type: 'number',
    label: 'Opacity of the ellipses',
    default: 0.12,
    group: 'chart',
    disabled: {
      ellipseKind: 'none'
    }
  },
  showScree: {
    type: 'boolean',
    label: 'Show the variance of each component',
    default: true,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Diameter of points',
    default: 7,
    group: 'chart'
  },
  pointsOpacity: {
    type: 'number',
    label: 'Opacity of points',
    default: 0.85,
    group: 'chart'
  },
  showArrowLabels: {
    type: 'boolean',
    label: 'Write the names of the variables',
    default: true,
    group: 'labels',
    disabled: {
      showArrows: false
    }
  },
  showPointLabels: {
    type: 'boolean',
    label: 'Show point labels',
    default: false,
    group: 'labels',
    requiredDimensions: ['label']
  },
  ...legendOptions,
  ...colorScaleOption
};

var biplot = {
  metadata: metadata$5,
  dimensions: dimensions$4,
  mapData: mapData$4,
  render: render$5,
  visualOptions: visualOptions$5,
  styles
};

var img$9 = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cpath d='M7 5V49H51' stroke='%236b6b6b' stroke-width='1.5' fill='none'/%3e %3cpath d='M28 28V49M7 28H28' stroke='%23a5a5a5' stroke-width='1.5' stroke-dasharray='3 2' fill='none'/%3e %3cpath d='M8 45C22 45 23 39 28 28S35 11 50 11' stroke='%2306c26c' stroke-width='2.5' fill='none'/%3e %3cg fill='%2306c26c'%3e%3ccircle cx='12' cy='46' r='3'/%3e%3ccircle cx='21' cy='40' r='3'/%3e%3ccircle cx='35' cy='17' r='3'/%3e%3ccircle cx='46' cy='10' r='3'/%3e%3c/g%3e%3c/svg%3e";

var img$8 = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cline x1='24' y1='101.3' x2='296' y2='101.3' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='58.7' x2='296' y2='58.7' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='16' x2='296' y2='16' stroke='%23DFE5EA' stroke-width='1' stroke-linecap='round'/%3e%3cline x1='24' y1='144' x2='296' y2='144' stroke='%237F909E' stroke-width='1.5' stroke-linecap='round'/%3e%3cpath d='M24 135.4L28 135.2L32 135.1L36 134.8L40 134.6L44 134.3L48 133.9L52 133.5L56 132.9L60 132.3L64 131.5L68 130.5L72 129.4L76 128L80 126.4L84 124.4L88 122.2L92 119.5L96 116.5L100 113.1L104 109.1L108 104.8L112 100L116 94.9L120 89.4L124 83.8L128 78L132 72.2L136 66.6L140 61.1L144 56L148 51.2L152 46.9L156 42.9L160 39.5L164 36.5L168 33.8L172 31.6L176 29.6L180 28L184 26.6L188 25.5L192 24.5L196 23.7L200 23.1L204 22.5L208 22.1L212 21.7L216 21.4L220 21.2L224 20.9L228 20.8L232 20.6L236 20.5L240 20.4L244 20.4L248 20.3L252 20.2L256 20.2L260 20.2L264 20.1L268 20.1L272 20.1L276 20.1L280 20.1L284 20L288 20L292 20L296 20' fill='none' stroke='%230D5468' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3cline x1='42' y1='117.4' x2='42' y2='133.4' stroke='%230D5468' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='42' cy='125.4' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cline x1='81' y1='124.9' x2='81' y2='140.9' stroke='%230D5468' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='81' cy='132.9' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cline x1='120' y1='76.4' x2='120' y2='92.4' stroke='%230D5468' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='120' cy='84.4' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cline x1='159' y1='38.3' x2='159' y2='54.3' stroke='%230D5468' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='159' cy='46.3' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cline x1='198' y1='16' x2='198' y2='32' stroke='%230D5468' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='198' cy='24' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cline x1='237' y1='16.5' x2='237' y2='32.5' stroke='%230D5468' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='237' cy='24.5' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cline x1='276' y1='16' x2='276' y2='32' stroke='%230D5468' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='276' cy='24' r='4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3cline x1='128' y1='78' x2='128' y2='144' stroke='%230D5468' stroke-width='1.5' stroke-dasharray='5 4'/%3e%3cpath d='M24 136L28 136L32 136L36 136L40 136L44 135.9L48 135.9L52 135.9L56 135.9L60 135.9L64 135.8L68 135.8L72 135.8L76 135.7L80 135.6L84 135.6L88 135.5L92 135.4L96 135.2L100 135.1L104 134.8L108 134.6L112 134.3L116 133.9L120 133.5L124 132.9L128 132.3L132 131.5L136 130.5L140 129.4L144 128L148 126.4L152 124.4L156 122.2L160 119.5L164 116.5L168 113.1L172 109.1L176 104.8L180 100L184 94.9L188 89.4L192 83.8L196 78L200 72.2L204 66.6L208 61.1L212 56L216 51.2L220 46.9L224 42.9L228 39.5L232 36.5L236 33.8L240 31.6L244 29.6L248 28L252 26.6L256 25.5L260 24.5L264 23.7L268 23.1L272 22.5L276 22.1L280 21.7L284 21.4L288 21.2L292 20.9L296 20.8' fill='none' stroke='%23E0633F' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3e%3cline x1='51' y1='118.9' x2='51' y2='134.9' stroke='%23E0633F' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='51' cy='126.9' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3cline x1='90' y1='128' x2='90' y2='144' stroke='%23E0633F' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='90' cy='136' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3cline x1='129' y1='119.1' x2='129' y2='135.1' stroke='%23E0633F' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='129' cy='127.1' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3cline x1='168' y1='111.1' x2='168' y2='127.1' stroke='%23E0633F' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='168' cy='119.1' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3cline x1='207' y1='47.4' x2='207' y2='63.4' stroke='%23E0633F' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='207' cy='55.4' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3cline x1='246' y1='24.8' x2='246' y2='40.8' stroke='%23E0633F' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='246' cy='32.8' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3cline x1='285' y1='16' x2='285' y2='32' stroke='%23E0633F' stroke-width='1.75' stroke-linecap='round'/%3e%3ccircle cx='285' cy='24' r='4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3cline x1='196' y1='78' x2='196' y2='144' stroke='%23E0633F' stroke-width='1.5' stroke-dasharray='5 4'/%3e%3c/svg%3e";

// BioChartist: four parameter logistic fit of dose-response data
const metadata$4 = {
  name: 'Dose-response curve',
  id: 'igraphs.doseresponse',
  thumbnail: img$8,
  icon: img$9,
  categories: ['correlations'],
  description: 'The response against the dose on a logarithmic axis, with a four parameter logistic curve per group and its midpoint (EC50) with a 95% interval, the slope and R squared.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

const dimensions$3 = [{
  id: 'dose',
  name: 'Dose or concentration',
  validTypes: ['number'],
  required: true
}, {
  id: 'response',
  name: 'Response',
  validTypes: ['number'],
  required: true
}, {
  id: 'group',
  name: 'Groups (one curve each)',
  validTypes: ['number', 'date', 'string'],
  required: false
}, colorDimension];

// one row per measurement: the curves are fitted per group in the render
const mapData$3 = function (data, mapping, dataTypes, dimensions) {
  ['group', 'color'].forEach(id => {
    id in mapping ? null : mapping[id] = {
      value: undefined
    };
  });
  const color = rowColor(mapping, dataTypes, dimensions);
  return data.map(d => ({
    dose: d[mapping.dose.value],
    response: d[mapping.response.value],
    group: mapping.group.value ? d[mapping.group.value] : undefined,
    color: color(d)
  }));
};

// BioChartist: four parameter logistic fit of a dose-response curve (least squares).

/** The usable measurements: a dose of 0 or more and a response. */
const doseRows = rows => rows.map(d => ({
  ...d,
  dose: toNumber(d.dose),
  response: toNumber(d.response)
})).filter(d => Number.isFinite(d.dose) && d.dose >= 0 && Number.isFinite(d.response));

// parameters: [bottom, top, log10 of the midpoint, Hill slope]
function model([bottom, top, mid, hill], dose) {
  // a dose of 0 is the limit of ever smaller doses
  if (dose <= 0) {
    const g = hill > 0 ? 0 : hill < 0 ? 1 : 0.5;
    return {
      y: bottom + (top - bottom) * g,
      d: [1 - g, g, 0, 0]
    };
  }
  const x = Math.log10(dose);
  const g = 1 / (1 + Math.pow(10, (mid - x) * hill));
  const slope = -Math.LN10 * g * (1 - g) * (top - bottom);
  return {
    y: bottom + (top - bottom) * g,
    d: [1 - g, g, slope * hill, slope * (mid - x)]
  };
}

/** The response of a fitted curve at a dose. */
const responseAt = (fit, dose) => model([fit.bottom, fit.top, fit.logEc50, fit.hill], dose).y;
const sumSquares = (p, rows) => rows.reduce((a, r) => a + (r.response - model(p, r.dose).y) ** 2, 0);
const normalMatrix = (p, rows, free) => {
  const jj = free.map(() => free.map(() => 0));
  const jr = free.map(() => 0);
  rows.forEach(r => {
    const m = model(p, r.dose);
    free.forEach((a, i) => {
      jr[i] += m.d[a] * (r.response - m.y);
      free.forEach((b, j) => jj[i][j] += m.d[a] * m.d[b]);
    });
  });
  return {
    jj,
    jr
  };
};

// Levenberg-Marquardt from one starting point
function descend(start, rows, free) {
  let p = [...start];
  let rss = sumSquares(p, rows);
  let lambda = 1e-3;
  for (let it = 0; it < 300 && lambda < 1e12; it++) {
    const {
      jj,
      jr
    } = normalMatrix(p, rows, free);
    const inverse = invert(jj.map((row, i) => row.map((v, j) => i === j ? v * (1 + lambda) + lambda * 1e-9 : v)));
    if (!inverse) {
      lambda *= 10;
      continue;
    }
    const next = [...p];
    free.forEach((a, i) => next[a] += inverse[i].reduce((s, v, j) => s + v * jr[j], 0));
    const nextRss = sumSquares(next, rows);
    if (!(nextRss <= rss)) {
      lambda *= 10;
      continue;
    }
    const gain = rss - nextRss;
    p = next;
    rss = nextRss;
    lambda = Math.max(lambda / 10, 1e-12);
    if (gain <= 1e-15 * (rss + 1e-30)) break;
  }
  return {
    p,
    rss
  };
}

/**
 * @param rows    [{dose, response}] already clean (see doseRows)
 * @param options bottom / top: a number holds that end of the curve fixed
 * @returns {null | {bottom, top, hill, logEc50, ec50, lower, upper, r2, n, rss, inside}} with
 *   the 95% interval of the midpoint (symmetric on the log scale; NaN when it cannot be told) and
 *   inside = the midpoint lies within the tested doses. null with fewer than 4 different doses, a
 *   flat response or no curve that fits better than a flat line.
 */
function fitDoseResponse(rows, {
  bottom,
  top
} = {}) {
  const doses = [...new Set(rows.map(r => r.dose))].sort((a, b) => a - b);
  const positive = doses.filter(d => d > 0);
  if (doses.length < 4 || positive.length < 3) return null;
  const fixed = [bottom, top].map(v => Number.isFinite(v) ? v : null);
  const free = [0, 1, 2, 3].filter(i => i > 1 || fixed[i] === null);
  const n = rows.length;
  if (n <= free.length) return null;
  const means = doses.map(d => {
    const own = rows.filter(r => r.dose === d);
    return own.reduce((a, r) => a + r.response, 0) / own.length;
  });
  const low = Math.min(...means);
  const high = Math.max(...means);
  if (!(high > low)) return null;
  const mean = rows.reduce((a, r) => a + r.response, 0) / n;
  const total = rows.reduce((a, r) => a + (r.response - mean) ** 2, 0);
  const first = Math.log10(positive[0]);
  const last = Math.log10(positive[positive.length - 1]);
  let best = null;
  const starts = [0.1, 0.3, 0.5, 0.7, 0.9].map(f => first + (last - first) * f);
  starts.forEach(mid => {
    [-3, -1, -0.5, 0.5, 1, 3].forEach(hill => {
      const found = descend([fixed[0] ?? low, fixed[1] ?? high, mid, hill], rows, free);
      if (Number.isFinite(found.rss) && (!best || found.rss < best.rss)) best = found;
    });
  });
  if (!best || !(best.rss < total * (1 - 1e-9))) return null;
  let [b, t, mid, hill] = best.p;
  // (bottom, top, slope) and (top, bottom, -slope) are the same curve: keep the top above
  if (fixed[0] === null && fixed[1] === null && b > t) [b, t, hill] = [t, b, -hill];
  // a midpoint far outside the doses, or a step with no slope to measure, is no answer
  if (mid < first - 2 || mid > last + 2 || Math.abs(hill) > 60) return null;
  const df = n - free.length;
  const inverse = invert(normalMatrix([b, t, mid, hill], rows, free).jj);
  const variance = inverse ? inverse[free.indexOf(2)][free.indexOf(2)] * best.rss / df : NaN;
  const half = variance >= 0 ? tCritical95(df) * Math.sqrt(variance) : NaN;
  return {
    bottom: b,
    top: t,
    hill,
    logEc50: mid,
    ec50: Math.pow(10, mid),
    lower: Math.pow(10, mid - half),
    upper: Math.pow(10, mid + half),
    r2: 1 - best.rss / total,
    n,
    rss: best.rss,
    inside: mid >= first && mid <= last
  };
}

// BioChartist: dose-response curves with a four parameter logistic fit

/** Three significant digits, without trailing zeros. */
const short = v => String(+v.toPrecision(3));
function fitText$1(name, fit, label) {
  const lead = name ? `${name}: ` : '';
  if (!fit) return `${lead}the curve could not be fitted (it needs 4 doses and a change in the response)`;
  const interval = Number.isFinite(fit.lower) && Number.isFinite(fit.upper) ? ` (95% CI ${short(fit.lower)}–${short(fit.upper)})` : '';
  const outside = fit.inside ? '' : ', outside the tested doses';
  return `${lead}${label} = ${short(fit.ec50)}${interval}${outside}; Hill = ${fit.hill.toFixed(2)}; R² = ${fit.r2.toFixed(3)}`;
}
function render$4(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    pointsKind,
    fixBottom,
    bottomValue,
    fixTop,
    topValue,
    showMidpoint,
    midpointName,
    showResults,
    dotsDiameter,
    pointsOpacity,
    strokeWidth,
    xTitle,
    yTitle,
    colorScale
  } = visualOptions;
  const rows = doseRows(data);
  const options = {
    bottom: fixBottom ? bottomValue : undefined,
    top: fixTop ? topValue : undefined
  };
  const groups = d3.groups(rows, d => d.group).map(([group, own]) => {
    const fit = fitDoseResponse(own, options);
    const byDose = d3.groups(own, d => d.dose).map(([dose, list]) => {
      const s = summarize(list.map(d => d.response));
      const error = pointsKind === 'sd' || pointsKind === 'se' ? errorOf(s, pointsKind) : NaN;
      return {
        dose,
        mean: s.mean,
        error
      };
    });
    return {
      name: group === undefined || group === null ? '' : String(group),
      color: own[0].color,
      rows: own,
      byDose,
      fit
    };
  });
  const {
    svg,
    chartWidth,
    chartHeight
  } = frame(svgNode, visualOptions);
  const positive = rows.map(d => d.dose).filter(v => v > 0);
  const [first = 0.1, last = 10] = d3.extent(positive);
  const hasZero = rows.some(d => d.dose === 0);
  const margin = Math.pow(last / first || 10, 0.05) * 1.02;
  // a dose of 0 has no place on a logarithmic axis: it gets its own column on the left
  const zeroWidth = hasZero ? 50 : 0;
  const xScale = d3.scaleLog().domain([first / margin, last * margin]).range([zeroWidth, chartWidth]);
  const xOf = dose => dose > 0 ? xScale(dose) : 10;
  const ys = groups.flatMap(g => [...(pointsKind === 'values' ? g.rows.map(d => d.response) : []), ...g.byDose.flatMap(d => [d.mean - (d.error || 0), d.mean + (d.error || 0)]), ...(g.fit ? [responseAt(g.fit, first), responseAt(g.fit, last)] : [])]);
  const [lo = 0, hi = 1] = d3.extent(ys.filter(Number.isFinite));
  const room = (hi - lo || 1) * 0.07;
  const yScale = d3.scaleLinear().domain([lo - room, hi + room]).range([chartHeight, 0]);
  const titles = axes(svg, {
    xScale,
    yScale,
    styles,
    xTitle: xTitle || String(mapping.dose.value),
    yTitle: yTitle || String(mapping.response.value)
  });
  // powers of ten written plainly, with the unlabelled ticks between them
  svg.select('[id="x axis"]').call(d3.axisBottom(xScale).ticks(8, '~g'));
  titles.x.raise();
  // the title was centred on the logarithmic part only
  titles.x.attr('x', chartWidth / 2);
  if (hasZero) {
    // the y axis moves to the far left, before the column of the zero dose
    svg.select('[id="y axis"]').attr('transform', 'translate(0,0)');
    titles.y.attr('x', 0);
    const zero = svg.append('g').attr('class', 'ig-dose-zero');
    zero.append('line').attr('x1', 0).attr('x2', zeroWidth).attr('y1', chartHeight).attr('y2', chartHeight).attr('stroke', '#000000');
    zero.append('line').attr('x1', 10).attr('x2', 10).attr('y1', chartHeight).attr('y2', chartHeight + 6).attr('stroke', '#000000');
    zero.append('text').styles(styles.labelSecondary).attr('x', 10).attr('y', chartHeight + 18).attr('text-anchor', 'middle').text('0');
    zero.append('path').attr('d', `M${zeroWidth - 9},${chartHeight + 5}l4,-10M${zeroWidth - 4},${chartHeight + 5}l4,-10`).attr('stroke', '#000000').attr('fill', 'none');
  }
  const doses = d3.range(121).map(i => first * Math.pow(last / first, i / 120));
  const line = d3.line().x(p => xScale(p.dose)).y(p => yScale(p.y));
  const layer = svg.append('g').attr('id', 'groups');
  groups.forEach(g => {
    const color = colorScale(g.color);
    const one = layer.append('g').attr('class', 'ig-dose-group');
    if (g.fit) {
      one.append('path').attr('class', 'ig-dose-curve').attr('d', line(doses.map(dose => ({
        dose,
        y: responseAt(g.fit, dose)
      })))).attr('fill', 'none').attr('stroke', color).attr('stroke-width', strokeWidth);
      if (showMidpoint && g.fit.inside) {
        const x = xScale(g.fit.ec50);
        const y = yScale(responseAt(g.fit, g.fit.ec50));
        one.append('path').attr('class', 'ig-dose-midpoint').attr('d', `M${zeroWidth},${y}H${x}V${chartHeight}`).attr('stroke', color).attr('stroke-width', 1).attr('stroke-dasharray', '4 3').attr('fill', 'none');
      }
    }
    const marks = pointsKind === 'values' ? g.rows.map(d => ({
      dose: d.dose,
      mean: d.response,
      error: NaN
    })) : g.byDose;
    marks.forEach(m => {
      const x = xOf(m.dose);
      if (Number.isFinite(m.error)) {
        one.append('path').attr('class', 'ig-dose-error').attr('d', `M${x},${yScale(m.mean - m.error)}V${yScale(m.mean + m.error)}M${x - 4},${yScale(m.mean - m.error)}h8M${x - 4},${yScale(m.mean + m.error)}h8`).attr('stroke', color).attr('stroke-width', 1.3).attr('fill', 'none');
      }
      one.append('circle').attr('class', 'ig-dose-point').attr('cx', x).attr('cy', yScale(m.mean)).attr('r', Math.max(1, dotsDiameter / 2)).attr('fill', color).attr('fill-opacity', pointsOpacity);
    });
  });
  if (showResults) {
    const label = midpointName || 'EC50';
    groups.forEach((g, i) => {
      const t = svg.append('text').attr('class', 'ig-dose-result ig-colored').styles(styles.labelSecondary).style('fill', colorScale(g.color)).attr('x', 0).attr('y', chartHeight + 52 + i * 13).attr('data-name', g.name).attr('data-label', label).text(fitText$1(g.name, g.fit, label));
      if (!g.fit) return;
      ['ec50', 'lower', 'upper', 'hill', 'r2'].forEach(k => t.attr(`data-${k}`, g.fit[k]));
      t.attr('data-inside', g.fit.inside ? 1 : 0);
    });
  }
  colorLegend(svgNode, visualOptions, mapping.color.value || mapping.group.value, colorScale);
}

// BioChartist: options of the dose-response curves
const visualOptions$4 = {
  ...frameOptions({
    bottom: 90
  }),
  pointsKind: {
    type: 'text',
    label: 'Points at each dose',
    group: 'chart',
    options: [{
      label: 'Mean ± standard deviation',
      value: 'sd'
    }, {
      label: 'Mean ± standard error',
      value: 'se'
    }, {
      label: 'Every measurement',
      value: 'values'
    }],
    default: 'sd'
  },
  fixBottom: {
    type: 'boolean',
    label: 'Fix the bottom of the curve',
    default: false,
    group: 'chart'
  },
  bottomValue: {
    type: 'number',
    label: 'Bottom value',
    default: 0,
    group: 'chart',
    disabled: {
      fixBottom: false
    }
  },
  fixTop: {
    type: 'boolean',
    label: 'Fix the top of the curve',
    default: false,
    group: 'chart'
  },
  topValue: {
    type: 'number',
    label: 'Top value',
    default: 100,
    group: 'chart',
    disabled: {
      fixTop: false
    }
  },
  showMidpoint: {
    type: 'boolean',
    label: 'Show the lines of the midpoint',
    default: true,
    group: 'chart'
  },
  dotsDiameter: {
    type: 'number',
    label: 'Diameter of points',
    default: 8,
    group: 'chart'
  },
  pointsOpacity: {
    type: 'number',
    label: 'Opacity of points',
    default: 0.9,
    group: 'chart'
  },
  strokeWidth: {
    type: 'number',
    label: 'Curve width',
    default: 2,
    group: 'chart'
  },
  showResults: {
    type: 'boolean',
    label: 'Write the fitted values under the plot',
    default: true,
    group: 'labels'
  },
  midpointName: {
    type: 'text',
    label: 'Name of the midpoint (empty: EC50)',
    default: '',
    group: 'labels'
  },
  xTitle: {
    type: 'text',
    label: 'X axis title',
    default: '',
    group: 'labels'
  },
  yTitle: {
    type: 'text',
    label: 'Y axis title',
    default: '',
    group: 'labels'
  },
  ...legendOptions,
  ...colorScaleOption
};

var doseresponse = {
  metadata: metadata$4,
  dimensions: dimensions$3,
  mapData: mapData$3,
  render: render$4,
  visualOptions: visualOptions$4,
  styles
};

var img$7 = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cpolygon class='cls-1' points='25.65 29.708 33.838 33.541 35.881 27.129 25.356 21.205 25.476 24.666 25.476 24.666 25.65 29.708'/%3e %3cpolygon class='cls-2' points='34.57 48 37.663 37.539 37.078 37.266 37.078 37.266 34.47 36.045 34.47 36.046 24.745 31.493 22.25 33.081 24.727 48 34.57 48'/%3e %3cpolygon class='cls-1' points='37.927 35.454 48 40.169 48 22.979 36.884 27.273 34.75 33.968 35.318 34.234 35.318 34.234 37.926 35.455 37.927 35.454'/%3e %3cpolygon class='cls-1' points='8 39.776 21.921 30.919 21.921 30.919 23.653 29.817 23.455 24.112 8 22.684 8 39.776'/%3e %3cpolygon class='cls-2' points='21.334 33.664 21.308 33.681 21.307 33.68 8 42.147 8 48 23.713 48 21.334 33.664'/%3e %3cpolygon class='cls-1' points='25.315 20.035 36.52 26.341 48 21.907 48 8 24.899 8 25.315 20.035'/%3e %3cpolygon class='cls-2' points='38.579 37.968 35.612 48 48 48 48 42.378 38.579 37.968'/%3e %3cpolygon class='cls-1' points='23.42 23.104 23.407 22.736 23.407 22.736 22.898 8 8 8 8 21.68 23.42 23.104'/%3e%3c/svg%3e";

var img$6 = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cclipPath id='vt'%3e%3ccircle cx='160' cy='80' r='68'/%3e%3c/clipPath%3e%3cg clip-path='url(%23vt)'%3e%3cpath d='M145.4%2c10L145.7%2c15.9L136.3%2c35L126.4%2c33.4L100.2%2c15.1L95.7%2c10Z' fill='%23136E86' fill-opacity='0.47' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M139%2c37L136.3%2c35L145.7%2c15.9L155.4%2c27.6L148.9%2c33.3Z' fill='%23136E86' fill-opacity='0.84' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M155.4%2c27.6L145.7%2c15.9L145.4%2c10L163.7%2c10L165.3%2c27.3Z' fill='%23136E86' fill-opacity='0.68' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M201.9%2c10L195.9%2c21.1L167.8%2c30L165.3%2c27.3L163.7%2c10Z' fill='%236CC5C0' fill-opacity='0.53' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M123.5%2c57L118.2%2c58.1L109.6%2c51.3L100.2%2c15.1L126.4%2c33.4L123.9%2c56.1Z' fill='%23136E86' fill-opacity='0.89' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M143.4%2c47L123.9%2c56.1L126.4%2c33.4L136.3%2c35L139%2c37Z' fill='%23136E86' fill-opacity='0.74' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M147.2%2c51.5L143.4%2c47L139%2c37L148.9%2c33.3L164.5%2c45.7L164%2c47.4L162.6%2c50.4L152.7%2c53.8Z' fill='%23136E86' fill-opacity='0.58' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M164.5%2c45.7L148.9%2c33.3L155.4%2c27.6L165.3%2c27.3L167.8%2c30L167.5%2c39.9Z' fill='%23136E86' fill-opacity='0.95' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M164.5%2c45.7L167.5%2c39.9L190.8%2c43.6L190.8%2c44.4L187.4%2c49.7L164%2c47.4Z' fill='%236CC5C0' fill-opacity='0.79' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M190.8%2c43.6L167.5%2c39.9L167.8%2c30L195.9%2c21.1L195.3%2c34.7Z' fill='%236CC5C0' fill-opacity='0.63' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M190.8%2c43.6L195.3%2c34.7L211.5%2c46.3L204.9%2c59.4L190.8%2c44.4Z' fill='%236CC5C0' fill-opacity='0.47' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M230%2c10L230%2c41.9L211.5%2c46.3L195.3%2c34.7L195.9%2c21.1L201.9%2c10Z' fill='%236CC5C0' fill-opacity='0.84' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M90%2c10L95.7%2c10L100.2%2c15.1L109.6%2c51.3L90%2c67.7Z' fill='%23136E86' fill-opacity='0.68' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M110.6%2c71.9L107.3%2c73.3L90%2c75.5L90%2c67.7L109.6%2c51.3L118.2%2c58.1Z' fill='%23136E86' fill-opacity='0.53' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M132.8%2c68.5L126.3%2c77.4L110.6%2c71.9L118.2%2c58.1L123.5%2c57L132.1%2c64.9Z' fill='%23136E86' fill-opacity='0.89' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M147.2%2c51.5L132.1%2c64.9L123.5%2c57L123.9%2c56.1L143.4%2c47Z' fill='%23136E86' fill-opacity='0.74' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M152.1%2c61.4L148.4%2c68L140.9%2c71.8L132.8%2c68.5L132.1%2c64.9L147.2%2c51.5L152.7%2c53.8Z' fill='%23136E86' fill-opacity='0.58' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M152.1%2c61.4L152.7%2c53.8L162.6%2c50.4L171.9%2c60.6L175%2c72.7L167.5%2c77.7Z' fill='%23136E86' fill-opacity='0.95' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M171.9%2c60.6L162.6%2c50.4L164%2c47.4L187.4%2c49.7L187%2c50.5Z' fill='%236CC5C0' fill-opacity='0.79' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M171.9%2c60.6L187%2c50.5L190.5%2c67.6L179.8%2c73.8L175%2c72.7Z' fill='%236CC5C0' fill-opacity='0.63' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M187.4%2c49.7L190.8%2c44.4L204.9%2c59.4L205.8%2c65.1L205.4%2c65.8L203.3%2c67.6L190.5%2c67.6L187%2c50.5Z' fill='%236CC5C0' fill-opacity='0.47' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M230%2c59.4L205.8%2c65.1L204.9%2c59.4L211.5%2c46.3L230%2c41.9Z' fill='%236CC5C0' fill-opacity='0.84' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M90%2c75.5L107.3%2c73.3L117.8%2c90.1L114.6%2c94.1L90%2c89.9Z' fill='%23136E86' fill-opacity='0.68' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M110.6%2c71.9L126.3%2c77.4L127.7%2c85.7L117.8%2c90.1L107.3%2c73.3Z' fill='%23136E86' fill-opacity='0.53' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M140.9%2c71.8L144.1%2c83.5L129%2c86.7L127.7%2c85.7L126.3%2c77.4L132.8%2c68.5Z' fill='%23136E86' fill-opacity='0.89' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M148.4%2c68L160.1%2c85.4L156.3%2c87.4L150.5%2c87.4L144.1%2c83.5L140.9%2c71.8Z' fill='%23136E86' fill-opacity='0.74' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M152.1%2c61.4L167.5%2c77.7L161.4%2c85.2L160.1%2c85.4L148.4%2c68Z' fill='%23136E86' fill-opacity='0.58' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M175%2c72.7L179.8%2c73.8L180.3%2c74.5L181.1%2c95.9L169.8%2c95.4L161.4%2c85.2L167.5%2c77.7Z' fill='%23F98466' fill-opacity='0.95' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M181.1%2c95.9L180.3%2c74.5L192.2%2c85.5L181.5%2c96.1Z' fill='%23F98466' fill-opacity='0.79' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M190.5%2c67.6L203.3%2c67.6L202.3%2c88.4L192.2%2c85.5L180.3%2c74.5L179.8%2c73.8Z' fill='%236CC5C0' fill-opacity='0.63' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M203.3%2c67.6L205.4%2c65.8L229.4%2c88.2L204.2%2c91.4L202.3%2c88.4Z' fill='%23F98466' fill-opacity='0.47' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M230%2c88.3L229.4%2c88.2L205.4%2c65.8L205.8%2c65.1L230%2c59.4Z' fill='%236CC5C0' fill-opacity='0.84' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M90%2c90.4L108.5%2c108.1L90%2c129.8Z' fill='%23A9B8C4' fill-opacity='0.68' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M90%2c90.4L90%2c89.9L114.6%2c94.1L118.6%2c107.3L108.5%2c108.1Z' fill='%23A9B8C4' fill-opacity='0.53' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M129%2c86.7L134.4%2c103.5L125%2c111.5L124.3%2c111.4L118.6%2c107.3L114.6%2c94.1L117.8%2c90.1L127.7%2c85.7Z' fill='%23A9B8C4' fill-opacity='0.89' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M144.1%2c83.5L150.5%2c87.4L136.2%2c103.4L134.4%2c103.5L129%2c86.7Z' fill='%23A9B8C4' fill-opacity='0.74' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M150.5%2c87.4L156.3%2c87.4L154.1%2c105.8L145.8%2c108.3L136.2%2c103.4Z' fill='%23A9B8C4' fill-opacity='0.58' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M161.4%2c85.2L169.8%2c95.4L167.4%2c110.9L165%2c112.7L154.1%2c105.8L156.3%2c87.4L160.1%2c85.4Z' fill='%23A9B8C4' fill-opacity='0.95' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M181.1%2c95.9L181.5%2c96.1L189.1%2c106.1L188.6%2c110.4L187.4%2c111.9L167.4%2c110.9L169.8%2c95.4Z' fill='%23F98466' fill-opacity='0.79' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M192.2%2c85.5L202.3%2c88.4L204.2%2c91.4L204.1%2c91.6L189.1%2c106.1L181.5%2c96.1Z' fill='%23F98466' fill-opacity='0.63' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M189.1%2c106.1L204.1%2c91.6L210.4%2c109.7L210.4%2c110.1L204.4%2c114.5L188.6%2c110.4Z' fill='%23F98466' fill-opacity='0.47' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M204.2%2c91.4L229.4%2c88.2L230%2c88.3L230%2c91.8L210.4%2c109.7L204.1%2c91.6Z' fill='%23F98466' fill-opacity='0.84' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M230%2c120.5L210.4%2c110.1L210.4%2c109.7L230%2c91.8Z' fill='%23F98466' fill-opacity='0.68' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M90%2c129.8L108.5%2c108.1L118.6%2c107.3L124.3%2c111.4L90%2c141.5Z' fill='%23A9B8C4' fill-opacity='0.53' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M125%2c111.5L130.8%2c124.2L104.8%2c150L90%2c150L90%2c141.5L124.3%2c111.4Z' fill='%23A9B8C4' fill-opacity='0.89' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M136.2%2c103.4L145.8%2c108.3L147%2c122.1L141%2c129.3L130.8%2c124.2L125%2c111.5L134.4%2c103.5Z' fill='%23A9B8C4' fill-opacity='0.74' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M154.1%2c105.8L165%2c112.7L163.4%2c119.8L147%2c122.1L145.8%2c108.3Z' fill='%23A9B8C4' fill-opacity='0.58' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M163.4%2c119.8L165.7%2c125.4L152.6%2c150L148.2%2c150L141%2c129.3L147%2c122.1Z' fill='%23A9B8C4' fill-opacity='0.95' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M167.4%2c110.9L187.4%2c111.9L187.3%2c112.9L177.9%2c129.6L165.7%2c125.4L163.4%2c119.8L165%2c112.7Z' fill='%23A9B8C4' fill-opacity='0.79' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M188.6%2c150L177.9%2c129.6L187.3%2c112.9L207.2%2c150Z' fill='%23F98466' fill-opacity='0.63' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M188.6%2c110.4L204.4%2c114.5L209.4%2c150L207.2%2c150L187.3%2c112.9L187.4%2c111.9Z' fill='%23F98466' fill-opacity='0.47' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M230%2c150L209.4%2c150L204.4%2c114.5L210.4%2c110.1L230%2c120.5Z' fill='%23F98466' fill-opacity='0.84' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M104.8%2c150L130.8%2c124.2L141%2c129.3L148.2%2c150Z' fill='%23A9B8C4' fill-opacity='0.68' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3cpath d='M152.6%2c150L165.7%2c125.4L177.9%2c129.6L188.6%2c150Z' fill='%23A9B8C4' fill-opacity='0.53' stroke='white' stroke-width='1.25' stroke-linejoin='round'/%3e%3c/g%3e%3ccircle cx='160' cy='80' r='68' fill='none' stroke='%237F909E' stroke-width='1.5'/%3e%3c/svg%3e";

const metadata$3 = {
  name: 'Treemap (Voronoi)',
  id: 'rawgraphs.voronoitreemap',
  thumbnail: img$6,
  icon: img$7,
  categories: ['hierarchies', 'proportions'],
  description: 'It displays hierarchically structured data and a related quantitative dimension. It is composed of an area divided into small cells, representing the last level of the tree structure, computed using the Voronoi tessellation. The cells’ size depends on the quantitative dimension. the dimensions are calculated iteratively, therefore area could be not fully representative of the mapped value.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/treemap',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-treemap/'
};

const dimensions$2 = [{
  id: 'hierarchy',
  name: 'Hierarchy',
  validTypes: ['number', 'date', 'string'],
  required: true,
  multiple: true
}, {
  id: 'size',
  name: 'Size',
  validTypes: ['number'],
  required: false,
  aggregation: true,
  aggregationDefault: 'sum'
}, {
  id: 'color',
  name: 'Color',
  validTypes: ['number', 'date', 'string'],
  required: false,
  aggregation: true,
  aggregationDefault: {
    number: 'sum',
    string: 'csvDistinct',
    date: 'csvDistinct'
  }
}, {
  id: 'label',
  name: 'Label',
  validTypes: ['number', 'date', 'string'],
  required: false,
  multiple: true,
  aggregation: true,
  aggregationDefault: 'csvDistinct'
}];

const mapData$2 = function (data, mapping, dataTypes, dimensions) {
  const colorAggregator = getDimensionAggregator('color', mapping, dataTypes, dimensions);
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);
  const labelAggregators = getDimensionAggregator('label', mapping, dataTypes, dimensions);

  // add the non-compulsory dimensions.
  'color' in mapping ? null : mapping.color = {
    value: undefined
  };
  'size' in mapping ? null : mapping.size = {
    value: undefined
  };
  'label' in mapping ? null : mapping.label = {
    value: undefined
  };
  const results = [];
  d3.rollups(data, v => {
    const item = {
      hierarchy: new Map(mapping.hierarchy.value.map(d => [d, v[0][d]])),
      //get the first one since it's grouped
      size: mapping.size.value ? sizeAggregator(v.map(d => d[mapping.size.value])) : v.length,
      color: mapping.color.value ? colorAggregator(v.map(d => d[mapping.color.value])) : 'cells color',
      label: mapping.label.value ? mapping.label.value.map((label, i) => {
        return labelAggregators[i](v.map(d => d[label]));
      }) : undefined // create array of strings
    };
    results.push(item);
    return item;
  }, ...mapping.hierarchy.value.map(level => d => d[level]) // create a grouping for each level of the hierarchy
  );
  return results;
};

/*
Credits:
Inspired by https://observablehq.com/@d3/treemap
*/

// text colour that reads on a fill: dark on light colours, white on dark ones
function readableOn$1(color) {
  const c = d3.rgb(color);
  if (Number.isNaN(c.r)) return '#1b1f27';
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  return lum > 0.6 ? '#1b1f27' : '#ffffff';
}
function render$3(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard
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
    // chart options
    seed,
    padding,
    clipToPolygon,
    rotation,
    edges,
    isRegular,
    // labels
    showLabelsOutline,
    showLeafNames,
    autoHideLabels,
    //showHierarchyLabels,
    labelStyles
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  const chartHeight = height - margin.top - margin.bottom;

  // create the hierarchical structure
  const nest = d3.rollup(data, v => v[0], ...mapping.hierarchy.value.map(level => d => d.hierarchy.get(level)));
  const hierarchy = d3.hierarchy(nest).sum(d => d[1] instanceof Map ? 0 : d[1].size); // since maps have a .size porperty in native javascript, sum only values for leaves, and not for Maps

  // sets the pseudorandom number generator which is used when randomness is required
  // this will produce repeatible repeatable results
  const random = d3.randomNormal.source(d3.randomLcg(seed))(0, 1);
  let voronoiTreemap = d3VoronoiTreemap.voronoiTreemap().prng(random);

  // set the minimum weight ratio to zero to get more proportional areas
  voronoiTreemap.minWeightRatio(0);
  if (clipToPolygon) {
    // create the points
    let points = d3.range(edges).map(i => {
      const rad = rotation * Math.PI / 180 + i / edges * 2 * Math.PI;
      return [Math.cos(rad), Math.sin(rad)];
    });
    //calculatet scales
    let hscale = d3.scaleLinear().domain(d3.extent(points, d => d[0])).range([-chartWidth / 2, chartWidth / 2]);
    let vscale = d3.scaleLinear().domain(d3.extent(points, d => d[1])).range([-chartHeight / 2, chartHeight / 2]);

    // create the shape
    let clipShape = points.map(d => {
      return isRegular ? chartHeight > chartWidth ?
      // if user asks for a regular polygon,
      // use the scale of tthe shortest dimension
      [hscale(d[0]), hscale(d[1])] : [vscale(d[0]), vscale(d[1])] :
      // else use the two separate scales
      [hscale(d[0]), vscale(d[1])];
    });
    // use clipping
    voronoiTreemap.clip(clipShape);
  } else {
    voronoiTreemap.size([chartWidth, chartHeight]);
  }

  // compute the tesselation
  voronoiTreemap(hierarchy);

  // get nodes
  let allNodes = hierarchy.descendants().sort((a, b) => d3.ascending(a.height, b.height));

  // @TODO understand how to place labels for hierarchical cells
  // below the old code for normal treemaps
  // if (showHierarchyLabels) {
  //   treemap.paddingTop(12)
  // }

  // add background
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('id', 'viz')
  // translate to the center
  .attr('transform', clipToPolygon ? 'translate(' + (margin.left + chartWidth / 2) + ',' + (margin.top + chartHeight / 2) + ')' : 'translate(' + margin.left + ',' + margin.top + ')');

  // draw cells
  svg.append('g').attr('id', 'cells').selectAll('path').data(allNodes).enter().append('path')
  // d.polygon is the computed Voronoï cell encoding the relative weight of underlying original data
  .attr('d', d => d3.line()(d.polygon) + 'z').attr('fill', d => d.height > 0 ? 'none' : colorScale(d.data[1].color)).attr('data-seg', (d, i) => 'vt' + i).attr('stroke', background).attr('stroke-width', d => (d.height + 1) * padding).attr('id', d => d.data[0]);

  // without a Label variable, each cell is named by its last level
  const hasLabel = !!(mapping.label && mapping.label.value && mapping.label.value.length);

  // draw labels
  allNodes.forEach((d, i) => d.segId = 'vt' + i);
  let labels = svg.append('g').attr('id', 'labels').selectAll('text').data(allNodes.filter(d => d.height === 0 && (hasLabel || showLeafNames))).enter().append('text').attr('class', 'ig-label ig-onfill') // ig-onfill: the text colour follows the cell's fill
  .attr('data-seg', d => d.segId).attr('text-anchor', 'middle').attr('dominant-baseline', 'text-before-edge');
  labels.selectAll('tspan').data((d, i, a) => {
    if (!hasLabel) return [d.data[0]];
    return Array.isArray(d.data[1].label) ? d.data[1].label : [d.data[1].label];
  }).join('tspan').attr('x', 3).attr('y', (d, i) => i * 1.1 + 0.2 + 'em').text((d, i) => {
    if (d && hasLabel && mapping.label.dataType[i].type === 'date') {
      return d3.timeFormat(dateFormats$1[mapping.label.dataType[i].dateFormat])(d);
    } else {
      return d;
    }
  }).styles((d, i) => styles[labelStyles[i]] || styles.labelPrimary);

  // the name takes the colour that reads on its cell
  labels.each(function (d) {
    const ink = readableOn$1(colorScale(d.data[1].color));
    d3.select(this).style('fill', ink).selectAll('tspan').style('fill', ink);
  });

  // align labels to the center of polygon
  labels.call(sel => {
    return sel.attr('transform', function (d) {
      const height = this.getBBox().height;
      return 'translate(' + d.polygon.site.x + ',' + (d.polygon.site.y - height / 2) + ')';
    });
  });
  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    labels.styles(styles.labelOutline);
  }
  if (autoHideLabels) {
    labelsOcclusion(labels, d => d.value);
  }
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$3 = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 10,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 10,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 10,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 10,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  seed: {
    type: 'number',
    label: 'Seed for random computations',
    default: 0,
    // step: 0.1,
    // min: 0,
    // max: 1,
    group: 'chart'
  },
  padding: {
    type: 'number',
    label: 'Padding',
    default: 2,
    group: 'chart'
  },
  clipToPolygon: {
    type: 'boolean',
    label: 'Clip to polygon',
    default: true,
    group: 'chart'
  },
  edges: {
    type: 'number',
    label: 'Polygon edges',
    default: 60,
    min: 3,
    group: 'chart',
    disabled: {
      clipToPolygon: false
    }
  },
  rotation: {
    type: 'number',
    label: 'Polygon rotation',
    default: 0,
    min: 0,
    max: 360,
    group: 'chart',
    disabled: {
      clipToPolygon: false
    }
  },
  isRegular: {
    type: 'boolean',
    label: 'Regular polygon',
    default: true,
    disabled: {
      clipToPolygon: false
    },
    group: 'chart'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  labelStyles: {
    type: 'text',
    label: 'Label',
    group: 'labels',
    options: [{
      label: 'Primary',
      value: 'labelPrimary'
    }, {
      label: 'Secondary',
      value: 'labelSecondary'
    }, {
      label: 'Italic',
      value: 'labelItalic'
    }],
    default: 'labelPrimary',
    repeatFor: 'label',
    repeatDefault: ['labelPrimary', 'labelSecondary', 'labelItalic']
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels'
  },
  showLeafNames: {
    type: 'boolean',
    label: 'Name the cells by their last level',
    default: true,
    group: 'labels'
  },
  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'labels'
  }

  // showHierarchyLabels: {
  //   type: 'boolean',
  //   label: 'Show hierarchy labels',
  //   default: false,
  //   group: 'labels',
  // },
};

var voronoitreemap = {
  metadata: metadata$3,
  dimensions: dimensions$2,
  mapData: mapData$2,
  render: render$3,
  visualOptions: visualOptions$3,
  styles
};

var img$5 = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2395e5c0%3b %7d .cls-2 %7b fill: %2306c26c%3b %7d %3c/style%3e %3c/defs%3e %3cg id='secundary'%3e %3cpath class='cls-1' d='M25.25%2c11H11v8.57l8.2656-.5908ZM18%2c14a1%2c1%2c0%2c1%2c1%2c1-1A1%2c1%2c0%2c0%2c1%2c18%2c14Z'/%3e %3cpath class='cls-1' d='M23.5752%2c23.667l-4.2188-3.6914L11%2c20.5732V33.5518L19.5889%2c37.62ZM19%2c26a1%2c1%2c0%2c1%2c1%2c1%2c1A1%2c1%2c0%2c0%2c1%2c19%2c26Z'/%3e %3cpath class='cls-1' d='M33.8789%2c30.4365%2c30.0166%2c24H24.52L20.4717%2c38.1689%2c23.79%2c41.292l9.7657-8.2627ZM26%2c29a1%2c1%2c0%2c1%2c1%2c1-1A1%2c1%2c0%2c0%2c1%2c26%2c29Z'/%3e %3cpath class='cls-1' d='M24.3076%2c42.1641%2c24.7275%2c45H45V38.8223L34.1084%2c33.8711ZM37%2c40a1%2c1%2c0%2c1%2c1-1%2c1A1%2c1%2c0%2c0%2c1%2c37%2c40Z'/%3e %3cpath class='cls-1' d='M34.5693%2c32.9824%2c45%2c37.7236V23L34.8662%2c30.6ZM42%2c30a1%2c1%2c0%2c1%2c1-1%2c1A1%2c1%2c0%2c0%2c1%2c42%2c30Z'/%3e %3c/g%3e %3cg id='primary'%3e %3cpath class='cls-2' d='M19.6221%2c38.7422%2c11%2c34.6582V45H23.7168l-.4131-2.793ZM13%2c44a1%2c1%2c0%2c1%2c1%2c1-1A1%2c1%2c0%2c0%2c1%2c13%2c44Z'/%3e %3cpath class='cls-2' d='M24.33%2c23h5.6308l4.4219-11.0527L33.9834%2c11H26.5l-6.2939%2c8.3906ZM26%2c18a1%2c1%2c0%2c1%2c1-1%2c1A1%2c1%2c0%2c0%2c1%2c26%2c18Z'/%3e %3cpath class='cls-2' d='M30.8564%2c23.4551l3.6836%2c6.14L45%2c21.75V20.125l-9.8555-7.3916ZM36%2c22a1%2c1%2c0%2c1%2c1-1%2c1A1%2c1%2c0%2c0%2c1%2c36%2c22Z'/%3e %3cpath class='cls-2' d='M35.0684%2c11l.2627.624L45%2c18.875V11ZM43%2c14a1%2c1%2c0%2c1%2c1%2c1-1A1%2c1%2c0%2c0%2c1%2c43%2c14Z'/%3e %3cpolygon class='cls-2' points='46.305 46.805 44.865 46.805 46.061 48 8 48 8 9.939 9.195 11.135 9.195 9.695 7.5 8 5.805 9.695 5.805 11.135 7 9.939 7 49 46.061 49 44.865 50.195 46.305 50.195 48 48.5 46.305 46.805'/%3e %3c/g%3e%3c/svg%3e";

var img$4 = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cclipPath id='vc'%3e%3crect x='14' y='14' width='292' height='132' rx='12'/%3e%3c/clipPath%3e%3cg clip-path='url(%23vc)'%3e%3cpath d='M14%2c14L48.6%2c14L62.2%2c39.3L55.6%2c54.2L14%2c55.8Z' fill='%236CC5C0'/%3e%3cpath d='M91.9%2c14L85%2c37.7L62.2%2c39.3L48.6%2c14Z' fill='%236CC5C0'/%3e%3cpath d='M127.8%2c14L106.7%2c50.2L102.9%2c51.3L85%2c37.7L91.9%2c14Z' fill='%23A9B8C4'/%3e%3cpath d='M132.8%2c61.3L106.7%2c50.2L127.8%2c14L155.4%2c14L159%2c43.3Z' fill='%23A9B8C4'/%3e%3cpath d='M200.2%2c14L197.3%2c50.2L169.2%2c53.8L159%2c43.3L155.4%2c14Z' fill='%23F98466'/%3e%3cpath d='M197.3%2c50.2L200.2%2c14L228%2c14L231.5%2c33L200.8%2c52.2Z' fill='%23F98466'/%3e%3cpath d='M231.5%2c33L228%2c14L271.5%2c14L277.3%2c37.9L268%2c50.7L233.1%2c35.4Z' fill='%231C3D57'/%3e%3cpath d='M306%2c38.3L277.3%2c37.9L271.5%2c14L306%2c14Z' fill='%231C3D57'/%3e%3cpath d='M64.3%2c82.2L51.4%2c93.7L14%2c78.2L14%2c55.8L55.6%2c54.2Z' fill='%23A9B8C4'/%3e%3cpath d='M102.9%2c51.3L89.8%2c85.1L64.3%2c82.2L55.6%2c54.2L62.2%2c39.3L85%2c37.7Z' fill='%23A9B8C4'/%3e%3cpath d='M132.8%2c61.3L133.3%2c84.6L130.6%2c89.6L92%2c87.5L89.8%2c85.1L102.9%2c51.3L106.7%2c50.2Z' fill='%23A9B8C4'/%3e%3cpath d='M164.6%2c79.7L133.3%2c84.6L132.8%2c61.3L159%2c43.3L169.2%2c53.8L170.9%2c72.3Z' fill='%23F98466'/%3e%3cpath d='M170.9%2c72.3L169.2%2c53.8L197.3%2c50.2L200.8%2c52.2L216.1%2c77.6L213.7%2c81.8L193.8%2c87.3Z' fill='%23F98466'/%3e%3cpath d='M216.1%2c77.6L200.8%2c52.2L231.5%2c33L233.1%2c35.4L226.9%2c73Z' fill='%231C3D57'/%3e%3cpath d='M226.9%2c73L233.1%2c35.4L268%2c50.7L267.1%2c67.7L256.2%2c76.6Z' fill='%231C3D57'/%3e%3cpath d='M268%2c50.7L277.3%2c37.9L306%2c38.3L306%2c87.6L267.1%2c67.7Z' fill='%23136E86'/%3e%3cpath d='M14%2c78.2L51.4%2c93.7L47.6%2c115.9L14%2c130.5Z' fill='%23A9B8C4'/%3e%3cpath d='M94%2c109.6L86.8%2c123.5L56.2%2c123.7L47.6%2c115.9L51.4%2c93.7L64.3%2c82.2L89.8%2c85.1L92%2c87.5Z' fill='%23A9B8C4'/%3e%3cpath d='M130.6%2c89.6L139.6%2c115.7L126.2%2c122L94%2c109.6L92%2c87.5Z' fill='%23F98466'/%3e%3cpath d='M164.6%2c79.7L162.4%2c121L158.2%2c123.7L139.6%2c115.7L130.6%2c89.6L133.3%2c84.6Z' fill='%23F98466'/%3e%3cpath d='M164.6%2c79.7L170.9%2c72.3L193.8%2c87.3L180.4%2c117.3L162.4%2c121Z' fill='%231C3D57'/%3e%3cpath d='M180.4%2c117.3L193.8%2c87.3L213.7%2c81.8L221.1%2c104.6L202.1%2c127.6Z' fill='%23136E86'/%3e%3cpath d='M216.1%2c77.6L226.9%2c73L256.2%2c76.6L255.3%2c105.7L243.1%2c114.3L221.1%2c104.6L213.7%2c81.8Z' fill='%23136E86'/%3e%3cpath d='M256.2%2c76.6L267.1%2c67.7L306%2c87.6L306%2c105.1L283%2c118.3L255.3%2c105.7Z' fill='%23136E86'/%3e%3cpath d='M14%2c146L14%2c130.5L47.6%2c115.9L56.2%2c123.7L59.3%2c146Z' fill='%23A9B8C4'/%3e%3cpath d='M94.6%2c146L59.3%2c146L56.2%2c123.7L86.8%2c123.5Z' fill='%23F98466'/%3e%3cpath d='M94%2c109.6L126.2%2c122L111.8%2c146L94.6%2c146L86.8%2c123.5Z' fill='%231C3D57'/%3e%3cpath d='M158.2%2c123.7L158.2%2c146L111.8%2c146L126.2%2c122L139.6%2c115.7Z' fill='%231C3D57'/%3e%3cpath d='M158.2%2c146L158.2%2c123.7L162.4%2c121L180.4%2c117.3L202.1%2c127.6L210.7%2c146Z' fill='%23136E86'/%3e%3cpath d='M221.1%2c104.6L243.1%2c114.3L239.9%2c146L210.7%2c146L202.1%2c127.6Z' fill='%23136E86'/%3e%3cpath d='M239.9%2c146L243.1%2c114.3L255.3%2c105.7L283%2c118.3L275.6%2c146Z' fill='%23136E86'/%3e%3cpath d='M275.6%2c146L283%2c118.3L306%2c105.1L306%2c146Z' fill='%236CC5C0'/%3e%3c/g%3e%3ccircle cx='37.3' cy='39.4' r='2.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='76' cy='18.6' r='2.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='102.8' cy='26.4' r='2.4' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='129.3' cy='41.9' r='2.4' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='187.4' cy='34.8' r='2.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='209.5' cy='36.6' r='2.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='253.4' cy='28.4' r='2.4' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='294.2' cy='18.6' r='2.4' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='38.5' cy='70.4' r='2.4' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='78.8' cy='57.8' r='2.4' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='116.3' cy='72.3' r='2.4' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='149.7' cy='71.5' r='2.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='191.6' cy='67.6' r='2.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='218.7' cy='51.2' r='2.4' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='241.7' cy='55' r='2.4' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='293.7' cy='57.7' r='2.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='25.8' cy='101.1' r='2.4' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='73.1' cy='109.3' r='2.4' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='114.6' cy='105.3' r='2.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='153' cy='92' r='2.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='174.9' cy='93.2' r='2.4' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='202.1' cy='105.3' r='2.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='236.9' cy='94' r='2.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='274.5' cy='95.2' r='2.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='43.6' cy='142' r='2.4' fill='%23708394' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='73.3' cy='137.9' r='2.4' fill='%23E0633F' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='106.4' cy='126.5' r='2.4' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='131.5' cy='141.6' r='2.4' fill='%231C3D57' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='184.8' cy='141.7' r='2.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='224' cy='123.4' r='2.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='260' cy='127.1' r='2.4' fill='%230D5468' stroke='white' stroke-width='1.25'/%3e%3ccircle cx='298.6' cy='137.3' r='2.4' fill='%232FA39E' stroke='white' stroke-width='1.25'/%3e%3c/svg%3e";

const metadata$2 = {
  name: 'Voronoi Diagram',
  id: 'rawgraphs.voronoidiagram',
  thumbnail: img$4,
  icon: img$5,
  categories: ['Correlations'],
  description: 'It creates the minimum area around each point defined by two variables. When applied to a scatterplot, it is useful to show the distance between points.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/voronoidiagram',
  tutorial: 'https://rawgraphs.io/learning/how-to-make-a-voronoi-diagram/'
};

const dimensions$1 = [{
  id: 'x',
  name: 'X Axis',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'y',
  name: 'Y Axis',
  validTypes: ['number', 'date'],
  required: true
}, {
  id: 'color',
  name: 'Color',
  validTypes: ['number', 'date', 'string'],
  required: false
}, {
  id: 'label',
  name: 'Label',
  validTypes: ['number', 'date', 'string'],
  required: false,
  multiple: true
}];

const mapData$1 = {
  x: 'get',
  y: 'get',
  color: 'get',
  label: 'get'
};

// text colour that reads on a fill: dark on light colours, white on dark ones
function readableOn(color) {
  const c = d3.rgb(color);
  if (Number.isNaN(c.r)) return '#1b1f27';
  const lum = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  return lum > 0.6 ? '#1b1f27' : '#ffffff';
}
function render$2(node, data, visualOptions, mapping, originalData, styles) {
  const {
    width,
    height,
    background,
    xOrigin,
    yOrigin,
    showStroke,
    showPoints,
    dotsDiameter,
    showLegend,
    legendWidth,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    colorScale,
    showLabelsOutline,
    autoHideLabels,
    labelStyles,
    //ticks
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const chartWidth = width - margin.left - margin.right;
  // The titles of the axes used to sit over the data. The plot gives them the room the margins do not
  // have: the title of x below the ticks, the title of y above the axis.
  const extraTop = Math.max(0, (mapping['y'].value ? 18 : 0) - margin.top);
  const extraBottom = Math.max(0, 15 + (mapping['x'].value ? 16 : 0) - margin.bottom);
  const chartHeight = height - margin.top - margin.bottom - extraTop - extraBottom;

  // select the SVG element
  const svg = d3.select(node);
  svg.append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');

  // scales
  // x scale
  const xDomain = xOrigin ? [0, d3.max(data, d => d.x)] : d3.extent(data, d => d.x);
  const xScale = mapping.x.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear();
  xScale.domain(xDomain).rangeRound([0, chartWidth]).nice();

  // y scale
  const yDomain = yOrigin ? [0, d3.max(data, d => d.y)] : d3.extent(data, d => d.y);
  const yScale = mapping.y.dataType.type === 'date' ? d3.scaleTime() : d3.scaleLinear();
  yScale.domain(yDomain).rangeRound([chartHeight, 0]).nice();

  // axes
  const xAxis = createXAxis({
    xScale,
    yScale,
    serieHeight: chartHeight,
    serieWidth: chartWidth,
    yDomain: yScale.domain(),
    xTicksAuto,
    xTicksAmount,
    xTicksOuter,
    label: mapping['x'].value,
    labelOffset: 15 + 12,
    showLabel: true,
    axisLabelStyles: styles.axisLabel
  });
  const yAxis = createYAxis({
    yScale,
    yTicksAuto,
    yTicksAmount,
    yTicksOuter,
    label: mapping['y'].value,
    labelAbove: -6,
    showLabel: true,
    axisLabelStyles: styles.axisLabel
  });
  const vizLayer = svg.append('g').attr('transform', 'translate(' + margin.left + ',' + (margin.top + extraTop) + ')').attr('id', 'visualization');
  let points = data.map(d => [xScale(d.x), yScale(d.y)]);
  const delaunay = d3.Delaunay.from(points);
  const voronoi = delaunay.voronoi([0, 0, chartWidth, chartHeight]);
  vizLayer.append('g').attr('id', 'cells').attr('stroke', showStroke ? '#ccc' : null).selectAll('path').data(points).join('path').attr('fill', (d, i) => colorScale(data[i].color)).attr('data-seg', (d, i) => 'vo' + i).attr('d', (d, i) => voronoi.renderCell(i));
  if (showPoints) {
    vizLayer.append('g').selectAll('cicle').data(data).join('circle').attr('cx', d => xScale(d.x)).attr('cy', d => yScale(d.y)).attr('r', dotsDiameter / 2).attr('fill', 'black');
  }
  const axisLayer = vizLayer.append('g').attr('id', 'axis');
  axisLayer.append('g').call(xAxis);
  axisLayer.append('g').call(yAxis);
  const labelsLayer = vizLayer.append('g').attr('id', 'labels');
  labelsLayer.selectAll('g').data(mapping.label.value ? data : []).join('g').attr('transform', d => `translate(${xScale(d.x)},${yScale(d.y)})`).append('text').attr('class', 'ig-label ig-onfill') // ig-onfill: the text colour follows the cell's fill
  .attr('data-seg', d => 'vo' + data.indexOf(d)).attr('x', 0).attr('y', 0).attr('text-anchor', 'middle').attr('dominant-baseline', 'text-before-edge').selectAll('tspan').data(d => Array.isArray(d.label) ? d.label : [d.label]).join('tspan').attr('x', 0).attr('y', 0).attr('dy', (d, i) => i * 12).text((d, i) => {
    if (d && mapping.label.dataType[i].type === 'date') {
      return d3.timeFormat(dateFormats$1[mapping.label.dataType[i].dateFormat])(d);
    } else {
      return d;
    }
  }).styles((d, i) => styles[labelStyles[i]]);

  // the name takes the colour that reads on its cell
  labelsLayer.selectAll('text').each(function (d) {
    const ink = readableOn(colorScale(d.color));
    d3.select(this).style('fill', ink).selectAll('tspan').style('fill', ink);
  });
  labelsLayer.selectAll('text').call(sel => {
    return sel.attr('transform', function (d) {
      const height = sel.node().getBBox().height;
      return `translate(0,${showPoints ? -height - dotsDiameter / 2 - 2 : -height / 2})`;
    });
  });
  if (showLabelsOutline) {
    // NOTE: Adobe Illustrator does not support paint-order attr
    labelsLayer.selectAll('text').styles(styles.labelOutline);
  }
  if (autoHideLabels) {
    labelsOcclusion(labelsLayer.selectAll('text'), d => d.size);
  }
  if (showLegend) {
    const legendLayer = svg.append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions$2 = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 50,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 50,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  xOrigin: {
    type: 'boolean',
    label: 'Set X origin to 0',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  yOrigin: {
    type: 'boolean',
    label: 'Set Y origin to 0',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  showStroke: {
    type: 'boolean',
    label: 'Show stroke',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  showPoints: {
    type: 'boolean',
    label: 'Show dots on data values',
    default: false,
    group: 'chart',
    requiredDimensions: ['x', 'y']
  },
  dotsDiameter: {
    type: 'number',
    label: 'Dots diameter',
    default: 2,
    group: 'chart',
    disabled: {
      showPoints: false
    },
    requiredDimensions: ['x', 'y']
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  labelStyles: {
    type: 'text',
    label: 'Label',
    group: 'labels',
    options: [{
      label: 'Primary',
      value: 'labelPrimary'
    }, {
      label: 'Secondary',
      value: 'labelSecondary'
    }, {
      label: 'Italic',
      value: 'labelItalic'
    }],
    default: 'labelPrimary',
    repeatFor: 'label',
    repeatDefault: ['labelPrimary', 'labelSecondary', 'labelItalic']
  },
  showLabelsOutline: {
    type: 'boolean',
    label: 'Show outline',
    default: false,
    group: 'labels'
  },
  autoHideLabels: {
    type: 'boolean',
    label: 'Auto hide labels',
    default: true,
    group: 'labels'
  },
  xTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on x axis',
    default: true,
    group: 'axes'
  },
  xTicksAmount: {
    type: 'number',
    label: 'Max. ticks on x axis',
    default: 1,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  xTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on x axis',
    default: false,
    group: 'axes',
    disabled: {
      xTicksAuto: true
    }
  },
  yTicksAuto: {
    type: 'boolean',
    label: 'Auto-place ticks on y axis',
    default: true,
    group: 'axes'
  },
  yTicksAmount: {
    type: 'number',
    label: 'Max. ticks on y axis',
    default: 1,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  },
  yTicksOuter: {
    type: 'boolean',
    label: 'Show min/max on y axis',
    default: false,
    group: 'axes',
    disabled: {
      yTicksAuto: true
    }
  }
};

var voronoidiagram = {
  metadata: metadata$2,
  dimensions: dimensions$1,
  mapData: mapData$1,
  render: render$2,
  visualOptions: visualOptions$2,
  styles
};

var img$3 = "data:image/svg+xml,%3c%3fxml version='1.0' encoding='UTF-8'%3f%3e%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cdefs%3e %3cstyle%3e .cls-1 %7b fill: %2306c26c%3b %7d .cls-2 %7b fill: %2395e5c0%3b %7d %3c/style%3e %3c/defs%3e %3cg%3e %3cpath class='cls-1' d='m28.00553%2c7c10.32326%2c0%2c19.11555%2c7.50312%2c20.73877%2c17.69797l-1.97512.31448c-1.46863-9.22391-9.42355-16.01245-18.76365-16.01245v-2Z'/%3e %3cpath class='cls-1' d='m48.97645%2c26.89525c.20952%2c3.97715-.71624%2c7.93188-2.66927%2c11.40279l-1.74302-.98077c1.76703-3.14035%2c2.60462-6.71844%2c2.41506-10.31681l1.99723-.10521Z'/%3e %3cpath class='cls-1' d='m45.12388%2c40.16397c-3.48971%2c4.91106-8.92058%2c8.08679-14.9119%2c8.71979l-.21014-1.98893c5.42071-.57272%2c10.33437-3.446%2c13.49172-7.88933l1.63032%2c1.15847Z'/%3e %3cpath class='cls-1' d='m28.00553%2c49c-1.98136%2c0-3.95275-.28041-5.85553-.83288l.55767-1.92068c1.72156.49986%2c3.5052.75356%2c5.29786.75356v2Z'/%3e %3cpath class='cls-1' d='m20.06348%2c47.44026c-10.73656-4.38627-15.88448-16.64575-11.49821-27.38231.33019-.80824.71047-1.59509%2c1.13861-2.35599l1.74302.98077c-5.14579%2c9.14508-1.90372%2c20.73012%2c7.24136%2c25.87591.68843.38737%2c1.40035.73143%2c2.13161%2c1.03017l-.75639%2c1.85145Z'/%3e %3cpath class='cls-1' d='m10.88719%2c15.83603c3.48971-4.91106%2c8.92058-8.08679%2c14.9119-8.71979l.21014%2c1.98893c-5.42071.57272-10.33437%2c3.446-13.49172%2c7.88933l-1.63032-1.15847Z'/%3e %3c/g%3e %3cpath class='cls-2' d='m28.45285%2c11.00589c2.91932.07684%2c5.76962.90443%2c8.27615%2c2.40298-5.81564%2c9.72742-5.32071%2c19.1224%2c1.48479%2c28.18494-2.3352%2c1.75362-5.08277%2c2.8761-7.97786%2c3.25924-1.48693-11.23537-2.08129-22.51776-1.78308-33.84717Z'/%3e %3cg%3e %3cpath class='cls-2' d='m23.69659%2c44.44482c1.26184.33063%2c2.55762.51495%2c3.86163.54926.09082-3.44922-.33069-6.17755-1.25012-8.20508-.57513.74304-1.12244%2c1.5213-1.64154%2c2.33411-.10144%2c1.46167-.42255%2c3.23242-.96997%2c5.32172Z'/%3e %3cpath class='cls-2' d='m12.10449%2c34.01294c.44873%2c1.18677%2c1.03394%2c2.31647%2c1.73462%2c3.3739%2c2.13269-1.6015%2c4.27979-3.23712%2c6.4267-4.89252-2.21747-.20166-4.93317.29791-8.16132%2c1.51862Z'/%3e %3c/g%3e %3cpath class='cls-2' d='m14.41174%2c38.20825c1.7536%2c2.33521%2c4.07922%2c4.17926%2c6.75269%2c5.35449%2c1.7832-4.05664%2c4.07684-7.4696%2c6.86615-10.25751-.13708-1.77588-.25958-3.55322-.35291-5.3327-4.37726%2c3.46826-8.79865%2c6.88098-13.26593%2c10.23572Z'/%3e %3cg%3e %3cpath class='cls-2' d='m44.99963%2c27.55267c-2.91333.07666-5.20062.43585-6.88385%2c1.06757%2c1.45764%2c1.10529%2c3.64136%2c2.04999%2c6.53949%2c2.81079.2627-1.27539.37866-2.57666.34436-3.87836Z'/%3e %3cpath class='cls-2' d='m38.91479%2c41.03796c1.00049-.83716%2c1.90125-1.78662%2c2.68457-2.82971-4.68109-3.51526-6.66522-5.8136-5.9671-6.90161-.14398-.17883-.2832-.35889-.41553-.54071-1.37146%2c2.2489-.15698%2c5.66473%2c3.69806%2c10.27203Z'/%3e %3c/g%3e %3cpath class='cls-2' d='m43.0354%2c35.94379c.60956-1.15332%2c1.08435-2.37292%2c1.41498-3.63483-3.81079-.99854-6.43024-2.29694-7.91388-3.88116-.45526.21527-.88684.45825-1.32513.69348%2c1.46008%2c2.56311%2c4.06793%2c4.83728%2c7.82404%2c6.82251Z'/%3e %3cpath class='cls-2' d='m37.48456%2c13.888c-1.87091%2c2.7854-3.0072%2c5.38586-3.44592%2c7.81079%2c2.146-1.74854%2c4.2851-3.50629%2c6.40857-5.28302-.88757-.95319-1.88147-1.80151-2.96265-2.52777Z'/%3e %3cpath class='cls-2' d='m33.82043%2c28.83417c3.19415-1.86877%2c6.82343-3.18896%2c10.89752-3.94806-.53497-2.87097-1.80042-5.55566-3.67444-7.79535-2.31647%2c1.93823-4.64819%2c3.85718-6.99097%2c5.76227-.37781%2c2.01208-.45062%2c4.00385-.23212%2c5.98114Z'/%3e %3cpath class='cls-2' d='m14.41173%2c17.79175c2.74177-3.65107%2c6.83697-6.04575%2c11.36341-6.6448%2c1.48693%2c11.23537-3.16807%2c18.57576-13.96499%2c22.02117-1.38807-4.34981-.96803-9.07514%2c1.16554-13.11191%2c10.0199%2c5.29586%2c10.49858%2c4.54103%2c1.43604-2.26447Z'/%3e%3c/svg%3e";

var img$2 = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cg transform='translate(160 80)'%3e%3cpath d='M3.5e-15%2c-57A57%2c57%2c0%2c0%2c1%2c29.3%2c-48.9Q0%2c0%2c55.3%2c-13.7A57%2c57%2c0%2c0%2c1%2c54.5%2c16.7Q0%2c0%2c3.5e-15%2c-57Z' fill='%23136E86' stroke='white' stroke-width='1' stroke-linejoin='round'/%3e%3cpath d='M29.3%2c-48.9A57%2c57%2c0%2c0%2c1%2c41.2%2c-39.3Q0%2c0%2c26.5%2c50.4A57%2c57%2c0%2c0%2c1%2c12.1%2c55.7Q0%2c0%2c29.3%2c-48.9Z' fill='%23136E86' stroke='white' stroke-width='1' stroke-linejoin='round'/%3e%3cpath d='M41.2%2c-39.3A57%2c57%2c0%2c0%2c1%2c52.5%2c-22.3Q0%2c0%2c-35.1%2c44.9A57%2c57%2c0%2c0%2c1%2c-48.7%2c29.6Q0%2c0%2c41.2%2c-39.3Z' fill='%23136E86' stroke='white' stroke-width='1' stroke-linejoin='round'/%3e%3cpath d='M52.5%2c-22.3A57%2c57%2c0%2c0%2c1%2c54.2%2c-17.5Q0%2c0%2c-47%2c-32.3A57%2c57%2c0%2c0%2c1%2c-43.9%2c-36.4Q0%2c0%2c52.5%2c-22.3Z' fill='%23136E86' stroke='white' stroke-width='1' stroke-linejoin='round'/%3e%3cpath d='M54.5%2c16.7A57%2c57%2c0%2c0%2c1%2c50.6%2c26.2Q0%2c0%2c12.1%2c55.7A57%2c57%2c0%2c0%2c1%2c2%2c57Q0%2c0%2c54.5%2c16.7Z' fill='%236CC5C0' stroke='white' stroke-width='1' stroke-linejoin='round'/%3e%3cpath d='M50.6%2c26.2A57%2c57%2c0%2c0%2c1%2c41.8%2c38.7Q0%2c0%2c-48.7%2c29.6A57%2c57%2c0%2c0%2c1%2c-54.8%2c15.6Q0%2c0%2c50.6%2c26.2Z' fill='%236CC5C0' stroke='white' stroke-width='1' stroke-linejoin='round'/%3e%3cpath d='M41.8%2c38.7A57%2c57%2c0%2c0%2c1%2c30%2c48.5Q0%2c0%2c-43.9%2c-36.4A57%2c57%2c0%2c0%2c1%2c-32.6%2c-46.7Q0%2c0%2c41.8%2c38.7Z' fill='%236CC5C0' stroke='white' stroke-width='1' stroke-linejoin='round'/%3e%3cpath d='M2%2c57A57%2c57%2c0%2c0%2c1%2c-23%2c52.2Q0%2c0%2c-54.8%2c15.6A57%2c57%2c0%2c0%2c1%2c-56.2%2c-9.8Q0%2c0%2c2%2c57Z' fill='%23A9B8C4' stroke='white' stroke-width='1' stroke-linejoin='round'/%3e%3cpath d='M-23%2c52.2A57%2c57%2c0%2c0%2c1%2c-31.9%2c47.2Q0%2c0%2c-32.6%2c-46.7A57%2c57%2c0%2c0%2c1%2c-23.7%2c-51.8Q0%2c0%2c-23%2c52.2Z' fill='%23A9B8C4' stroke='white' stroke-width='1' stroke-linejoin='round'/%3e%3cpath d='M-56.2%2c-9.8A57%2c57%2c0%2c0%2c1%2c-49.1%2c-28.9Q0%2c0%2c-23.7%2c-51.8A57%2c57%2c0%2c0%2c1%2c-4%2c-56.9Q0%2c0%2c-56.2%2c-9.8Z' fill='%23F98466' stroke='white' stroke-width='1' stroke-linejoin='round'/%3e%3cpath d='M0%2c-67A67%2c67%2c0%2c0%2c1%2c63.8%2c-20.6L57.1%2c-18.4A60%2c60%2c0%2c0%2c0%2c0%2c-60Z' fill='%23136E86'/%3e%3cpath d='M65%2c-16.1A67%2c67%2c0%2c0%2c1%2c35.3%2c57L31.6%2c51A60%2c60%2c0%2c0%2c0%2c58.2%2c-14.4Z' fill='%236CC5C0'/%3e%3cpath d='M31.2%2c59.3A67%2c67%2c0%2c0%2c1%2c-37.5%2c55.5L-33.6%2c49.7A60%2c60%2c0%2c0%2c0%2c27.9%2c53.1Z' fill='%23A9B8C4'/%3e%3cpath d='M-41.3%2c52.8A67%2c67%2c0%2c0%2c1%2c-57.7%2c-34L-51.7%2c-30.4A60%2c60%2c0%2c0%2c0%2c-37%2c47.2Z' fill='%23F98466'/%3e%3cpath d='M-55.2%2c-37.9A67%2c67%2c0%2c0%2c1%2c-4.7%2c-66.8L-4.2%2c-59.9A60%2c60%2c0%2c0%2c0%2c-49.5%2c-34Z' fill='%231C3D57'/%3e%3c/g%3e%3c/svg%3e";

/*
Copied and adapted from:
https://github.com/rawgraphs/rawgraphs-charts/blob/master/docs/add-a-new-chart.md
*/

const metadata$1 = {
  name: 'Chord Diagram',
  id: 'rawgraphs.chorddiagram',
  thumbnail: img$2,
  icon: img$3,
  categories: ['networks'],
  description: 'It shows relationships among nodes. Nodes size represent the sum of incoming and outgoing links. Relationships are drawn as arcs whose width represent their values.',
  //TODO
  code: 'https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/chorddiagram',
  tutorial: 'www.rawgraphs.io/learning/how-to-make-a-chord-diagram'
};

/*
Copied from:
https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/arcdiagram/dimensions.js
*/

const dimensions = [{
  id: 'source',
  name: 'Source node',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'target',
  name: 'Target node',
  validTypes: ['number', 'date', 'string'],
  required: true
}, {
  id: 'size',
  name: 'Size',
  validTypes: ['number'],
  required: false,
  aggregation: true,
  aggregationDefault: 'sum'
}];

/*
Copied from:
https://github.com/rawgraphs/rawgraphs-charts/tree/master/src/arcdiagram/mapping.js
*/

const mapData = function (data, mapping, dataTypes, dimensions) {
  const sizeAggregator = getDimensionAggregator('size', mapping, dataTypes, dimensions);
  const results = [];
  d3.rollups(data, v => {
    const item = {
      source: v[0][mapping.source.value],
      target: v[0][mapping.target.value],
      value: mapping.size.value ? sizeAggregator(v.map(d => d[mapping.size.value])) : 1
    };
    results.push(item);
    return item;
  }, d => d[mapping.source.value] + d[mapping.target.value] // crossgrup functions. aggregate links among same source and target
  );
  return results;
};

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

function render$1(svgNode, data, visualOptions, mapping, originalData, styles) {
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
    headRadius
  } = visualOptions;

  // prepare data for chord diagram
  // following the example at
  // https://observablehq.com/@d3/chord-diagram
  const {
    names,
    matrix
  } = matrixFromData(data);
  const innerWidth = width - marginLeft - marginRight;
  const innerHeight = height - marginTop - marginBottom;

  // the names stand outside the ring: the ring leaves them the room (the widest one at the sides)
  const fontSize = parseFloat(styles.labelPrimary.fontSize) || 10;
  const formatValue = v => Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.2~f')(v);
  const labelText = (name, value) => showValues ? `${name} (${formatValue(value)})` : name;
  let labelWidth = 0;
  if (showChordGroupLabels) {
    try {
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.font = `${fontSize}px Arial, sans-serif`;
      const totals = {};
      data.forEach(e => {
        totals[e.source] = (totals[e.source] || 0) + e.value;
        totals[e.target] = (totals[e.target] || 0) + e.value;
      });
      labelWidth = d3.max(Object.entries(totals), ([n, v]) => ctx.measureText(labelText(n, v)).width) || 0;
    } catch (e) {
      labelWidth = 80;
    }
  }
  // the names run along the radius, so the ring leaves room for the widest one all around
  const nameRoom = labelWidth ? Math.min(labelWidth + 14, Math.min(innerWidth, innerHeight) * 0.2) : 0;
  const radius = Math.max(20, Math.min(innerWidth, innerHeight) / 2 - nameRoom);
  const translationX = innerWidth / 2 + marginLeft;
  const translationY = innerHeight / 2 + marginTop;
  d3.select(svgNode).append('rect').attr('width', width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const svg = d3.select(svgNode).append('g').attr('transform', `translate(${translationX},${translationY})`).attr('id', 'chord_diagram');
  const outerRadius = radius;
  const innerRadius = outerRadius - ringWidth;
  const chords = createChords(matrix, innerRadius);
  drawRing(svg, chords, innerRadius, outerRadius);
  drawChords(svg, chords, innerRadius);
  if (showChordGroupLabels) {
    drawGroupLabels(svg, chords, names, outerRadius);
  }
  function matrixFromData(data) {
    let names = Array.from(new Set(data.flatMap(entry => [entry.source, entry.target])));
    const numberOfNodes = names.length;
    const matrix = Array(numberOfNodes);
    for (let row = 0; row < numberOfNodes; row++) {
      matrix[row] = Array(numberOfNodes).fill(0);
    }
    for (let entry of data) {
      const sourceIndex = names.indexOf(entry.source);
      const targetIndex = names.indexOf(entry.target);
      const value = entry.value;
      matrix[sourceIndex][targetIndex] = value;
    }
    return {
      names,
      matrix
    };
  }
  function createChords(matrix, innerRadius) {
    const chords = d3.chordDirected().padAngle(chordPadding / innerRadius).sortGroups((a, b) => {
      switch (sortNodesBy) {
        case 'totalDescending':
          return d3.descending(a, b);
        case 'totalAscending':
          return d3.ascending(a, b);
        case 'none':
          return 0;
      }
    }).sortSubgroups((a, b) => {
      switch (sortRibbonsBy) {
        case 'totalDescending':
          return d3.descending(a, b);
        case 'totalAscending':
          return d3.ascending(a, b);
        case 'none':
          return 0;
      }
    }).sortChords(d3.ascending);
    return chords(matrix);
  }
  function drawRing(svg, chords, innerRadius, outerRadius) {
    const arc = d3.arc().innerRadius(innerRadius).outerRadius(outerRadius);
    svg.append('g').selectAll('g').data(chords.groups).join('g').append('path').attr('fill', d => chordColors(names[d.index])).attr('d', arc);
  }
  function drawChords(svg, chords, innerRadius) {
    const ribbon = showHeads ? d3.ribbonArrow().headRadius(headRadius) : d3.ribbon();
    ribbon.padAngle(ribbonPadding / innerRadius).sourceRadius(() => innerRadius - chordPaddingSource).targetRadius(() => innerRadius - chordPaddingTarget);
    svg.append('g').attr('fill-opacity', chordOpacity).selectAll('path').data(chords).join('path').attr('fill', d => chordColors(names[d.source.index])).attr('d', ribbon);
  }
  function drawGroupLabels(svg, chords, names, radius) {
    // create a new array with info on chords groups and names
    const labelsData = chords.groups.map(d => ({
      value: d.value,
      index: d.index,
      name: names[d.index],
      angle: (d.startAngle + d.endAngle) / 2
    }));
    svg.append('g').selectAll('g').data(labelsData).join('g').attr('id', d => d.name).attr('transform', d => `rotate(${d.angle * 180 / Math.PI - 90}) translate(${radius},0)`).append('text').attr('x', 8).attr('dy', '0.35em').attr('transform', d => d.angle > Math.PI ? 'rotate(180) translate(-16)' : null).attr('text-anchor', d => d.angle > Math.PI ? 'end' : null).styles(styles.labelPrimary).attr('class', 'ig-label').text((d, i) => labelText(d.name, d.value));
  }
}

const visualOptions$1 = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 50,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 50,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 50,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 50,
    group: 'artboard'
  },
  ringWidth: {
    type: 'number',
    label: 'Ring width',
    default: 10,
    group: 'chart'
  },
  chordPadding: {
    type: 'number',
    label: 'Groups padding',
    default: 10,
    group: 'chart'
  },
  ribbonPadding: {
    type: 'number',
    label: 'Chords padding',
    default: 1,
    group: 'chart'
  },
  chordPaddingSource: {
    type: 'number',
    label: 'Source inner padding',
    default: 1,
    group: 'chart'
  },
  chordPaddingTarget: {
    type: 'number',
    label: 'Target inner padding',
    default: 5,
    group: 'chart'
  },
  sortNodesBy: {
    type: 'text',
    label: 'Sort groups by',
    group: 'chart',
    options: [{
      label: 'Size (descending)',
      value: 'totalDescending'
    }, {
      label: 'Size (ascending)',
      value: 'totalAscending'
    }, {
      label: 'None',
      value: 'none'
    }],
    default: 'none'
  },
  sortRibbonsBy: {
    type: 'text',
    label: 'Sort chords by',
    group: 'chart',
    options: [{
      label: 'Size (descending)',
      value: 'totalDescending'
    }, {
      label: 'Size (ascending)',
      value: 'totalAscending'
    }, {
      label: 'None',
      value: 'none'
    }],
    default: 'none'
  },
  showHeads: {
    type: 'boolean',
    label: 'Show arrow heads',
    default: true,
    group: 'chart'
  },
  headRadius: {
    disabled: {
      showHeads: false
    },
    type: 'number',
    label: 'Arrows heads radius',
    default: 20,
    group: 'chart'
  },
  chordColors: {
    type: 'colorScale',
    label: 'Chord Colors',
    dimension: 'source',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  },
  chordOpacity: {
    type: 'number',
    label: 'Chord opacity',
    default: 0.7,
    min: 0.1,
    max: 1,
    step: 0.05,
    group: 'colors'
  },
  showChordGroupLabels: {
    type: 'boolean',
    label: 'Show Chord Group Labels',
    default: true,
    group: 'labels'
  },
  showValues: {
    type: 'boolean',
    label: 'Show nodes values',
    default: true,
    group: 'labels'
  }
};

/*
Copied from:
https://github.com/rawgraphs/rawgraphs-charts/blob/master/docs/add-a-new-chart.md
*/

var chorddiagram = {
  metadata: metadata$1,
  dimensions,
  mapData,
  render: render$1,
  visualOptions: visualOptions$1,
  styles
};

var img$1 = "data:image/svg+xml,%3csvg id='rawgraphs-icons' xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3e %3cg id='secundary' fill='none' stroke='%2395e5c0' stroke-width='5'%3e %3cpath d='M28%2c14 A14%2c14 0 1 1 14%2c28'/%3e %3cpath d='M28%2c20 A8%2c8 0 1 1 20%2c28'/%3e %3c/g%3e %3cg id='primary' fill='none' stroke='%2306c26c' stroke-width='5'%3e %3cpath d='M28%2c8 A20%2c20 0 1 1 8%2c28'/%3e %3cpath d='M28%2c14 A14%2c14 0 1 1 23.2%2c41.2'/%3e %3cpath d='M28%2c20 A8%2c8 0 0 1 34.9%2c32'/%3e %3c/g%3e%3c/svg%3e";

var img = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160' viewBox='0 0 320 160'%3e%3cg transform='translate(160 80)'%3e%3cpath d='M0 -67A67 67 0 1 1 -67 0' fill='none' stroke='%23BFCAD3' stroke-opacity='0.45' stroke-width='7.5' stroke-linecap='butt'/%3e%3cpath d='M0 -56A56 56 0 1 1 -56 0' fill='none' stroke='%23BFCAD3' stroke-opacity='0.45' stroke-width='7.5' stroke-linecap='butt'/%3e%3cpath d='M0 -45A45 45 0 1 1 -45 0' fill='none' stroke='%23BFCAD3' stroke-opacity='0.45' stroke-width='7.5' stroke-linecap='butt'/%3e%3cpath d='M0 -34A34 34 0 1 1 -34 0' fill='none' stroke='%23BFCAD3' stroke-opacity='0.45' stroke-width='7.5' stroke-linecap='butt'/%3e%3cpath d='M0 -23A23 23 0 1 1 -23 0' fill='none' stroke='%23BFCAD3' stroke-opacity='0.45' stroke-width='7.5' stroke-linecap='butt'/%3e%3cpath d='M0 -67A67 67 0 1 1 -65.2 15.6' fill='none' stroke='%23136E86' stroke-opacity='1' stroke-width='7.5' stroke-linecap='butt'/%3e%3cpath d='M0 -56A56 56 0 1 1 -28.5 48.2' fill='none' stroke='%236CC5C0' stroke-opacity='1' stroke-width='7.5' stroke-linecap='butt'/%3e%3cpath d='M0 -45A45 45 0 0 1 9.8 43.9' fill='none' stroke='%23A9B8C4' stroke-opacity='1' stroke-width='7.5' stroke-linecap='butt'/%3e%3cpath d='M0 -34A34 34 0 0 1 28.1 19.1' fill='none' stroke='%23F98466' stroke-opacity='1' stroke-width='7.5' stroke-linecap='butt'/%3e%3cpath d='M0 -23A23 23 0 0 1 22.7 -3.6' fill='none' stroke='%231C3D57' stroke-opacity='1' stroke-width='7.5' stroke-linecap='butt'/%3e%3cline x1='0' y1='-17.3' x2='0' y2='-72.8' stroke='%231C3D57' stroke-width='1.25' stroke-linecap='round'/%3e%3c/g%3e%3c/svg%3e";

// BioChartist: bars drawn around a circle, as concentric rings or as spokes
const metadata = {
  name: 'Radial bar chart',
  id: 'igraphs.radialbarchart',
  thumbnail: img,
  icon: img$1,
  categories: ['correlations'],
  description: 'It displays a categorical dimension and related amounts on a circle. Each bar is a ring whose length follows the quantitative dimension, or a spoke whose height does.',
  code: 'https://github.com/rawgraphs/rawgraphs-charts',
  tutorial: ''
};

// a bar's value as written on the bar: whole numbers as they are, others with up to 2 decimals
const formatValue = v => Number.isInteger(v) ? d3.format(',')(v) : d3.format(',.2~f')(v);

// width of a text in the label font, to know before drawing how much room the names need
function textWidth(text, size = 11) {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${size}px Arial, sans-serif`;
    return ctx.measureText(String(text)).width;
  } catch (e) {
    return String(text).length * size * 0.55;
  }
}

// a name cut to a width, with an ellipsis
function fitText(text, maxWidth, size) {
  const full = String(text);
  if (textWidth(full, size) <= maxWidth) return full;
  let end = full.length;
  while (end > 1 && textWidth(full.slice(0, end) + '…', size) > maxWidth) end--;
  return full.slice(0, end) + '…';
}

// angles run clockwise from 12 o'clock
const polar = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
// where a text anchored at a point of the circle should extend so it leaves the circle
const anchorAt = a => {
  const s = Math.sin(a);
  return s > 0.3 ? 'start' : s < -0.3 ? 'end' : 'middle';
};
const pt = (r, a) => polar(r, a).map(v => +v.toFixed(2)).join(',');

// A ring from 12 o'clock to `end`. Rounded: only the far end is a half circle, the start stays square
// (d3's cornerRadius would round all four corners). The half circle ends exactly at `end`.
function ringPath(inner, outer, end, round) {
  if (!round) return d3.arc().innerRadius(inner).outerRadius(outer).startAngle(0).endAngle(end)();
  const cap = (outer - inner) / 2;
  const mid = (inner + outer) / 2;
  const stop = Math.max(0, end - cap / mid); // where the half circle starts
  const big = stop > Math.PI ? 1 : 0;
  return `M${pt(outer, 0)}A${outer},${outer} 0 ${big} 1 ${pt(outer, stop)}` + `A${cap},${cap} 0 0 1 ${pt(inner, stop)}` + `A${inner},${inner} 0 ${big} 0 ${pt(inner, 0)}Z`;
}

// A spoke from `inner` to `outer`. Rounded: only the two corners at the outer end.
function spokePath(inner, outer, from, to, round) {
  if (!round) return d3.arc().innerRadius(inner).outerRadius(outer).startAngle(from).endAngle(to)();
  const r = Math.max(0, Math.min(8, (to - from) * outer / 2, (outer - inner) / 2));
  const d = r / outer;
  const bigOuter = to - from - 2 * d > Math.PI ? 1 : 0;
  const bigInner = to - from > Math.PI ? 1 : 0;
  return `M${pt(inner, from)}L${pt(outer - r, from)}` + `A${r},${r} 0 0 1 ${pt(outer, from + d)}` + `A${outer},${outer} 0 ${bigOuter} 1 ${pt(outer, to - d)}` + `A${r},${r} 0 0 1 ${pt(outer - r, to)}` + `L${pt(inner, to)}` + `A${inner},${inner} 0 ${bigInner} 0 ${pt(inner, from)}Z`;
}
function render(svgNode, data, visualOptions, mapping, originalData, styles) {
  const {
    // artboard options
    width,
    height,
    background,
    marginTop,
    marginRight,
    marginBottom,
    marginLeft,
    showLegend,
    legendWidth,
    // chart options
    layout,
    sortBarsBy,
    totalAngle,
    innerDiameter,
    padding,
    roundedEnds,
    showTracks,
    showScale,
    showValues,
    // series options
    useSameScale,
    columnsNumber,
    sortSeriesBy,
    showSeriesLabels,
    // color options
    colorScale
  } = visualOptions;
  const margin = {
    top: marginTop,
    right: marginRight,
    bottom: marginBottom,
    left: marginLeft
  };
  const rings = layout !== 'spokes';

  // a bar cannot go backwards round the circle
  data.forEach(d => {
    if (d.size < 0) {
      throw new Error('Values cannot be negative');
    }
  });
  if (mapping.bars.dataType.type === 'date') {
    const timeFormat = d3.timeFormat(dateFormats$1[mapping.bars.dataType.dateFormat]);
    data.forEach(d => {
      d.bars = timeFormat(Date.parse(d.bars));
    });
  }

  // one circle per series
  const nestedData = d3.groups(data, d => d.series).map(d => ({
    data: d,
    totalSize: d3.sum(d[1], b => b.size)
  }));
  const seriesSortings = {
    totalDescending: (a, b) => d3.descending(a.totalSize, b.totalSize),
    totalAscending: (a, b) => d3.ascending(a.totalSize, b.totalSize),
    name: (a, b) => d3.ascending(a.data[0], b.data[0])
  };
  nestedData.sort(seriesSortings[sortSeriesBy] || seriesSortings.totalDescending);
  d3.select(svgNode).append('rect').attr('width', showLegend ? width + legendWidth : width).attr('height', height).attr('x', 0).attr('y', 0).attr('fill', background).attr('id', 'background');
  const gridding = d3Gridding.gridding().size([width, height]).mode('grid').padding(0) // no padding, margins are applied inside
  .cols(mapping.series.value ? columnsNumber : 1);
  const griddingData = gridding(nestedData);
  const svg = d3.select(svgNode).append('g').attr('id', 'viz');
  const series = svg.selectAll('g').data(griddingData).join('g').attr('id', d => d.data[0]).attr('transform', d => 'translate(' + d.x + ',' + d.y + ')');

  // the same bars in the same order in every circle
  const barsSortings = {
    totalDescending: (a, b) => d3.descending(a[1], b[1]),
    totalAscending: (a, b) => d3.ascending(a[1], b[1]),
    name: (a, b) => d3.ascending(a[0], b[0]),
    original: () => 0
  };
  const barsDomain = d3.rollups(data, v => d3.sum(v, d => d.size), d => d.bars).sort(barsSortings[sortBarsBy] || barsSortings.totalDescending).map(d => d[0]);
  const globalMax = d3.max(data, d => d.size) || 1;
  const sweep = (rings ? totalAngle : 360) * (Math.PI / 180);
  const hole = Math.max(0, innerDiameter / 2);
  const nameSize = 11;
  const titleRoom = showSeriesLabels && mapping.series.value ? 16 : 0;
  // names of the bars stand outside a radial-bars circle: it leaves them room (at most 40 % of the half)
  const widestName = d3.max(barsDomain, b => textWidth(b, nameSize)) || 0;
  series.each(function (d) {
    const cellW = d.width - margin.left - margin.right;
    const cellH = d.height - margin.top - margin.bottom - titleRoom;
    const half = Math.max(30, Math.min(cellW, cellH) / 2);
    const cx = margin.left + cellW / 2;
    const cy = margin.top + titleRoom + cellH / 2;
    const bars = d.data[1].filter(b => barsDomain.includes(b.bars));
    const seriesMax = d3.max(bars, b => b.size) || 1;
    // nice: the scale ends on a round number, and the longest bar may stop short of the full sweep
    const valueScale = d3.scaleLinear().domain([0, useSameScale ? globalMax : seriesMax]).nice(4);

    // room outside the circle: the names of the radial bars, or the numbers at the end of the scale
    // (names that would be cut to a few letters are left out: the colours and the legend say which is which)
    const namesRoom = Math.min(widestName + 12, half * 0.4);
    const namesFit = namesRoom - 8 >= 36;
    const outsideRoom = rings ? showScale ? 16 : 4 : namesFit ? namesRoom : 8;
    const outer = Math.max(hole + 24, half - outsideRoom);
    const g = d3.select(this).append('g').attr('class', 'ig-radial').attr('transform', `translate(${cx},${cy})`);
    const n = barsDomain.length;
    if (rings) {
      /*
        CONCENTRIC RINGS: one ring per bar, the longest category outside; its length is an angle
      */
      const step = (outer - hole) / n;
      const band = d3.scaleBand().domain(barsDomain).range([outer, hole]).padding(Math.min(0.4, padding / Math.max(1, step)));
      const bw = band.bandwidth();
      const angle = valueScale.copy().range([0, sweep]);
      if (showScale) {
        const scale = g.append('g').attr('class', 'ig-scale');
        const ticks = angle.ticks(5);
        const fmt = angle.tickFormat(5);
        scale.selectAll('line').data(ticks).join('line').attr('x1', t => polar(hole, angle(t))[0]).attr('y1', t => polar(hole, angle(t))[1]).attr('x2', t => polar(outer, angle(t))[0]).attr('y2', t => polar(outer, angle(t))[1]).attr('stroke', '#ccc').attr('stroke-width', 1);
        scale.selectAll('text').data(ticks).join('text').attr('x', t => polar(outer + 6, angle(t))[0]).attr('y', t => polar(outer + 6, angle(t))[1]).attr('text-anchor', t => anchorAt(angle(t))).attr('dy', t => Math.cos(angle(t)) > 0.3 ? '0' : Math.cos(angle(t)) < -0.3 ? '0.8em' : '0.35em').attr('font-family', 'Arial, sans-serif').attr('font-size', 10).attr('fill', '#7b7b7b').text(t => fmt(t));
      }
      const ringArc = (name, to) => ringPath(band(name), band(name) + bw, to, roundedEnds);
      if (showTracks) {
        // greys are structure to the app: the colours chosen for the data never reach them
        g.append('g').attr('class', 'ig-tracks').selectAll('path').data(barsDomain.map(b => ({
          bars: b
        }))).join('path').attr('d', b => ringArc(b.bars, sweep)).attr('fill', '#000').attr('fill-opacity', 0.06);
      }
      g.append('g').attr('class', 'bars').selectAll('path').data(bars.filter(b => b.size > 0)).join('path').attr('class', 'ig-radial-mark').attr('id', b => b.series + ' - ' + b.bars).attr('d', b => ringArc(b.bars, angle(b.size))).attr('fill', b => colorScale(b.color));

      // names at the start of each ring, in the quarter the sweep leaves free; thin rings have no room for them
      const fontSize = Math.max(8, Math.min(12, bw * 0.72));
      g.append('g').attr('class', 'ig-names').selectAll('text').data(step >= 10 ? barsDomain : []).join('text').attr('class', 'ig-label').attr('x', -6).attr('y', b => -(band(b) + bw / 2)).attr('dy', '0.35em').attr('text-anchor', 'end').attr('font-family', 'Arial, sans-serif').attr('font-size', fontSize).attr('fill', '#1b1f27').text(b => fitText(b, outer * 0.95, fontSize));
      if (showValues) {
        g.append('g').attr('class', 'ig-values').selectAll('text').data(bars.filter(b => b.size > 0)).join('text').attr('class', 'ig-label').attr('font-family', 'Arial, sans-serif').attr('font-size', Math.max(8, Math.min(11, bw * 0.7))).attr('font-weight', 600).attr('fill', '#1b1f27').each(function (b) {
          // just past the end of the bar, along the direction it was growing
          const a = angle(b.size);
          const [px, py] = polar(band(b.bars) + bw / 2, a);
          const tx = Math.cos(a);
          const ty = Math.sin(a);
          d3.select(this).attr('x', px + tx * 6).attr('y', py + ty * 6).attr('dy', '0.35em').attr('text-anchor', anchorAt(Math.atan2(tx, -ty))).text(formatValue(b.size));
        });
      }
    } else {
      /*
        RADIAL BARS: one spoke per bar around the whole circle; its length is a radius
      */
      // a free wedge at 12 o'clock keeps the numbers of the scale clear of the bars
      const gap = showScale ? 0.12 : 0;
      const midR = (hole + outer) / 2;
      const stepPx = (sweep - 2 * gap) * midR / n;
      const angleBand = d3.scaleBand().domain(barsDomain).range([gap, sweep - gap]).padding(Math.min(0.4, padding / Math.max(1, stepPx)));
      const bwAngle = angleBand.bandwidth();
      // the number at the tip of the longest bar needs room before the names
      const valueRoom = showValues ? Math.min(half * 0.3, (d3.max(bars, b => textWidth(formatValue(b.size), 10)) || 0) + 10) : 0;
      const radius = valueScale.copy().range([hole, Math.max(hole + 20, outer - valueRoom)]);
      if (showScale) {
        const scale = g.append('g').attr('class', 'ig-scale');
        const ticks = radius.ticks(4).filter(t => t > 0);
        const fmt = radius.tickFormat(4);
        scale.selectAll('circle').data(ticks).join('circle').attr('r', t => radius(t)).attr('fill', 'none').attr('stroke', '#ccc').attr('stroke-width', 1);
        // numbers on the circles, as many as fit one above the other
        let lastShown = hole;
        const labelled = ticks.filter(t => {
          if (radius(t) - lastShown < 14) return false;
          lastShown = radius(t);
          return true;
        });
        scale.selectAll('text').data(labelled).join('text').attr('x', 0).attr('y', t => -radius(t) - 2).attr('text-anchor', 'middle').attr('font-family', 'Arial, sans-serif').attr('font-size', 10).attr('fill', '#7b7b7b').text(t => fmt(t));
      }
      g.append('g').attr('class', 'bars').selectAll('path').data(bars.filter(b => b.size > 0)).join('path').attr('class', 'ig-radial-mark').attr('id', b => b.series + ' - ' + b.bars).attr('d', b => spokePath(hole, radius(b.size), angleBand(b.bars), angleBand(b.bars) + bwAngle, roundedEnds)).attr('fill', b => colorScale(b.color));

      // names around the circle, turned so they read from the centre outwards
      const nameRoom = Math.max(20, outsideRoom - 8);
      g.append('g').attr('class', 'ig-names').selectAll('text').data(namesFit ? barsDomain : []).join('text').attr('class', 'ig-label').attr('font-family', 'Arial, sans-serif').attr('font-size', nameSize).attr('fill', '#1b1f27').attr('dy', '0.35em').each(function (b) {
        const mid = angleBand(b) + bwAngle / 2;
        const right = Math.sin(mid) >= 0;
        const deg = mid * 180 / Math.PI;
        d3.select(this).attr('transform', right ? `rotate(${deg - 90}) translate(${outer + 6},0)` : `rotate(${deg + 90}) translate(${-(outer + 6)},0)`).attr('text-anchor', right ? 'start' : 'end').text(fitText(b, nameRoom, nameSize));
      });
      if (showValues) {
        g.append('g').attr('class', 'ig-values').selectAll('text').data(bars.filter(b => b.size > 0)).join('text').attr('class', 'ig-label').attr('font-family', 'Arial, sans-serif').attr('font-size', 10).attr('font-weight', 600).attr('fill', '#1b1f27').each(function (b) {
          const mid = angleBand(b.bars) + bwAngle / 2;
          const [px, py] = polar(radius(b.size) + 5, mid);
          d3.select(this).attr('x', px).attr('y', py).attr('text-anchor', anchorAt(mid)).attr('dy', Math.cos(mid) > 0.3 ? '0' : Math.cos(mid) < -0.3 ? '0.8em' : '0.35em').text(formatValue(b.size));
        });
      }
    }
    if (showSeriesLabels && mapping.series.value) {
      d3.select(this).append('text').text(d.data[0]).attr('y', 4).attr('x', 4).styles(styles.seriesLabel);
    }
  });
  if (showLegend) {
    const legendLayer = d3.select(svgNode).append('g').attr('id', 'legend').attr('transform', `translate(${width},${marginTop})`);
    const chartLegend = legend().legendWidth(legendWidth);
    if (mapping.color.value) {
      chartLegend.addColor(mapping.color.value, colorScale);
    }
    legendLayer.call(chartLegend);
  }
}

const visualOptions = {
  marginTop: {
    type: 'number',
    label: 'Margin (top)',
    default: 20,
    group: 'artboard'
  },
  marginRight: {
    type: 'number',
    label: 'Margin (right)',
    default: 20,
    group: 'artboard'
  },
  marginBottom: {
    type: 'number',
    label: 'Margin (bottom)',
    default: 20,
    group: 'artboard'
  },
  marginLeft: {
    type: 'number',
    label: 'Margin (left)',
    default: 20,
    group: 'artboard'
  },
  showLegend: {
    type: 'boolean',
    label: 'Show legend',
    default: false,
    group: 'artboard'
  },
  legendWidth: {
    type: 'number',
    label: 'Legend width',
    default: 200,
    group: 'artboard',
    disabled: {
      showLegend: false
    },
    container: 'width',
    containerCondition: {
      showLegend: true
    }
  },
  layout: {
    type: 'text',
    label: 'Layout',
    group: 'chart',
    options: [{
      label: 'Concentric rings',
      value: 'rings'
    }, {
      label: 'Radial bars',
      value: 'spokes'
    }],
    default: 'rings'
  },
  sortBarsBy: {
    type: 'text',
    label: 'Sort bars by',
    group: 'chart',
    options: [{
      label: 'Size (descending)',
      value: 'totalDescending'
    }, {
      label: 'Size (ascending)',
      value: 'totalAscending'
    }, {
      label: 'Name',
      value: 'name'
    }, {
      label: 'Original',
      value: 'original'
    }],
    default: 'totalDescending'
  },
  totalAngle: {
    type: 'number',
    label: 'Sweep angle (degrees)',
    default: 270,
    min: 90,
    max: 340,
    step: 5,
    group: 'chart',
    disabled: {
      layout: 'spokes'
    }
  },
  innerDiameter: {
    type: 'number',
    label: 'Inner diameter',
    default: 40,
    group: 'chart'
  },
  padding: {
    type: 'number',
    label: 'Padding',
    default: 3,
    group: 'chart'
  },
  roundedEnds: {
    type: 'boolean',
    label: 'Rounded ends',
    default: false,
    group: 'chart'
  },
  showTracks: {
    type: 'boolean',
    label: 'Show background tracks',
    default: true,
    group: 'chart',
    disabled: {
      layout: 'spokes'
    }
  },
  showScale: {
    type: 'boolean',
    label: 'Show scale',
    default: true,
    group: 'axes'
  },
  showValues: {
    type: 'boolean',
    label: 'Show values on the bars',
    default: false,
    group: 'labels'
  },
  useSameScale: {
    type: 'boolean',
    label: 'Use same scale',
    default: true,
    group: 'series'
  },
  columnsNumber: {
    type: 'number',
    label: 'Number of columns',
    default: 0,
    group: 'series'
  },
  sortSeriesBy: {
    type: 'text',
    label: 'Sort series by',
    group: 'series',
    options: [{
      label: 'Total value (descending)',
      value: 'totalDescending'
    }, {
      label: 'Total value (ascending)',
      value: 'totalAscending'
    }, {
      label: 'Name',
      value: 'name'
    }],
    default: 'totalDescending'
  },
  showSeriesLabels: {
    type: 'boolean',
    label: 'Show series titles',
    default: true,
    group: 'series'
  },
  colorScale: {
    type: 'colorScale',
    label: 'Color scale',
    dimension: 'color',
    default: {
      scaleType: 'ordinal',
      interpolator: 'interpolateSpectral'
    },
    group: 'colors'
  }
};

var radialbarchart = {
  metadata,
  dimensions: dimensions$L,
  mapData: mapData$L,
  render,
  visualOptions,
  styles
};

export { alluvialdiagram, arcdiagram, barchart, barchartmultiset, barchartstacked, beeswarm, biplot, blandaltman, boxplot, bubblechart, bumpchart, chorddiagram, circlepacking, circularDendrogram, clustermap, colortest, contourPlot, convexHull, dendrogram, doseresponse, forestplot, ganttChart, hexagonalBinning, histogram, horizongraph, kaplanmeier, linechart, matrixplot, meanerror, ordination, parallelcoordinates, piechart, qqplot, radarchart, radialbarchart, rankabundance, rarefaction, regression, ridgeline, roccurve, sankeydiagram, significance, slopechart, stars, streamgraph, summarize, sunburst, treemap, upset, venn, violinplot, volcano, voronoidiagram, voronoitreemap };
