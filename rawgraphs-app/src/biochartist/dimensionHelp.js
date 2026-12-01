// Plain-language names and help for chart variables ("dimensions"), keyed by
// dimension id. Written for someone who is learning to read charts.

const TYPE_LABEL = {
  es: { number: 'números', string: 'texto', date: 'fechas', boolean: 'sí/no' },
  en: { number: 'numbers', string: 'text', date: 'dates', boolean: 'yes/no' },
}

const NAMES = {
  es: {
    source: 'Origen', target: 'Destino', size: 'Tamaño', value: 'Valor', color: 'Color',
    series: 'Series', group: 'Grupo', groups: 'Grupos', x: 'Eje horizontal (X)',
    y: 'Eje vertical (Y)', xValue: 'Eje horizontal (X)', label: 'Etiqueta', name: 'Nombre',
    bars: 'Barras', hierarchy: 'Niveles', streams: 'Flujos', steps: 'Pasos', stacks: 'Pilas',
    lines: 'Líneas', rank: 'Posición', dimensions: 'Medidas', axes: 'Ejes', arcs: 'Arcos',
    connectedBy: 'Unir puntos por', startDate: 'Fecha de inicio', endDate: 'Fecha de fin',
    date: 'Fecha', sample: 'Unidades de muestreo', species: 'Especies / taxones',
    count: 'Abundancia (opcional)', effect: 'Efecto ya calculado (log2)', pvalue: 'Valor p ya calculado',
    feature: 'Variable (gen, proteína…)', condition: 'Condición (dos grupos)', measurement: 'Medición',
    methodA: 'Primer método (A)', methodB: 'Segundo método (B)', outcome: 'Clase real (dos valores)',
    score: 'Puntajes (una curva cada uno)', duration: 'Tiempo hasta el evento', event: 'Evento (1) o censurado (0)',
    time: 'Hora', direction: 'Dirección, hora o mes', magnitude: 'Magnitud (opcional)', month: 'Mes o fecha', temperature: 'Temperatura (°C)', precipitation: 'Precipitación (mm)',
    chromosome: 'Cromosoma', position: 'Posición', variables: 'Variables (números)', arrows: 'Variables como flechas', dose: 'Dosis o concentración', response: 'Respuesta', length: 'Longitud de rama', set: 'Conjuntos', element: 'Elementos',
  },
  en: {},
}

const HELP = {
  es: {
    source: 'Dónde empieza cada relación. Cada fila es una relación entre dos elementos.',
    target: 'Dónde termina cada relación. Usa una columna con el mismo tipo de nombres que el origen.',
    size: 'Un número que define qué tan grande es cada forma. Si varias filas caen en la misma forma, se combinan.',
    value: 'El número que se mide.',
    color: 'Colorea las formas. Con texto, un color por grupo; con números, un degradado.',
    series: 'Separa los datos en series, una por cada valor distinto (p. ej. una línea por especie).',
    group: 'Agrupa las formas relacionadas.',
    groups: 'Agrupa las formas relacionadas.',
    x: 'Posición a lo largo del eje horizontal.',
    y: 'Posición a lo largo del eje vertical.',
    xValue: 'Posición a lo largo del eje horizontal.',
    label: 'Texto que se muestra junto a cada forma.',
    name: 'El nombre que identifica cada forma.',
    bars: 'Se dibuja una barra por cada valor distinto de esta columna.',
    hierarchy: 'Categorías anidadas, de la más general a la más específica (p. ej. orden, familia, género).',
    length: 'Largo de la rama que llega a cada nodo (una distancia, un tiempo de divergencia). Cada hoja usa su fila; para un nodo interior, añade una fila que termine en ese nivel. Sin valor, la rama mide 1.',
    streams: 'Se dibuja un flujo por cada valor distinto de esta columna.',
    steps: 'Las categorías a comparar, en orden. Cada columna es un paso; elige al menos dos.',
    stacks: 'Divide cada barra en partes apiladas.',
    lines: 'Se dibuja una línea por cada valor distinto de esta columna.',
    rank: 'El orden o posición de cada elemento.',
    dimensions: 'Las columnas numéricas a comparar; cada una se convierte en un eje.',
    axes: 'Las columnas numéricas a comparar; cada una se convierte en un eje.',
    arcs: 'La categoría que define cada arco.',
    connectedBy: 'Los puntos con el mismo valor aquí se unen con una línea.',
    startDate: 'Cuándo empieza cada elemento.',
    endDate: 'Cuándo termina cada elemento.',
    date: 'El día de cada valor.',
    sample: 'Cada valor distinto es una unidad de muestreo (trampa, parcela, evento…). Se cuenta cuántas hay.',
    species: 'La especie, BIN u OTU encontrada en cada registro. Una fila por especie en cada unidad de muestreo.',
    feature: 'Lo que se mide: el nombre del gen, la proteína, el metabolito o la especie. Una fila por muestra y variable.',
    condition: 'El grupo de cada muestra. Deben ser exactamente dos, por ejemplo control y tratado.',
    measurement: 'El valor medido en cada muestra (intensidad, concentración, expresión), sin comparar todavía.',
    effect: 'Solo si ya tienes los resultados. Cuánto cambia cada elemento, por lo general el log2 del cociente entre dos condiciones. Los negativos bajan.',
    pvalue: 'Solo si ya tienes los resultados. El valor p de cada elemento, ya corregido por comparaciones múltiples si hace falta.',
    methodA: 'La medida de cada elemento con el primer método.',
    methodB: 'La medida de los mismos elementos con el segundo método, en las mismas unidades.',
    outcome: 'Lo que de verdad es cada registro (enfermo o sano, presente o ausente).',
    score: 'El número que intenta distinguir las dos clases. Con varias columnas se comparan sus curvas.',
    duration: 'Cuánto se siguió cada individuo: hasta que ocurrió el evento o hasta que dejó de observarse.',
    event: '1 (o sí) si el evento ocurrió; 0 (o no) si el dato está censurado. Sin esta columna, todos cuentan como evento.',
    variables: 'Las medidas de cada muestra, en columnas numéricas. Elige al menos dos.',
    arrows: 'Medidas de las muestras (ambiente, rasgos) que se dibujan como flechas: apuntan hacia donde crecen y son más largas cuanto mejor se asocian con los ejes.',
    chromosome: 'El cromosoma (o grupo de ligamiento) de cada marcador: 1, 2, X o «chr1».',
    position: 'La posición del marcador dentro de su cromosoma, por lo general en pares de bases.',
    time: 'La hora de cada registro: «21:35», una fecha con hora o un número de 0 a 24.',
    direction: 'La dirección en grados o como N, NE, O…; también horas o meses, según la opción «Qué representa el ángulo».',
    magnitude: 'Un número de cada observación, como la velocidad del viento: apila clases en cada sector.',
    month: 'El mes (1 a 12 o su nombre) con un valor por fila. Si cada fila es un día, usa una columna con la fecha.',
    temperature: 'La temperatura media de cada mes o día.',
    precipitation: 'La lluvia de cada mes o día, en milímetros.',
    dose: 'La dosis o concentración probada, sin transformar (el eje ya es logarítmico). El 0 es el control.',
    response: 'Lo que se mide a cada dosis. Una fila por réplica.',
    set: 'Cada valor distinto es un conjunto (un sitio, un grupo…). Se aceptan de 2 a 4.',
    element: 'Lo que se compara entre conjuntos (especie, BIN, gen…). Una fila por elemento en cada conjunto.',
    count: 'Si la tabla trae abundancias, las filas con 0 se ignoran. Sin esta columna, cada fila cuenta como presencia.',
  },
  en: {
    source: 'Where each relationship starts. Every row is one link between two items.',
    target: 'Where each relationship ends. Use a column with the same kind of names as the source.',
    size: 'A number that sets how big each shape is. If several rows land on the same shape, they are combined.',
    value: 'The number being measured.',
    color: 'Colours the shapes. With text, one colour per group; with numbers, a gradient.',
    series: 'Splits the data into series, one per distinct value (e.g. one line per species).',
    group: 'Groups related shapes together.',
    groups: 'Groups related shapes together.',
    x: 'Position along the horizontal axis.',
    y: 'Position along the vertical axis.',
    xValue: 'Position along the horizontal axis.',
    label: 'Text shown next to each shape.',
    name: 'The name that identifies each shape.',
    bars: 'One bar is drawn for each distinct value of this column.',
    hierarchy: 'Nested categories, from the most general to the most specific (e.g. order, family, genus).',
    length: 'Length of the branch that reaches each node (a distance, a divergence time). Each leaf uses its own row; for an inner node add a row that stops at that level. Without a value the branch is 1 long.',
    streams: 'One stream is drawn for each distinct value of this column.',
    steps: 'The categories to compare, in order. Each column is one step; pick at least two.',
    stacks: 'Splits each bar into stacked parts.',
    lines: 'One line is drawn for each distinct value of this column.',
    rank: 'The order or position of each item.',
    dimensions: 'The numeric columns to compare; each one becomes an axis.',
    axes: 'The numeric columns to compare; each one becomes an axis.',
    arcs: 'The category that defines each arc.',
    connectedBy: 'Points with the same value here are joined by a line.',
    startDate: 'When each item starts.',
    endDate: 'When each item ends.',
    date: 'The day of each value.',
    sample: 'Each distinct value is one sampling unit (trap, plot, event…). They are counted.',
    species: 'The species, BIN or OTU found in each record. One row per species in each sampling unit.',
    feature: 'What is measured: the name of the gene, protein, metabolite or species. One row per sample and variable.',
    condition: 'The group of each sample. There must be exactly two, for example control and treated.',
    measurement: 'The value measured in each sample (intensity, concentration, expression), not compared yet.',
    effect: 'Only if you already have the results. How much each item changes, usually the log2 ratio between two conditions. Negative values go down.',
    pvalue: 'Only if you already have the results. The p-value of each item, already corrected for multiple tests if needed.',
    methodA: 'The measurement of each item with the first method.',
    methodB: 'The measurement of the same items with the second method, in the same units.',
    outcome: 'What each record really is (diseased or healthy, present or absent).',
    score: 'The number that tries to tell the two classes apart. Several columns compare their curves.',
    duration: 'How long each individual was followed: until the event or until it was last seen.',
    event: '1 (or yes) if the event happened; 0 (or no) if the record is censored. Without this column all count as events.',
    variables: 'The measurements of each sample, in numeric columns. Pick at least two.',
    arrows: 'Measurements of the samples (environment, traits) drawn as arrows: they point to where they grow and are longer the better they follow the axes.',
    chromosome: 'The chromosome (or linkage group) of each marker: 1, 2, X or "chr1".',
    position: 'The position of the marker within its chromosome, usually in base pairs.',
    time: 'The time of each record: "21:35", a date with time or a number from 0 to 24.',
    direction: 'The direction in degrees or as N, NE, W…; also hours or months, depending on the option "What the angle is".',
    magnitude: 'A number for each observation, such as wind speed: stacked as classes in each sector.',
    month: 'The month (1 to 12 or its name) with one value per row. If each row is a day, use a date column.',
    temperature: 'The mean temperature of each month or day.',
    precipitation: 'The rainfall of each month or day, in millimetres.',
    dose: 'The dose or concentration tested, not transformed (the axis is logarithmic). 0 is the control.',
    response: 'What is measured at each dose. One row per replicate.',
    set: 'Each distinct value is one set (a site, a group…). 2 to 4 are accepted.',
    element: 'What is compared across sets (species, BIN, gene…). One row per element in each set.',
    count: 'If the table has abundances, rows with 0 are ignored. Without this column every row counts as a presence.',
  },
}

export function dimensionName(dimension, lang) {
  return (NAMES[lang] && NAMES[lang][dimension.id]) || dimension.name
}

export function dimensionHelp(dimension, lang) {
  const help = HELP[lang] || HELP.en
  return help[dimension.id] || ''
}

export function typeLabel(type, lang) {
  return (TYPE_LABEL[lang] || TYPE_LABEL.en)[type] || type
}

export function acceptedTypes(dimension, lang) {
  const types =
    dimension.validTypes && dimension.validTypes.length
      ? dimension.validTypes
      : ['number', 'string', 'date']
  return types.map((t) => typeLabel(t, lang))
}
