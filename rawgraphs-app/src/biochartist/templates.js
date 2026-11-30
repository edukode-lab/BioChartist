// Small example tables, one per chart: the exact layout each chart expects,
// with realistic lab / biodiversity data. Users can download them (CSV, Excel)
// to fill in their own values, or load them to see how the chart works.
// Columns are [es, en] names; `map` says which column goes to which variable.

// deterministic pseudo-random numbers, so templates never change between downloads
function rng(seed) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function normal(rand, mean, sd) {
  const u = 1 - rand()
  const v = rand()
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}
const r1 = (x) => Math.round(x * 10) / 10
const r2 = (x) => Math.round(x * 100) / 100
const isoDay = (start, add) => {
  const d = new Date(start + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + add)
  return d.toISOString().slice(0, 10)
}

const TAXONOMY = {
  cols: [['orden', 'order'], ['familia', 'family'], ['genero', 'genus'], ['especimenes', 'specimens']],
  rows: [
    ['Orden A', 'Familia A1', 'Género A1a', 12],
    ['Orden A', 'Familia A1', 'Género A1b', 5],
    ['Orden A', 'Familia A2', 'Género A2a', 7],
    ['Orden A', 'Familia A2', 'Género A2b', 9],
    ['Orden B', 'Familia B1', 'Género B1a', 6],
    ['Orden B', 'Familia B1', 'Género B1b', 11],
    ['Orden C', 'Familia C1', 'Género C1a', 14],
    ['Orden C', 'Familia C2', 'Género C2a', 8],
    ['Orden D', 'Familia D1', 'Género D1a', 4],
    ['Orden E', 'Familia E1', 'Género E1a', 3],
  ],
  map: { hierarchy: [0, 1, 2], size: [3], color: [0] },
}

const MIGRATION = {
  cols: [['origen', 'source'], ['destino', 'target'], ['individuos', 'individuals']],
  rows: [
    ['Población A', 'Población B', 12],
    ['Población B', 'Población A', 7],
    ['Población A', 'Población C', 5],
    ['Población C', 'Población A', 9],
    ['Población B', 'Población C', 4],
    ['Población C', 'Población D', 11],
    ['Población D', 'Población B', 6],
    ['Población D', 'Población A', 3],
  ],
  map: { source: [0], target: [1], size: [2] },
}

const SPECIES = ['Especie alfa', 'Especie delta', 'Especie gamma']

function treatments() {
  const rand = rng(7)
  const rows = []
  ;[['Control', 24, 3], ['Tratamiento A', 31, 4], ['Tratamiento B', 27, 5]].forEach(([trt, mean, sd]) => {
    for (let i = 1; i <= 12; i++) rows.push([trt, i, r1(normal(rand, mean, sd))])
  })
  return rows
}

// records of a community survey: one row per species found in each trap, at three sites
function survey() {
  const rand = rng(23)
  const rows = []
  ;[['Sitio A', 8, 60, 1.1], ['Sitio B', 8, 45, 1.4], ['Sitio C', 7, 35, 1.7]].forEach(([site, traps, pool, skew]) => {
    const tag = site.slice(0, 2).toUpperCase()
    for (let t = 1; t <= traps; t++) {
      for (let s = 1; s <= pool; s++) {
        // a few species are common, most are rare
        if (rand() < Math.pow(1 / s, 1 / skew) * 1.6 + 0.01) rows.push([site, `${tag}-${t}`, `BIN-${tag}${String(s).padStart(3, '0')}`])
      }
    }
  })
  return rows
}

// elements (BINs) found at four sites; some are shared, most belong to one or two sites
function sharedBins() {
  const rand = rng(31)
  const sites = ['Sitio A', 'Sitio B', 'Sitio C', 'Sitio D']
  const rows = []
  for (let b = 1; b <= 150; b++) {
    const bin = `BIN-${String(b).padStart(3, '0')}`
    // a species is found in a site with a probability that falls for the rarer BINs
    const p = 0.15 + 0.5 * Math.pow(1 - b / 150, 2)
    sites.forEach((site, k) => {
      if (rand() < p * (0.7 + 0.1 * k)) rows.push([site, bin])
    })
  }
  return rows
}

// body length of an insect at three sites: each one with its own mean and spread
function bodyLengths() {
  const rand = rng(41)
  const rows = []
  ;[['Sitio A', 9.5, 1.3], ['Sitio B', 12, 1.6], ['Sitio C', 14.5, 2]].forEach(([site, mean, sd]) => {
    for (let i = 0; i < 60; i++) rows.push([site, r1(normal(rand, mean, sd))])
  })
  return rows
}

function morphometrics() {
  const rand = rng(11)
  const rows = []
  SPECIES.forEach((sp, k) => {
    for (let i = 1; i <= 15; i++) {
      const len = normal(rand, 8 + k * 2.5, 1)
      rows.push([sp, `${sp.split(' ')[1].slice(0, 3).toUpperCase()}-${String(i).padStart(2, '0')}`, r1(len), r2(len * (0.9 + k * 0.15) + normal(rand, 0, 0.6)), r1(normal(rand, 30 + k * 10, 5))])
    }
  })
  return rows
}

function clusters() {
  const rand = rng(23)
  const rows = []
  ;[['Zona A', -1.5, 1], ['Zona C', 1.8, 0.5], ['Zona D', 0.2, -1.6]].forEach(([pop, x, y]) => {
    for (let i = 1; i <= 12; i++) rows.push([pop, `${pop.slice(0, 3).toUpperCase()}${i}`, r2(normal(rand, x, 0.6)), r2(normal(rand, y, 0.6))])
  })
  return rows
}

function cloud() {
  const rand = rng(5)
  const rows = []
  for (let i = 0; i < 300; i++) {
    const t = normal(rand, 22, 4)
    rows.push([r1(t), r1(Math.min(100, Math.max(20, 120 - 2.4 * t + normal(rand, 0, 8))))])
  }
  return rows
}

function growth() {
  const rows = []
  ;[['Cepa control', 1.6, 0.45, 9], ['Mutante A', 1.2, 0.35, 11], ['Mutante B', 1.5, 0.4, 10]].forEach(([strain, k, r, mid]) => {
    for (let h = 0; h <= 24; h += 2) rows.push([strain, h, r2(0.05 + k / (1 + Math.exp(-r * (h - mid))))])
  })
  return rows
}

function yearly(seed, groups, start = 2015, end = 2024) {
  const rand = rng(seed)
  const rows = []
  groups.forEach(([g, base, trend]) => {
    for (let y = start; y <= end; y++) rows.push([y, g, Math.max(1, Math.round(base + trend * (y - start) + normal(rand, 0, base * 0.12)))])
  })
  return rows
}

function stations() {
  const rand = rng(31)
  const rows = []
  ;[['Hábitat A', 9], ['Hábitat B', 15], ['Hábitat C', 26]].forEach(([st, mean]) => {
    for (let d = 0; d < 90; d++) {
      rows.push([isoDay('2024-01-01', d), st, r1(mean + 3 * Math.sin(d / 9) + normal(rand, 0, 1))])
    }
  })
  return rows
}

function daily() {
  const rand = rng(41)
  const rows = []
  for (let d = 0; d < 180; d++) {
    const date = isoDay('2024-01-01', d)
    const weekday = new Date(date + 'T00:00:00Z').getUTCDay()
    if (weekday === 0 || weekday === 6) continue
    rows.push([date, Math.max(0, Math.round(normal(rand, 40, 14)))])
  }
  return rows
}

const SOIL = {
  cols: [['sitio', 'site'], ['pH', 'pH'], ['N_pct', 'N_pct'], ['P_ppm', 'P_ppm'], ['K_cmol', 'K_cmol'], ['MO_pct', 'OM_pct']],
  rows: [
    ['Hábitat A', 4.6, 0.9, 6, 0.21, 14.2],
    ['Hábitat A', 4.9, 1.1, 8, 0.25, 15.8],
    ['Hábitat B', 5.2, 0.6, 11, 0.32, 9.4],
    ['Hábitat B', 5.5, 0.5, 13, 0.35, 8.1],
    ['Hábitat C', 5.9, 0.2, 4, 0.12, 2.3],
    ['Hábitat C', 6.1, 0.15, 3, 0.1, 1.9],
    ['Hábitat D', 6.4, 0.3, 32, 0.6, 3.1],
    ['Hábitat D', 6.6, 0.35, 41, 0.72, 3.4],
  ],
}

const TEMPLATES = {
  'rawgraphs.barchart': {
    cols: [['localidad', 'locality'], ['grupo', 'group'], ['especimenes', 'specimens']],
    rows: [
      ['Sitio A', 'Aves', 37], ['Sitio A', 'Plantas', 120], ['Sitio A', 'Herpetos', 28],
      ['Sitio B', 'Aves', 22], ['Sitio B', 'Plantas', 95], ['Sitio B', 'Herpetos', 15],
      ['Sitio C', 'Aves', 18], ['Sitio C', 'Plantas', 140], ['Sitio C', 'Herpetos', 9],
    ],
    // one small chart per group: colouring each bar by group would mix the
    // three groups summed in it
    map: { bars: [0], size: [2], series: [1], color: [0] },
  },
  'igraphs.radialbarchart': {
    cols: [['localidad', 'locality'], ['especies', 'species']],
    rows: [['Sitio A', 187], ['Sitio B', 132], ['Sitio C', 167], ['Sitio D', 118], ['Sitio E', 96], ['Sitio F', 64]],
    map: { bars: [0], size: [1], color: [0] },
  },
  'rawgraphs.barchartstacked': {
    cols: [['localidad', 'locality'], ['aves', 'birds'], ['plantas', 'plants'], ['herpetos', 'herps']],
    rows: [['Sitio A', 37, 120, 28], ['Sitio B', 22, 95, 15], ['Sitio C', 18, 140, 9], ['Sitio D', 30, 88, 12]],
    map: { stacks: [0], bars: [1, 2, 3] },
  },
  'rawgraphs.barchartmultiset': {
    cols: [['marcador', 'marker'], ['consenso', 'consensus'], ['forward', 'forward'], ['reverse', 'reverse']],
    rows: [['COI', 264, 5, 3], ['ITS', 120, 8, 6], ['rbcL', 98, 2, 1], ['matK', 75, 6, 4], ['trnL', 150, 3, 2]],
    map: { groups: [0], bars: [1, 2, 3] },
  },
  'rawgraphs.piechart': {
    cols: [['localidad', 'locality'], ['aves', 'birds'], ['plantas', 'plants'], ['herpetos', 'herps']],
    rows: [['Sitio A', 37, 120, 28], ['Sitio B', 22, 95, 15], ['Sitio C', 18, 140, 9]],
    map: { arcs: [1, 2, 3], series: [0] },
  },
  'rawgraphs.treemap': TAXONOMY,
  'rawgraphs.sunburst': TAXONOMY,
  'rawgraphs.circlepacking': TAXONOMY,
  'rawgraphs.voronoitreemap': TAXONOMY,
  'rawgraphs.lineardendrogram': { ...TAXONOMY, map: { hierarchy: [0, 1, 2], color: [0] } },
  'rawgraphs.circulardendrogram': { ...TAXONOMY, map: { hierarchy: [0, 1, 2], color: [0] } },
  'rawgraphs.alluvialdiagram': {
    cols: [['localidad', 'locality'], ['grupo', 'group'], ['estado_iucn', 'iucn_status'], ['especimenes', 'specimens']],
    rows: [
      ['Sitio A', 'Aves', 'Preocupación menor', 30], ['Sitio A', 'Aves', 'Vulnerable', 7],
      ['Sitio A', 'Plantas', 'Preocupación menor', 104], ['Sitio A', 'Plantas', 'En peligro', 16],
      ['Sitio B', 'Aves', 'Preocupación menor', 20], ['Sitio B', 'Herpetos', 'Vulnerable', 9],
      ['Sitio B', 'Herpetos', 'En peligro', 6], ['Sitio C', 'Plantas', 'Preocupación menor', 121],
      ['Sitio C', 'Plantas', 'Vulnerable', 19], ['Sitio C', 'Aves', 'Preocupación menor', 18],
    ],
    map: { steps: [0, 1, 2], size: [3] },
  },
  'rawgraphs.sankeydiagram': {
    cols: [['grupo', 'group'], ['marcador', 'marker'], ['muestras', 'samples']],
    rows: [
      ['Aves', 'COI', 120], ['Herpetos', 'COI', 64], ['Mamíferos', 'COI', 80], ['Mamíferos', 'CytB', 35],
      ['Plantas', 'rbcL', 98], ['Plantas', 'matK', 75], ['Plantas', 'ITS', 60], ['Hongos', 'ITS', 40],
    ],
    map: { source: [0], target: [1], size: [2] },
  },
  'rawgraphs.chorddiagram': MIGRATION,
  'rawgraphs.arcdiagram': MIGRATION,
  'rawgraphs.matrixplot': {
    cols: [['sitio', 'site'], ['especie', 'species'], ['abundancia', 'abundance']],
    rows: ['Sitio 1', 'Sitio 2', 'Sitio 3', 'Sitio 4'].flatMap((s, i) =>
      ['Especie alfa', 'Especie beta', 'Especie gamma', 'Especie delta', 'Especie épsilon'].map((sp, j) => [s, sp, ((i + 1) * (j + 3) * 7) % 23])
    ),
    map: { x: [0], y: [1], size: [2], color: [2] },
  },
  'rawgraphs.boxplot': {
    cols: [['tratamiento', 'treatment'], ['replica', 'replicate'], ['altura_cm', 'height_cm']],
    rows: treatments(),
    map: { value: [2], group: [0], color: [0] },
  },
  'igraphs.histogram': {
    cols: [['sitio', 'site'], ['longitud_mm', 'length_mm']],
    rows: bodyLengths(),
    map: { value: [1], group: [0], color: [0] },
  },
  'igraphs.venn': {
    cols: [['sitio', 'site'], ['bin', 'bin']],
    rows: sharedBins(),
    map: { set: [0], element: [1], color: [0] },
  },
  'igraphs.rarefaction': {
    cols: [['sitio', 'site'], ['trampa', 'trap'], ['bin', 'bin']],
    rows: survey(),
    map: { sample: [1], species: [2], group: [0], color: [0] },
  },
  'igraphs.meanerror': {
    cols: [['tratamiento', 'treatment'], ['replica', 'replicate'], ['altura_cm', 'height_cm']],
    rows: treatments(),
    map: { value: [2], group: [0], color: [0] },
  },
  'rawgraphs.violinplot': {
    cols: [['tratamiento', 'treatment'], ['replica', 'replicate'], ['altura_cm', 'height_cm']],
    rows: treatments(),
    map: { value: [2], group: [0], color: [0] },
  },
  'rawgraphs.beeswarm': {
    cols: [['especie', 'species'], ['individuo', 'specimen'], ['longitud_mm', 'length_mm'], ['peso_g', 'weight_g'], ['edad_dias', 'age_days']],
    rows: morphometrics(),
    map: { xValue: [2], color: [0], series: [0] },
  },
  'rawgraphs.bubblechart': {
    cols: [['especie', 'species'], ['individuo', 'specimen'], ['longitud_mm', 'length_mm'], ['peso_g', 'weight_g'], ['edad_dias', 'age_days']],
    rows: morphometrics(),
    map: { x: [2], y: [3], size: [4], color: [0] },
  },
  'rawgraphs.convexhull': {
    cols: [['poblacion', 'population'], ['individuo', 'specimen'], ['PC1', 'PC1'], ['PC2', 'PC2']],
    rows: clusters(),
    map: { x: [2], y: [3], group: [0] },
  },
  'rawgraphs.voronoidiagram': {
    cols: [['estacion', 'station'], ['longitud', 'longitude'], ['latitud', 'latitude'], ['tipo', 'type']],
    rows: [
      ['Estación 1', -74.08, 4.6, 'Zona A'], ['Estación 2', -73.36, 5.54, 'Zona A'], ['Estación 3', -75.57, 6.25, 'Zona A'],
      ['Estación 4', -76.53, 3.45, 'Zona A'], ['Estación 5', -73.63, 4.14, 'Zona B'], ['Estación 6', -72.4, 5.34, 'Zona B'],
      ['Estación 7', -74.8, 10.96, 'Zona C'], ['Estación 8', -75.51, 10.39, 'Zona C'], ['Estación 9', -74.2, 11.24, 'Zona C'],
      ['Estación 10', -76.66, 5.69, 'Zona D'], ['Estación 11', -78.79, 1.8, 'Zona D'], ['Estación 12', -69.94, -4.21, 'Zona E'],
    ],
    map: { x: [1], y: [2], color: [3], label: [0] },
  },
  'rawgraphs.hexagonalbinning': {
    cols: [['temperatura_C', 'temperature_C'], ['humedad_pct', 'humidity_pct']],
    rows: cloud(),
    map: { x: [0], y: [1] },
  },
  'rawgraphs.contourplot': {
    cols: [['temperatura_C', 'temperature_C'], ['humedad_pct', 'humidity_pct']],
    rows: cloud(),
    map: { x: [0], y: [1] },
  },
  'rawgraphs.parallelcoordinates': { ...SOIL, map: { dimensions: [1, 2, 3, 4, 5], color: [0] } },
  'rawgraphs.radarchart': {
    cols: SOIL.cols,
    rows: [
      ['Hábitat A', 4.8, 1.0, 7, 0.23, 15],
      ['Hábitat B', 5.4, 0.55, 12, 0.34, 8.8],
      ['Hábitat C', 6.0, 0.18, 4, 0.11, 2.1],
      ['Hábitat D', 6.5, 0.32, 36, 0.66, 3.2],
    ],
    map: { axes: [1, 2, 4, 5], color: [0], series: [0] },
  },
  'rawgraphs.linechart': {
    cols: [['cepa', 'strain'], ['hora', 'hour'], ['DO600', 'OD600']],
    rows: growth(),
    map: { x: [1], y: [2], lines: [0], color: [0] },
  },
  'rawgraphs.streamgraph': {
    cols: [['anio', 'year'], ['grupo', 'group'], ['registros', 'records']],
    rows: yearly(3, [['Aves', 120, 15], ['Plantas', 300, 25], ['Herpetos', 60, 8], ['Mamíferos', 80, 4]]),
    map: { x: [0], streams: [1], size: [2] },
  },
  'rawgraphs.bumpchart': {
    cols: [['anio', 'year'], ['especie', 'species'], ['registros', 'records']],
    rows: yearly(9, [['Especie alfa', 60, 4], ['Especie beta', 80, -3], ['Especie gamma', 40, 6], ['Especie delta', 70, 0]], 2018, 2024),
    map: { x: [0], streams: [1], size: [2] },
  },
  'rawgraphs.horizongraph': {
    cols: [['fecha', 'date'], ['estacion', 'station'], ['temperatura_C', 'temperature_C']],
    rows: stations(),
    map: { x: [0], y: [2], group: [1] },
  },
  'rawgraphs.ganttchart': {
    cols: [['actividad', 'activity'], ['inicio', 'start'], ['fin', 'end'], ['fase', 'phase']],
    rows: [
      ['Salida de campo', '2024-02-01', '2024-02-20', 'Campo'],
      ['Curación de especímenes', '2024-02-15', '2024-03-30', 'Colección'],
      ['Extracción de ADN', '2024-03-10', '2024-04-25', 'Laboratorio'],
      ['PCR', '2024-04-10', '2024-05-20', 'Laboratorio'],
      ['Secuenciación', '2024-05-15', '2024-06-30', 'Laboratorio'],
      ['Análisis filogenético', '2024-06-20', '2024-08-31', 'Análisis'],
      ['Redacción del artículo', '2024-08-15', '2024-10-31', 'Análisis'],
    ],
    map: { startDate: [1], endDate: [2], group: [0], color: [3] },
  },
  'rawgraphs.calendarheatmap': {
    cols: [['fecha', 'date'], ['muestras_procesadas', 'processed_samples']],
    rows: daily(),
    map: { date: [0], color: [1] },
  },
  'rawgraphs.slopechart': {
    cols: [['sitio', 'site'], ['riqueza_2019', 'richness_2019'], ['riqueza_2024', 'richness_2024'], ['ecosistema', 'ecosystem']],
    rows: [
      ['Sitio A', 42, 51, 'Bosque'], ['Sitio B', 38, 33, 'Bosque'], ['Sitio C', 55, 58, 'Hábitat A'],
      ['Sitio D', 29, 41, 'Hábitat A'], ['Sitio E', 47, 39, 'Hábitat A'], ['Sitio F', 21, 26, 'Humedal'],
    ],
    map: { source: [1], target: [2], name: [0], color: [3] },
  },
}

export const hasTemplate = (chartId) => !!TEMPLATES[chartId]

/** Rows as plain objects, column names in the given language. */
export function templateTable(chartId, lang = 'es') {
  const t = TEMPLATES[chartId]
  if (!t) return null
  const li = lang === 'es' ? 0 : 1
  const columns = t.cols.map((c) => c[li])
  const rows = t.rows.map((r) => Object.fromEntries(columns.map((c, i) => [c, r[i]])))
  const map = Object.fromEntries(Object.entries(t.map || {}).map(([dim, idx]) => [dim, idx.map((i) => columns[i])]))
  return { columns, rows, map }
}

const csvCell = (v) => {
  const s = v == null ? '' : String(v)
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function templateCsv(chartId, lang = 'es') {
  const t = templateTable(chartId, lang)
  if (!t) return ''
  return [t.columns.map(csvCell).join(','), ...t.rows.map((r) => t.columns.map((c) => csvCell(r[c])).join(','))].join('\n')
}

function save(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const fileBase = (chartId) => 'biochartist-template-' + chartId.replace('rawgraphs.', '')

export async function downloadTemplate(chartId, lang = 'es', format = 'xlsx') {
  const t = templateTable(chartId, lang)
  if (!t) return
  if (format === 'csv') {
    // BOM so Excel opens accents correctly
    save(new Blob(['﻿' + templateCsv(chartId, lang)], { type: 'text/csv;charset=utf-8' }), fileBase(chartId) + '.csv')
    return
  }
  const XLSX = await import('xlsx')
  const sheet = XLSX.utils.json_to_sheet(t.rows, { header: t.columns })
  sheet['!cols'] = t.columns.map((c) => ({ wch: Math.max(10, c.length + 2) }))
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, sheet, lang === 'es' ? 'datos' : 'data')
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  save(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), fileBase(chartId) + '.xlsx')
}
