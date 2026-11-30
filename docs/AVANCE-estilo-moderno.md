# Avance: estilo moderno y revisión por tipo de gráfico

Registro para retomar el trabajo en otra sesión. Rama `personalizacion` (nada fusionado en `main`).
Última etapa cerrada: **fase 18** (etiqueta `fase-18`). Lee primero este archivo, luego
`docs/PLAN-personalizacion.md` (fases y reglas) y `docs/REVISION-opciones-por-grafico.md` (registro por gráfico).

## Qué se pidió y qué se decidió

El usuario quiere gráficas más profesionales y modernas, con el motor actual (D3). Se decidió **no cambiar de motor**:
D3 es el que más personalización permite; lo que se veía poco moderno eran los valores por defecto. Se añadió una capa
común de estilo (`rawgraphs-app/src/biochartist/`) que retoca el SVG ya dibujado y llega a todos los gráficos y a la exportación.

**Estilo de referencia** (el usuario lo eligió viendo una página de comparación «antes / después»): relleno muy transparente
(~20 %) y contorno de 1,75 px del mismo color a plena intensidad, paleta viva (índigo `#4F46E5`, esmeralda `#10B981`,
ámbar `#F59E0B`, rosa `#F43F5E`, cian `#06B6D4`), puntos del color del grupo con borde blanco, ejes limpios (solo base, sin
marcas, rejilla horizontal suave). Es el tema **«Moderno suave»** con la paleta `indigo`.
**«Pastel» en las peticiones del usuario = ese color vivo con el relleno casi transparente, NO paletas pastel.** (Fue un
malentendido que costó una vuelta; ver la memoria `estilo-referencia`.)

Otras preferencias del usuario:
- Lo que yo preguntaría sobre el aspecto (orientación de barras, líneas de eje…) debe ser **una opción del panel**, no una
  pregunta ni algo fijo.
- Entre los temas deben estar los de revista científica / académicos.
- Más de 8 colores por paleta (ahora 12; Kelly 20) y paletas pastel entre las opciones.
- Revisar un tipo de gráfico cada vez con el panel real, como un usuario nuevo.

## Fases hechas en esta etapa

| Fase | Commit | Contenido |
|---|---|---|
| (previo) | `0007992` | Revisión por gráfico: barras, líneas, burbujas, caja, media ± error; harness |
| 14 | `631f9d8` | Capa moderna: líneas de eje (ambas/base/vert./no), marcas, color de valores; extremos redondeados; contorno del color de cada forma; temas en 3 grupos (modernos, académicos y revistas, presentación e impresión); paletas de revistas (AAAS, NEJM, Lancet, JAMA, JCO), seguras para daltonismo (Tol), pastel (8) y de 12–20 colores; valores sobre las barras, etiquetas del color de su línea, bigotes continuos/discontinuos, puntos del color del grupo; Inter incrustada en SVG/PNG/JPG |
| 15 | `ed10a74`, `b82bb13` | Apiladas y violín con el estilo moderno (nombres que giran, títulos de eje fuera del gráfico, recorte de puntas); marco de panel solo con varios paneles; tema «Moderno suave» + paleta `indigo`; control «Oscurecer el contorno» (0 por defecto); barras marcadas con `ig-bar-mark` |
| 16 | `95d3a17` | «Destacar una categoría» en Colores (`highlight`, `highlightRest`: resto en tono claro o gris) |
| 17 | `6044fe0` | «Valores de los ejes» (`axisValues`: ambos/horiz./vert./no); bigotes y mediana siguen el grosor del contorno; «Puntos del color del grupo» y «Bigotes discontinuos» pasan a Formas |
| 18 | (ver `git log fase-18`) | Panel izquierdo rediseñado («B: columna primero»): un solo panel **Columnas** en vez de Columnas + Variables del gráfico. Cada fila dice para qué se usa la columna (etiqueta de color por variable) y `Usar como ▾` abre un menú con las variables que le sirven (y por qué no las demás); tira «Partes del gráfico» con lo que falta (pulsar una parte marca las columnas válidas; también admite arrastrar); agregación («Varias filas en …») bajo la fila; orden numerado en variables con varias columnas. Editar nombre/tipo/categorías/eliminar pasa al ⋯ de cada fila. Se quita la ficha del gráfico y «Cambiar gráfico» del panel (siguen en la barra superior); el aviso de formato solo aparece si hay algo que corregir. Lógica pura en `biochartist/useAs.js` (+ pruebas); se elimina `MappingPanel.js` |

Restaurar un punto: `git checkout fase-N` (o `git reset --hard fase-N` en la rama, solo si se quiere descartar lo posterior).
Cada fase = commit + etiqueta anotada; `npm test` y `npx vite build` en verde antes de etiquetar.

## Dónde está cada cosa

- `src/biochartist/globalStyle.js`: `DEFAULT_STYLE` (todos los campos de estilo con valor por defecto), `PALETTES`, recoloreado
  (`recolor`), `roundMarks`, `darken`, `fadeColor`, título/pie/marco.
- `src/biochartist/axesStyle.js`: ejes, rejilla, números. `presets.js`: temas (`STYLE_PRESETS`, `PRESET_GROUPS`).
- `src/biochartist/inspectorCategories.js`: a qué página del panel va cada opción (`MARKS`, `STYLE_KEYS`, `BY_ID`).
- `src/components/Inspector/`: `ColorsPage.js`, `AxesPage.js` (Ejes y Formas), `ThemeCards.js`, `StylePanel.js`.
- Textos ES/EN: `src/biochartist/i18n.js`, `i18n.inspector.js`, `i18n.options.js` (clave = etiqueta inglesa del gráfico).
- Gráficos: `rawgraphs-charts/src/<tipo>/render.js` y `visualOptions.js`. **Tras tocarlos: `npm run build` en
  `rawgraphs-charts`** (`lib/` está versionado) y reiniciar Vite.
- Convenciones que usan los gráficos para hablar con la capa común: clases `ig-bar-mark` (barras; el redondeo «solo el
  extremo» solo vale para ellas), `ig-points` (medidas dibujadas sobre barras/cajas), `ig-whisker`, `ig-median`,
  `ig-colored` (texto pintado con el color de su serie), `ig-label`, `ig-note`.

## Cómo comprobar (Windows)

- Servidor propio en el puerto **3100** (el 3000 cachea `rawgraphs-charts/lib`):
  `node node_modules\vite\bin\vite.js --port 3100 --force` desde `rawgraphs-app`, **iniciado desde PowerShell**; reiniciarlo
  tras reconstruir los gráficos.
- Scripts Playwright en `rawgraphs-app/harness-tools/estilo/` (requieren `npm i playwright-core` en una carpeta aparte, y copiar
  allí los `.mjs`; usan Chrome del sistema):
  - `rev.mjs <idGráfico> <etiqueta> <tema…>`: dibuja un tipo con temas y guarda PNG (`rev-<etiqueta>-<tema>.png`).
  - `check.mjs`: dibuja 9 tipos con los 18 temas y cuenta errores (debe dar 0).
  - `soft.mjs`: seis gráficos con «Moderno suave».
  - `boxflow.mjs` / `boxrun.mjs` (+ `treat.tsv`): abren el diagrama de caja con datos pegados y reproducen la figura de referencia
    solo con el panel. `hl.mjs`: recorre «Destacar una categoría».
  - Los scripts de la carpeta previa `harness-tools/` (`run.mjs`, `shot.mjs`…) siguen siendo el barrido automático de opciones.

## Pendiente (en este orden)

1. **Seguir la revisión del estilo moderno por tipo**, de uno en uno, con un tema moderno y otro de revista:
   - Con ejes y formas rellenas: **burbujas y dispersión (siguiente)**, multiconjunto, horizon, matriz.
   - Con líneas o cintas: líneas con serie, bump, slope, streamgraph, coordenadas paralelas, radar.
   - Sin ejes: sankey, aluvial, chord, sunburst, treemap (ya redondea bien), circle packing, dendrogramas, voronoi, hexbin, contorno.
   Ya revisados con el estilo moderno: barras, apiladas, violín, caja, media ± error, líneas (parcial), treemap (solo se vio).
2. **Leyenda de las apiladas**: está apagada por defecto y con 3 colores no se sabe qué es cada uno; decidir si se enciende sola.
3. **Asignación automática de «Valor» en el diagrama de caja**: con tabla de 3 columnas elige `replicate` en vez de `height_cm`
   (la figura sale mal hasta cambiarlo). Revisar `autoMap.js`.
4. **Temas por tipo de gráfico** (decidido «más adelante»): un tema podría declarar a qué gráficos pertenece y traer opciones del
   gráfico (orientación, orden, valores, ancho de cajas…), p. ej. «Barras destacadas», en una sección «Para este gráfico» de la
   página Temas. Hoy un tema solo guarda estilo, no opciones del gráfico.
5. Con «Valores de los ejes: No» el hueco del eje se queda en blanco (no se recoloca el gráfico); valorar ajustar márgenes.
6. Menor: `ColorsPage.js` no pasa Prettier (ya ocurría antes); el selector «Destacar» usa los nombres de categoría tal cual.
7. Antes de fusionar con `main`: pasar la lista de comprobación de `PLAN-personalizacion.md` y que el usuario lo apruebe.

## Estado de pruebas al cerrar

`npm test` (rawgraphs-app): 171 pruebas en verde. `npx vite build`: sin errores. `check.mjs`: 180 dibujos, 0 errores.
