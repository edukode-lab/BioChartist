# Propuesta C (no implementada): variables sobre el gráfico

Guardada el 2026-10-18 para retomarla más adelante. De las tres propuestas para el panel de columnas y variables se
implementó la **B** (fase 18, `fase-18`); esta es la **C**. Mockups: https://claude.ai/artifact/Hti41SVTSZtChogfvMrVty
(sección «Propuesta C»; el artefacto es privado).

## Idea

Las variables salen del panel izquierdo y viven **en el lienzo**, donde el usuario las verá en el gráfico:

- La del eje X, bajo el eje; la del eje Y, junto al eje (texto girado).
- Una **bandeja** sobre el gráfico con el resto: Tamaño, Color, Etiqueta, Series, Unir por…
- El panel izquierdo se queda solo con la **lista de columnas** (más estrecha), con su icono de tipo y un texto breve
  («texto», «número») o para qué se usa («eje X», «color») cuando ya está usada.
- Al **arrastrar** una columna, las zonas donde sirve se iluminan («Suelta en Color o Series») y las que no se apagan.
  Una zona vacía obligatoria muestra «Suelta una columna de números».
- **Estado inicial** (sin variables): el lienzo muestra un gráfico fantasma con las zonas punteadas y un botón
  «Sugerir columnas» (lo que hoy hace «Sugerir de nuevo»).
- Hacer clic en una zona abre un selector de columnas (como el menú «Usar como» de la B) para pantallas táctiles y para
  quien no arrastra.

## A favor

- Manipulación más directa: lo que se arrastra aparece donde se verá. La anatomía del gráfico se aprende sola.
- Panel izquierdo mínimo; la tabla de datos puede ganar altura.

## Coste y riesgos (por qué no se eligió primero)

1. **Una disposición de zonas por gráfico (≈33 tipos).** Hay que decidir dónde va cada variable sobre el lienzo. Los
   gráficos sin ejes (treemap, sunburst, chord, sankey, alluvial, voronoi…) usarían solo la bandeja.
2. **El lienzo es el SVG exportable.** Las zonas deben ser una capa de edición HTML encima del SVG (en
   `ui/Canvas.js`), que nunca entre en la exportación ni en la vista previa en ventana (`FigureEditor`, ventana de
   vista previa). Posición de los ejes: depende de márgenes y de «Valores de los ejes: No»; las zonas deben seguir al
   gráfico y no al contrario.
3. **Táctil**: arrastrar es incómodo; el clic en la zona es obligatorio, no opcional.
4. **Variables con varias columnas ordenadas** (pasos de aluvial, medidas de coordenadas paralelas): una zona con varios
   chips reordenables; más difícil que el número «1.», «2.» de la B.
5. Es el cambio más grande de las tres propuestas.

## Cómo encajaría en el código de hoy

- **Lógica ya hecha y reutilizable**: `rawgraphs-app/src/biochartist/useAs.js` (`relation`, `assign`, `unassign`, `moveIn`,
  `setAggregation`, `missingDims`, `usesOf`) con pruebas en `useAs.test.js` y `useAs.charts.test.js` (todos los
  gráficos). C no necesita lógica nueva de asignación: solo otra interfaz sobre estas funciones.
- **Arrastre ya hecho**: `DRAG_TYPE` y `startColumnDrag` en `ui/ColumnsPane.js` (también los usa la cabecera de la
  tabla). Las zonas serían objetivos de soltar como las partes de la tira de la B (`partProps` en `ColumnsPane.js`).
- **Lo nuevo**: un mapa «id de variable → posición en el lienzo» por gráfico (p. ej. un campo en `chartGuide.js` o un
  fichero aparte), la capa de zonas en `Canvas.js`, y reducir `ColumnsPane.js` a la lista de columnas.
- La **tira «Partes del gráfico»** de la B puede convivir un tiempo con C como respaldo para los gráficos que aún no
  tengan zonas definidas: los gráficos se migran de uno en uno.

## Idea de camino gradual

1. Capa de zonas con solo ejes X/Y + bandeja para burbujas y barras (los más usados).
2. Gráficos sin ejes: solo bandeja.
3. Resto de gráficos; cuando todos la tengan, quitar la tira de la B o dejarla como vista alternativa.

Relacionado: `docs/AVANCE-estilo-moderno.md` (fase 18, la B).
