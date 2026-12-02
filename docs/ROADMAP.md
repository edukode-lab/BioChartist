# Hoja de ruta de BioChartist

Lo que falta por hacer, ordenado por prioridad. Se actualiza al terminar cada punto.
Última revisión: 2026-12-02.

## 1. Gráficos nuevos

| # | Gráfico | Para qué sirve | Esfuerzo |
|---|---|---|---|
| 1 | ~~Curva rango-abundancia (Whittaker)~~ (hecho) | Dominancia y equidad de especies, una curva por sitio; ejemplo con los registros de la rarefacción | — |
| 2 | ~~Dispersión con recta de regresión e intervalo de confianza~~ (hecho) | Recta por mínimos cuadrados con banda al 95 % (de la recta o de predicción) y ecuación, R², p y n bajo la figura; contrastada con SciPy y statsmodels | — |
| 3 | ~~Ordenación (PCoA, NMDS, PCA) con elipses de confianza~~ (hecho) | Comparar comunidades por grupos con las coordenadas ya calculadas; elipse de las muestras o del centroide, contrastadas con SciPy, y flechas de variables ajustadas a los ejes (como `envfit`), contrastadas con NumPy | — |
| 4 | ~~UpSet~~ (hecho) | Intersecciones de 2 o más conjuntos, con los mismos datos que el Venn | — |
| 5 | ~~Ridgeline (densidades apiladas)~~ (hecho) | Comparar la distribución de muchos grupos; densidad gaussiana contrastada con SciPy | — |
| 6 | ~~Gráfico de bosque (forest plot)~~ (hecho) | Efectos con intervalo de confianza, efecto combinado fijo o aleatorio, Q e I²; contrastado con statsmodels | — |
| 7 | ~~Mapa de calor con dendrogramas (clustermap)~~ (hecho) | Agrupa filas y columnas por similitud (distancia y enlace a elegir; estandarizar por fila o columna); agrupamiento idéntico al de SciPy | — |

Siguiente tanda, por utilidad frente a esfuerzo:

| # | Gráfico | Para qué sirve | Prioridad |
|---|---|---|---|
| 8 | ~~Volcán~~ (hecho) | Calcula el cambio en log2 y el valor p (Welch o Mann–Whitney, con Holm o FDR) a partir de las mediciones de dos grupos, o recibe resultados ya calculados; umbrales, conteos y nombres; contrastado con SciPy y statsmodels | — |
| 9 | ~~Bland–Altman~~ (hecho) | Sesgo y límites de acuerdo con IC 95 %, en unidades o en porcentaje, y tendencia opcional; contrastado con NumPy/SciPy | — |
| 10 | ~~Q-Q plot~~ (hecho) | Cuantiles normales por grupo con línea, banda puntual al 95 % y Shapiro–Wilk; contrastado con SciPy | — |
| 11 | ~~Curva ROC con AUC~~ (hecho) | Una curva por puntaje o grupo, AUC con IC de DeLong, mejor corte (Youden) y comparación de hasta 3 curvas con la prueba de DeLong (pareada o independiente); contrastada con NumPy/SciPy | — |
| 12 | ~~Kaplan–Meier~~ (hecho) | IC al 95 %, censurados, mediana, número en riesgo y log-rank; contrastado con `lifelines` | — |
| 13 | ~~Biplot y scree plot~~ (hecho) | PCA de las columnas numéricas, flechas de las variables, elipses y varianza por componente; contrastado con NumPy | — |
| 14 | ~~Dosis-respuesta~~ (hecho) | Logística de 4 parámetros por grupo, EC50 con IC, extremos fijables y dosis 0; contrastada con SciPy | — |
| 15 | Manhattan (deshabilitado) | Construido, pero no se ofrece en la aplicación porque sus valores p se calculan en otro programa. Para reactivarlo, quitar su id de `disabled` en `rawgraphs-app/src/charts.js`; para calcularlos dentro harían falta genotipos, rasgo, posiciones y corrección por estructura | — |
| 16 | Mapas (coropletas y puntos de registros) | Etapa aparte, pendiente de definir zonas y nivel. Límites de dominio o licencia abierta incluidos (Natural Earth, geoBoundaries) o un GeoJSON del usuario; GADM no permite redistribuir | Grande |

La miniatura del gráfico 16 ya está dibujada en `rawgraphs-charts/tools/thumbs/planned/`
(`node tools/thumbs/generate.mjs --planned`). Al construir cada gráfico, pasar su entrada de `PLANNED` a `FILES`.
Es esquemática.

Tercera tanda, con una condición: cada gráfico se calcula dentro de la aplicación a partir de la tabla.

| # | Gráfico | Qué hace |
|---|---|---|
| 17 | ~~Matriz de correlación~~ (hecho) | Pearson o Spearman por pares, significancia con corrección de Holm o FDR y orden por similitud; contrastada con SciPy y statsmodels |
| 18 | ~~Matriz de dispersión~~ (hecho) | Todas las variables de dos en dos, histograma o densidad en la diagonal, correlación por grupo y rectas de tendencia |
| 19 | ~~Perfil de diversidad~~ (hecho) | Números de Hill por sitio entre q = 0 y el máximo elegido (valores observados, sin corrección por esfuerzo) |
| 20 | ~~Patrones de actividad~~ (hecho) | Densidad circular de las horas, noche sombreada y solapamiento Δ1/Δ4 con intervalo; contrastada con NumPy/SciPy, no con el paquete `overlap` de R |
| 21 | ~~Rosa de direcciones~~ (hecho) | Direcciones, horas o meses en sectores, magnitudes apiladas, media circular y prueba de Rayleigh (comprobada por simulación) |
| 22 | ~~Climograma~~ (hecho) | Walter-Lieth o barras y línea, con datos mensuales o diarios con fecha |

| 23 | ~~Pirámide de población~~ (hecho) | Clases de edad o talla desde un registro por individuo o conteos, dos grupos, porcentaje y paneles |
| 24 | ~~Polígono de frecuencias~~ (hecho) | Opción del histograma: solo, o sobre las barras |
| 25 | ~~Embudo de metaanálisis~~ (hecho) | Efecto contra error estándar, combinado fijo o aleatorio, límites pseudo 95 %, contornos de significancia y prueba de Egger; contrastada con SciPy y statsmodels |
| 26 | ~~Torta con subtortas~~ (hecho) | Una torta de los grupos y, bajo ella, una torta con las partes de cada grupo unida como un organigrama; subgrupos menores sumados como «otros» |
| 27 | ~~Ordenación desde una tabla de abundancias~~ (hecho) | Distancias (Bray-Curtis, Jaccard, euclídea, Hellinger), PCoA con el porcentaje de cada eje, NMDS con estrés y semilla fija y PERMANOVA con p por permutaciones; contrastados con SciPy y scikit-bio (distancias a 1e-16, coordenadas y proporciones del PCoA a 1e-13, pseudo-F, R² y p de la PERMANOVA, estrés del NMDS igual al de scikit-learn o menor) |
| 28 | ~~Curva precisión-sensibilidad~~ (hecho) | Opción de la curva ROC: precisión promedio (AP) y corte de mejor F1; contrastada con scikit-learn (AP a 1e-16) |
| 29 | ~~Matriz de confusión~~ (hecho) | Conteos o proporciones, precisión, sensibilidad y F1 por clase, exactitud, exactitud balanceada, kappa de Cohen y F1 macro; contrastada con scikit-learn (2e-16) |
| 30 | ~~Gráfico MA~~ (hecho) | Cambio contra nivel promedio, desde las medidas de dos grupos (mismas pruebas que el volcano) o desde resultados ya calculados; tendencia LOWESS opcional |
| 31 | ~~Raincloud~~ (hecho) | Densidad, caja y cada observación de cada grupo |
| 32 | ~~Paleta y mancuerna~~ (hecho) | Un valor por categoría o dos unidos por una línea, con orden por valor, cambio o nombre |
| 33 | ~~Diagrama ternario~~ (hecho) | Composiciones de tres partes llevadas a 100 %, cuadrícula, centro de cada grupo (media aritmética o geométrica cerrada) | — |
| 34 | ~~Mosaico con chi²~~ (hecho) | Tabla de contingencia: chi² (con Yates en 2 x 2), V de Cramér, prueba exacta de Fisher en 2 x 2, celdas por residuo de Pearson; contrastado con SciPy | — |
| 35 | ~~Diagnóstico de regresión~~ (hecho) | Los cuatro paneles de `plot(lm)` con LOWESS, apalancamiento, distancia de Cook, Shapiro-Wilk y Breusch-Pagan; una o más variables; contrastado con statsmodels | — |
| 36 | ~~Waterfall~~ (hecho) | Una barra por sujeto con su cambio desde la línea base, líneas en +20 % y -30 % y categorías RECIST | — |
| 37 | ~~Swimmer plot~~ (hecho) | Una barra por sujeto con sus eventos (forma por tipo) y flecha si sigue en curso | — |

Descartado: árbol filogenético, porque depende de un árbol inferido en otro programa.

## 2. Mejoras a gráficos existentes

- **Significancia**: ya está en media ± error, cajas, violín y barras (en barras, cuando la medida se agrega con
  media o mediana). La tabla de estadística del panel también sirve para barras (una por serie). Kruskal–Wallis, Mann–Whitney y chi-cuadrado están contrastados con SciPy 1.18, y Dunn con Holm coincide con
  scikit-posthocs 0.18 (`posthoc_dunn`).
- **Escala logarítmica**: ya está en cajas, media ± error, líneas y burbujas (ejes X e Y; solo valores positivos y
  sin eje que empiece en 0; si no, vuelve a la lineal). Queda fuera, a propósito, en barras y violín (la barra parte de
  cero y la densidad pierde sentido), en el histograma (los intervalos serían de otro ancho) y en la regresión (la recta
  se ajusta en la escala original).
- **Línea de referencia** con etiqueta: hecha en media ± error, cajas, violín, barras, líneas, histograma, burbujas,
  regresión y ridgeline (en dispersiones, sobre el eje X o el Y).
- **Tendencia y dispersión**: la dispersión con regresión y las burbujas pueden mostrar una recta de mínimos cuadrados
  por grupo con banda (intervalo de confianza, de predicción o ±1 DE de los residuos) y la ecuación, R², p y n. El gráfico
  de líneas tiene recta o media móvil por línea (la media móvil se contrastó con pandas). Las barras tienen barras de error
  (DE, EE o IC 95 %) a partir de los valores originales, cuando el tamaño es una media, o rango intercuartílico cuando
  es una mediana. La tendencia puede ser una recta, un polinomio de grado 2 o 3 o LOWESS (regresión, burbujas, líneas
  y Bland–Altman); polinomios y LOWESS contrastados con statsmodels. LOWESS no lleva banda.
- **Orientación** horizontal o vertical con un solo control en barras y barras apiladas.
- **Leyenda**: número de columnas hecho (leyendas verticales). El orden manual ya existe en Nombres → categorías
  y la leyenda lo sigue. La leyenda a la derecha ensancha la figura si las columnas no caben.
- **Árbol del dendrograma**: longitudes de rama hechas (variable "Longitud de rama"; una fila que termina en un nivel da la longitud de ese nodo interior).

## 3. Edición de la figura

Hecho: selección con clic y rectángulo, mover, girar, ocultar, alinear y distribuir, estilo por elemento,
grupos, cuadrícula con ajuste, edición de textos sobre el lienzo, copiar y pegar el estilo de una figura
(también entre pestañas) y bloquear las partes ya colocadas (no se mueven, giran, ocultan ni alinean; el
restablecer respeta las bloqueadas). Deshacer cubre los cambios de nombre, el giro, los grupos, el bloqueo y los
movimientos: lo comprueban las pruebas de `lookHistory` y se probó en la aplicación (flechas, giro, bloqueo,
deshacer y rehacer).

Una edición hecha justo después de deshacer abre su propio paso (comprobado en la aplicación).

Hecho después (2026-12-01/02): anotaciones (textos, líneas, flechas y rectángulos) con tiradores para cambiar su
tamaño, orden de capas, botón Ocultar y grupo de partes ocultas, deshacer y rehacer en el editor, un recuadro por
cada parte seleccionada, panel de atajos y la tarjeta de punto (la fila de la tabla de un punto seleccionado, un
resumen para varios y «fijar como etiqueta»; apagada por defecto).

2026-12-02: la barra del editor queda centrada sobre la figura («Restablecer etiquetas» pasó a ser un botón de
Organizar); el botón Datos se desactiva en los gráficos cuyas partes no son filas de la tabla (Sankey, aluvial...);
el rectángulo de selección toma lo que queda entero dentro (Alt al soltar: todo lo que toca), Ctrl + arrastrar lo dibuja
aunque empiece sobre el gráfico y Ctrl + A selecciona todo.

## 4. Verificaciones

Hechas en la aplicación real (2026-12-01):
- Guardar un proyecto y abrirlo después de recargar la página: se recuperan el título de un eje renombrado, los textos
  movidos, el grupo, la parte bloqueada y el rango manual del eje. El aviso de cambios sin guardar no salta al abrir el
  proyecto, salta tras una edición y se apaga al guardar (con ejemplos no avisa, a propósito).
- Proyecto con grupos guardados: al hacer clic en una parte del grupo se selecciona todo el grupo, y la parte bloqueada
  sigue sin moverse con las flechas.
- Rango manual de ejes: en líneas, burbujas e histograma. El del histograma cortaba mal el eje X (los intervalos de
  ancho fijo lo pasaban); ahora el último intervalo se corta en el máximo escrito y solo cuenta los valores de dentro.
- Los ocho botones de alinear y distribuir, uno a uno, sobre tres textos en posiciones distintas: izquierda, centro,
  derecha, arriba, medio, abajo, distribuir en horizontal y en vertical.

Pendiente:
- Los proyectos guardados antes de las claves estables pueden tener textos movidos en la parte equivocada cuando
  hay palabras repetidas. No se puede comprobar sin un proyecto antiguo real; las claves de los textos
  (`palabra#n`) no han cambiado.

## 5. Distribución (después de los nuevos ajustes y gráficos)

Hoy se descarga el código fuente y `BioChartist.bat` instala Node.js y las dependencias y arranca el
servidor de desarrollo. Es pesado para quien solo quiere usar la aplicación (solo las dependencias de la
aplicación ocupan 179 MB), requiere internet y puede pedir permisos de administrador. La compilación de
producción ocupa 9,6 MB y todo se procesa en el navegador (se compiló para medirla; no se probó en ejecución).

- ~~**Para usuarios:** un único archivo HTML que se abra con doble clic~~ (hecho): `npm run build:single` en
  `rawgraphs-app` genera `build-single/index.html` (unos 13 MB) con los scripts, estilos, fuentes, el worker de
  lectura y los ejemplos dentro. Probado desde `file://` en Chrome: arranca, abre un ejemplo y dibuja el gráfico
  sin errores en la consola.
- **Release `v1.1.0`:** adjuntar ese archivo como `BioChartist.html`. La `v1.0.0` quedó sin archivos adjuntos y sus
  notas nombran `iGraphs.bat`, que ya no existe. El repositorio es privado: solo descarga quien tenga acceso.
- **Opcional:** publicar la misma compilación como página web (GitHub Pages con repositorio privado exige plan
  de pago y la página sería pública).
- **Lanzador:** `BioChartist.bat` cierra por la fuerza lo que escuche en el puerto 3000 si no le responde;
  podría cerrar otro programa.
- **Limpieza del repositorio:** revisar si sobran `rawgraphs-core/website`, `rawgraphs-charts/example` y los
  flujos de `rawgraphs-app/.github` (no se ejecutan por estar en una subcarpeta). Comprobar que no se usan
  antes de borrar.

## 6. Notas

- Las posiciones, giros, grupos y estilos propios se guardan con una clave por parte. Si cambian los datos
  o el tipo de gráfico, el orden de las partes cambia y lo guardado puede quedar sobre otras.
- Moverlas o girarlas es solo de maquetación: una barra desplazada ya no coincide con su valor en el eje.

## 7. Pendientes anotados

### 7.1 De la revisión anterior de la aplicación

| Punto | Estado |
|---|---|
| README desactualizado | Hecho: describe los gráficos y funciones nuevos (55+ tipos) y sus capturas se rehicieron con datos inventados. |
| Release `v1.0.0` sin archivos | El archivo HTML único ya existe; falta publicar la release `v1.1.0` (sección 5). |
| Deshacer tras un deshacer | Hecho: tras restaurar un paso, la primera acción del usuario abre un paso propio aunque llegue antes de 0,6 s (`clockAtInput`, con pruebas). |
| Paleta apta para daltonismo | Hecho: Okabe-Ito está en el grupo de paletas seguras. |
| Barras de error con mediana (rango intercuartílico) y tendencias curvas | Hecho (sección 2): polinomio de grado 2 o 3 y LOWESS. |
| Flechas de variables en la ordenación | Hecho: dimensión «Variables para dibujar como flechas». |

### 7.2 Gráficos que aún faltan

Hechos en la segunda tanda: ordenación desde una tabla de abundancias, curva precisión-sensibilidad, matriz de
confusión, gráfico MA, raincloud y paleta/mancuerna (filas 27 a 32). Hechos en la tercera (2026-12-02): diagrama
ternario, mosaico con chi², diagnóstico de regresión, waterfall y swimmer plot (filas 33 a 37). Falta:

| Gráfico | Para qué se usa | Esfuerzo |
|---|---|---|
| Mapas (ver fila 16) | Biogeografía | Alto, etapa aparte |

Contraste de la tercera tanda: chi², p, V de Cramér y residuos de Pearson iguales a `scipy.stats.chi2_contingency`
(con y sin Yates) y p de Fisher a `fisher_exact` (1e-10); coeficientes, R², apalancamiento, residuos estandarizados,
distancia de Cook y Breusch-Pagan iguales a statsmodels (1e-8); LOWESS igual a statsmodels con `delta = 0` en x y
cerca en y (0,05: R y statsmodels difieren en los cortes de los pesos).

Fuera de alcance: logos de secuencia, pistas genómicas y espectrogramas (nicho).

### 7.3 Ordenación calculada desde los datos

Hecha (fila 27). La ordenación acepta una tabla de abundancias (una fila por muestra, una columna por especie) o dos
ejes ya calculados, con la misma técnica del volcano (`requiredSets`). Límite: 300 muestras (el problema de valores
propios crece con el cubo).

Hecho (2026-12-02): PERMANOVA por pares de grupos (con 3 o más), con p corregida por Holm, FDR o sin corregir, y
PERMDISP (distancia de cada muestra al centroide de su grupo en el PCoA con todos los ejes, restando los de valor
propio negativo como `betadisper` de vegan; p por permutación de los residuos como `permutest.betadisper`). Contrastado:
pseudo-F de cada par igual al de scikit-bio 0.7 (1e-10); F de PERMDISP igual a `scipy.stats.f_oneway` de las distancias
y al `permdisp` de scikit-bio con todos los ejes en euclídea y Hellinger (con Bray-Curtis scikit-bio descarta los ejes
negativos y da otro F); distancias al centroide iguales a las medidas en el espacio original (euclídea) y a NumPy
(4e-15); con datos sin diferencias rechaza el 5,8 % de 600 simulaciones al 5 %. No se contrastó con R (no hay R).

Hecho (2026-12-02): especies como flechas, como `envfit` de vegan: cada especie (tal como entra en la distancia;
con Hellinger, transformada) se ajusta a los dos ejes dibujados, la flecha apunta hacia donde crece y mide la raíz de
su R²; p por 999 permutaciones de las filas. Se dibujan las mejor ajustadas o solo las de p < 0,05, hasta el número
elegido.
