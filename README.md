# BioChartist

Browser-based tool for cleaning laboratory spreadsheet data and generating scientific charts.

BioChartist processes tabular data as it is commonly recorded in laboratory spreadsheets, including Excel workbooks with title rows, merged cells, summary rows and decimal commas, and produces charts suitable for scientific reports. Data can be loaded from a file or pasted from Excel; the table is then normalized, a chart type is selected, and the result is exported as SVG, PNG or JPG. The application is built on [RAWGraphs](https://github.com/rawgraphs), and all processing is performed locally, without transmitting data to external servers.

![BioChartist home screen](docs/screenshots/home.png)

## Features

- **Data import**: `.xlsx`, `.xls`, `.ods`, CSV/TSV, or cells pasted with Ctrl + V. Title rows are skipped and the header row is detected automatically; the sheet and header row can be adjusted manually.
- **Format assistant** that detects and corrects common spreadsheet irregularities, with a preview before changes are applied:
  - empty rows and columns, two-row headers;
  - merged cells (read from the Excel file itself, so sparse columns are left alone);
  - "Total" / "Subtotal" rows and columns;
  - numbers written as text (decimal commas, thousands separators, units, `%`, `NA`).
- **Reshape** the table: wide → long, long → wide (sum, mean, count or first value), and transpose.
- **55+ chart types**: the RAWGraphs set (bar, box plot, line, scatter, Sankey, alluvial, treemap, violin, beeswarm, Gantt, matrix…) plus charts for biology: mean ± error, histogram, regression with confidence band, ordination with ellipses and variable arrows (PCoA or NMDS computed from a table of abundances, with PERMANOVA, or axes you already have), ridgeline, raincloud, lollipop and dumbbell charts, forest plot (fixed or random effect), clustered heat map, volcano and MA plots, Bland–Altman, normal Q-Q plot, ROC and precision–recall curves, confusion matrices, Kaplan–Meier curves, PCA biplot with scree plot, dose-response curves, correlation and scatter plot matrices, diversity profiles, activity patterns, rose diagrams, climate diagrams, population pyramids, funnel plots, pies with sub-pies, frequency polygons, UpSet, Venn, rank-abundance and rarefaction curves. Grouped by analytical purpose, each with an example and a template describing the expected table structure.
- **Statistics on the figure**: significance marks (ANOVA + Tukey, Kruskal–Wallis + Dunn, Mann–Whitney, t-test, chi-square) with a table in the panel; error bars (SD, SE, 95 % CI, interquartile range), reference lines, straight, polynomial and LOWESS trends with bands and equation, R², p and n, logarithmic axes, Shapiro–Wilk, limits of agreement, the area under ROC curves (DeLong interval and test), survival estimates with the log-rank test, principal components and four-parameter logistic fits (EC50). The calculations are checked against SciPy, NumPy, statsmodels, pandas, scikit-posthocs and lifelines.
- **Figure editor**: select, move, rotate, hide, align, group and lock parts of the figure, edit texts on the canvas, copy a style between figures, undo and redo.
- **Automatic mapping** of columns to chart variables, with validation that reports when the table structure is incompatible with the selected chart.
- **Style panel** with quick styles (scientific paper, presentation, black and white), titles, palettes (a sober default, colour-blind-safe sets and journal palettes), legend columns, fonts and size; export to SVG, PNG or JPG and save projects.
- **Spanish and English** interface.

| Format assistant | Chart studio |
| --- | --- |
| ![Format assistant cleaning a messy field sheet](docs/screenshots/format-assistant.png) | ![Box plot in the chart studio](docs/screenshots/studio.png) |

![Chart gallery](docs/screenshots/gallery.png)

## Getting started

**Just use it:** download `BioChartist.html` from the latest
[release](https://github.com/edukode-lab/BioChartist/releases) and open it with a double click. It is the whole
app in one file (about 13 MB) and runs in the browser, on any system, without installing anything or a
connection to the internet. Your data never leaves the computer.

**From the source code (Windows):** double-click **`BioChartist.bat`**. The launcher:

1. installs Node.js LTS with `winget` if it is missing (Windows may ask for administrator permission);
2. installs the dependencies on first run, and again whenever a `package.json` or `package-lock.json` changes;
3. opens BioChartist at <http://127.0.0.1:3000/>.

Keep the window open while you use the app; close it to stop BioChartist.

## Repository layout

| Folder | Contents |
| --- | --- |
| `rawgraphs-app/` | The application (React + Vite). The BioChartist interface lives in `src/ui` and `src/biochartist`. |
| `rawgraphs-core/` | RAWGraphs core with BioChartist changes. The app runs on its build in `lib/`. |
| `rawgraphs-charts/` | RAWGraphs charts with BioChartist changes. The app runs on its build in `lib/`. |
| `samples/` | Synthetic sample data for testing. |
| `docs/screenshots/` | Images used in this README. |

`rawgraphs-app` links the other two folders (`file:../rawgraphs-core`, `file:../rawgraphs-charts`). After changing one of them, rebuild its `lib/` so the app picks up the change (see below).

## Development

Requires Node.js 20.19 or later.

```bash
cd rawgraphs-core && npm install --omit=dev && cd ..
cd rawgraphs-charts && npm install --omit=dev && cd ..
cd rawgraphs-app && npm install && npm run dev
```

npm links `rawgraphs-core` and `rawgraphs-charts` but does not install their own dependencies, which is why those two folders need their own `npm install` (the launcher does this for you). To rebuild one of them, run a full `npm install` there (without `--omit=dev`) and then `npm run build`.

Single-file build: `npm run build:single` in `rawgraphs-app` writes `build-single/index.html`, with the scripts,
styles, fonts, parsing worker and example datasets inside it (see `vite.config.js` and `vite.single.js`). Publish it as
`BioChartist.html`.

Tests: `npm test` in `rawgraphs-app`. They also need the development dependencies of `rawgraphs-charts`, so run a full `npm install` there first (without `--omit=dev`).

Production build: `npm run build` in `rawgraphs-app`, which writes `rawgraphs-app/build/`.

## License

Apache License 2.0, like RAWGraphs. See [LICENSE](LICENSE). RAWGraphs is © DensityDesign Lab, Calibro and INMAGIK.
