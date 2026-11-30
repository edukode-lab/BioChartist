# Revisión del panel derecho, gráfico por gráfico

Objetivo: comprobar, para cada tipo de gráfico, qué opciones del panel derecho se aplican, cuáles no
y cuáles fallan. Se hace de uno en uno; este archivo es el registro para retomar entre sesiones.
Rama: `personalizacion`.

## Cómo se prueba

- **Banco de pruebas** (temporal, sin pasar por la interfaz): `rawgraphs-app/harness.html` +
  `rawgraphs-app/src/harness/main.js`. Renderiza cada gráfico con su ejemplo (o su plantilla) usando
  `renderChart` y expone en `window`: `runChart(id)` (barrido de todas las opciones),
  `debugDraw(id, visualOptions, style)` y `checkScale(id, mapeo, opciones)` (compara barras con el eje).
- **Scripts** en `rawgraphs-app/harness-tools/` (Playwright + Chrome del sistema):
  `run.mjs` (barrido; guarda `results.json`), `shot.mjs id salida.png '{opciones}' '{estilo}'` (captura de
  la figura), `scale.mjs` (escala vs. datos), `dbg.mjs`. Instalar `playwright-core` en una carpeta
  aparte (`npm i playwright-core`) y ejecutar los scripts desde ahí; apuntan a `http://127.0.0.1:3100`.
- **Servidor propio en el 3100**: `cd rawgraphs-app && npx vite --port 3100`. El de la app (3000) deja en caché
  `rawgraphs-charts/lib` y no muestra cambios hasta reiniciarlo.
- **Importante:** la app usa `rawgraphs-charts/lib` (compilado). Tras tocar `rawgraphs-charts/src` hay que
  ejecutar `npm run build` en `rawgraphs-charts` (`lib/` está versionado).
- Para la interfaz real también se maneja con Playwright (botón «See example», arrastrar una columna a «Size»).
- Una prueba de «no hace nada» compara el SVG con una línea base que ya tiene un estilo no-default
  (si no, cualquier estilo envuelve el SVG y parece que cambia). Algunas opciones salen «sin efecto» por los datos
  de ejemplo (series sin mapear, origen en 0 ya incluido, etc.): mirar la captura antes de dar algo por roto.

## Criterio de revisión (importante)

Pensar como un usuario nuevo y **recorrer el panel real** (interfaz en el 3100, Playwright: «See example» → página del
carril → leer los controles), no solo comprobar que cada ajuste cambie el SVG. Para cada control preguntarse: ¿se
entiende?, ¿hace algo en este gráfico con las variables elegidas?, ¿está donde se buscaría? Un control que no aplica
se oculta (o se atenúa si depende de otro interruptor), no se deja visible. Dumps de texto del panel:
`harness-tools/` (ver también `ui7`-style en el historial) y capturas de cada página.

## Orden previsto

Barras ✔ → Líneas ✔ → Burbujas ✔ → Boxplot ✔ → Media±error ✔ → Violín ✔ → Barras apiladas ✔ → multiconjunto (Grouped bars) ✔ →
Beeswarm ✔ → Pastel ✔ → jerarquías ✔ (Treemap, Sunburst, Circle packing, dendrogramas, Voronoi) → flujos ✔ (Sankey, Aluvial, Chord, Arc) → tiempo ✔ (Bump, Streamgraph, Horizon, Gantt; no hay gráfico de calendario) → resto ✔ (Radar, Slope, Paralelas, Matriz, Hexbin, Contorno, Convex hull, Voronoi). **Revisión de los gráficos propios terminada** (queda el Calendario, ver abajo). resto (jerarquías, flujos, tiempo, calendario…).

## Hecho

### Barras (`rawgraphs.barchart`) ✔
Revisado: colores (paleta, invertir, opacidad, por categoría, patrones, contorno, fondo), texto (título,
subtítulo, pie, tamaño, alineación, letra de panel, fuente, escala, color, renombrar), ejes (grosor, color,
escala, rejilla, trazo), redondeo, leyenda (mostrar, ancho, abajo/arriba/dentro), tamaño y márgenes, marco y
relleno, orientación y orden. Todo se aplica.
Corregido en `rawgraphs-charts/src/barchart/render.js`:
- Nombres del eje X solapados: se giran 45° si no caben.
- Títulos de eje sobre las barras: el del eje inferior va bajo las etiquetas (el área de trazado cede el hueco
  que falta del margen); el de categorías en horizontal y el del eje de valores van sobre el eje.
- Con «Misma escala» desactivada el eje ya no parte de un valor distinto de 0 (barras siempre desde 0).
  Igual en `barchartmultiset`.
Aclarado: al cambiar la variable de medición la agregación sigue en suma; se cambia en la tarjeta de la variable
(media para notas, máximo para años). La escala coincide con las barras (comprobado en 6 casos).
Pendiente / decisión:
- «Decimales» solo reformatea números que ya traen decimales (10 no pasa a 10,0).
- Barras horizontales: nombres largos cortados con el margen izquierdo por defecto (50); se arregla subiéndolo.
  Idea: ajustarlo solo.
- «Seasons» se clasifica como Code y no como número en el panel de columnas.
- Sin comprobar: ajustes de series (columnas, misma escala, orden) con una variable de series.

### Líneas (`rawgraphs.linechart`) ✔
Ejemplo usado: RIAA (x = year-date, y = ingresos ajustados, líneas = Format, color = Category); con series se probó
Category como serie.
Funciona: paleta e inversión, color por categoría, leyenda (mostrar, ancho, abajo/arriba/dentro), texto (título,
subtítulo, pie, alineación, letra de panel, fuente, escala, color, renombrar), ejes (grosor, color, escala, rejilla,
trazo), tamaño y márgenes, marco y relleno, tipo de curva, puntos y su diámetro, marcas de eje (auto, máximo, extremos),
etiquetas de línea (mostrar/ocultar), series (columnas, misma escala, orden, repetir títulos de eje, rejilla).
Problemas:
1. No hay control de grosor de línea (trazo fijo y fino). «Opacidad de relleno», «Contorno» y «Tramas» no actúan en
   líneas (solo tocan rellenos): hacer que la opacidad actúe sobre el trazo y ofrecer grosor.
2. El título del eje X («year-date») queda sobre el trazado, abajo a la derecha (mismo defecto que tenía Barras).
3. Con series, el título de cada serie se pisa con la etiqueta superior del eje Y y las marcas del eje X se amontonan.
4. Margen derecho de 15 px: la última marca (2020) y las etiquetas de línea se cortan por la derecha.
5. Las etiquetas de línea se solapan mucho; no hay ocultado automático.
Nota: `yOrigin` no cambia nada con este ejemplo porque el mínimo ya es 0.

## Hallazgos del barrido general (34 gráficos)

- **Corregido:** Bump chart y Streamgraph lanzaban `yTicksAuto is not defined` al activar «Mostrar eje Y»
  (faltaban `yTicksAuto/yTicksAmount/yTicksOuter` en el destructuring de su `render.js`).
- **Rejilla de ejes** (`axisGrid`, color, trazo) no dibuja nada en Bump chart, Gantt y Streamgraph (`drawGrid` en
  `rawgraphs-app/src/biochartist/axesStyle.js` no encuentra el eje compañero en el mismo grupo). Sin corregir.
- **Controles sin efecto según el gráfico:** la página Ejes se muestra en gráficos sin ejes (Treemap, Sunburst,
  Sankey, Alluvial, Pastel…); «Redondeo» no actúa sin rectángulos (Pastel, Sankey, Chord, Voronoi). Hay que
  ocultarlos por gráfico. Sin corregir.
- **Límites de diseño:** el contorno de formas no actúa en gráficos de líneas o cintas (Alluvial, Sankey, Arc,
  Línea); la paleta no actúa en escalas continuas (Contour, Hexbin, Calendario, Arc).
- **Por mirar:** Boxplot y Media±error dan un SVG distinto en cada render con los mismos datos.
- Leyenda: Alluvial, Arc, Chord, Horizon y Sankey no tienen leyenda (normal, no hay opción).

#### Líneas: correcciones hechas (problemas 1-4)
- Nueva opción «Grosor de línea» (`strokeWidth`, por defecto 1; página Formas; traducida en `i18n.options.js`).
- «Opacidad de relleno» ahora actúa también sobre el trazo de elementos sin relleno (líneas, cintas), multiplicando la
  opacidad propia del gráfico (`recolor` en `globalStyle.js`). «Contorno» y «Tramas» siguen sin actuar en líneas.
- Títulos de eje: el del eje X va centrado bajo las marcas y el del eje Y sobre el eje (`labelOffset` / `labelAbove`
  nuevos en `createXAxis` / `createYAxis` de `charts-utils.js`; el resto de gráficos no cambia). El título de serie baja
  a y = 12. El trazado cede el hueco que falta del margen (arriba, abajo y a la derecha), igual en todas las series.
- Margen derecho: se amplía para la última marca y, con etiquetas «al lado», para el nombre más largo; las etiquetas
  «en línea» pegadas a un borde se alinean hacia dentro.
- Marcas automáticas del eje X: como mucho una cada 60 px (máx. 10), afecta a todos los gráficos que usan `createXAxis`
  y tengan poco ancho; con anchos grandes no cambia.
- Efecto secundario conocido: `marginTop` no tiene efecto mientras sea menor que el espacio de los títulos (~18-32 px).
- Punto 5 resuelto: opción «Ocultar etiquetas que se solapan» (`hideOverlappingLabels`, activada por defecto, la
  desactiva el usuario). Conserva las líneas con el pico más alto y cede ante las marcas de los ejes. Helper
  reutilizable `hideOverlappingLabels` en `charts-utils.js` (usa cajas en pantalla: el gráfico debe estar en la página);
  pensado también para Burbujas. Limitación: se calcula al dibujar, así que subir «Tamaño del texto» después puede
  volver a solapar.
- Etiquetas sobre el eje X: las etiquetas de línea ya no caen sobre el eje (se limitan a 8 px sobre él).
- Nueva opción «Suavizar líneas» (`smoothing`, 0-100 %, como «línea suavizada» de Excel): pasa por todos los puntos
  (curva cardinal con tensión 1 → 0) y sustituye al «Tipo de curva» mientras sea mayor que 0.

### Burbujas (`rawgraphs.bubblechart`) ✔
Ejemplo: películas más taquilleras (x = presupuesto, y = recaudación, tamaño = ROI, color = género, etiqueta = título);
con series se probó género como serie.
Funciona: paleta, inversión, opacidad, color por categoría, contorno y tramas (sobre las burbujas y la leyenda), leyenda
(mostrar, ancho, posiciones), texto, ejes, rejilla, tamaño y márgenes, diámetro máximo, borde, orígenes X/Y en 0,
contorno de etiquetas, series (columnas, escalas X/Y propias, orden, rejilla, títulos).
Corregido (`rawgraphs-charts/src/bubblechart`):
- «Ocultar etiquetas» (`autoHideLabels`, ya existía y usa `labelsOcclusion` del core, prioriza las burbujas grandes)
  ahora viene activada por defecto: antes las etiquetas se amontonaban hasta no poderse leer.
- Títulos de eje fuera del trazado (x bajo las marcas, y sobre el eje) con el mismo reparto de espacio que Líneas.
- Etiquetas pegadas a un borde se alinean hacia dentro.
- Marcas automáticas del eje Y: como mucho una cada 30 px (máx. 10), en `createYAxis` (afecta a todos los gráficos
  que lo usan solo cuando el trazado es bajo; con alturas grandes no cambia).
Observaciones sin tocar:
- Con ROI como tamaño casi todas las burbujas salen diminutas (un par enormes) y las etiquetas dominan la figura; es
  un efecto de los datos y del diámetro máximo (15), no un fallo.
- Con muchas series, los márgenes de 50 px dejan poco trazado; se ajustan a mano.
- Etiquetas largas en celdas pequeñas siguen cortándose por el borde de la celda.

### Lógica del panel (revisión «usuario nuevo», tras Burbujas)
Problema detectado por el usuario: en Burbujas la página Chart no hacía nada y no había forma de quitar las etiquetas.
Cambios en la app (`rawgraphs-app`), válidos para todos los gráficos:
- `inspectorCategories.js`: `optionNeeds` / `optionApplies` / `optionsByCategory(chart, mapping)`. Una opción que necesita
  una variable no elegida se oculta: las de la agrupación «series» (columnas, orden, misma escala, rejilla, títulos…)
  necesitan «series»; `labelStyles`, `showLabelsOutline`, `autoHideLabels` necesitan «label»; en Burbujas
  `showPoints`/`dotsDiameter` necesitan «connectedBy». Se suman a los `requiredDimensions` que declare el gráfico.
- La página «Chart» desaparece del carril si no queda ninguna opción (ya no está en `ALWAYS`).
- Nuevo interruptor de estilo `showDataLabels` («Mostrar los nombres de los datos», sección «Etiquetas del gráfico» de
  Texto): oculta la capa `#labels` o los textos con clase `ig-label` (esta clase se añadió en `treemap` y `dendrogram`,
  que no tenían capa propia). Solo aparece en gráficos con variable «label» ya elegida y sin `showLabels` propio; con él
  apagado se ocultan el resto de opciones de etiquetas.
- «Redondeo de barras» solo se muestra si la figura tiene rectángulos de datos (`hasRects` en `render.js`).
- La página Ejes solo muestra ancho/color/rejilla si la figura tiene ejes (`hasAxes`); «Números» siempre.
- Pendiente de esta línea: «Contorno» (estilo) y «Mostrar borde» (opción propia de Burbujas) son casi lo mismo;
  «Tramas» y «Contorno» no actúan sobre líneas; revisar el resto de gráficos con este criterio al llegar a cada uno.

### Pendientes resueltos (tras Burbujas)
Decididos con el usuario (opciones recomendadas):
1. Burbujas: se oculta «Mostrar borde» (`showStroke`); queda «Contorno» de Formas (`HIDDEN` en `inspectorCategories.js`).
2. «Contorno» y «Tramas» solo se muestran si la figura tiene formas rellenas (`hasFills` en `render.js`); en líneas y cintas
   (Líneas, Alluvial, Arc…) aparece una nota que lo explica.
3. Rejilla: `drawGrid` (`axesStyle.js`) ya dibuja las líneas verticales de gráficos con solo eje horizontal (Gantt, Bump,
   Streamgraph), de la marca al borde superior del trazado. Las horizontales siguen sin dibujarse si no hay eje vertical.
4. Decimales: en las marcas de los ejes también se añaden a los enteros (0 → 0,0); los años de 4 cifras (1000-2999) y los
   números con separador de miles no cambian. Las etiquetas de datos siguen cambiando solo si ya traen decimales.
5. Paleta con escala continua: en gráficos con degradado (Contour, Hexbin, Calendario…) la página Colores no ofrece las
   paletas por categoría (no actúan) y remite a «Escala de color» (`continuous` en `render.js`).
6. Barras horizontales: el margen izquierdo crece solo hasta el nombre más largo.
7. «Seasons» ya no se detecta como código: columnas cuyo nombre cuenta algo (seasons, episodes, count, total, número,
   edad…) son medidas (`COUNT_NAME` en `columnProfile.js`, con pruebas).
8. Boxplot / Media±error «distintos en cada render»: solo cambia el id aleatorio del `clipPath` (`ig-box-clip-xxxx`); los
   datos y trazos son idénticos. Sin acción.
9. «Margen superior»: se deja como está (sin efecto mientras sea menor que el espacio de los títulos).
11. Etiquetas solapadas tras subir el tamaño del texto: `applyGlobalStyle` vuelve a ocultar las que se pisan
    (`labelFit.js`, con pruebas) usando `data-priority` (puesto en Líneas y Burbujas).
Además: Horizon graph aceptaba un número de bandas decimal y fallaba (`Invalid array length`): ahora se redondea (mín. 1).
Decidido (10): se deja la escala por área (ya lo era) y el diámetro máximo por defecto sube de 15 a 40 en Burbujas. La opción
«Escala del tamaño» (logarítmica) que se había añadido para comparar se retiró.
Pendiente (Burbujas): las burbujas pegadas al cero cruzan los ejes y tapan las marcas; ver opciones propuestas al usuario
(margen interior igual al radio máximo / dibujar bajo los ejes / margen manual).
Nota nueva: con «Tamaño del texto» muy grande las marcas y títulos de eje se recortan en los márgenes (el texto crece
pero los márgenes no); posible mejora: ampliar márgenes según el texto.

### Boxplot (`rawgraphs.boxplot`) — revisado
Recorrido con la interfaz real: para abrir un gráfico sin ejemplo, `harness-tools/openchart.mjs` pega una tabla (evento
`paste`), pulsa «Use this data» y elige la tarjeta del gráfico; `ui13.mjs "Box plot" Colours Text Axes …` captura cada
página del panel. (Datos de prueba: `treat.tsv`, 3 columnas: tratamiento, réplica, altura.)
Funciona: colores, texto, ejes, leyenda, tamaño, redondeo, contorno, tramas, ancho de cajas, longitud de bigotes, todos
los puntos con su dispersión y diámetro, escala logarítmica, origen en 0 y rango Y manual, valores sobre las cajas.
Corregido:
- Genérico: una opción que depende de otro interruptor (rango Y manual → mínimo y máximo; mostrar leyenda → ancho; puntos →
  dispersión; marcas automáticas → número de marcas…) ahora se oculta hasta que se activa ese interruptor, en vez de
  quedar visible y apagada (`ChartOptions.js`).
- Nombres: «Interquartile range multiplier» pasa a «Whisker length (× IQR)» («Longitud de los bigotes (× IQR)»); la
  etiqueta «Show boxpot values» tenía una errata.
- Títulos de eje: el del eje Y va sobre el eje y se añade el del eje X (grupo) bajo los nombres, con el reparto de
  espacio de Líneas y Burbujas; antes el X no existía y renombrar la columna no hacía nada.
- Escala logarítmica: margen del 10 % a cada lado; el bigote inferior ya no queda sobre el eje.
Pendiente de decidir: con «Mostrar todos los puntos» y «Mostrar valores» a la vez, los números se pisan con los puntos.
Boxplot, decisión: con «Mostrar todos los puntos» activo se ocultan los números de mediana y cuartiles (la opción `showValues`
queda oculta mientras `showPoints` esté activo; criterio recomendado, el usuario siguió adelante sin elegir otra).

### Media ± error (`igraphs.meanerror`) ✔
Recorrido con la interfaz real (`ui13.mjs "Mean ± error" …`). Funciona: tipo de error (DE / EE / IC 95 %) y dirección, barras o
puntos, todos los puntos con dispersión, pruebas de significación (todos los pares / contra el primero, estrellas o p, «ns»),
nota «Media ± DE (n = …)», rango Y manual, colores, texto, ejes, leyenda, tamaño, redondeo, contorno, tramas.
Corregido (`rawgraphs-charts/src/meanerror`, `rawgraphs-app`):
- Las opciones que no aplican según otra se ocultan: ancho de barras (solo con barras), diámetro del punto medio (solo con
  puntos), dirección, ancho del remate y grosor de la barra de error (solo si hay barra de error), origen Y en 0 (solo con
  puntos; las barras siempre parten de 0). Se declararon como `disabled` en `visualOptions.js`.
- Títulos de eje como en Boxplot: Y sobre el eje, X bajo los nombres (antes no había título de X); el trazado cede el hueco que
  falta del margen, incluida la nota.
- La caja de búsqueda de la página «Chart» solo sale si hay más de 5 opciones visibles (contaba también las ocultas).
- Prueba `render.test.js` de las barras de error: usa márgenes que dejan sitio a títulos y nota.

## Estilo moderno por tipo de gráfico (fase 15)
Método: `rev.mjs` (harness, un tipo con dos temas: Moderno y Revista Nature) y mirar la imagen.

### Barras apiladas (`rawgraphs.barchartstacked`) ✔
Antes: los nombres de las pilas (30 países) se pisaban; el título del eje X caía sobre las barras; no había título del eje Y.
Corregido: los nombres giran 45° cuando no caben, el título del eje X va centrado bajo ellos y el trazado cede el hueco
que falta del margen; título del eje Y (valor [agregación]) sobre el eje.
Pendiente: la leyenda está desactivada por defecto y con 3 colores no se sabe qué es cada uno (decidir si se activa).

### Violín, revisión completa con el panel real (`rawgraphs.violinplot`) ✔
Recorrido con `ui13.mjs "Violin plot" Colours Text Axes Legend Shapes Size Chart` (tabla `treat.tsv`) y con el ejemplo del banco de pruebas.
Funciona: colores, texto, ejes, leyenda, tamaño, contorno, tramas, rango Y manual, espacio entre violines.
Problemas encontrados y corregidos (`rawgraphs-charts/src/violinplot`):
- Con contorno (temas modernos) cada violín dejaba una línea recta hasta el borde del eje (y sin contorno una hebra fina): las
  rebanadas vacías de los extremos se descartan y la forma se cierra en cero justo fuera del rango de los datos.
- La forma era un histograma: con pocos datos por grupo salía en gotas separadas. Nueva opción «Suavizar la forma» (activada
  por defecto): curva de densidad gaussiana (regla de Silverman) sobre el rango de los datos, sin colas más allá; «Suavizado»
  (10–300, 100 = automático). Con ella apagada vuelve el histograma, y entonces se muestran «Número de intervalos» y «Tipo de
  curva» (los dos se ocultan con el suavizado: no actúan).
- «Mostrar puntos» pasa a «Mostrar todos los puntos»: antes negros y en columna recta. Ahora se dispersan dentro del ancho del
  violín en cada altura («Dispersión de los puntos», 0–1) y pueden ir «del color de su grupo» (como en el Diagrama de caja).
- Nueva opción «Mostrar mediana y cuartiles» (línea fina = bigotes 1,5 × IQR, línea gruesa = cuartiles, punto blanco = mediana).
- «Ordenar violines por» pasa por defecto a «Original» (antes valor total = suma, sin sentido con negativos); «Padding» →
  «Espacio entre violines».
Pendiente menor: con grupos de muy pocos datos (6) la densidad sale casi como columnas; es el efecto de los datos.

### Barras apiladas, revisión con el panel real (`rawgraphs.barchartstacked`) ✔
Recorrido con `ui14.mjs "Stacked bars" …` (abre el gráfico y carga «See example layout» → «Try this example»; acepta el `confirm`).
Problemas y cambios (`rawgraphs-charts/src/barchartstacked`):
- Leyenda apagada por defecto: con 3 colores no se sabía qué era cada parte → `showLegend` pasa a activada.
- Nombres poco claros: «Padding» → «Padding between bars» (Separación entre barras); «Sort stacks by» → «Order of the parts in each bar»
  (Orden de las partes en cada barra).
- Nuevas opciones (todas en el panel): «Bars orientation» (vertical / horizontal, como Barras; en horizontal el margen izquierdo crece
  hasta el nombre más largo y las marcas del eje de valores se reducen para no pisarse), «Show as percentage (100 %)» (cada barra vale
  100 y las partes son su proporción; eje en %) y «Show values on the parts» (página Texto → Etiquetas del gráfico; número centrado
  en cada parte, que no se dibuja si no cabe).
- Los números sobre las partes (`text.ig-onfill`, `data-seg` enlaza texto y rectángulo) toman blanco u oscuro según el relleno **final**
  (`contrastOnFill` en `globalStyle.js`, con pruebas): con un tema de relleno transparente pasan a oscuro. Si el usuario fija un color
  de texto, se respeta.
- Con vertical, el margen izquierdo crece hasta la marca más larga del eje (antes «24,000,000» se cortaba).
Pendiente menor: el eje de valores no tiene título (no hay variable de valor única; el título lo da la leyenda); la leyenda sale en
orden alfabético y no en el orden de apilado; título de la leyenda «Colors». Con 30 barras en vertical los valores no caben y se
ocultan (conviene horizontal).

### Barras agrupadas / multiconjunto, revisión con el panel real (`rawgraphs.barchartmultiset`) ✔
Mismos cambios que en apiladas (`rawgraphs-charts/src/barchartmultiset`): leyenda activada por defecto (sin ella no se sabía qué columna
era cada barra), «Bars orientation» (vertical / horizontal), «Show values on the bars» (valor en el extremo de cada barra; en vertical no
se dibuja si la barra es más estrecha que su número), margen izquierdo según la marca o el nombre más largo, nombres de los conjuntos que
giran 45° si no caben.
- Los títulos de eje eran los textos fijos «Sets» y «Value» (no los nombres de las columnas) y caían sobre el trazado: ahora el eje de
  conjuntos lleva el nombre de la columna (bajo los nombres, o sobre el eje en horizontal) y no hay título de valor.
- «Padding between bars» estaba en la página Formas y «Padding between sets» en Gráfico: los dos en Gráfico (`barsPadding` fuera de `MARKS`).
- Con valores negativos los nombres caían encima de las barras (también en Barras): los nombres del eje van ahora al borde inferior (o
  izquierdo en horizontal) del trazado, fuera de las barras. Cambio en `barchart` y `barchartmultiset`.

### Beeswarm, revisión con el panel real (`rawgraphs.beeswarm`) ✔
Ejemplo: especie × longitud (45 filas). Reescrito el `render.js` (`rawgraphs-charts/src/beeswarm`):
- Los nombres de los grupos se cortaban por la izquierda («za latifolia»): el margen izquierdo crece hasta el nombre más largo (o hasta
  la marca más larga del eje de valores en vertical); los nombres giran 45° en vertical si no caben.
- Títulos de eje sobre los puntos: ahora el del valor va bajo las marcas (o sobre el eje en vertical) y el de los grupos sobre su eje
  (o bajo los nombres en vertical); el trazado cede el hueco que falta del margen.
- Nuevo «Value axis» (Horizontal / Vertical): vertical pone los grupos en X y el valor en Y, como Caja y Violín. La simulación de
  fuerzas es la misma en coordenadas abstractas (valor / carril), así que vale para ambas.
- Nuevo «Summary line per group» (Ninguna / Mediana / Media): línea oscura que cruza el carril de cada grupo (en Formas). No se dibuja
  con fechas.
- «Min diameter» solo aparece si hay variable Tamaño (sin ella todos los puntos usan el «Max diameter»).
- Nombres: «Padding» → «Space between dots»; «Apply forces only on y axis» → «Dots keep their exact value»; las marcas del eje
  pasan de «eje x» a «eje de valores».
- «Auto hide labels» pasa a activado por defecto (el ejemplo de salarios con ~800 etiquetas era ilegible; mismo criterio que Burbujas).
Pendiente menor: la variable se sigue llamando «X Axis» en el panel izquierdo aunque el eje sea vertical.

### Pastel (`rawgraphs.piechart`) ✔
Ejemplo: localidad × aves/plantas/herpetos. Cambios (`rawgraphs-charts/src/piechart`):
- Leyenda activada por defecto (sin leyenda ni etiquetas no se sabía qué era cada sector). La leyenda de tamaño («Area») dibujaba círculos
  del tamaño de los pies (se salía del lienzo): se reducen a un máximo de ~45 px de radio, y no sale si todos los pies miden igual.
- El título de cada pie se cortaba por arriba: el pie cede ~18 px por título.
- «Same size for all pies» (nuevo; solo con series): sin él, el radio crece con la raíz del total (los totales distintos dan pies distintos).
- «Arc labels show» (Valores / Porcentajes; nuevo): etiquetas con el número o el porcentaje; no se dibujan en sectores < 3 % y toman
  blanco u oscuro según el relleno final (`ig-onfill`, mismo pase `contrastOnFill`; ahora también para `path`).
- «Sort arcs by» sale de «Series» (ordena los sectores de cada pie, no depende de la variable de series).
- App (`ui/Inspector.js`): una sección cuyas opciones están todas ocultas por depender de un interruptor (p. ej. «Donut thickness» sin
  «Draw as donuts») ya no deja el encabezado «Options of this chart» vacío (`has()` mira las opciones activadas).
Pendiente menor: título de la leyenda «Arcs colors» y «Area» fijos (sin traducir).

### Jerarquías: Treemap, Sunburst, Circle packing, dendrograma lineal y circular, Treemap Voronoi ✔
Las seis salían sin ningún nombre cuando no hay variable «Label» (los ejemplos no la traen), con negro sobre rellenos oscuros y con
etiquetas amontonadas. Cambios (`rawgraphs-charts/src/<gráfico>`):
- Nombres de las hojas: sin variable Label, cada hoja se nombra con su último nivel de la jerarquía. Nueva opción («Name the
  rectangles / circles / cells / leaves by their last level», en Texto → Etiquetas del gráfico) que se oculta si ya hay Label
  (`NEEDS_ABSENT` en `inspectorCategories.js`: opción que solo vale cuando falta una variable).
- Contraste: el texto sobre cada rectángulo/círculo/celda/arco (`ig-onfill`, `data-seg`) pasa a blanco u oscuro según el relleno final
  (`contrastOnFill`, ahora también para `circle`, `polygon` y los `tspan`).
- Sunburst y Circle packing: «Auto hide labels» activado por defecto (en Sunburst la prioridad usaba `d.size`, que no existe: ahora
  `d.value`). Voronoi: opción «Auto hide labels» nueva (activada).
- Voronoi: forma por defecto un polígono de 60 lados (círculo) en vez de un triángulo; las etiquetas se centran con su propia altura
  (usaban la del primer texto) y se importó `dateFormats` (faltaba y rompía con etiquetas de fecha).
- Treemap: se oculta la etiqueta «Root» sin nombre, y el contorno de etiquetas solo afecta a este gráfico (usaba `d3.selectAll` global).
- Dendrogramas: la fuente de las etiquetas de las hojas era la del navegador (serif grande) cuando no hay Label; el lineal reserva a
  la derecha el ancho del nombre más largo y el circular reserva hasta el 45 % del radio para los nombres.
Pendiente menor: el circular sigue superponiendo los nombres de los niveles interiores cerca del centro; la variable se llama «X Axis»
en el panel izquierdo del beeswarm (anterior). Dendrogramas: las etiquetas de jerarquía no se recortan.

### Flujos: Sankey, Aluvial, Chord, Arc ✔
Sankey, Aluvial y Chord no tenían leyenda ni forma de quitar los nombres; los nombres se pisaban, salían cortados por los bordes y los
valores con ruido de coma flotante («95.42000000000002», «13.578873000000002»). Cambios (`rawgraphs-charts/src/<gráfico>`):
- Sankey y Aluvial: nuevas opciones «Show node names», «Auto hide labels» (por defecto activada; `labelsOcclusion` con prioridad por
  valor), «Show outline» (contorno claro para leer sobre los flujos, activada) y «Colour the nodes like their flows» (apagada: nodos
  negros como antes; los nodos finales toman el color del flujo que más entra). Valores con 2 decimales como máximo. Los nombres se
  colocaban según el ancho de la página y no el del trazado.
- Aluvial: los títulos de los pasos van en una fila fija sobre el trazado (antes cada uno sobre su primer nodo: «ender», «Bias-Moti»
  cortados); el primero se alinea hacia dentro y el último hacia dentro. El orden de `d3.groups` no es el de las columnas, así que se
  decide por posición.
- Chord: el anillo reserva sitio para el nombre más largo en todo el contorno (los nombres van a lo largo del radio) y los valores salen
  con 2 decimales.
- Arc: «Show node names» nuevo; los nombres usan la fuente y el estilo de la figura (antes Helvetica 12 fijo) y el trazado reserva
  sitio para ellos (giran hacia abajo); los nodos tienen color propio (`#4e79a7`) para que paleta y temas los repinten (antes negro
  sin color); la ordenación «Size» no hacía nada (el código esperaba «Total value») y ahora ordena por valor total; faltaba el
  parámetro `styles` en `render`.
Pendiente menor: sin leyenda en Sankey/Aluvial/Chord (los nombres hacen su papel); el orden por «Links count» es ascendente.

### Tiempo: Bump, Streamgraph, Horizon, Gantt ✔
No hay gráfico de calendario en esta versión. Cambios (`rawgraphs-charts/src/<gráfico>`):
- Bump y Streamgraph: los títulos de eje caían sobre las corrientes (el del eje X abajo a la derecha, el de valores arriba a la izquierda): el X
  va centrado bajo las marcas y el de valores sobre el trazado, con el hueco que falta del margen (`createXAxis` con `labelOffset`).
- Nombres de las corrientes: «Auto hide labels» nuevo (activado; `hideOverlappingLabels`, gana la corriente más gruesa y las marcas del
  eje no se tapan), alineación hacia dentro cuando se saldrían del lienzo («Sub-Saharan Afric…»), texto blanco u oscuro según el relleno
  final (`ig-onfill`; `contrastOnFill` ahora también en `textPath`) y contorno del color opuesto al del texto (con «Show outline» y
  texto blanco salían manchas blancas). «Sobre la línea» con contorno fallaba (`labels` sin definir).
- Bump y Stream: «Total value (descending/ascending)» tenían el valor cambiado (la etiqueta decía lo contrario de lo que hacía); se
  corrigen los valores sin cambiar el comportamiento por defecto.
- Horizon y Gantt: los nombres de los grupos se cortaban por la izquierda («ns», «he minister»): el trazado cede el hueco que falta
  del margen izquierdo; el título del eje X va bajo las marcas en lugar de sobre el eje.
Pendiente menor: el Gantt no tiene nombres por barra (no hay variable de etiqueta); Horizon no tiene leyenda de positivo/negativo;
en Bump con el tema «Moderno suave» un nombre a la derecha puede rebasar el borde.

### Resto: Radar, Slope, Coordenadas paralelas, Matriz, Hexbin, Contorno, Convex hull, Voronoi ✔
Cambios (`rawgraphs-charts/src/<gráfico>`):
- Nada cortado: Radar (nombres de ejes «amina», «Reactio»: el círculo reserva hasta la mitad de la celda para ellos, está centrado y
  los nombres de la izquierda se alinean a la derecha y viceversa), Slope (nombres de equipos a ambos lados: las dos columnas ceden el
  hueco), Paralelas (números del primer eje, mitad del último título y una línea arriba; los títulos se centran y usan la fuente de ejes) y
  Matriz (nombres de fila a la izquierda, nombres de columna girados arriba, títulos de los dos ejes; faltaba el import de `dateFormats`).
- Títulos de eje en su sitio en Hexbin, Contorno, Convex hull y Voronoi (X bajo las marcas, Y sobre el eje, como Burbujas y Líneas).
  En `createXAxis` los ejes de fechas llevan como mucho una marca cada 100 px (antes «NovemberDecember» se montaban).
- «Auto hide labels» activado por defecto en Hexbin, Contorno, Convex hull y Voronoi; el texto sobre las celdas de Voronoi y los
  hexágonos con recuento toma blanco u oscuro según su relleno (`ig-onfill`).
- Paralelas: grosor 1,5 y opacidad 0,8 por defecto (con la paleta Spectral muchas líneas salían amarillo pálido al 50 % y no se veían).
Pendiente menor: en Hexbin y Voronoi el eje X cruza por y = 0 en mitad de los datos cuando hay valores negativos; el Radar con
muchas series pequeñas deja el círculo reducido y las marcas de la escala (0-90) se aprietan arriba.

### Calendario (`rawgraphs.calendarheatmap`) — solo mirado, sin tocar
No es de este repositorio: viene del paquete `@rawgraphs/rawgraphs-calendar-heatmap` (en `node_modules`, compilado). Con el ejemplo se dibuja
pequeño en la esquina superior izquierda del lienzo (no ocupa el ancho disponible), las líneas de separación de los meses cruzan las
filas vacías y «Years sorting», «Years padding» y el margen inferior no cambian nada con un solo año. Arreglarlo exige copiar el
paquete al repositorio (como `rawgraphs-charts`); pendiente de decidir.
Barrido automático final (`harness-tools/run.mjs`, 33 gráficos): sin errores salvo los avisos de relleno excesivo de apiladas y
agrupadas con 10 columnas (es el mensaje propio del gráfico). El de Arc con «Show node names» apagado fallaba y está corregido.

### Violín (`rawgraphs.violinplot`) ✔
Antes: títulos de eje en negro y negrita dentro del gráfico («weather» pisaba el eje); las puntas de los violines salían
por debajo del eje (solo se recortaba con rango manual).
Corregido: Y sobre el eje y X bajo los nombres (igual que Boxplot); recorte siempre activo.

### Genérico (afecta a todos)
- El marco gris de cada panel («Mostrar rejilla de series») solo se dibuja cuando hay más de un panel (barras, multiconjunto,
  apiladas, burbujas, bump, líneas, tarta, radar, slope, streamgraph).
- Los títulos de eje toman el «Color de los valores» del tema y pasan a peso medio (`axesStyle.js`).

### Estilo de referencia «suave» (fase 15)
Referencia aceptada por el usuario: relleno muy transparente (~20 %) y contorno de 1,75 px del mismo color, a plena intensidad,
con paleta viva (índigo, esmeralda, ámbar, rosa, cian), puntos del color del grupo y ejes limpios. Es el tema «Moderno suave»
(paleta `indigo`). «Pastel» NO significa paleta pastel: es el color vivo con el relleno casi transparente.
- Nuevo control «Oscurecer el contorno» (`shapeStrokeDarken`, 0 por defecto, solo manual).
- «Solo el extremo» redondea únicamente las barras que el gráfico marca con la clase `ig-bar-mark` (barras, multiconjunto,
  apiladas, media ± error); treemap, celdas y cajas se redondean por todas las esquinas.

### Destacar una categoría (fase 16)
Página Colores → «Destacar una categoría»: la elegida mantiene su color y las demás se apagan (tono claro de su propio color, o
gris). Vale para cualquier gráfico con categorías de color (`highlight`, `highlightRest`; `highlight` es contenido: los temas
lo respetan y no lo guardan). La lista de colores por categoría sigue mostrando los colores reales para poder editarlos.
Pendiente (decidido «más adelante»): temas por tipo de gráfico que traigan también opciones del gráfico (orientación, orden,
valores), p. ej. «Barras destacadas»; se decide al terminar la revisión por tipo.

### Valores de los ejes y diagrama de caja (fase 17)
- Ejes → «Valores de los ejes» (Ambos / Horiz. / Vert. / No): quita los números o nombres de un eje o de los dos, sin tocar
  líneas ni títulos (`axisValues`). Pensado para barras con el valor escrito sobre ellas.
- Diagrama de caja: la figura de referencia se reproduce solo con el panel: tema Moderno suave; Formas → «Ancho de las cajas» 54,
  «Diámetro de los puntos» 7, «Mostrar todos los puntos» y «Puntos del color de su grupo». Valor = `height_cm` (el autoasignado
  elegía la columna `replicate`; pendiente revisar esa asignación automática).
- «Puntos del color de su grupo» y «Bigotes discontinuos» pasan de Gráfico a Formas, junto a «Mostrar todos los puntos».
- Bigotes (clase `ig-whisker`) toman el grosor del contorno; la mediana (`ig-median`) es 1,7 veces más gruesa.
