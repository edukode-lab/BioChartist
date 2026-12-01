# Hoja de ruta de BioChartist

Lo que falta por hacer, ordenado por prioridad. Se actualiza al terminar cada punto.
Última revisión: 2026-11-30.

## 1. Gráficos nuevos

| # | Gráfico | Para qué sirve | Esfuerzo |
|---|---|---|---|
| 1 | ~~Curva rango-abundancia (Whittaker)~~ (hecho) | Dominancia y equidad de especies, una curva por sitio; ejemplo con los registros de la rarefacción | — |
| 2 | ~~Dispersión con recta de regresión e intervalo de confianza~~ (hecho) | Recta por mínimos cuadrados con banda al 95 % (de la recta o de predicción) y ecuación, R², p y n bajo la figura; contrastada con SciPy y statsmodels | — |
| 3 | ~~Ordenación (PCoA, NMDS, PCA) con elipses de confianza~~ (hecho; faltan las flechas de variables) | Comparar comunidades por grupos con las coordenadas ya calculadas; elipse de las muestras o del centroide, contrastadas con SciPy | — |
| 4 | ~~UpSet~~ (hecho) | Intersecciones de 2 o más conjuntos, con los mismos datos que el Venn | — |
| 5 | ~~Ridgeline (densidades apiladas)~~ (hecho) | Comparar la distribución de muchos grupos; densidad gaussiana contrastada con SciPy | — |
| 6 | ~~Gráfico de bosque (forest plot)~~ (hecho) | Efectos con intervalo de confianza, efecto combinado fijo o aleatorio, Q e I²; contrastado con statsmodels | — |
| 7 | ~~Mapa de calor con dendrogramas (clustermap)~~ (hecho) | Agrupa filas y columnas por similitud (distancia y enlace a elegir; estandarizar por fila o columna); agrupamiento idéntico al de SciPy | — |

Según el campo de trabajo, a valorar más adelante: curvas de supervivencia (Kaplan–Meier), curva ROC,
volcán y Manhattan (genómica), Bland–Altman y QQ plot, árbol filogenético con longitudes de rama,
y mapas (puntos de registros y coropletas). Los mapas son lo más pedido en biodiversidad y lo más
grande de construir: merecen una etapa propia.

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
  (DE, EE o IC 95 %) a partir de los valores originales, cuando el tamaño es una media. Pendiente: tendencia curva
  (polinómica, LOESS) y barras de error para la mediana (rango intercuartílico).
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

Pendiente:
- Una edición hecha en los 0,6 s siguientes a un deshacer se suma a ese paso (no abre uno propio).

Descartado: añadir anotaciones (texto, flechas, recuadros) dentro de la aplicación. La idea es
exportar la figura y añadir esos elementos en PowerPoint.

## 4. Verificaciones pendientes

- Guardado real de un proyecto y recarga en el navegador para confirmar el aviso de cambios sin guardar
  (se probó el aviso, pero no el camino de guardar de punta a punta).
- Abrir un proyecto con grupos guardados.
- Rango manual de ejes en líneas, burbujas e histograma (probado solo por código y pruebas automáticas).
- Los proyectos guardados antes de las claves estables pueden tener textos movidos en la parte equivocada.
- Distribuir y los demás botones de alinear se probaron con la misma lógica, pero no uno a uno.

## 5. Notas

- Las posiciones, giros, grupos y estilos propios se guardan con una clave por parte. Si cambian los datos
  o el tipo de gráfico, el orden de las partes cambia y lo guardado puede quedar sobre otras.
- Moverlas o girarlas es solo de maquetación: una barra desplazada ya no coincide con su valor en el eje.
