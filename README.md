# Chip Leverage Map

An interactive map of the AI chip supply chain between the US, its allies and China.

- **Blue lines:** supplies from the US and its allies to China
- **Red lines:** what the US needs from China
- **Dotted lines:** reported export-control bypasses
- **★ Chokepoints:** items where one country or company makes most of the supply
- **Hollow circles:** US fabs, packaging plants and mineral sites being built to close the gaps

Every item has a source. Smuggling cases are marked convicted, charged, alleged or reported. Data is current as of October 28, 2026.

[Open the interactive map](https://nathanpljohnson.github.io/chip-leverage-map/)

## How to use it

- Explore the map or open the guided tour.
- Hover over a line to see what it carries. Click it for details and sources.
- Double-click a grouped line to split it into its items. Double-click empty map to regroup.
- Search **Browse items** by item or place, or use **Type** to filter routes. Open **Legend** to toggle layers.

## Project layout

- `data.json` holds the merged dataset (items, US projects, country groups).
- `research/` holds the raw research files and their format (`SCHEMA.md`).
- `src/template.html`, `src/styles.css`, and `src/app.js` hold the page. It uses D3 and topojson-client from CDNs.
- `build/countries-50m.json` holds country shapes from [world-atlas](https://github.com/topojson/world-atlas) (Natural Earth).
- `build.py` inlines the data and shapes into one page, `index.html`.

## Build

```bash
python3 build.py
```
