# Plan: rediseño del panel de personalización

Rama de trabajo: `personalizacion`. `main` no se toca hasta aprobar el resultado.

Diseño acordado: propuesta 1 (paleta visual) + selector de color de la propuesta 2,
panel derecho a toda la altura con barra de categorías, y Editor de figura a pantalla completa.

## Fases

Cada fase es uno o varios commits y termina con la etiqueta `fase-N`.

| Fase | Contenido | Estado |
|---|---|---|
| 0 | Preparación: punto de restauración, Vitest, lista de comprobación | hecha |
| 1 | Panel derecho a toda la altura | hecha |
| 2 | Esqueleto por categorías (mover lo existente, sin funciones nuevas) | hecha |
| 3 | Editor de figura básico (pantalla completa, zoom, Esc) | hecha |
| 4 | Controles base: interruptor, segmentado, selector de color | hecha |
| 5 | Colores: paletas visuales agrupadas, categoría → color con nombres (p. ej. control en gris), opacidad | hecha |
| 6 | Tamaño: tarjetas, candado de proporción, unidades, márgenes en diagrama | hecha |
| 7 | Gráfico y Formas: controles modernos, opciones traducidas, buscador | hecha |
| 8 | Textos y datos: renombrar/ordenar categorías, títulos de eje, cursiva y superíndices, letra de panel | hecha |
| 9 | Ejes y capa global: rejilla, grosor, decimales, contorno, tramas B/N | hecha |
| 10 | Editor avanzado: clic → categoría, simular daltonismo, abrir en otra ventana | hecha |
| 11 | Temas propios: guardar, importar/exportar, copiar/pegar estilo | hecha |
| 12a | Box plot: todos los puntos, escala Y logarítmica, rango Y manual; violín: rango Y manual | hecha |
| 12b | Gráfico «Media ± error» (DE / EE / IC 95 %, barras o puntos, nota «Media ± DE (n = …)»); posición de la leyenda (derecha, abajo, arriba, dentro) | hecha |
| 12c | Marcas de significación (Welch / ANOVA + Tukey / Dunnett, validadas con SciPy) y cuadro de estadística con valores p | hecha |
| 13 | Panel de la gráfica: zoom −/+ y Ctrl+rueda, Ajustar amplía en el editor, arrastrar textos; temas como tarjetas (12 temas, 7 paletas, fondo y esquinas redondeadas); letra de panel sin solapes | hecha |
| 14 | Estilo moderno: líneas de eje (ambas / base / vert. / ninguna), marcas en los valores, color de los valores; barras redondeadas solo en el extremo (también apiladas); contorno del color de cada forma; temas en grupos (modernos, académicos y revistas: Nature, Science, clínica, tesis; presentación e impresión); paletas de 12 colores, grupo pastel (8 paletas) y de revistas (AAAS, NEJM, Lancet, JAMA, JCO); valores sobre las barras, etiquetas del color de su línea, bigotes continuos o discontinuos, puntos del color de su grupo; Inter incluida en las exportaciones | hecha |
| 15 | Estilo suave de referencia (paleta «Índigo suave», contorno intenso con relleno al 20 %), apiladas y violín con el estilo moderno, marcas `ig-bar-mark` | hecha |
| 16 | Destacar una categoría (resto en tono claro o gris) en la página Colores | hecha |

Reglas de todas las fases: cada texto nuevo en ES y EN (`src/biochartist/i18n.js`);
cada campo de estilo nuevo con valor por defecto en `DEFAULT_STYLE`, para que los
proyectos `.igraphs` guardados antes sigan abriéndose; `npm test` y la lista de
comprobación en verde antes de etiquetar la fase.

## Lista de comprobación (antes de cerrar cada fase)

1. `npm test` (en `rawgraphs-app`) pasa.
2. `npx vite build` compila sin errores.
3. Con datos de ejemplo, se dibujan bien: box plot, barras, líneas, bubble chart, pie y sankey.
4. Paleta, título, tamaño y opciones del gráfico se aplican, marcan su categoría con un punto y se restablecen.
   (Ctrl+Z solo deshace ediciones de datos; estilo y opciones no están en el historial.)
5. Exportar SVG y PNG: el archivo coincide con lo que se ve.
6. Guardar proyecto y volver a abrirlo: todo igual. Abrir un proyecto guardado con `main`.
7. Cambiar ES ↔ EN: no quedan textos sin traducir.
8. Ventana estrecha (< 900 px): nada se superpone ni queda inaccesible.

## Cómo revertir

Puntos de restauración (etiquetas):

- `pre-personalizacion`: `main` justo antes de empezar.
- `fase-0`, `fase-1`, …: el final de cada fase en la rama `personalizacion`.

Ver dónde está cada una: `git tag -n` y `git log --oneline --decorate`.

**Deshacer una fase concreta conservando las posteriores** (si no dependen de ella):

```
git switch personalizacion
git revert --no-edit fase-(N-1)..fase-N
```

**Volver la rama al final de una fase anterior** (descarta lo posterior):

```
git switch personalizacion
git branch backup-antes-de-volver      # por si acaso
git reset --hard fase-N
```

**Abandonar todo el rediseño**: basta con volver a `main`, que no se ha tocado.

```
git switch main
```

Tras cambiar de rama o de etiqueta, si cambió `package.json`, ejecutar `npm install`
en `rawgraphs-app` (el lanzador `BioChartist.bat` lo hace solo).
