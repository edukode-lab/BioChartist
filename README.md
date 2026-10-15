# iGraphs

Herramienta local para convertir tablas de laboratorio (Excel, CSV o celdas pegadas) en gráficos científicos. Está basada en [RAWGraphs](https://github.com/rawgraphs) (Apache 2.0) y los datos nunca salen del computador.

## Uso en Windows

Doble clic en **`iGraphs.bat`**. El lanzador:

1. instala Node.js LTS con `winget` si no está instalado (Windows puede pedir permiso de administrador);
2. instala las dependencias la primera vez, o cuando `package.json` / `package-lock.json` cambian;
3. abre iGraphs en <http://127.0.0.1:3000/>.

Deja la ventana abierta mientras uses la aplicación; ciérrala para detenerla.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `rawgraphs-app/` | La aplicación (React + Vite), con la interfaz de iGraphs en `src/ui` y `src/igraphs`. |
| `rawgraphs-core/` | Núcleo de RAWGraphs con cambios de iGraphs. La app usa su compilación en `lib/`. |
| `rawgraphs-charts/` | Gráficos de RAWGraphs con cambios de iGraphs. La app usa su compilación en `lib/`. |
| `samples/` | Ejemplos sintéticos para pruebas. Los Excel con datos reales no se publican. |

`rawgraphs-app` enlaza las otras dos carpetas (`file:../rawgraphs-core`, `file:../rawgraphs-charts`). Si modificas una de ellas, recompila su `lib/` (`npm run build` dentro de esa carpeta) para que la app vea el cambio.

## Desarrollo

```bash
cd rawgraphs-app
npm install
npm run dev
```

Compilación de producción: `npm run build`, que genera `rawgraphs-app/build/`.
