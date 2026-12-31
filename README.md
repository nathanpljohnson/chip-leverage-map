# Chip Leverage Map

An interactive map of the AI chip supply chain between the US, its allies and China.

- **Blue lines:** supplies from the US and its allies to China
- **Red lines:** what the US needs from China
- **Dotted lines:** reported export-control bypasses
- **★ Chokepoints:** items where one country or company makes most of the supply
- **Hollow circles:** US fabs, packaging plants and mineral sites being built to close the gaps

Every item has a source. Smuggling cases are marked convicted, charged, alleged or reported. Data is current as of December 30, 2026.

[Open the interactive map](https://nathanpljohnson.github.io/chip-leverage-map/)

## How to use it

- Explore the map or open the guided tour.
- Each line is one relationship between two countries. Thicker lines carry more items.
- Hover over a line to see what it carries. Click it to open its items, then pick one for details and sources. Click empty map to go back.
- Search **Browse items** by item or place, or use **Type** to filter routes. Open **Legend** to toggle layers.

## Project layout

- `data.json` holds the merged dataset (items, US projects, country groups).
- `research/` holds the raw research files and their format (`SCHEMA.md`).
- `src/template.html`, `src/styles.css`, and `src/app.js` hold the page. It uses D3 and topojson-client from CDNs.
- `build/countries-50m.json` holds country shapes from [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth).
- `build/relief.webp` is terrain shading made from [Natural Earth shaded relief](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-shaded-relief/) (public domain), redrawn in the map's projection.
- `build.py` inlines the data, shapes and terrain into one page, `index.html`.

## Build

```bash
python3 build.py
```
