Scripts del recorrido del panel real (Playwright + Chrome del sistema; `npm i playwright-core` en una carpeta aparte y copiar aquí los `.mjs`).
Servidor propio: `node node_modules\vite\bin\vite.js --port 3100 --force` desde `rawgraphs-app` (reiniciarlo tras `npm run build` en `rawgraphs-charts`).

- `ui14.mjs "<tarjeta>" Colours Text Axes Legend Shapes Size Chart`: abre el ejemplo del gráfico y captura cada página del carril
  (nombres de tarjeta de la interfaz: «Stacked bars», «Grouped bars», «Pie chart», «Beeswarm»…).
- `ui13.mjs`: lo mismo con la tabla pegada `treat.tsv` (para Caja, Violín, Media ± error).
- `uiopts.mjs "<tarjeta>" etiqueta "Página|Opción|Valor"`: cambia un desplegable y captura la pantalla.
- `vsweep.mjs <id> '[["nombre",{opciones}],…]'`: dibuja el gráfico del banco de pruebas con cada juego de opciones (PNG por juego).
- `vth.mjs <id> <tema> '{opciones}'`: lo mismo con un tema (`soft`, `nature`…).
