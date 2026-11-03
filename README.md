# BioChartist

**From lab spreadsheets to scientific charts — locally, in your browser.**

BioChartist turns the tables researchers actually have (Excel workbooks with title rows, merged cells, total rows and decimal commas) into publication-ready charts. Drop a file or paste cells from Excel, let BioChartist tidy the table, pick a chart and export it as SVG, PNG or JPG. It is built on top of [RAWGraphs](https://github.com/rawgraphs), and your data never leaves your computer.

![BioChartist home screen](docs/screenshots/home.png)

## Features

- **Load anything tabular**: `.xlsx`, `.xls`, `.ods`, CSV/TSV, or cells pasted with Ctrl + V. Title rows are skipped, the header row is detected, and you can switch sheets or adjust the header row.
- **Format assistant** that finds and fixes common spreadsheet problems, with a live preview before applying:
  - empty rows and columns, two-row headers;
  - merged cells (read from the Excel file itself, so sparse columns are left alone);
  - "Total" / "Subtotal" rows and columns;
  - numbers written as text (decimal commas, thousands separators, units, `%`, `NA`).
- **Reshape** the table: wide → long, long → wide (sum, mean, count or first value), and transpose.
- **30+ chart types** from RAWGraphs (bar, box plot, line, scatter, Sankey, alluvial, treemap, violin, beeswarm, Gantt, matrix…), grouped by what you want to show, each with a template that shows how the table should look.
- **Automatic mapping** of columns to chart variables, with checks that tell you when the table does not fit the chart.
- **Style panel** with quick styles (scientific paper, presentation, black and white), titles, palettes, fonts and size; export to SVG, PNG or JPG and save projects.
- **Spanish and English** interface.

| Format assistant | Chart studio |
| --- | --- |
| ![Format assistant cleaning a messy field sheet](docs/screenshots/format-assistant.png) | ![Box plot in the chart studio](docs/screenshots/studio.png) |

![Chart gallery](docs/screenshots/gallery.png)

## Getting started (Windows)

Double-click **`BioChartist.bat`**. The launcher:

1. installs Node.js LTS with `winget` if it is missing (Windows may ask for administrator permission);
2. installs the dependencies on first run, and again whenever a `package.json` or `package-lock.json` changes;
3. opens BioChartist at <http://127.0.0.1:3000/>.

Keep the window open while you use the app; close it to stop BioChartist.

## Repository layout

| Folder | Contents |
| --- | --- |
| `rawgraphs-app/` | The application (React + Vite). The BioChartist interface lives in `src/ui` and `src/igraphs`. |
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

Production build: `npm run build` in `rawgraphs-app`, which writes `rawgraphs-app/build/`.

## License

Apache License 2.0, like RAWGraphs. See [LICENSE](LICENSE). RAWGraphs is © DensityDesign Lab, Calibro and INMAGIK.
