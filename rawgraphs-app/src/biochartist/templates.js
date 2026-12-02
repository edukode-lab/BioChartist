// Small example tables, one per chart: the exact layout each chart expects,
// with fictional lab / biodiversity data (invented names and values). Users can download them (CSV, Excel)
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
    ['Orden A', 'Familia A1', 'Género A1a', 9],
    ['Orden A', 'Familia A1', 'Género A1b', 14],
    ['Orden A', 'Familia A2', 'Género A2a', 6],
    ['Orden A', 'Familia A2', 'Género A2b', 11],
    ['Orden B', 'Familia B1', 'Género B1a', 8],
    ['Orden B', 'Familia B1', 'Género B1b', 5],
    ['Orden B', 'Familia B2', 'Género B2a', 13],
    ['Orden C', 'Familia C1', 'Género C1a', 7],
    ['Orden C', 'Familia C1', 'Género C1b', 4],
    ['Orden C', 'Familia C2', 'Género C2a', 10],
  ],
  map: { hierarchy: [0, 1, 2], size: [3], color: [0] },
}

const MIGRATION = {
  cols: [['origen', 'source'], ['destino', 'target'], ['individuos', 'individuals']],
  rows: [
    ['Población A', 'Población B', 9],
    ['Población B', 'Población A', 14],
    ['Población A', 'Población C', 6],
    ['Población C', 'Población A', 4],
    ['Población B', 'Población C', 11],
    ['Población C', 'Población D', 8],
    ['Población D', 'Población B', 5],
    ['Población D', 'Población A', 10],
  ],
  map: { source: [0], target: [1], size: [2] },
}

const SPECIES = ['Especie alfa', 'Especie beta', 'Especie gamma']

function treatments() {
  const rand = rng(17)
  const rows = []
  ;[['Control', 18, 2.5], ['Tratamiento A', 22, 3], ['Tratamiento B', 20, 4]].forEach(([trt, mean, sd]) => {
    for (let i = 1; i <= 12; i++) rows.push([trt, i, r1(normal(rand, mean, sd))])
  })
  return rows
}

// records of a community survey: one row per species found in each trap, at three sites
function survey() {
  const rand = rng(53)
  const rows = []
  ;[['Sitio A', 8, 55, 1.2], ['Sitio B', 8, 42, 1.5], ['Sitio C', 7, 30, 1.8]].forEach(([site, traps, pool, skew]) => {
    const tag = site.slice(-1)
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
  const rand = rng(71)
  const sites = ['Sitio A', 'Sitio B', 'Sitio C', 'Sitio D']
  const rows = []
  for (let b = 1; b <= 150; b++) {
    const bin = `BIN-${String(b).padStart(3, '0')}`
    // a species is found in a site with a probability that falls for the rarer BINs
    const p = 0.12 + 0.55 * Math.pow(1 - b / 150, 2)
    sites.forEach((site, k) => {
      if (rand() < p * (0.7 + 0.1 * k)) rows.push([site, bin])
    })
  }
  return rows
}

// body length of an insect at three sites: each one with its own mean and spread
function bodyLengths() {
  const rand = rng(83)
  const rows = []
  ;[['Sitio A', 8.8, 1.2], ['Sitio B', 11.4, 1.7], ['Sitio C', 13.9, 2.1]].forEach(([site, mean, sd]) => {
    for (let i = 0; i < 60; i++) rows.push([site, r1(normal(rand, mean, sd))])
  })
  return rows
}

function morphometrics() {
  const rand = rng(19)
  const rows = []
  SPECIES.forEach((sp, k) => {
    for (let i = 1; i <= 15; i++) {
      const len = normal(rand, 7 + k * 2.8, 1.1)
      rows.push([sp, `${sp.split(' ')[1].slice(0, 3).toUpperCase()}-${String(i).padStart(2, '0')}`, r1(len), r2(len * (0.9 + k * 0.15) + normal(rand, 0, 0.6)), r1(normal(rand, 30 + k * 10, 5))])
    }
  })
  return rows
}

// seed mass of three invented habitats, a few skewed to the right
function seedMass() {
  const rand = rng(83)
  return [['Bosque', 2.2], ['Pastizal', 1.6], ['Ribera', 2.9]].flatMap(([habitat, mu]) =>
    Array.from({ length: 12 }, () => [habitat, r2(Math.exp(mu * 0.45 + normal(rand, 0, 0.35)) * 2)]))
}

// counts of four invented species in twelve samples of three habitats
function abundanceTable() {
  const rand = rng(61)
  const habitats = [['Bosque', 'B', [12, 3, 1, 6]], ['Pastizal', 'P', [2, 10, 5, 1]], ['Ribera', 'R', [3, 2, 11, 8]]]
  return habitats.flatMap(([habitat, code, means]) =>
    Array.from({ length: 4 }, (_, i) => [habitat, `${code}-0${i + 1}`, ...means.map((m) => Math.round(m * (0.4 + rand() * 1.2)))]))
}

// intensities of 40 invented proteins in six control and six treated samples; a few change
function proteins() {
  const rand = rng(41)
  const rows = []
  for (let i = 0; i < 40; i++) {
    const shift = i % 8 === 0 ? 1.4 : i % 11 === 5 ? -1.3 : 0
    const base = normal(rand, 10, 1.2)
    ;['control', 'tratado'].forEach((group, g) => {
      for (let s = 0; s < 6; s++) {
        const value = Math.pow(2, base + g * shift + normal(rand, 0, 0.35))
        rows.push([`Proteína ${String(i + 1).padStart(2, '0')}`, `${g ? 'T' : 'C'}${s + 1}`, group, r1(value)])
      }
    })
  }
  return rows
}

// the same 40 specimens measured with a caliper and on a photograph, which reads a little long
function pairedLengths() {
  const rand = rng(43)
  return Array.from({ length: 40 }, (_, i) => {
    const length = normal(rand, 24, 4)
    return [`E-${String(i + 1).padStart(2, '0')}`, r1(length + normal(rand, 0, 0.25)), r1(length + 0.4 + normal(rand, 0, 0.35))]
  })
}

// an activity that is normal in the control and skewed after the treatment
function activities() {
  const rand = rng(47)
  const rows = []
  for (let i = 0; i < 30; i++) rows.push(['Control', r2(normal(rand, 12, 1.8))])
  for (let i = 0; i < 30; i++) rows.push(['Tratamiento', r2(Math.exp(normal(rand, 2.6, 0.35)))])
  return rows
}

// days until germination of seeds under two treatments; those still closed on day 30 are censored
function germination() {
  const rand = rng(59)
  const rows = []
  ;[['Control', 19], ['Escarificado', 10]].forEach(([treatment, typical]) => {
    for (let i = 0; i < 30; i++) {
      const day = Math.max(1, Math.round(typical * Math.pow(-Math.log(1 - rand()), 0.6) * 1.2))
      rows.push([treatment, Math.min(30, day), day > 30 ? 0 : 1])
    }
  })
  return rows
}

// five soil measurements along a gradient across three habitats
function soils() {
  const rand = rng(61)
  const rows = []
  ;[['Bosque', 0], ['Borde', 1], ['Pastizal', 2]].forEach(([habitat, k]) => {
    for (let i = 1; i <= 14; i++) {
      const organic = normal(rand, 12 - 3.5 * k, 1.5)
      rows.push([habitat, r1(organic), r2(normal(rand, 0.1 * organic + 0.05, 0.12)), r2(normal(rand, 4.8 + 0.55 * k, 0.3)), r1(normal(rand, 20 + 9 * (k % 2), 5)), r2(normal(rand, 0.9 + 0.18 * k, 0.1))])
    }
  })
  return rows
}

// growth inhibition by two compounds, three replicates per concentration and a control
function inhibition() {
  const rand = rng(67)
  const rows = []
  ;[['Compuesto A', 1.8, 1.4], ['Compuesto B', 12, 1.1]].forEach(([compound, mid, hill]) => {
    ;[0, 0.1, 0.3, 1, 3, 10, 30, 100].forEach((dose) => {
      for (let i = 0; i < 3; i++) {
        const effect = dose ? 4 + 92 / (1 + Math.pow(mid / dose, hill)) : 4
        rows.push([compound, dose, r1(effect + normal(rand, 0, 4))])
      }
    })
  })
  return rows
}

// markers on six chromosomes of an invented genome, with one clear peak and a weaker one
function association() {
  const rand = rng(79)
  const rows = []
  ;[1, 2, 3, 4, 5, 6].forEach((chromosome) => {
    for (let i = 0; i < 60; i++) {
      const position = 100000 + i * 150000 + Math.round(rand() * 60000)
      let score = -Math.log10(1 - rand())
      if (chromosome === 2 && i >= 28 && i <= 34) score = 9.5 - Math.abs(i - 31) * 1.4 + rand()
      if (chromosome === 5 && i >= 10 && i <= 13) score = 5.8 - Math.abs(i - 11) * 0.8 + rand() * 0.5
      rows.push([`M${chromosome}-${String(i + 1).padStart(2, '0')}`, `chr${chromosome}`, position, Number(Math.pow(10, -score).toPrecision(3))])
    }
  })
  return rows
}

// measurements of invented stream sites: some move together, others do not
function streamSites() {
  const rand = rng(89)
  return Array.from({ length: 30 }, () => {
    const flow = normal(rand, 0, 1)
    const shade = normal(rand, 0, 1)
    return [
      r1(18 - 1.8 * shade + normal(rand, 0, 0.6)),
      r1(7.4 + 0.8 * flow + normal(rand, 0, 0.35)),
      r1(220 - 45 * flow + normal(rand, 0, 18)),
      r1(40 + 20 * shade + normal(rand, 0, 7)),
      Math.max(2, Math.round(18 + 5 * flow + 2 * shade + normal(rand, 0, 2.5))),
    ]
  })
}

// leaf traits of three invented species
function leafTraits() {
  const rand = rng(97)
  return SPECIES.flatMap((species, s) =>
    Array.from({ length: 15 }, () => {
      const length = normal(rand, 48 + s * 14, 6)
      return [species, r1(length), r1(length * (0.42 + s * 0.08) + normal(rand, 0, 2)), r1(normal(rand, 210 - s * 35, 20))]
    })
  )
}

// individuals of each species at three invented sites: one rich and even, one dominated
function beetles() {
  const sites = [
    ['Bosque', [14, 12, 11, 10, 9, 8, 7, 7, 6, 5, 4, 3, 2, 1, 1]],
    ['Borde', [34, 18, 11, 7, 5, 4, 3, 2, 1, 1]],
    ['Potrero', [61, 9, 4, 2, 1, 1]],
  ]
  return sites.flatMap(([site, counts]) => counts.map((n, i) => [site, `sp${String(i + 1).padStart(2, '0')}`, n]))
}

// camera trap times of two invented species: one at dawn and dusk, one at night
function cameraTimes() {
  const rand = rng(101)
  const clock = (h) => {
    const minutes = (Math.round(h * 60) + 1440) % 1440
    return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
  }
  const prey = Array.from({ length: 48 }, (_, i) => ['Especie alfa', clock(normal(rand, i % 2 ? 6 : 18, 1.4))])
  const hunter = Array.from({ length: 36 }, () => ['Especie beta', clock(normal(rand, 21.5, 2.6))])
  return prey.concat(hunter)
}

// wind at an invented station: mostly from the north-east
function wind() {
  const rand = rng(103)
  return Array.from({ length: 90 }, (_, i) => {
    const main = i % 4 !== 0
    const direction = Math.round((normal(rand, main ? 55 : 230, main ? 28 : 45) + 360) % 360)
    return [direction, r1(Math.max(0.3, normal(rand, main ? 4.5 : 2.5, 1.6)))]
  })
}

// monthly climate of an invented station with two rainy seasons
const climate = () =>
  [
    [24.6, 28], [25.1, 36], [25.3, 88], [24.8, 168], [24.2, 190], [23.9, 74],
    [24.1, 32], [24.5, 30], [24.2, 82], [23.7, 214], [23.8, 176], [24.1, 66],
  ].map(([t, p], i) => [i + 1, t, p])

// individuals of an invented population: many young ones, females living a little longer
function population() {
  const rand = rng(127)
  return Array.from({ length: 160 }, (_, i) => {
    const female = i % 2 === 1
    const age = Math.min(female ? 24 : 21, Math.floor(-Math.log(1 - rand() * 0.98) * (female ? 7 : 6)))
    return [`Ind ${String(i + 1).padStart(3, '0')}`, female ? 'hembra' : 'macho', age]
  })
}

// invented studies: the small ones that found little are missing, so the funnel leans
function trials() {
  const rand = rng(131)
  return Array.from({ length: 16 }, (_, i) => {
    const se = 0.08 + rand() * 0.34
    const effect = 0.25 + 0.9 * se + normal(rand, 0, se * 0.8)
    return [`Estudio ${String(i + 1).padStart(2, '0')}`, r2(effect), Number(se.toFixed(3))]
  })
}

// records of an invented survey: four groups, each with a few kinds
function surveyGroups() {
  const rand = rng(139)
  const groups = [
    ['Aves', ['Paseriformes', 'Rapaces', 'Acuáticas'], [55, 25, 20]],
    ['Mamíferos', ['Roedores', 'Murciélagos', 'Carnívoros'], [30, 22, 10]],
    ['Reptiles', ['Lagartos', 'Serpientes'], [28, 22]],
    ['Anfibios', ['Ranas', 'Salamandras'], [26, 12]],
  ]
  return groups.flatMap(([group, kinds, counts]) => kinds.map((kind, i) => [group, kind, counts[i] + Math.round(rand() * 2)]))
}

// two markers in diseased and healthy samples, the first one better
function markers() {
  const rand = rng(53)
  return Array.from({ length: 80 }, (_, i) => {
    const sick = i % 5 < 2
    return [`M-${String(i + 1).padStart(2, '0')}`, sick ? 'si' : 'no', r1(normal(rand, sick ? 62 : 45, 10)), r1(normal(rand, sick ? 31 : 26, 7))]
  })
}

// effects of nine studies as ratios with their 95% intervals, in three regions
function studies() {
  const rand = rng(37)
  const rows = []
  ;[['Región norte', [58, 140, 92]], ['Región centro', [210, 75, 120]], ['Región sur', [64, 180, 96]]].forEach(([region, sizes], k) => {
    sizes.forEach((n, i) => {
      const se = 1.6 / Math.sqrt(n)
      const est = 0.45 + normal(rand, 0, 0.22) + (k === 2 ? 0.2 : 0)
      rows.push([`Estudio ${k * 3 + i + 1}`, r2(Math.exp(est)), r2(Math.exp(est - 1.96 * se)), r2(Math.exp(est + 1.96 * se)), n, region])
    })
  })
  return rows
}

// species by site abundances in three assemblages, so the clustering has groups to find
function abundanceMatrix() {
  const rand = rng(23)
  const rows = []
  for (let i = 1; i <= 14; i++) {
    const guild = (i - 1) % 3
    'ABCDEFGHI'.split('').forEach((c, k) => {
      const base = guild === Math.floor(k / 3) ? 28 : 3
      const n = Math.max(0, Math.round(normal(rand, base, base * 0.35)))
      if (n > 0) rows.push([`BIN-${String(i).padStart(3, '0')}`, `Sitio ${c}`, n])
    })
  }
  return rows
}

function clusters() {
  const rand = rng(47)
  const rows = []
  ;[['Población A', -1.2, 1.4], ['Población B', 1.6, 0.3], ['Población C', 0.1, -1.8]].forEach(([pop, x, y]) => {
    for (let i = 1; i <= 12; i++) rows.push([pop, `${pop.slice(-1)}${i}`, r2(normal(rand, x, 0.6)), r2(normal(rand, y, 0.6))])
  })
  return rows
}

function geoStations() {
  const rand = rng(67)
  const rows = []
  // made-up coordinates in km on an abstract map, so they point to no real place
  ;[['Zona A', 20, 25], ['Zona B', 70, 30], ['Zona C', 30, 75], ['Zona D', 75, 72]].forEach(([zone, x, y], k) => {
    for (let i = 1; i <= 3; i++) rows.push([`Estación ${k * 3 + i}`, r1(normal(rand, x, 9)), r1(normal(rand, y, 9)), zone])
  })
  return rows
}

function cloud() {
  const rand = rng(13)
  const rows = []
  for (let i = 0; i < 300; i++) {
    const t = normal(rand, 19, 3.5)
    rows.push([r1(t), r1(Math.min(100, Math.max(20, 120 - 2.4 * t + normal(rand, 0, 8))))])
  }
  return rows
}

function growth() {
  const rows = []
  ;[['Cepa control', 1.7, 0.42, 8], ['Mutante A', 1.3, 0.33, 12], ['Mutante B', 1.5, 0.38, 10]].forEach(([strain, k, r, mid]) => {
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
  const rand = rng(59)
  const rows = []
  ;[['Estación A', 8], ['Estación B', 14], ['Estación C', 25]].forEach(([st, mean]) => {
    for (let d = 0; d < 90; d++) {
      rows.push([isoDay('2025-01-01', d), st, r1(mean + 3 * Math.sin(d / 11) + normal(rand, 0, 1))])
    }
  })
  return rows
}

function daily() {
  const rand = rng(61)
  const rows = []
  for (let d = 0; d < 180; d++) {
    const date = isoDay('2025-01-01', d)
    const weekday = new Date(date + 'T00:00:00Z').getUTCDay()
    if (weekday === 0 || weekday === 6) continue
    rows.push([date, Math.max(0, Math.round(normal(rand, 34, 12)))])
  }
  return rows
}

const SOIL = {
  cols: [['sitio', 'site'], ['pH', 'pH'], ['N_pct', 'N_pct'], ['P_ppm', 'P_ppm'], ['K_cmol', 'K_cmol'], ['MO_pct', 'OM_pct']],
  rows: [
    ['Hábitat A', 4.4, 0.8, 5, 0.19, 13.1],
    ['Hábitat A', 4.7, 1.0, 7, 0.23, 14.6],
    ['Hábitat B', 5.1, 0.5, 12, 0.3, 8.7],
    ['Hábitat B', 5.4, 0.45, 14, 0.37, 7.6],
    ['Hábitat C', 5.8, 0.22, 5, 0.14, 2.6],
    ['Hábitat C', 6.0, 0.17, 4, 0.12, 2.1],
    ['Hábitat D', 6.3, 0.28, 30, 0.57, 3.4],
    ['Hábitat D', 6.7, 0.33, 39, 0.69, 3.0],
  ],
}

const TEMPLATES = {
  'rawgraphs.barchart': {
    cols: [['localidad', 'locality'], ['grupo', 'group'], ['especimenes', 'specimens']],
    rows: [
      ['Sitio A', 'Aves', 29], ['Sitio A', 'Plantas', 134], ['Sitio A', 'Herpetos', 21],
      ['Sitio B', 'Aves', 41], ['Sitio B', 'Plantas', 87], ['Sitio B', 'Herpetos', 33],
      ['Sitio C', 'Aves', 16], ['Sitio C', 'Plantas', 112], ['Sitio C', 'Herpetos', 12],
    ],
    // one small chart per group: colouring each bar by group would mix the
    // three groups summed in it
    map: { bars: [0], size: [2], series: [1], color: [0] },
  },
  'igraphs.radialbarchart': {
    cols: [['localidad', 'locality'], ['especies', 'species']],
    rows: [['Sitio A', 164], ['Sitio B', 141], ['Sitio C', 98], ['Sitio D', 177], ['Sitio E', 83], ['Sitio F', 122]],
    map: { bars: [0], size: [1], color: [0] },
  },
  'rawgraphs.barchartstacked': {
    cols: [['localidad', 'locality'], ['aves', 'birds'], ['plantas', 'plants'], ['herpetos', 'herps']],
    rows: [['Sitio A', 31, 104, 19], ['Sitio B', 27, 86, 24], ['Sitio C', 15, 129, 8], ['Sitio D', 36, 92, 14]],
    map: { stacks: [0], bars: [1, 2, 3] },
  },
  'rawgraphs.barchartmultiset': {
    cols: [['marcador', 'marker'], ['consenso', 'consensus'], ['forward', 'forward'], ['reverse', 'reverse']],
    rows: [['COI', 248, 7, 4], ['ITS', 131, 5, 7], ['rbcL', 104, 3, 2], ['matK', 82, 4, 5], ['trnL', 143, 6, 3]],
    map: { groups: [0], bars: [1, 2, 3] },
  },
  'rawgraphs.piechart': {
    cols: [['localidad', 'locality'], ['aves', 'birds'], ['plantas', 'plants'], ['herpetos', 'herps']],
    rows: [['Sitio A', 31, 104, 19], ['Sitio B', 27, 86, 24], ['Sitio C', 15, 129, 8]],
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
      ['Sitio A', 'Aves', 'Preocupación menor', 24], ['Sitio A', 'Aves', 'Vulnerable', 5],
      ['Sitio A', 'Plantas', 'Preocupación menor', 91], ['Sitio A', 'Plantas', 'En peligro', 13],
      ['Sitio B', 'Aves', 'Preocupación menor', 31], ['Sitio B', 'Herpetos', 'Vulnerable', 12],
      ['Sitio B', 'Herpetos', 'En peligro', 8], ['Sitio C', 'Plantas', 'Preocupación menor', 98],
      ['Sitio C', 'Plantas', 'Vulnerable', 23], ['Sitio C', 'Aves', 'Preocupación menor', 14],
    ],
    map: { steps: [0, 1, 2], size: [3] },
  },
  'rawgraphs.sankeydiagram': {
    cols: [['grupo', 'group'], ['marcador', 'marker'], ['muestras', 'samples']],
    rows: [
      ['Aves', 'COI', 105], ['Herpetos', 'COI', 58], ['Mamíferos', 'COI', 72], ['Mamíferos', 'CytB', 41],
      ['Plantas', 'rbcL', 87], ['Plantas', 'matK', 69], ['Plantas', 'ITS', 53], ['Hongos', 'ITS', 46],
    ],
    map: { source: [0], target: [1], size: [2] },
  },
  'rawgraphs.chorddiagram': MIGRATION,
  'rawgraphs.arcdiagram': MIGRATION,
  'rawgraphs.matrixplot': {
    cols: [['sitio', 'site'], ['especie', 'species'], ['abundancia', 'abundance']],
    rows: ['Sitio 1', 'Sitio 2', 'Sitio 3', 'Sitio 4'].flatMap((s, i) =>
      ['Especie alfa', 'Especie beta', 'Especie gamma', 'Especie delta', 'Especie épsilon'].map((sp, j) => [s, sp, ((i + 2) * (j + 4) * 5) % 19])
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
  'igraphs.upset': {
    cols: [['sitio', 'site'], ['bin', 'bin']],
    rows: sharedBins(),
    map: { set: [0], element: [1], color: [0] },
  },
  'igraphs.rankabundance': {
    cols: [['sitio', 'site'], ['trampa', 'trap'], ['bin', 'bin']],
    rows: survey(),
    map: { species: [2], group: [0], color: [0] },
  },
  'igraphs.rarefaction': {
    cols: [['sitio', 'site'], ['trampa', 'trap'], ['bin', 'bin']],
    rows: survey(),
    map: { sample: [1], species: [2], group: [0], color: [0] },
  },
  'igraphs.ridgeline': {
    cols: [['sitio', 'site'], ['longitud_mm', 'length_mm']],
    rows: bodyLengths(),
    map: { value: [1], group: [0], color: [0] },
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
  'igraphs.regression': {
    cols: [['especie', 'species'], ['individuo', 'specimen'], ['longitud_mm', 'length_mm'], ['peso_g', 'weight_g']],
    rows: morphometrics(),
    map: { x: [2], y: [3], group: [0], color: [0] },
  },
  'igraphs.ordination': {
    cols: [['hábitat', 'habitat'], ['muestra', 'sample'], ['sp01', 'sp01'], ['sp02', 'sp02'], ['sp03', 'sp03'], ['sp04', 'sp04']],
    rows: abundanceTable(),
    map: { group: [0], color: [0], label: [1], abundances: [2, 3, 4, 5] },
  },
  'igraphs.volcano': {
    cols: [['proteina', 'protein'], ['muestra', 'sample'], ['grupo', 'group'], ['intensidad', 'intensity']],
    rows: proteins(),
    map: { feature: [0], condition: [2], measurement: [3] },
  },
  'igraphs.blandaltman': {
    cols: [['especimen', 'specimen'], ['calibrador_mm', 'caliper_mm'], ['imagen_mm', 'image_mm']],
    rows: pairedLengths(),
    map: { label: [0], methodA: [1], methodB: [2] },
  },
  'igraphs.qqplot': {
    cols: [['grupo', 'group'], ['actividad', 'activity']],
    rows: activities(),
    map: { group: [0], value: [1], color: [0] },
  },
  'igraphs.roccurve': {
    cols: [['muestra', 'sample'], ['enfermedad', 'disease'], ['marcador_A', 'marker_A'], ['marcador_B', 'marker_B']],
    rows: markers(),
    map: { outcome: [1], score: [2, 3] },
  },
  'igraphs.kaplanmeier': {
    cols: [['tratamiento', 'treatment'], ['dias', 'days'], ['germino', 'germinated']],
    rows: germination(),
    map: { group: [0], duration: [1], event: [2], color: [0] },
  },
  'igraphs.biplot': {
    cols: [['habitat', 'habitat'], ['materia_organica', 'organic_matter'], ['nitrogeno', 'nitrogen'], ['pH', 'pH'], ['humedad', 'moisture'], ['densidad', 'bulk_density']],
    rows: soils(),
    map: { group: [0], variables: [1, 2, 3, 4, 5], color: [0] },
  },
  'igraphs.doseresponse': {
    cols: [['compuesto', 'compound'], ['concentracion', 'concentration'], ['inhibicion_pct', 'inhibition_pct']],
    rows: inhibition(),
    map: { group: [0], dose: [1], response: [2], color: [0] },
  },
  'igraphs.manhattan': {
    cols: [['marcador', 'marker'], ['cromosoma', 'chromosome'], ['posicion_pb', 'position_bp'], ['valor_p', 'p_value']],
    rows: association(),
    map: { label: [0], chromosome: [1], position: [2], pvalue: [3] },
  },
  'igraphs.correlation': {
    cols: [['temperatura', 'temperature'], ['oxigeno', 'oxygen'], ['conductividad', 'conductivity'], ['sombra', 'shade'], ['familias', 'families']],
    rows: streamSites(),
    map: { variables: [0, 1, 2, 3, 4] },
  },
  'igraphs.scattermatrix': {
    cols: [['especie', 'species'], ['largo_mm', 'length_mm'], ['ancho_mm', 'width_mm'], ['area_especifica', 'specific_area']],
    rows: leafTraits(),
    map: { variables: [1, 2, 3], group: [0] },
  },
  'igraphs.diversity': {
    cols: [['sitio', 'site'], ['especie', 'species'], ['abundancia', 'abundance']],
    rows: beetles(),
    map: { group: [0], species: [1], count: [2] },
  },
  'igraphs.activity': {
    cols: [['especie', 'species'], ['hora', 'time']],
    rows: cameraTimes(),
    map: { group: [0], time: [1] },
  },
  'igraphs.rose': {
    cols: [['direccion_grados', 'direction_deg'], ['velocidad_ms', 'speed_ms']],
    rows: wind(),
    map: { direction: [0], magnitude: [1] },
  },
  'igraphs.climograph': {
    cols: [['mes', 'month'], ['temperatura_c', 'temperature_c'], ['precipitacion_mm', 'precipitation_mm']],
    rows: climate(),
    map: { month: [0], temperature: [1], precipitation: [2] },
  },
  'igraphs.pyramid': {
    cols: [['individuo', 'individual'], ['sexo', 'sex'], ['edad_anos', 'age_years']],
    rows: population(),
    map: { sex: [1], age: [2] },
  },
  'igraphs.funnel': {
    cols: [['estudio', 'study'], ['diferencia_estandarizada', 'standardized_difference'], ['error_estandar', 'standard_error']],
    rows: trials(),
    map: { label: [0], estimate: [1], stderr: [2] },
  },
  'igraphs.subpies': {
    cols: [['grupo', 'group'], ['subgrupo', 'subgroup'], ['registros', 'records']],
    rows: surveyGroups(),
    map: { group: [0], subgroup: [1], size: [2] },
  },
  'igraphs.raincloud': {
    cols: [['hábitat', 'habitat'], ['masa de la semilla (mg)', 'seed mass (mg)']],
    rows: seedMass(),
    map: { value: [1], group: [0] },
  },
  'igraphs.dumbbell': {
    cols: [['sitio', 'site'], ['antes', 'before'], ['después', 'after']],
    rows: [['Sitio 1', 8, 15], ['Sitio 2', 12, 14], ['Sitio 3', 5, 13], ['Sitio 4', 10, 9], ['Sitio 5', 7, 16], ['Sitio 6', 11, 18]],
    map: { category: [0], value: [1], value2: [2] },
  },
  'igraphs.maplot': {
    cols: [['proteina', 'protein'], ['muestra', 'sample'], ['grupo', 'group'], ['intensidad', 'intensity']],
    rows: proteins(),
    map: { feature: [0], condition: [2], measurement: [3] },
  },
  'igraphs.confusion': {
    cols: [['clase real', 'actual class'], ['clase predicha', 'predicted class'], ['registros', 'records']],
    rows: [['Especie A', 'Especie A', 40], ['Especie A', 'Especie B', 6], ['Especie A', 'Especie C', 2], ['Especie B', 'Especie A', 5], ['Especie B', 'Especie B', 35], ['Especie B', 'Especie C', 8], ['Especie C', 'Especie A', 1], ['Especie C', 'Especie B', 7], ['Especie C', 'Especie C', 41]],
    map: { actual: [0], predicted: [1], size: [2] },
  },
  'igraphs.ternary': {
    cols: [['parcela', 'plot'], ['uso', 'land use'], ['arena (%)', 'sand (%)'], ['limo (%)', 'silt (%)'], ['arcilla (%)', 'clay (%)']],
    rows: [['P1', 'Bosque', 30, 46, 24], ['P2', 'Bosque', 26, 49, 25], ['P3', 'Bosque', 33, 42, 25], ['P4', 'Potrero', 52, 29, 19], ['P5', 'Potrero', 48, 31, 21], ['P6', 'Potrero', 55, 27, 18], ['P7', 'Cultivo', 21, 34, 45], ['P8', 'Cultivo', 18, 37, 45], ['P9', 'Cultivo', 24, 33, 43]],
    map: { partA: [4], partB: [2], partC: [3], group: [1], color: [1] },
  },
  'igraphs.mosaic': {
    cols: [['hábitat', 'habitat'], ['sitio del nido', 'nest site'], ['nidos', 'nests']],
    rows: [['Bosque', 'Dosel', 34], ['Bosque', 'Arbusto', 18], ['Bosque', 'Suelo', 9], ['Humedal', 'Dosel', 6], ['Humedal', 'Arbusto', 29], ['Humedal', 'Suelo', 22], ['Pastizal', 'Dosel', 2], ['Pastizal', 'Arbusto', 12], ['Pastizal', 'Suelo', 38]],
    map: { colVar: [0], rowVar: [1], size: [2] },
  },
  'igraphs.regdiag': {
    cols: [['árbol', 'tree'], ['diámetro (cm)', 'diameter (cm)'], ['altura (m)', 'height (m)'], ['biomasa (kg)', 'biomass (kg)']],
    rows: [['A1', 12.1, 9.2, 52], ['A2', 18.4, 12.5, 104], ['A3', 22.0, 13.1, 141], ['A4', 25.7, 15.8, 176], ['A5', 30.2, 17.0, 231], ['A6', 34.9, 19.6, 288], ['A7', 38.3, 20.1, 322], ['A8', 41.0, 22.7, 371], ['A9', 45.6, 23.9, 402], ['A10', 50.2, 26.4, 487]],
    map: { dependent: [3], predictors: [1, 2], label: [0] },
  },
  'igraphs.waterfall': {
    cols: [['sujeto', 'subject'], ['grupo', 'group'], ['mejor cambio (%)', 'best change (%)']],
    rows: [['S1', 'A', 35], ['S2', 'B', 22], ['S3', 'A', 8], ['S4', 'B', -4], ['S5', 'A', -15], ['S6', 'B', -28], ['S7', 'A', -34], ['S8', 'B', -52], ['S9', 'A', -71], ['S10', 'B', -100]],
    map: { subject: [0], change: [2] },
  },
  'igraphs.swimmer': {
    cols: [['sujeto', 'subject'], ['grupo', 'group'], ['meses', 'months'], ['evento', 'event'], ['mes del evento', 'event month'], ['en curso', 'ongoing']],
    rows: [['S1', 'A', 18, 'Respuesta', 3, 'sí'], ['S2', 'A', 14, 'Respuesta', 2, 'no'], ['S2', 'A', 14, 'Progresión', 14, 'no'], ['S3', 'B', 9, 'Progresión', 9, 'no'], ['S4', 'B', 12, 'Respuesta', 4, 'sí'], ['S5', 'A', 6, '', '', 'no']],
    map: { subject: [0], end: [2], group: [1], eventTime: [4], eventKind: [3], ongoing: [5] },
  },
  'igraphs.forestplot': {
    cols: [['estudio', 'study'], ['razon_de_momios', 'odds_ratio'], ['inferior', 'lower'], ['superior', 'upper'], ['tamano_muestra', 'sample_size'], ['region', 'region']],
    rows: studies(),
    map: { label: [0], estimate: [1], lower: [2], upper: [3], weight: [4], group: [5], color: [5] },
  },
  'igraphs.clustermap': {
    cols: [['especie', 'species'], ['sitio', 'site'], ['abundancia', 'abundance']],
    rows: abundanceMatrix(),
    map: { rows: [0], columns: [1], color: [2] },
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
    cols: [['estacion', 'station'], ['x_km', 'x_km'], ['y_km', 'y_km'], ['zona', 'zone']],
    rows: geoStations(),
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
      ['Hábitat A', 4.5, 0.9, 6, 0.21, 13.8],
      ['Hábitat B', 5.2, 0.48, 13, 0.33, 8.1],
      ['Hábitat C', 5.9, 0.2, 4, 0.13, 2.4],
      ['Hábitat D', 6.5, 0.3, 35, 0.63, 3.2],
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
    rows: yearly(5, [['Aves', 105, 12], ['Plantas', 260, 21], ['Herpetos', 52, 6], ['Mamíferos', 70, 3]]),
    map: { x: [0], streams: [1], size: [2] },
  },
  'rawgraphs.bumpchart': {
    cols: [['anio', 'year'], ['especie', 'species'], ['registros', 'records']],
    rows: yearly(12, [['Especie alfa', 55, 5], ['Especie beta', 75, -4], ['Especie gamma', 38, 7], ['Especie delta', 66, 1]], 2018, 2024),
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
      ['Tarea 1', '2025-02-03', '2025-02-21', 'Fase A'],
      ['Tarea 2', '2025-02-17', '2025-03-28', 'Fase A'],
      ['Tarea 3', '2025-03-10', '2025-04-18', 'Fase B'],
      ['Tarea 4', '2025-04-07', '2025-05-16', 'Fase B'],
      ['Tarea 5', '2025-05-12', '2025-06-27', 'Fase B'],
      ['Tarea 6', '2025-06-16', '2025-08-29', 'Fase C'],
      ['Tarea 7', '2025-08-11', '2025-10-31', 'Fase C'],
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
      ['Sitio A', 36, 47, 'Zona A'], ['Sitio B', 44, 39, 'Zona A'], ['Sitio C', 51, 55, 'Zona B'],
      ['Sitio D', 25, 37, 'Zona B'], ['Sitio E', 49, 42, 'Zona B'], ['Sitio F', 18, 23, 'Zona C'],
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
